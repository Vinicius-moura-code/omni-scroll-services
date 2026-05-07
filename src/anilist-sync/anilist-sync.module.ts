import { Module } from '@nestjs/common';
import { AnilistSyncService } from './anilist-sync.service';
import { PrismaService } from 'src/prisma.service';

@Module({
  providers: [AnilistSyncService, PrismaService],
  exports: [AnilistSyncService],
})
export class AnilistSyncModule {}
