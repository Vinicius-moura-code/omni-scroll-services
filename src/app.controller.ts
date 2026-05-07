import { Controller, Get, Post } from '@nestjs/common';
import { AnilistSyncService } from './anilist-sync/anilist-sync.service';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly anilistSyncService: AnilistSyncService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('sync/anilist/popular-animes')
  async syncPopularAnimes() {
    await this.anilistSyncService.syncPopularAnimes();
    return { message: 'AniList popular animes sync completed' };
  }
}
