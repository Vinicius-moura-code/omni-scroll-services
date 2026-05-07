import { Injectable } from '@nestjs/common';
import { MediaFormat, MediaStatus } from '@prisma/client';
import { PrismaService } from 'src/prisma.service';
import { AniListGraphQLResponse, AniListMedia } from './anilist-sync.types';

const ANILIST_API_URL = 'https://graphql.anilist.co';

export const ANILIST_POPULAR_MEDIA_QUERY = `
  query FetchPopularMedia($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        currentPage
        hasNextPage
      }
      media(type: ANIME, sort: POPULARITY_DESC) {
        id
        title {
          romaji
          english
        }
        description
        format
        status
        episodes
        averageScore
        coverImage {
          extraLarge
          color
        }
        genres
      }
    }
  }
`;

@Injectable()
export class AnilistSyncService {
  constructor(private readonly prisma: PrismaService) {}

  getPrismaClient(): PrismaService {
    return this.prisma;
  }

  mapAniListMedia(payload: AniListMedia): AniListMedia {
    return payload;
  }

  async fetchPopularMedia(): Promise<AniListMedia[]> {
    const response = await fetch(ANILIST_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        query: ANILIST_POPULAR_MEDIA_QUERY,
        variables: { page: 1, perPage: 50 },
      }),
    });

    if (!response.ok) {
      throw new Error(`AniList request failed with status ${response.status}`);
    }

    const payload = (await response.json()) as AniListGraphQLResponse;
    return payload.data.Page.media;
  }

  async syncPopularAnimes(): Promise<void> {
    console.log('[AniListSync] Fetching popular animes...');
    const mediaList = await this.fetchPopularMedia();
    console.log(`[AniListSync] Received ${mediaList.length} items from AniList`);

    for (const [index, anime] of mediaList.entries()) {
      const mediaId = String(anime.id);
      const titleRomaji = anime.title.romaji ?? anime.title.english ?? `AniList-${anime.id}`;
      const genres = anime.genres ?? [];
      const mappedFormat = this.toMediaFormat(anime.format);
      const mappedStatus = this.toMediaStatus(anime.status);

      console.log(
        `[AniListSync] (${index + 1}/${mediaList.length}) Upserting ${titleRomaji} (${mediaId})`,
      );

      await this.prisma.media.upsert({
        where: { id: mediaId },
        create: {
          id: mediaId,
          titleRomaji,
          titleEnglish: anime.title.english,
          description: anime.description ?? '',
          format: mappedFormat,
          status: mappedStatus,
          episodes: anime.episodes,
          coverImage: anime.coverImage.extraLarge ?? '',
          dominantColor: anime.coverImage.color,
          averageScore: anime.averageScore ?? null,
          genres: {
            connectOrCreate: genres.map((genreName) => ({
              where: { name: genreName },
              create: { name: genreName },
            })),
          },
        },
        update: {
          titleRomaji,
          titleEnglish: anime.title.english,
          description: anime.description ?? '',
          format: mappedFormat,
          status: mappedStatus,
          episodes: anime.episodes,
          coverImage: anime.coverImage.extraLarge ?? '',
          dominantColor: anime.coverImage.color,
          averageScore: anime.averageScore ?? null,
          genres: {
            set: [],
            connectOrCreate: genres.map((genreName) => ({
              where: { name: genreName },
              create: { name: genreName },
            })),
          },
        },
      });
    }

    console.log('[AniListSync] Sync completed successfully');
  }

  private toMediaFormat(format: string | null): MediaFormat {
    switch (format) {
      case MediaFormat.TV:
      case MediaFormat.MOVIE:
      case MediaFormat.MANGA:
      case MediaFormat.NOVEL:
        return format;
      default:
        return MediaFormat.TV;
    }
  }

  private toMediaStatus(status: string | null): MediaStatus {
    switch (status) {
      case MediaStatus.RELEASING:
      case MediaStatus.FINISHED:
      case MediaStatus.HIATUS:
      case MediaStatus.CANCELLED:
        return status;
      default:
        return MediaStatus.RELEASING;
    }
  }
}
