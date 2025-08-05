import * as request from 'supertest';
import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../../src/app.module';

describe('UrlsController (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let urlCode: string;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    // Cria usuário e faz login com email único
    const uniqueEmail = `e2e2_${Date.now()}@email.com`;
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: uniqueEmail, password: '12345678' });
    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: uniqueEmail, password: '12345678' });
    accessToken = loginRes.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  it('/shorten (POST) - deve encurtar URL', async () => {
    const res = await request(app.getHttpServer())
      .post('/shorten')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ originalUrl: 'https://nestjs.com/' })
      .expect(201);
    expect(res.body).toHaveProperty('code');
    expect(res.body).toHaveProperty('originalUrl', 'https://nestjs.com/');
    urlCode = res.body.code;
  });

  it('/:code (GET) - deve redirecionar para URL original', async () => {
    // O redirecionamento retorna status 302
    const res = await request(app.getHttpServer())
      .get(`/${urlCode}`)
      .expect(302);
    expect(res.headers.location).toBe('https://nestjs.com/');
  });
});
