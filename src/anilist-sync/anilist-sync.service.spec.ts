import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from 'src/prisma.service';
import { AnilistSyncService } from './anilist-sync.service';

describe('AnilistSyncService', () => {
  let service: AnilistSyncService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnilistSyncService,
        {
          provide: PrismaService,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<AnilistSyncService>(AnilistSyncService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
