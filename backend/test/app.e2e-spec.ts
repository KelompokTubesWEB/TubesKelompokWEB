import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import * as request from 'supertest';
describe('EcoWaste API (e2e)', () => {
 let app: INestApplication;
 beforeAll(async () => { const mod = await Test.createTestingModule({ imports: [AppModule] }).compile(); app = mod.createNestApplication(); app.setGlobalPrefix('api'); app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })); await app.init(); });
 afterAll(async () => { await app?.close(); });
 it('GET /api/waste-types responds with an array', async () => { await request(app.getHttpServer()).get('/api/waste-types').expect(200).expect((res) => { if (!Array.isArray(res.body)) throw new Error('Expected an array response'); }); });
 it('GET /api/auth/profile rejects missing token', async () => { await request(app.getHttpServer()).get('/api/auth/profile').expect(401); });
});
