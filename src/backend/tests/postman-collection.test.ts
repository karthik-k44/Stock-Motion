import { createHmac, randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CloseDb } from '@/backend/db/client';
import { app, ResetDatabase, SetupDatabase } from './helpers';

beforeAll(async () => {
  await SetupDatabase();
  await ResetDatabase();
});
afterAll(CloseDb);

type KeyValueType = { key: string; value: string };
type AuthType = { type: string; bearer?: KeyValueType[] };
type ItemType = {
  name: string;
  item?: ItemType[];
  event?: { listen: string; script: { exec: string[] } }[];
  request?: { method: string; auth?: AuthType; header: KeyValueType[]; body?: { raw: string }; url: { raw: string } };
};
type CollectionType = { item: ItemType[]; variable: KeyValueType[]; auth: AuthType };

const collection = JSON.parse(readFileSync('docs/postman/StockMotion.postman_collection.json', 'utf8')) as CollectionType;

const Flatten = (items: ItemType[], path = ''): (ItemType & { path: string })[] =>
  items.flatMap((i) => (i.item ? Flatten(i.item, `${path}${i.name} > `) : [{ ...i, path: path + i.name }]));

describe('the Postman collection', () => {
  it('has every route of the API', () => {
    const routes = readdirSync('src/backend/modules', { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.routes.ts'))
      .flatMap((file) => readFileSync(`src/backend/modules/${file}`, 'utf8').match(/^\w+Routes\.(get|post|put|patch|delete)\(/gm) ?? []);
    const requests = new Set(Flatten(collection.item).map((i) => `${i.request?.method} ${i.request?.url.raw.split('?')[0]}`.replace('{{bundleSku}}', '{{sku}}')));
    expect(requests.size).toBe(routes.length);
  });

  it('runs from top to bottom, with every request answering as expected', async () => {
    const vars = new Map(collection.variable.map((v) => [v.key, v.value]));
    const fill = (text: string) => text.replace(/\{\{(\$?\w+)\}\}/g, (_, key: string) => (key === '$guid' ? randomUUID() : (vars.get(key) ?? '')));
    const agent = request.agent(app);
    const CryptoJS = { HmacSHA256: (text: string, key: string) => createHmac('sha256', key).update(text).digest('hex') };

    for (const { path, request: req, event = [] } of Flatten(collection.item)) {
      if (!req) throw new Error(`${path} has no request`);
      const run = (listen: string, response?: request.Response) => {
        const pm = {
          test: (_name: string, check: () => void) => check(),
          expect: (code: number) => ({ to: { be: { oneOf: (codes: number[]) => expect(codes, `${path}: ${JSON.stringify(response?.body)}`).toContain(code) } } }),
          response: { code: response?.status, json: () => response?.body as unknown },
          request: { body: req.body },
          collectionVariables: { get: (k: string) => vars.get(k), set: (k: string, v: string) => vars.set(k, v) },
        };
        for (const e of event.filter((x) => x.listen === listen)) new Function('pm', 'CryptoJS', e.script.exec.join('\n'))(pm, CryptoJS);
      };
      run('prerequest');
      const call = agent[req.method.toLowerCase() as 'get'](fill(req.url.raw.replace('{{baseUrl}}', '')));
      for (const h of req.header) void call.set(h.key, fill(h.value));
      const token = (req.auth ?? collection.auth).bearer?.[0].value;
      if (token) void call.set('authorization', `Bearer ${fill(token)}`);
      run('test', await call.send(req.body && fill(req.body.raw)));
    }
  });
});
