import { and, asc, eq, ilike, isNull, ne, or, sql } from 'drizzle-orm';
import type { PageType } from '@/backend/common/utils/pagination';
import type { Queryable } from '@/backend/db/client';
import { WithPage } from '@/backend/db/paging';
import { deliveries, items, suppliers, type SupplierRow } from '@/backend/db/schema';
import { DeliveryStatusTypeEnum } from '@/backend/types/delivery';

export type SupplierListRow = Omit<SupplierRow, 'deleted_at'> & { item_count: number; open_deliveries: number };

export type SupplierWriteType = { name: string; contact: string; email: string; phone: string; leadDays: number };

const selectWithCounts = (q: Queryable) =>
  q
    .select({
      id: suppliers.id,
      business_id: suppliers.business_id,
      name: suppliers.name,
      contact: suppliers.contact,
      email: suppliers.email,
      phone: suppliers.phone,
      lead_days: suppliers.lead_days,
      created_at: suppliers.created_at,
      item_count: q.$count(items, and(eq(items.supplier_id, suppliers.id), isNull(items.archived_at))),
      open_deliveries: q.$count(
        deliveries,
        and(eq(deliveries.supplier_id, suppliers.id), ne(deliveries.status, DeliveryStatusTypeEnum.RECEIVED), isNull(deliveries.deleted_at)),
      ),
    })
    .from(suppliers);

/** The filters of the supplier list, shared by the list and its count so a page and its total always agree. */
const listWhere = (businessId: string, search?: string) => {
  const like = search ? `%${search}%` : undefined;
  return and(
    eq(suppliers.business_id, businessId),
    isNull(suppliers.deleted_at),
    like ? or(ilike(suppliers.name, like), ilike(suppliers.contact, like), ilike(suppliers.email, like)) : undefined,
  );
};

const List = (q: Queryable, businessId: string, search?: string, page?: PageType): Promise<SupplierListRow[]> => {
  return WithPage(selectWithCounts(q).where(listWhere(businessId, search)).orderBy(asc(suppliers.name)).$dynamic(), page);
};

const Count = (q: Queryable, businessId: string, search?: string): Promise<number> => {
  return q.$count(suppliers, listWhere(businessId, search));
};

const Find = async (q: Queryable, businessId: string, id: string): Promise<SupplierListRow | undefined> => {
  const [row] = await selectWithCounts(q).where(and(eq(suppliers.business_id, businessId), eq(suppliers.id, id), isNull(suppliers.deleted_at)));
  return row;
};

/** Case-insensitive, for CSV imports that name a supplier. */
const FindByName = async (q: Queryable, businessId: string, name: string): Promise<SupplierRow | undefined> => {
  const [row] = await q
    .select()
    .from(suppliers)
    .where(and(eq(suppliers.business_id, businessId), eq(sql`lower(${suppliers.name})`, name.toLowerCase()), isNull(suppliers.deleted_at)));
  return row;
};

const toRecord = (businessId: string, input: SupplierWriteType) => ({
  business_id: businessId,
  name: input.name,
  contact: input.contact,
  email: input.email,
  phone: input.phone,
  lead_days: input.leadDays,
});

const Insert = async (q: Queryable, businessId: string, input: SupplierWriteType): Promise<string> => {
  const [row] = await q.insert(suppliers).values(toRecord(businessId, input)).returning({ id: suppliers.id });
  return row.id;
};

const InsertMany = async (q: Queryable, businessId: string, rows: SupplierWriteType[]): Promise<{ id: string; name: string }[]> => {
  if (!rows.length) return [];
  return q.insert(suppliers).values(rows.map((r) => toRecord(businessId, r))).returning({ id: suppliers.id, name: suppliers.name });
};

const Update = async (q: Queryable, id: string, input: SupplierWriteType): Promise<void> => {
  await q
    .update(suppliers)
    .set({ name: input.name, contact: input.contact, email: input.email, phone: input.phone, lead_days: input.leadDays })
    .where(eq(suppliers.id, id));
};

/** Marks the supplier deleted (kept in the database); its items lose the link, as they did when it was removed. */
const Delete = async (q: Queryable, id: string): Promise<void> => {
  await q.update(items).set({ supplier_id: null }).where(eq(items.supplier_id, id));
  await q.update(suppliers).set({ deleted_at: new Date() }).where(eq(suppliers.id, id));
};

export const suppliersRepository = { List, Count, Find, FindByName, Insert, InsertMany, Update, Delete };
