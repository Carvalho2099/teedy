import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = module.get<UsersService>(UsersService);
    jest.clearAllMocks();
  });

  describe('findByEmail', () => {
    it('should find user by email', async () => {
      prisma.user.findUnique.mockResolvedValueOnce({ id: '1', email: 'test@email.com' });
      const result = await service.findByEmail('test@email.com');
      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { email: 'test@email.com' } });
      expect(result).toEqual({ id: '1', email: 'test@email.com' });
    });
  });

  describe('create', () => {
    it('should create a user', async () => {
      const data = { email: 'test@email.com', password: 'hashed' };
      prisma.user.create.mockResolvedValueOnce({ id: '1', ...data });
      const result = await service.create(data);
      expect(prisma.user.create).toHaveBeenCalledWith({ data });
      expect(result).toEqual({ id: '1', ...data });
    });
  });

  describe('findById', () => {
    it('should find user by id', async () => {
      prisma.user.findUnique.mockResolvedValueOnce({ id: '1', email: 'test@email.com' });
      const result = await service.findById('1');
      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(result).toEqual({ id: '1', email: 'test@email.com' });
    });
  });
});
