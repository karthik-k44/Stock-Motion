import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CloseDb } from '@/backend/db/client';
import { BusinessTypeEnum } from '@/backend/types/template';
import { app, OwnerWithBusiness, ResetDatabase, SetupDatabase } from './helpers';

beforeAll(SetupDatabase);
beforeEach(ResetDatabase);
afterAll(CloseDb);

describe('currency', () => {
  it('creates every business in INR and refuses to change it', async () => {
    const { api, session } = await OwnerWithBusiness(BusinessTypeEnum.RETAIL, false);
    expect((await api.get('/')).body.currency).toBe('INR');

    const change = await api.patch('/', { currency: 'USD' });
    expect(change.status).toBe(400);
    expect(change.body.error.message).toContain('INR');
    expect((await api.get('/')).body.currency).toBe('INR');

    // Renaming still works, and sending INR alongside it is fine.
    expect((await api.patch('/', { name: 'Renamed', currency: 'INR' })).status).toBe(200);

    const other = await request(app)
      .post('/api/businesses')
      .set('authorization', `Bearer ${session.token}`)
      .send({ name: 'Second', type: BusinessTypeEnum.CAFE, currency: 'EUR' });
    expect(other.status).toBe(400);
  });
});
