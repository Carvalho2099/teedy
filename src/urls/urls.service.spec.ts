import { Test, TestingModule } from '@nestjs/testing';
import { UrlsService } from './urls.service';
import { PrismaService } from '../../prisma/prisma.service';
import { randomBytes } from 'crypto';

jest.mock('crypto', () => ({
  randomBytes: jest.fn(),
}));

describe('UrlsService', () => {
  let service: UrlsService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      shortUrl: {
        findUnique: jest.fn(),
        create: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
        updateMany: jest.fn(),
      },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UrlsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = module.get<UrlsService>(UrlsService);
    jest.clearAllMocks();
  });

  describe('shorten', () => {
    it('should create a short url with unique code', async () => {
      (randomBytes as jest.Mock).mockReturnValue(Buffer.from('abcdef12'));
      prisma.shortUrl.findUnique.mockResolvedValueOnce(null);
      prisma.shortUrl.create.mockResolvedValueOnce({ code: 'abc123', originalUrl: 'https://test.com' });
      // Forcing code to 'abc123' for test predictability
      jest.spyOn(Buffer.prototype, 'toString').mockReturnValueOnce('abc123');
      jest.spyOn(String.prototype, 'replace').mockReturnValueOnce('abc123');
      jest.spyOn(String.prototype, 'substring').mockReturnValueOnce('abc123');
      const result = await service.shorten('https://test.com', '1');
      expect(prisma.shortUrl.findUnique).toHaveBeenCalled();
      expect(prisma.shortUrl.create).toHaveBeenCalledWith({
        data: { code: 'abc123', originalUrl: 'https://test.com', ownerId: '1' },
      });
      expect(result).toEqual({ code: 'abc123', originalUrl: 'https://test.com' });
    });
  });

  describe('findByCode', () => {
    it('should find url by code', async () => {
      prisma.shortUrl.findFirst.mockResolvedValueOnce({ code: 'abc123', originalUrl: 'https://test.com' });
      const result = await service.findByCode('abc123');
      expect(prisma.shortUrl.findFirst).toHaveBeenCalledWith({ where: { code: 'abc123', deletedAt: null } });
      expect(result).toEqual({ code: 'abc123', originalUrl: 'https://test.com' });
    });
  });

  describe('incrementClicks', () => {
    it('should increment click count', async () => {
      prisma.shortUrl.update.mockResolvedValueOnce({ code: 'abc123', clickCount: 2 });
      const result = await service.incrementClicks('abc123');
      expect(prisma.shortUrl.update).toHaveBeenCalledWith({
        where: { code: 'abc123' },
        data: { clickCount: { increment: 1 } },
      });
      expect(result).toEqual({ code: 'abc123', clickCount: 2 });
    });
  });

  describe('findAllByOwner', () => {
    it('should find all urls by owner', async () => {
      const urls = [{ id: '1', code: 'abc', originalUrl: 'x', clickCount: 0, createdAt: '', updatedAt: '' }];
      prisma.shortUrl.findMany.mockResolvedValueOnce(urls);
      const result = await service.findAllByOwner('1');
      expect(prisma.shortUrl.findMany).toHaveBeenCalledWith({
        where: { ownerId: '1', deletedAt: null },
        select: {
          id: true,
          code: true,
          originalUrl: true,
          clickCount: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      expect(result).toEqual(urls);
    });
  });

  describe('updateUrl', () => {
    it('should update url for user', async () => {
      const now = new Date();
      jest.spyOn(global, 'Date').mockImplementation(() => now as any);
      prisma.shortUrl.updateMany.mockResolvedValueOnce({ count: 1 });
      const result = await service.updateUrl('1', '1', 'https://updated.com');
      expect(prisma.shortUrl.updateMany).toHaveBeenCalledWith({
        where: { id: '1', ownerId: '1', deletedAt: null },
        data: { originalUrl: 'https://updated.com', updatedAt: now },
      });
      expect(result).toEqual({ count: 1 });
    });
  });

  describe('softDelete', () => {
    it('should soft delete url for user', async () => {
      const now = new Date();
      jest.spyOn(global, 'Date').mockImplementation(() => now as any);
      prisma.shortUrl.updateMany.mockResolvedValueOnce({ count: 1 });
      const result = await service.softDelete('1', '1');
      expect(prisma.shortUrl.updateMany).toHaveBeenCalledWith({
        where: { id: '1', ownerId: '1', deletedAt: null },
        data: { deletedAt: now },
      });
      expect(result).toEqual({ count: 1 });
    });
  });
});
