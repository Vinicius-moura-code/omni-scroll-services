import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AnilistSyncModule } from './anilist-sync/anilist-sync.module';

@Module({
  imports: [AnilistSyncModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
