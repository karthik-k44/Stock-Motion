import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CloseDb } from '@/backend/db/client';
import { BusinessTypeEnum } from '@/backend/types/template';
import { app, Client, OwnerWithBusiness, ResetDatabase, SetupDatabase, SignUp } from './helpers';

beforeAll(SetupDatabase);
beforeEach(ResetDatabase);
afterAll(CloseDb);

type OwnerType = Awaited<ReturnType<typeof OwnerWithBusiness>>;

const join = async (owner: OwnerType, role: string) => {
  const session = await SignUp(role);
  const invite = await owner.api.post('/invites', { role });
  const accepted = await request(app).post(`/api/invites/${invite.body.token}/accept`).set('authorization', `Bearer ${session.token}`);
  expect(accepted.status).toBe(200);
  return { session, api: Client(session.token, owner.business.id) };
};

const PAGES = ['/dashboard', '/activity', '/orders', '/deliveries', '/suppliers', '/locations', '/invites'];

const allowed = async (api: ReturnType<typeof Client>) => {
  const open: string[] = [];
  for (const path of PAGES) {
    const { status } = await api.get(path);
    expect([200, 403]).toContain(status);
    if (status === 200) open.push(path);
  }
  return open;
};

describe('what each role can open', () => {
  it.each([
    [BusinessTypeEnum.RETAIL, 'MANAGER', ['/activity', '/orders', '/deliveries', '/suppliers', '/locations']],
    [BusinessTypeEnum.RETAIL, 'PICKER', ['/orders', '/locations']],
    [BusinessTypeEnum.RETAIL, 'RECEIVING', ['/deliveries', '/suppliers', '/locations']],
    [BusinessTypeEnum.CAFE, 'SERVER', ['/orders']],
    [BusinessTypeEnum.TRADES, 'TECHNICIAN', ['/orders', '/locations']],
  ])('%s %s', async (type, role, pages) => {
    const owner = await OwnerWithBusiness(type);
    const member = await join(owner, role);
    expect(await allowed(owner.api)).toEqual(PAGES);
    expect(await allowed(member.api)).toEqual(pages);
  });

  it('keeps settings and the team to the owner, managers included', async () => {
    const owner = await OwnerWithBusiness(BusinessTypeEnum.RETAIL);
    const { api } = await join(owner, 'MANAGER');
    expect((await api.patch('', { name: 'Renamed' })).status).toBe(403);
    expect((await api.post('/categories', { name: 'Toys' })).status).toBe(403);
    expect((await api.post('/invites', { role: 'PICKER' })).status).toBe(403);
  });

  it('sends live counts to everyone, sales figures only to the owner', async () => {
    const owner = await OwnerWithBusiness(BusinessTypeEnum.RETAIL);
    const picker = await join(owner, 'PICKER');
    const mine = (await owner.api.get('/dashboard/summary')).body;
    const theirs = (await picker.api.get('/dashboard/summary')).body;
    expect(mine.kpis.revenueMonth).toEqual(expect.any(Number));
    expect(theirs.kpis).toEqual({ ...mine.kpis, revenueToday: null, revenueMonth: null, averageOrder: null });
    expect(JSON.stringify(theirs.topSellers)).not.toContain('revenue');
    expect(theirs.trends).not.toHaveProperty('revenue');
  });
});

describe('adding inventories', () => {
  const choice = { plan: 'PRO', interval: 'MONTHLY', quantity: 1 };
  const post = (token: string, path: string, body: object) => request(app).post(path).set('authorization', `Bearer ${token}`).send(body);

  it('is refused to employees, however they ask', async () => {
    const { session } = await join(await OwnerWithBusiness(BusinessTypeEnum.RETAIL), 'PICKER');
    expect((await request(app).get('/api/billing').set('authorization', `Bearer ${session.token}`)).body.canAddInventories).toBe(false);
    expect((await post(session.token, '/api/businesses', { name: 'Mine', type: 'CAFE' })).status).toBe(403);
    expect((await post(session.token, '/api/businesses/batch', { inventories: [{ name: 'Mine', type: 'CAFE' }] })).status).toBe(403);
    expect((await post(session.token, '/api/billing/trial', choice)).status).toBe(403);
    expect((await post(session.token, '/api/billing/checkout', choice)).status).toBe(403);
  });

  it('stays open to someone who chose a plan before joining another team', async () => {
    const owner = await OwnerWithBusiness(BusinessTypeEnum.RETAIL);
    const other = await SignUp();
    expect((await post(other.token, '/api/billing/trial', choice)).status).toBe(200);
    const invite = await owner.api.post('/invites', { role: 'PICKER' });
    await post(other.token, `/api/invites/${invite.body.token}/accept`, {});
    expect((await post(other.token, '/api/businesses', { name: 'Mine', type: 'CAFE' })).status).toBe(201);
  });
});
