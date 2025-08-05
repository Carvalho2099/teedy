import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    register: jest.fn(),
    validateUser: jest.fn(),
    login: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should register a user successfully', async () => {
      const dto: RegisterDto = { email: 'test@email.com', password: '123456' };
      mockAuthService.register.mockResolvedValueOnce({ id: 1, email: dto.email });
      const result = await controller.register(dto);
      expect(authService.register).toHaveBeenCalledWith(dto.email, dto.password);
      expect(result).toEqual({ id: 1, email: dto.email });
    });

    it('should throw error if registration fails', async () => {
      const dto: RegisterDto = { email: 'exists@email.com', password: '123456' };
      mockAuthService.register.mockRejectedValueOnce(new Error('Email already registered'));
      await expect(controller.register(dto)).rejects.toThrow('Email already registered');
    });
  });

  describe('login', () => {
    it('should login successfully and return token', async () => {
      const dto: LoginDto = { email: 'test@email.com', password: '123456' };
      const user = { id: 1, email: dto.email, password: 'hashed' };
      const token = { access_token: 'jwt.token.here' };
      mockAuthService.validateUser.mockResolvedValueOnce(user);
      mockAuthService.login.mockResolvedValueOnce(token);
      const result = await controller.login(dto);
      expect(authService.validateUser).toHaveBeenCalledWith(dto.email, dto.password);
      expect(authService.login).toHaveBeenCalledWith(user);
      expect(result).toEqual(token);
    });

    it('should throw UnauthorizedException on invalid credentials', async () => {
      const dto: LoginDto = { email: 'fail@email.com', password: 'wrong' };
      mockAuthService.validateUser.mockRejectedValueOnce(new UnauthorizedException('Invalid credentials'));
      await expect(controller.login(dto)).rejects.toThrow(UnauthorizedException);
    });
  });
});
