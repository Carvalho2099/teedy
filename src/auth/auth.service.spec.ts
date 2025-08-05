import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: jest.Mocked<Partial<UsersService>>;
  let jwtService: jest.Mocked<Partial<JwtService>>;

  beforeEach(async () => {
    usersService = {
      findByEmail: jest.fn(),
      create: jest.fn(),
    };
    jwtService = {
      sign: jest.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();
    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user if email is not taken', async () => {
      (usersService.findByEmail as jest.Mock).mockResolvedValueOnce(null);
      (usersService.create as jest.Mock).mockResolvedValueOnce({ id: 1, email: 'test@email.com' });
      jest.spyOn(bcrypt, 'hash').mockResolvedValueOnce('hashedPassword' as never);
      const result = await service.register('test@email.com', 'plainPassword');
      expect(usersService.findByEmail).toHaveBeenCalledWith('test@email.com');
      expect(bcrypt.hash).toHaveBeenCalledWith('plainPassword', 10);
      expect(usersService.create).toHaveBeenCalledWith({ email: 'test@email.com', password: 'hashedPassword' });
      expect(result).toEqual({ id: 1, email: 'test@email.com' });
    });
    it('should throw error if email is already registered', async () => {
      (usersService.findByEmail as jest.Mock).mockResolvedValueOnce({ id: 1, email: 'exists@email.com' });
      await expect(service.register('exists@email.com', 'any')).rejects.toThrow('Email already registered');
    });
  });

  describe('validateUser', () => {
    it('should return user if credentials are valid', async () => {
      const user = { id: 1, email: 'test@email.com', password: 'hashed' };
      (usersService.findByEmail as jest.Mock).mockResolvedValueOnce(user);
      jest.spyOn(bcrypt, 'compare').mockResolvedValueOnce(true as never);
      const result = await service.validateUser('test@email.com', 'plainPassword');
      expect(usersService.findByEmail).toHaveBeenCalledWith('test@email.com');
      expect(bcrypt.compare).toHaveBeenCalledWith('plainPassword', 'hashed');
      expect(result).toEqual(user);
    });
    it('should throw UnauthorizedException if user not found', async () => {
      (usersService.findByEmail as jest.Mock).mockResolvedValueOnce(null);
      await expect(service.validateUser('notfound@email.com', 'any')).rejects.toThrow(UnauthorizedException);
    });
    it('should throw UnauthorizedException if password is invalid', async () => {
      const user = { id: 1, email: 'test@email.com', password: 'hashed' };
      (usersService.findByEmail as jest.Mock).mockResolvedValueOnce(user);
      jest.spyOn(bcrypt, 'compare').mockResolvedValueOnce(false as never);
      await expect(service.validateUser('test@email.com', 'wrongPassword')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('login', () => {
    it('should return access_token for valid user', async () => {
      const user = { id: 1, email: 'test@email.com' };
      (jwtService.sign as jest.Mock).mockReturnValue('signed.jwt.token');
      const result = await service.login(user);
      expect(jwtService.sign).toHaveBeenCalledWith({ sub: user.id, email: user.email });
      expect(result).toEqual({ access_token: 'signed.jwt.token' });
    });
  });
});
