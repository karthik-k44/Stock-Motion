import { and, asc, eq, getTableColumns, inArray, isNull } from 'drizzle-orm';
import type { PageType } from '@/backend/common/utils/pagination';
import type { Queryable } from '@/backend/db/client';
import { WithPage } from '@/backend/db/paging';
import {
  accounts,
  activity,
  businesses,
  categories,
  customers,
  deliveries,
  deliveryLines,
  itemComponents,
  items,
  locations,
  memberships,
  movements,
  orderLines,
  orders,
  suppliers,
  type BusinessRow,
  type MembershipRow,
} from '@/backend/db/schema';
import type { BusinessTypeEnum } from '@/backend/types/template';

export type BusinessWithRoleRow = BusinessRow & { role: string };
export type MemberRow = MembershipRow & { name: string; email: string };

const withRole = (q: Queryable, accountId: string) =>
  q
    .select({ ...getTableColumns(businesses), role: memberships.role })
    .from(businesses)
    .innerJoin(memberships, and(eq(memberships.business_id, businesses.id), eq(memberships.account_id, accountId)))
    .where(isNull(businesses.deleted_at))
    .$dynamic();

const members = (q: Queryable) =>
  q
    .select({ ...getTableColumns(memberships), name: accounts.name, email: accounts.email })
    .from(memberships)
    .innerJoin(accounts, eq(accounts.id, memberships.account_id));

const ListForAccount = (q: Queryable, accountId: string, page?: PageType): Promise<BusinessWithRoleRow[]> => {
  return WithPage(withRole(q, accountId).orderBy(asc(memberships.created_at), asc(businesses.id)).$dynamic(), page);
};

const CountForAccount = (q: Queryable, accountId: string): Promise<number> =>
  q.$count(
    memberships,
    and(eq(memberships.account_id, accountId), inArray(memberships.business_id, q.select({ id: businesses.id }).from(businesses).where(isNull(businesses.deleted_at)))),
  );

const FindForAccount = async (q: Queryable, businessId: string, accountId: string): Promise<BusinessWithRoleRow | undefined> => {
  const [row] = await withRole(q, accountId).where(and(isNull(businesses.deleted_at), eq(businesses.id, businessId)));
  return row;
};

const Find = async (q: Queryable, businessId: string): Promise<BusinessRow | undefined> => {
  const [row] = await q.select().from(businesses).where(and(eq(businesses.id, businessId), isNull(businesses.deleted_at)));
  return row;
};

const Lock = async (q: Queryable, businessId: string): Promise<BusinessRow | undefined> => {
  const [row] = await q.select().from(businesses).where(and(eq(businesses.id, businessId), isNull(businesses.deleted_at))).for('update');
  return row;
};

const ListCreatedBy = (q: Queryable, accountId: string): Promise<BusinessRow[]> => {
  return q.select().from(businesses).where(eq(businesses.created_by, accountId)).orderBy(asc(businesses.created_at));
};

const Insert = async (q: Queryable, input: { name: string; type: BusinessTypeEnum; currency: string; createdBy: string }): Promise<BusinessRow> => {
  const [row] = await q
    .insert(businesses)
    .values({ name: input.name, type: input.type, currency: input.currency, created_by: input.createdBy })
    .returning();
  return row;
};

const Update = async (q: Queryable, businessId: string, input: { name?: string; currency?: string }): Promise<void> => {
  const changes = {
    ...(input.name !== undefined && { name: input.name }),
    ...(input.currency !== undefined && { currency: input.currency }),
  };
  if (Object.keys(changes).length) await q.update(businesses).set(changes).where(eq(businesses.id, businessId));
};

const FindMembership = async (q: Queryable, businessId: string, accountId: string): Promise<{ type: string; role: string } | undefined> => {
  const [row] = await q
    .select({ type: businesses.type, role: memberships.role })
    .from(memberships)
    .innerJoin(businesses, eq(businesses.id, memberships.business_id))
    .where(and(eq(memberships.business_id, businessId), eq(memberships.account_id, accountId), isNull(businesses.deleted_at)));
  return row;
};

const CountMembers = (q: Queryable, businessId: string, role?: string): Promise<number> => {
  return q.$count(memberships, and(eq(memberships.business_id, businessId), role === undefined ? undefined : eq(memberships.role, role)));
};

const InsertMembership = async (q: Queryable, input: { businessId: string; accountId: string; role: string; color: string }): Promise<void> => {
  await q.insert(memberships).values({ business_id: input.businessId, account_id: input.accountId, role: input.role, color: input.color });
};

const ListMembers = (q: Queryable, businessId: string, page?: PageType): Promise<MemberRow[]> => {
  return WithPage(members(q).where(eq(memberships.business_id, businessId)).orderBy(asc(memberships.created_at), asc(memberships.account_id)).$dynamic(), page);
};

