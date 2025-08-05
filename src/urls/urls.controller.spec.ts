import { Test, TestingModule } from '@nestjs/testing';
import { UrlsController } from './urls.controller';
import { UrlsService } from './urls.service';
import { CreateUrlDto } from './dto/create-url.dto';
import { UpdateUrlDto } from './dto/update-url.dto';

// Mock Response object for redirect
const mockResponse = () => {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  res.redirect = jest.fn().mockReturnValue(res);
  return res;
};

describe('UrlsController', () => {
  let controller: UrlsController;
  let urlsService: any;

  const user = { userId: 1, email: 'test@email.com' };

  beforeEach(async () => {
    urlsService = {
      shorten: jest.fn(),
      findAllByOwner: jest.fn(),
      updateUrl: jest.fn(),
      softDelete: jest.fn(),
      findByCode: jest.fn(),
      incrementClicks: jest.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UrlsController],
      providers: [
        { provide: UrlsService, useValue: urlsService },
      ],
    }).compile();
    controller = module.get<UrlsController>(UrlsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('shorten', () => {
    it('should shorten a url', async () => {
      const dto: CreateUrlDto = { originalUrl: 'https://google.com' };
      urlsService.shorten.mockResolvedValueOnce({ code: 'abc123', originalUrl: dto.originalUrl });
      const result = await controller.shorten(dto, user);
      expect(urlsService.shorten).toHaveBeenCalledWith(dto.originalUrl, user.userId);
      expect(result).toEqual({ code: 'abc123', originalUrl: dto.originalUrl });
    });
  });

  describe('list', () => {
    it('should list urls for the user', async () => {
      urlsService.findAllByOwner.mockResolvedValueOnce([{ code: 'abc', originalUrl: 'x' }]);
      const result = await controller.list(user);
      expect(urlsService.findAllByOwner).toHaveBeenCalledWith(user.userId);
      expect(result).toEqual([{ code: 'abc', originalUrl: 'x' }]);
    });
  });

  describe('update', () => {
    it('should update url for user', async () => {
      const dto: UpdateUrlDto = { originalUrl: 'https://updated.com' };
      urlsService.updateUrl.mockResolvedValueOnce({ id: '1', originalUrl: dto.originalUrl });
      const result = await controller.update('1', dto, user);
      expect(urlsService.updateUrl).toHaveBeenCalledWith('1', user.userId, dto.originalUrl);
      expect(result).toEqual({ id: '1', originalUrl: dto.originalUrl });
    });
  });

  describe('delete', () => {
    it('should soft delete url for user', async () => {
      urlsService.softDelete.mockResolvedValueOnce({ id: '1', deleted: true });
      const result = await controller.delete('1', user);
      expect(urlsService.softDelete).toHaveBeenCalledWith('1', user.userId);
      expect(result).toEqual({ id: '1', deleted: true });
    });
  });

  describe('redirect', () => {
    it('should redirect to original url if found', async () => {
      const res = mockResponse();
      urlsService.findByCode.mockResolvedValueOnce({ originalUrl: 'https://google.com' });
      urlsService.incrementClicks.mockResolvedValueOnce(undefined);
      await controller.redirect('abc123', res);
      expect(urlsService.findByCode).toHaveBeenCalledWith('abc123');
      expect(urlsService.incrementClicks).toHaveBeenCalledWith('abc123');
      expect(res.redirect).toHaveBeenCalledWith('https://google.com');
    });
    it('should return 404 if url not found', async () => {
      const res = mockResponse();
      urlsService.findByCode.mockResolvedValueOnce(null);
      await controller.redirect('notfound', res);
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.send).toHaveBeenCalledWith('Not found');
    });
  });
});
