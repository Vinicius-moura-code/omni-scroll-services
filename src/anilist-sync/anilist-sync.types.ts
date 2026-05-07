export interface AniListMediaTitle {
  romaji: string | null;
  english: string | null;
}

export interface AniListMediaCoverImage {
  extraLarge: string | null;
  color: string | null;
}

export interface AniListMedia {
  id: number;
  title: AniListMediaTitle;
  description: string | null;
  format: string | null;
  status: string | null;
  episodes: number | null;
  averageScore: number | null;
  coverImage: AniListMediaCoverImage;
  genres: string[];
}

export interface AniListPageInfo {
  currentPage: number;
  hasNextPage: boolean;
}

export interface AniListPage {
  pageInfo: AniListPageInfo;
  media: AniListMedia[];
}

export interface AniListResponseData {
  Page: AniListPage;
}

export interface AniListGraphQLResponse {
  data: AniListResponseData;
}
