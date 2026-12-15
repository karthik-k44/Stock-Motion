# StockMotion

Inventory and orders for any small business, with a live 3D world of the business. An owner signs up, picks what kind of business they run, and the whole app adapts to it: its words, its order flow, its storage, and the 3D world.

| Business type | Stock | Sells | Order flow | Storage | 3D world |
| --- | --- | --- | --- | --- | --- |
| Retail / e-commerce warehouse | Products | Products and bundles | New → Picking → Packed → Shipped | Aisles × shelves × bins | Warehouse with racks, Dock 1 truck, packing bench, outbound van |
| Café / restaurant | Ingredients & stock (g, ml, ea) | Menu items made from recipes | New → Preparing → Served | Dry store, fridge, freezer, bar, front counter | Café with counter, coffee machine, till, storage and tables |
| Trades / agency | Materials | Job kits and labour / fees | Quoted → Scheduled → In progress → Done | Depot shelves, vans, site store | Depot, two vans on the road, job-site houses |

## What it does

- **Accounts and teams.** Owners sign up, and one account can own or join several businesses. Owners invite staff with one-time links and a role from the template (Picker, Barista, Technician …). Each role sees only the tabs its job needs (see Roles and tabs).
- **Items of three kinds.**
  - Stock items are counted on a shelf.
  - Made items are built from stock items: menu recipes, job kits, bundles. The app shows how many can be made right now.
  - Services (labour, call-out fee) are sold but never stocked.
- **Orders follow the business's flow.** Entering a reserving stage checks that stock is available and reserves it. Work stages take stock line by line, or all at once (a ticket is served). Closing counts the order towards revenue. Selling a made item uses up its components.
- **Deliveries.** Book incoming stock from suppliers, or let *Reorder low stock* book one delivery per supplier. Mark it on the way or arrived, then count it in.
- **Also:** customers (with spend and order history), suppliers, storage locations, categories, CSV import with a per-row preview, and an activity log of who did what.
- **Optimistic updates.** Stock adjustments, moves, order stage changes, receiving, and edits to items, customers and suppliers show at once. If the server refuses, the screen rolls back and a toast says why.
- **Live everywhere.** Changes reach every open tab of the same business over socket.io.
- **Live world.** An isometric drawing of the business made only from its own records: racks coloured bin by bin, trucks at the dock doors or on the road, orders on the packing bench, one person per team member. Every label is live; click anything (or any tracker row) for its details. The tracker tabs — deliveries, orders, stock alerts — each bring their own pins and highlights. Zoom, pan and turn the view in quarter turns.
- **Marketing pages:** the front page at `/` (pitch, the stock sketch, use cases), plus `/features`, `/how-it-works` (setting up, the daily loop, each business type), `/pricing` (Starter ₹299, Pro ₹699 per inventory a month, yearly with two months free, Scale by contact — see Billing) and `/faq`. Each page opens on a bento hero animated with GSAP; on the front page a hand-drawn sketch of stock moving through a business follows it, inked in with rough.js as it scrolls into view. The footer sets the wordmark behind a rendered skyline of factories and warehouses. Logo files are in `public/brand`. Style: `docs/design/style-reference.md`.

## Run it

Requires Node 20.19+ or 22.13+ (tested on Node 24).

```bash
git clone https://github.com/karthik-k44/Stock-Motion.git
cd Stock-Motion
npm install
cp .env.example .env # optional: the defaults work as they are
npm run dev          # http://localhost:3000, API + frontend (Vite HMR) on one port
```

No database to install: with `DATABASE_URL` empty, the app runs its own embedded Postgres and applies the migrations on start.

To look around without setting anything up, sign in to the shared **demo account** — it is on the login page too, with a one-click button:

```
sampledata@gmail.com / sampledata123
```

It holds one sample business of each type and is the only account with sample data: every other account starts empty. It is created on its first sign-in in any environment, anyone can change it, and a sign-in after a day reloads it fresh.

Or create your own account at `/signup`.

### Settings

Settings are read from `.env` in the project root (git-ignored). `.env.example` lists every one with a safe default: copy it to `.env` and change what you need. Real environment variables override it.