const LockMember = async (q: Queryable, businessId: string, accountId: string): Promise<MemberRow | undefined> => {
  const [row] = await members(q)
    .where(and(eq(memberships.business_id, businessId), eq(memberships.account_id, accountId)))
    .for('update', { of: memberships });
  return row;
};

const UpdateMemberRole = async (q: Queryable, businessId: string, accountId: string, role: string): Promise<void> => {
  await q
    .update(memberships)
    .set({ role })
    .where(and(eq(memberships.business_id, businessId), eq(memberships.account_id, accountId)));
};

const DeleteMember = async (q: Queryable, businessId: string, accountId: string): Promise<void> => {
  await q.delete(memberships).where(and(eq(memberships.business_id, businessId), eq(memberships.account_id, accountId)));
};

/**
 * Remove every operational row of a business, children before parents (order and delivery lines point at items
 * without cascading, so a business can't simply be deleted with its rows in it). Keeps the business, team and invites.
 */
const DeleteOperationalData = async (q: Queryable, businessId: string): Promise<void> => {
  const itemIds = q.select({ id: items.id }).from(items).where(eq(items.business_id, businessId));
  const orderIds = q.select({ id: orders.id }).from(orders).where(eq(orders.business_id, businessId));
  const deliveryIds = q.select({ id: deliveries.id }).from(deliveries).where(eq(deliveries.business_id, businessId));
  await q.delete(itemComponents).where(inArray(itemComponents.parent_id, itemIds));
  await q.delete(orderLines).where(inArray(orderLines.order_id, orderIds));
  await q.delete(deliveryLines).where(inArray(deliveryLines.delivery_id, deliveryIds));
  for (const table of [activity, movements, deliveries, orders, items, customers, suppliers, categories, locations]) {
    await q.delete(table).where(eq(table.business_id, businessId));
  }
};

/**
 * Erase a business with everything in it (its team and invites go by cascade). Only the shared demo account's daily
 * reload uses this; anything a person deletes is only marked deleted (SoftClear, SoftDelete).
 */
const Delete = async (q: Queryable, businessId: string): Promise<void> => {
  await DeleteOperationalData(q, businessId);
  await q.delete(businesses).where(eq(businesses.id, businessId));
};

export type ClearedCountsType = { items: number; orders: number; deliveries: number; customers: number; suppliers: number };

/**
 * "Clear all data": every item is archived and every order, delivery, customer and supplier marked deleted at `at`.
 * Nothing is erased — the rows, the activity log, the stock ledger, categories and storage all stay in the database;
 * the app just stops showing them. Returns how many of each were cleared.
 */
const SoftClear = async (q: Queryable, businessId: string, at: Date): Promise<ClearedCountsType> => {
  const live = <T extends typeof orders | typeof deliveries | typeof customers | typeof suppliers>(table: T) =>
    and(eq(table.business_id, businessId), isNull(table.deleted_at));
  const cleared = await q
    .update(items)
    .set({ archived_at: at, location: null })
    .where(and(eq(items.business_id, businessId), isNull(items.archived_at)))
    .returning({ id: items.id });
  const gone = await Promise.all([
    q.update(orders).set({ deleted_at: at }).where(live(orders)).returning({ id: orders.id }),
    q.update(deliveries).set({ deleted_at: at }).where(live(deliveries)).returning({ id: deliveries.id }),
    q.update(customers).set({ deleted_at: at }).where(live(customers)).returning({ id: customers.id }),
    q.update(suppliers).set({ deleted_at: at }).where(live(suppliers)).returning({ id: suppliers.id }),
  ]);
  return { items: cleared.length, orders: gone[0].length, deliveries: gone[1].length, customers: gone[2].length, suppliers: gone[3].length };
};

/** Mark a business deleted: it disappears for its whole team and frees its plan slot, but every row stays in the database. */
const SoftDelete = async (q: Queryable, businessId: string, at: Date): Promise<void> => {
  await q.update(businesses).set({ deleted_at: at }).where(and(eq(businesses.id, businessId), isNull(businesses.deleted_at)));
};

/** Everyone in a business (to cut their open tabs off when it is deleted). */
const ListMemberIds = async (q: Queryable, businessId: string): Promise<string[]> =>
  (await q.select({ id: memberships.account_id }).from(memberships).where(eq(memberships.business_id, businessId))).map((r) => r.id);

export const businessesRepository = {
  ListForAccount,
  CountForAccount,
  FindForAccount,
  Find,
  Lock,
  ListCreatedBy,
  Insert,
  Update,
  FindMembership,
  CountMembers,
  InsertMembership,
  ListMembers,
  LockMember,
  UpdateMemberRole,
  DeleteMember,
  DeleteOperationalData,
  Delete,
  SoftClear,
  SoftDelete,
  ListMemberIds,
};
