import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

// NOTE: AppModule is imported dynamically inside `beforeAll` (not at the top),
// because `ConfigModule.forRoot` validates env the moment the module is
// evaluated — the env must be set first.

/**
 * Full happy-path + guard coverage of the auth flow against an in-memory
 * MongoDB. Env is configured before the module compiles so config validation
 * passes. First run downloads a mongod binary (needs internet).
 */
describe('Auth flow (e2e)', () => {
  let app: INestApplication;
  let mongo: MongoMemoryServer;

  const credentials = {
    email: 'jane@example.com',
    name: 'Jane Doe',
    password: 'Str0ng!pass',
  };

  let accessToken: string;
  let refreshToken: string;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();

    process.env.NODE_ENV = 'test';
    process.env.MONGODB_URI = mongo.getUri();
    process.env.JWT_ACCESS_SECRET = 'test-access-secret-0123456789abcdef';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-0123456789abcdef';
    process.env.JWT_ACCESS_TTL = '15m';
    process.env.JWT_REFRESH_TTL = '7d';
    process.env.BCRYPT_ROUNDS = '4';

    const { AppModule } = await import('../src/app.module');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  }, 60_000);

  afterAll(async () => {
    await app?.close();
    await mongo?.stop();
  });

  it('rejects sign-up with a weak password (400)', async () => {
    await request(app.getHttpServer())
      .post('/auth/sign-up')
      .send({ ...credentials, password: 'weak' })
      .expect(400);
  });

  it('signs up a new user and returns tokens without leaking the hash (201)', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/sign-up')
      .send(credentials)
      .expect(201);

    expect(res.body.user).toMatchObject({ email: credentials.email, name: credentials.name });
    expect(res.body.user.id).toBeDefined();
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.tokens.accessToken).toEqual(expect.any(String));
    expect(res.body.tokens.refreshToken).toEqual(expect.any(String));

    accessToken = res.body.tokens.accessToken;
    refreshToken = res.body.tokens.refreshToken;
  });

  it('rejects duplicate sign-up (409)', async () => {
    await request(app.getHttpServer()).post('/auth/sign-up').send(credentials).expect(409);
  });

  it('blocks the protected route without a token (401)', async () => {
    await request(app.getHttpServer()).get('/auth/me').expect(401);
  });

  it('allows the protected route with a valid token (200)', async () => {
    const res = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(res.body).toMatchObject({ email: credentials.email, name: credentials.name });
  });

  it('rejects sign-in with the wrong password (401)', async () => {
    await request(app.getHttpServer())
      .post('/auth/sign-in')
      .send({ email: credentials.email, password: 'Wr0ng!pass' })
      .expect(401);
  });

  it('signs in with correct credentials (200)', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/sign-in')
      .send({ email: credentials.email, password: credentials.password })
      .expect(200);

    expect(res.body.tokens.accessToken).toEqual(expect.any(String));
    // Keep the latest refresh token — sign-in rotated the stored one.
    refreshToken = res.body.tokens.refreshToken;
  });

  it('rotates the refresh token on refresh (200)', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/refresh')
      .send({ refreshToken })
      .expect(200);

    expect(res.body.tokens.refreshToken).toEqual(expect.any(String));
    expect(res.body.tokens.refreshToken).not.toEqual(refreshToken);
  });

  it('rejects a reused (pre-rotation) refresh token (401)', async () => {
    // `refreshToken` was rotated out by the previous test and must no longer work.
    await request(app.getHttpServer())
      .post('/auth/refresh')
      .send({ refreshToken })
      .expect(401);
  });
});