```
# Leave empty to use the embedded Postgres (PGlite) in .data/pglite instead
DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/stockmotion
PGLITE_DIR=.data/pglite     # or :memory: for a database that starts empty and is gone on exit
DB_POOL_SIZE=10            # PostgreSQL connections per server instance (keep it small on Vercel)
PORT=3000
LOG_LEVEL=info              # debug | info | warn | error
JWT_SECRET=                 # 32+ characters; required in production, random per run in development
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_DAYS=30
TRUST_PROXY=loopback        # "1" behind one load balancer (most hosts), "true", or a list of addresses
SHUTDOWN_TIMEOUT_MS=10000   # grace period for open requests on SIGTERM
RAZORPAY_KEY_ID=            # rzp_test_… — empty: billing runs in manual mode outside production
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=    # the secret set on the Razorpay webhook (deployed sites)
```

- **Your local PostgreSQL:** the database is created on first start and migrations run automatically (Drizzle, recorded in `drizzle.__drizzle_migrations`). A database made by an earlier version is adopted: its data is kept and its ids renamed (see Structure).
- **No database install:** leave `DATABASE_URL` empty and an embedded Postgres is stored in `.data/pglite`.

Sessions use a short-lived access token held in memory, plus a rotating, httpOnly refresh cookie. Replaying an already-used refresh token ends every session of that account.

| Script | What it does |
| --- | --- |
| `npm run dev` | API + Vite dev server with HMR on `PORT` (default 3000) |
| `npm run build` | Typecheck every project and build the frontend to `dist/` |
| `npm run build:server` | Compile the backend to `build/server/server.mjs` |
| `npm start` | Production server (after both builds): serves `dist/` and the API with plain `node` (needs `JWT_SECRET`) |
| `npm test` | Backend integration tests (in-memory Postgres, one file at a time). Set `TEST_DATABASE_URL` to run them against a real PostgreSQL database whose name contains `test` — it is emptied |
| `npm run test:e2e` | Build, then drive the real app in Chrome with Playwright (`e2e/`). Uses a fresh in-memory database, never the one in `.env` |
| `npm run lint` | ESLint: import cycles, frontend/backend boundary, hook rules |
| `npm run typecheck` | `tsc -b --noEmit` |
| `npm run vercel-build` | Vercel's build: frontend, migrations, and the backend bundled as one function in `.vercel/output` (needs `DATABASE_URL`) |
| `npm run db:migrate` | Apply pending migrations (the server also does this on start) |
| `npm run db:generate -- --name <change>` | Write a migration from changes to `src/backend/db/schema/` (drizzle-kit) |

## Roles and tabs

**Postman:** import `docs/postman/StockMotion.postman_collection.json` for every API request, in folders by area. Start with Auth > Register; the token and ids are saved for the requests after it. `npm test` runs the whole collection and fails if a route is missing from it.

Each role opens only its own tabs, listed most important first. Staff start on the first one; an address outside their tabs sends them back to it.

| Business | Role | Tabs |
| --- | --- | --- |
| All | Owner | Everything |
| All | Manager | Live world, activity history, items, locations, orders, customers, deliveries, suppliers |
| Retail | Picker | Orders, items, locations |
| Retail | Packer | Orders, items |
| Retail | Receiving lead | Deliveries, items, locations, suppliers |
| Retail | Forklift operator | Locations, items, deliveries |
| Café | Barista | Orders, items |
| Café | Chef | Orders, items, locations, deliveries |
| Café | Server | Orders, customers |
| Trades | Technician | Orders, customers, items, locations |
| Trades | Apprentice | Orders, items |

- **Owners only:** dashboard, team, billing, invoices and settings. Managers see no revenue totals in the live world.
- **Your inventories** is open to everyone, to switch between the inventories they were added to. Employees can't add, rename or delete one.
- **Team members never see plans or payment.** On `/signup` they choose *I'm joining a team* and paste their invite link. An account that already reached `/plans` can use *Joining a team instead?*.
- **To change a role's tabs**, edit `roles` in `src/backend/modules/templates/definitions/`. The menu, the pages and the API all follow that list.

## Billing

