import { and, eq, isNotNull } from 'drizzle-orm';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { db, CloseDb } from '@/backend/db/client';
import { businesses, customers, items, orders, suppliers } from '@/backend/db/schema';
import { BusinessTypeEnum } from '@/backend/types/template';
import { app, OwnerWithBusiness, ResetDatabase, SetupDatabase } from './helpers';

beforeAll(SetupDatabase);
beforeEach(ResetDatabase);
afterAll(CloseDb);

describe('nothing a person deletes is erased', () => {
  it('"Clear all data" hides everything but keeps every row, and frees SKUs and supplier names', async () => {
    const { api, business } = await OwnerWithBusiness(BusinessTypeEnum.RETAIL);
    const itemCount = (await api.get('/items')).body.length;
    const supplier = (await api.get('/suppliers')).body[0] as { name: string };
    expect(itemCount).toBeGreaterThan(0);

    expect((await api.post('/reset')).status).toBe(400);
    expect((await api.post('/reset', { confirm: 'delete' })).status).toBe(200);

    for (const path of ['/items', '/orders', '/deliveries', '/customers', '/suppliers']) {
      expect((await api.get(path)).body, path).toEqual([]);
    }
    expect((await db.$count(items, and(eq(items.business_id, business.id), isNotNull(items.archived_at))))).toBe(itemCount);
    expect(await db.$count(orders, and(eq(orders.business_id, business.id), isNotNull(orders.deleted_at)))).toBeGreaterThan(0);
    expect(await db.$count(customers, and(eq(customers.business_id, business.id), isNotNull(customers.deleted_at)))).toBeGreaterThan(0);

    // Stock maths ignores the cleared orders and deliveries; names and SKUs can be used again.
    const dashboard = (await api.get('/dashboard')).body;
    expect(dashboard.kpis.openOrders).toBe(0);
    expect((await api.post('/suppliers', { name: supplier.name })).status).toBe(201);
    expect((await api.post('/items', { sku: 'ELC-1001', name: 'Again', category: 'ELECTRONICS', unit: 'ea' })).status).toBe(201);
    expect((await api.get('/categories')).body.length).toBeGreaterThan(0);
  });

  it('deleting an inventory hides it from its team and frees its slot, keeping the row', async () => {
    const { api, business, session } = await OwnerWithBusiness(BusinessTypeEnum.CAFE, false);
    expect((await api.delete('/')).status).toBe(400);

    const del = await request(app).delete(`/api/businesses/${business.id}`).set('authorization', `Bearer ${session.token}`).send({ confirm: 'delete' });
    expect(del.status).toBe(200);

    expect((await api.get('/')).status).toBe(404);
    const mine = await request(app).get('/api/businesses').set('authorization', `Bearer ${session.token}`);
    expect(mine.body.map((b: { id: string }) => b.id)).not.toContain(business.id);
    expect(await db.$count(businesses, and(eq(businesses.id, business.id), isNotNull(businesses.deleted_at)))).toBe(1);

    // The freed slot takes a new inventory.
    const again = await request(app).post('/api/businesses').set('authorization', `Bearer ${session.token}`).send({ name: 'Second café', type: BusinessTypeEnum.CAFE });
    expect(again.status).toBe(201);
  });

  it('deleting a customer or supplier marks it deleted instead of erasing it', async () => {
    const { api, business } = await OwnerWithBusiness(BusinessTypeEnum.RETAIL, false);
    const customer = (await api.post('/customers', { name: 'Walk-in Wanda' })).body as { id: string };
    const supplier = (await api.post('/suppliers', { name: 'Acme Parts' })).body as { id: string };
    expect((await api.delete(`/customers/${customer.id}`)).status).toBe(204);
    expect((await api.delete(`/suppliers/${supplier.id}`)).status).toBe(204);
    expect((await api.get(`/customers/${customer.id}`)).status).toBe(404);
    expect((await api.get('/suppliers')).body).toEqual([]);
    expect(await db.$count(customers, and(eq(customers.business_id, business.id), isNotNull(customers.deleted_at)))).toBe(1);
    expect(await db.$count(suppliers, and(eq(suppliers.business_id, business.id), isNotNull(suppliers.deleted_at)))).toBe(1);
  });
});
