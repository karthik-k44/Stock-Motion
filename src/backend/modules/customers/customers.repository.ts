import { and, asc, eq, ilike, isNotNull, isNull, max, or, sql } from 'drizzle-orm';
import type { PageType } from '@/backend/common/utils/pagination';
import type { Queryable } from '@/backend/db/client';
import { WithPage } from '@/backend/db/paging';
import { customers, orderLines, orders, type CustomerRow, type DbDate, type DbNumeric } from '@/backend/db/schema';

export type CustomerListRow = Omit<CustomerRow, 'deleted_at'> & {
  order_count: number;
  open_orders: number;
  total_spent: DbNumeric;
  last_order_at: DbDate | null;
};

export type CustomerWriteType = { name: string; email: string; phone: string; address: string; notes: string };

export type CustomerInsertType = CustomerWriteType & { createdAt?: DbDate };

/** Customers with their order stats. Spend counts closed, non-cancelled orders. */
const selectWithStats = (q: Queryable) => {
  const totals = q
    .select({ order_id: orderLines.order_id, total: sql<string>`sum(${orderLines.qty} * ${orderLines.unit_price})`.as('total') })
    .from(orderLines)
    .groupBy(orderLines.order_id)
    .as('totals');
  const stats = q
    .select({
      customer_id: orders.customer_id,
      order_count: sql<number>`count(*) filter (where not ${orders.cancelled})`.as('order_count'),
      open_orders: sql<number>`count(*) filter (where not ${orders.closed})`.as('open_orders'),
      total_spent: sql<string>`sum(${totals.total}) filter (where ${orders.closed} and not ${orders.cancelled})`.as('total_spent'),
      last_order_at: max(orders.created_at).as('last_order_at'),
    })
    .from(orders)
    .innerJoin(totals, eq(totals.order_id, orders.id))
    .where(and(isNotNull(orders.customer_id), isNull(orders.deleted_at)))
    .groupBy(orders.customer_id)
    .as('stats');
  const row = {
    id: customers.id,
    business_id: customers.business_id,
    name: customers.name,
    email: customers.email,
    phone: customers.phone,
    address: customers.address,
    notes: customers.notes,
    created_at: customers.created_at,
    order_count: sql<number>`coalesce(${stats.order_count}, 0)`.mapWith(Number),
    open_orders: sql<number>`coalesce(${stats.open_orders}, 0)`.mapWith(Number),
    total_spent: sql<number>`coalesce(${stats.total_spent}, 0)`.mapWith(Number),
    last_order_at: sql<Date | null>`${stats.last_order_at}`.mapWith(orders.created_at),
  };
  return { query: q.select(row).from(customers).leftJoin(stats, eq(stats.customer_id, customers.id)), stats };
};

/** The filters of the customer list, shared by the list and its count so a page and its total always agree. */
const listWhere = (businessId: string, search?: string) => {
  const like = search ? `%${search}%` : undefined;
  return and(
    eq(customers.business_id, businessId),
    isNull(customers.deleted_at),
    like ? or(ilike(customers.name, like), ilike(customers.email, like), ilike(customers.phone, like)) : undefined,
  );
};

/** One page when `page` is given, else every customer. The id last keeps pages deterministic (names repeat). */
const List = (q: Queryable, businessId: string, search?: string, page?: PageType): Promise<CustomerListRow[]> => {
  const { query, stats } = selectWithStats(q);
  const listed = query
    .where(listWhere(businessId, search))
    .orderBy(sql`${stats.last_order_at} desc nulls last`, asc(customers.name), asc(customers.id))
    .$dynamic();
  return WithPage(listed, page);
};

const Count = (q: Queryable, businessId: string, search?: string): Promise<number> => {
  return q.$count(customers, listWhere(businessId, search));
};

const Find = async (q: Queryable, businessId: string, id: string): Promise<CustomerListRow | undefined> => {
  const [row] = await selectWithStats(q).query.where(and(eq(customers.business_id, businessId), eq(customers.id, id), isNull(customers.deleted_at)));
  return row;
};

const toRecord = (businessId: string, input: CustomerInsertType) => ({
  business_id: businessId,
  name: input.name,
  email: input.email,
  phone: input.phone,
  address: input.address,
  notes: input.notes,
  created_at: input.createdAt === undefined ? undefined : new Date(input.createdAt),
});

const Insert = async (q: Queryable, businessId: string, input: CustomerInsertType): Promise<string> => {
  const [row] = await q.insert(customers).values(toRecord(businessId, input)).returning({ id: customers.id });
  return row.id;
};

const InsertMany = async (q: Queryable, businessId: string, rows: CustomerInsertType[]): Promise<{ id: string; name: string }[]> => {
  if (!rows.length) return [];
  return q.insert(customers).values(rows.map((r) => toRecord(businessId, r))).returning({ id: customers.id, name: customers.name });
};

const Update = async (q: Queryable, id: string, input: CustomerWriteType): Promise<void> => {
  await q
    .update(customers)
    .set({ name: input.name, email: input.email, phone: input.phone, address: input.address, notes: input.notes })
    .where(eq(customers.id, id));
};

/** Marks the customer deleted: hidden everywhere, kept in the database (their past orders keep their name). */
const Delete = async (q: Queryable, id: string): Promise<void> => {
  await q.update(customers).set({ deleted_at: new Date() }).where(eq(customers.id, id));
};

export const customersRepository = { List, Count, Find, Insert, InsertMany, Update, Delete };