Plans are priced **per inventory**: each business an owner runs is one inventory, and an account can own as many as it pays for. Prices are in rupees (`src/backend/modules/billing/plans.ts`); a year costs ten months, so two are free:

| Plan | Per inventory, monthly | Per inventory, yearly | People per inventory | Reorder low stock in one go |
| --- | --- | --- | --- | --- |
| Free trial (14 days) | — | — | 10 | ✓ |
| Starter | ₹299 | ₹2,990 | 1 | — |
| Pro | ₹699 | ₹6,990 | 10 | ✓ |
| Scale | agreed in person | | unlimited (and unlimited inventories) | ✓ |

- **Getting started:** sign-up leads to `/plans` — choose a plan, monthly or yearly, and how many inventories (the total updates live). Then either **Continue to payment** (`/checkout`) or **Start 14-day free trial**. Either way, `/onboarding` then asks for the kind and name of one or more inventories, up to the number chosen; the rest can be set up any time from **Your inventories**. Setup can also wait: the dashboard opens without an inventory and offers it.
- **The free trial** covers as many inventories as were chosen, with Pro's features. The Billing page shows the next bill: the chosen plan × that many inventories, from the day the trial ends. Paying during the trial doesn't cut it short — the paid period starts when it ends.
- **The payment page** (`/checkout`) confirms the order, takes the name and mobile number, and asks how to pay (UPI, card, net banking, wallet). Razorpay Checkout then opens on that method with the details filled in; card numbers, UPI PINs and bank logins are typed into Razorpay's window only.
- **When a plan ends** (trial over, payments stopped) the owner's inventories become read-only for the whole team: everything stays visible, nothing can change, nothing is deleted. Choosing a plan unlocks them at once.
- **Two ways to take payment**, set by `RAZORPAY_BILLING_MODE`:
  - `ORDERS` (default): each payment is a one-time order for a month or a year. Nothing renews by itself; the owner pays again before it ends, and paying early for the same plan adds the next period on top.
  - `SUBSCRIPTIONS`: Razorpay renews monthly or yearly by itself (quantity = inventories). Needs **Subscriptions** enabled on the Razorpay account; until then the Plans API answers 401 and checkout says so.
- **Webhooks** (`order.paid`, `subscription.*`) arrive at `/api/billing/webhook`. In the Razorpay Dashboard (Settings → Webhooks) add `https://<your-site>/api/billing/webhook` with a secret of your choice and set the same secret as `RAZORPAY_WEBHOOK_SECRET`. Locally there are no webhooks: **Refresh from Razorpay** on the Billing page fetches the latest instead.
- **Test mode:** with `rzp_test_` keys no real money moves; the payment page says so. Use the UPI ID `success@razorpay`, or any bank and **Success**.
- **Without Razorpay keys**, outside production, paying switches the plan at once (manual mode) so everything works offline.
- **Scale, or a plan by hand:** `npm run billing:grant -- owner@example.com SCALE` (add a number of months for an end date).

## Deploy

Production runs one Node process that serves the API, the realtime socket and the built frontend. Any host that runs a Docker image or Node 20.19+ works (Render, Railway, Fly.io, a VPS …).

**With Docker**

```bash
docker build -t stockmotion .
docker run -p 3000:3000   -e JWT_SECRET="$(openssl rand -hex 48)"   -e DATABASE_URL="postgres://user:pass@host:5432/stockmotion"   -e TRUST_PROXY=1   stockmotion
```

Leave `DATABASE_URL` empty to use the embedded Postgres instead, and mount a volume at `/app/.data` to keep it. The image has a health check on `/api/system/health` and stops gracefully on SIGTERM.

**Without Docker:** `npm ci && npm run build && npm run build:server && npm start` with the same environment variables (`.env.example` lists them all).

**On Render** (recommended)

`render.yaml` describes one always-on service that serves the frontend, the API and the live-update socket from a single address.

1. Copy your database's **pooled** connection string. For Supabase: **Connect → Direct → Transaction pooler**, then add `?sslmode=no-verify`. Render has no IPv6, so it can't use the direct `db.….supabase.co` address, and its disk is wiped on every restart, so the server refuses to start without `DATABASE_URL`.
2. In Render: **New → Blueprint**, pick this repository and branch, paste the string when it asks for `DATABASE_URL`, and apply. `JWT_SECRET` is generated for you.
3. When the deploy is live, open `https://<your-service>.onrender.com/api/system/health` — it should answer `{"ok":true}`.

