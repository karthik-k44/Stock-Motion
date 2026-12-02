import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CloseDb } from '@/backend/db/client';
import { BusinessTypeEnum } from '@/backend/types/template';
import { OwnerWithBusiness, ResetDatabase, SetupDatabase } from './helpers';

beforeAll(SetupDatabase);
beforeEach(ResetDatabase);
afterAll(CloseDb);

type Row = { sku?: string; number?: string; id?: string; code?: string };
const key = (r: Row) => r.sku ?? r.number ?? r.id ?? r.code;

describe('pagination', () => {
  it('pages every list endpoint with a total, and keeps the whole list without ?page', async () => {
    const { api } = await OwnerWithBusiness(BusinessTypeEnum.RETAIL);
    for (const path of ['/items', '/orders', '/deliveries', '/customers', '/suppliers', '/activity', '/categories', '/locations', '/members']) {
      const all = await api.get(path);
      expect(all.status, path).toBe(200);
      expect(all.headers['x-total-count'], path).toBeUndefined();

      const first = await api.get(`${path}?page=1&pageSize=2`);
      const total = Number(first.headers['x-total-count']);
      expect(total, path).toBe(all.body.length);
      expect(first.body, path).toHaveLength(Math.min(2, total));
      expect(first.body.map(key), path).toEqual(all.body.slice(0, 2).map(key));

      // Pages follow on without repeating or skipping a row.
      const second = await api.get(`${path}?page=2&pageSize=2`);
      expect(second.body.map(key), path).toEqual(all.body.slice(2, 4).map(key));
    }
  });

  it('counts only what the filters match, and returns an empty page past the end', async () => {
    const { api } = await OwnerWithBusiness(BusinessTypeEnum.RETAIL);
    const low = await api.get('/items?status=LOW');
    const page = await api.get('/items?status=LOW&page=1&pageSize=1');
    expect(Number(page.headers['x-total-count'])).toBe(low.body.length);

    const past = await api.get('/items?page=999&pageSize=25');
    expect(past.status).toBe(200);
    expect(past.body).toEqual([]);
  });

  it('refuses a bad page or an oversized page', async () => {
    const { api } = await OwnerWithBusiness(BusinessTypeEnum.RETAIL, false);
    expect((await api.get('/items?page=0')).status).toBe(400);
    expect((await api.get('/items?page=1&pageSize=1000')).status).toBe(400);
  });
});