The Blueprint uses the Free plan in Singapore, the closest region to a Mumbai database; a service's region can't be changed later. Free services sleep after 15 idle minutes and take about a minute to wake, with Render showing a loading page meanwhile. A paid plan stays on.

**On Vercel** (not working yet)

The function fails to start on a real Vercel deployment: every `/api` request hangs for 60 seconds and ends in `INTERNAL_FUNCTION_INVOCATION_FAILED`. The cause wasn't confirmed, so use Render unless you're debugging this. The setup, for reference:

1. Create a PostgreSQL database (Neon or Supabase, e.g. from Vercel's Marketplace) and copy its **pooled** connection string. Vercel can't keep the embedded database.
2. Import the repository in Vercel. `vercel.json` already sets the build (`npm run vercel-build`); leave the framework preset as "Other".
3. Add environment variables: `DATABASE_URL` (pooled), `JWT_SECRET` (32+ characters) and `DB_POOL_SIZE=3`. Don't set `NODE_ENV` — the build sets it on the function, and setting it project-wide makes the install skip the build tools. Give Preview deployments their own database (e.g. a Neon branch): every build runs the migrations against its `DATABASE_URL`.
4. Deploy, then open `https://<your-domain>/api/system/health` — it should answer `{"ok":true}`.

The build runs the migrations, puts the frontend on Vercel's CDN and bundles the backend (`src/backend/server.ts`, which skips the start-up work Vercel does itself) into one function that serves `/api/*`, including the live-update socket at `/api/socket.io`. Compared with one long-running server:
- **Live updates** reach the people connected to the same function instance. At low traffic that is everyone; once Vercel runs several instances, changes need a shared Redis channel (the Socket.IO Redis adapter) to reach all of them — not included yet. Live sockets also close at the function's time limit (300 s) and the app reconnects on its own. WebSockets need Fluid compute, on by default for projects created since April 2025.
- **Rate limits** are counted per instance.

Checklist:
- Serve over **HTTPS** (the refresh cookie is `Secure` in production and HSTS is on).
- Set a strong `JWT_SECRET` (32+ characters) — the server refuses to start without one.
- Behind a load balancer, set `TRUST_PROXY` so rate limits see real client addresses.
- Use a managed Postgres for anything beyond one instance; migrations run on start.
- What production adds: a strict Content-Security-Policy and security headers (helmet), Brotli/gzip compression, year-long caching for hashed assets and `no-cache` for the app shell.

## Stock model

- **On hand:** physically there, in the item's unit (whole numbers: g, ml, ea …).
- **Reserved:** open quantity on orders in a reserving stage. A made item reserves its components.
- **Available:** on hand − reserved. For a made item, how many can be made from available components.
- **Incoming:** expected on deliveries not yet received.
- **Status:** *Out* when nothing is on hand (or nothing can be made), *Low* when available ≤ reorder level.

All of these are derived in one place, the `item_views` SQL view (`src/backend/db/migrations/sql/initial-schema.sql`).

## Database schema and migrations

- **Migrations:** `src/backend/db/migrations/*.sql`, numbered in order. They run when the server starts, or with `npm run db:migrate`.
- **Schema in code:** `src/backend/db/schema/`, one file per area.

| Area | Tables |
| --- | --- |
| Accounts and teams | `accounts`, `refresh_tokens`, `businesses`, `memberships`, `invites` |
| Catalogue | `items`, `item_components`, `categories`, `locations`, `suppliers`, `customers` |
| Orders and deliveries | `orders`, `order_lines`, `deliveries`, `delivery_lines` |
| History (append-only) | `movements` (stock ledger), `activity` |
| Billing | `subscriptions`, `razorpay_plans`, `billing_events`, `invoices` |
| System | `rate_limits` |

## Transactions and concurrent orders

Every change to an order runs in one database transaction (`mutate` in `src/backend/modules/orders/orders.service.ts`). The order, its lines, the stock, the stock ledger and the activity entry are saved together, or, if anything fails, not at all. Other users are told about the change only after it is committed.

**When stock is reserved.** Creating an order does not touch stock. Stock is checked and reserved when the order enters a reserving stage (Picking for a warehouse), and leaves the shelf as lines are picked. Reserved stock is worked out from the open orders in that stage, so cancelling an order releases it at once.

**Two orders for the last unit**, both moved to Picking at the same moment:

1. Each transaction locks its own order row (`SELECT … FOR UPDATE`).
2. Each then locks the stock rows it needs. The first gets the lock; the second waits.
3. The first sees 1 available, reserves it and commits.
4. The second gets the lock, reads the stock again, sees 0 available and is rolled back. The API answers `409` and names what is short.

**Other cases**

| Risk | What prevents it |
| --- | --- |
| Two orders that share several items block each other (deadlock) | Stock rows are always locked in id order |
| A double click, or two people, move one order twice | The order row is locked, and the request names the stage it expects (`to`); the second gets `409` |
| Two new orders get the same number | The business row is locked while the next number is chosen |
| A delivery is received twice | The delivery row is locked; the second request gets `409` |
| A stock count overwrites a newer change | The count sends the quantity it started from (`expectedOnHand`); a mismatch gets `409` |
| A bug takes stock below zero | `CHECK (on_hand >= 0)` in the database refuses it |

`src/backend/tests/security.test.ts` sends these requests at the same time and checks that one succeeds and the other is refused. The embedded Postgres runs one transaction at a time, so set `TEST_DATABASE_URL` to test the row locks on a real PostgreSQL server.

## Security and data integrity

- **Tenancy.** Every business route checks membership in the database on each request (not from the token); non-members get 404. Realtime rooms are joined the same way, and removing someone from a team cuts their open tabs off at once.
- **Roles.** The API refuses data outside a role's tabs (`RequireTab`), not just the menu. Owners manage the team and settings, and an owner can’t be removed until their role is changed (there is always at least one). Managers run the catalogue and imports, book deliveries and cancel orders; staff do the work their tabs cover.
- **Stock under concurrency.** Order, item and delivery rows are locked (`SELECT … FOR UPDATE`, in id order) for every change, so two people can’t reserve the same last unit, close an order twice or receive a delivery twice. `CHECK` constraints keep on-hand and line quantities from going negative.
- **Stale writes.** A stock count is refused if the count changed since the person started it. Receiving more than a delivery expected takes a manager.
- **History.** The activity log and stock ledger are append-only: the API has no way to edit them and a database trigger refuses updates.
- **Sessions.** Short-lived access tokens; rotating, single-use refresh tokens — replaying one ends every session of the account. Credential and invite endpoints are rate-limited, counted in the database so the limit holds across every server instance. A realtime socket is closed when its access token expires, and the client renews it and reconnects.

`src/backend/tests/security.test.ts` and `role-tabs.test.ts` check these.

## Structure

See `docs/STRUCTURE.md`:
- **Backend** (`src/backend`): Express + PostgreSQL through Drizzle ORM, one folder per domain module. Database access lives only in each module's `*.repository.ts`, through Drizzle's query builder — no hand-written SQL queries.
- **Ids** are a readable prefix and a number from 100000: `ACID100000` is the first account, then `BSID` businesses, `ITID` items, `ORID` orders, `DLID` deliveries, `CSID` customers, `SPID` suppliers, `INID` invites, `MVID` stock movements and `ATID` activity (`src/backend/db/schema/ids.ts`). The database assigns them from one sequence per table.
- **Frontend** (`src/frontend`): React 19 + Vite + React Query, one folder per feature, each with a single service object. Business templates live in `src/backend/modules/templates`; the frontend reads them from the API.

## Credits

3D icons on the landing page: [3dicons](https://github.com/realvjy/3dicons) by realvjy, CC0. Font: Inter (SIL Open Font License), self-hosted via Fontsource. Data access: [Drizzle ORM](https://orm.drizzle.team) (Apache-2.0). Animation: [GSAP](https://gsap.com) (free under its standard license).
