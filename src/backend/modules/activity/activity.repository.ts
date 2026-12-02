import { and, desc, eq, ilike, or } from 'drizzle-orm';
import type { PageType } from '@/backend/common/utils/pagination';
import type { Queryable } from '@/backend/db/client';
import { WithPage } from '@/backend/db/paging';
import { accounts, activity, NewestIdFirst, type ActivityRow, type DbDate } from '@/backend/db/schema';
import type { ActivityKindTypeEnum, ActivityRefTypeEnum } from '@/backend/types/activity';

export type InsertActivityType = {
  businessId: string;
  kind: ActivityKindTypeEnum;
  accountId: string | null;
  message: string;
  refType?: ActivityRefTypeEnum | null;
  refId?: string | null;
  meta?: object;
  /** Defaults to now; sample data backdates its history. */
  at?: DbDate;
};

const toRecord = (input: InsertActivityType) => ({
  business_id: input.businessId,
  at: input.at === undefined ? undefined : new Date(input.at),
  kind: input.kind,
  account_id: input.accountId,
  message: input.message,
  ref_type: input.refType ?? null,
  ref_id: input.refId ?? null,
  meta: input.meta ?? {},
});

const COLUMNS = {
  id: activity.id,
  at: activity.at,
  kind: activity.kind,
  account_id: activity.account_id,
  message: activity.message,
  ref_type: activity.ref_type,
  ref_id: activity.ref_id,
  meta: activity.meta,
};

/** Append-only: there is no update or delete here, and the database refuses updates (migration 0001). */
const Insert = async (q: Queryable, input: InsertActivityType): Promise<ActivityRow> => {
  const [row] = await q.insert(activity).values(toRecord(input)).returning(COLUMNS);
  return { ...row, actor_name: null };
};

/** Many entries in one statement, kept in the given order (ids follow it). */
const InsertMany = async (q: Queryable, rows: InsertActivityType[]): Promise<void> => {
  if (rows.length) await q.insert(activity).values(rows.map(toRecord));
};

export type ActivityFiltersType = {
  kind?: ActivityKindTypeEnum;
  accountId?: string;
  search?: string;
  refType?: ActivityRefTypeEnum;
  refId?: string;
  limit: number;
};

/** The filters of the activity log, shared by the list and its count so a page and its total always agree. */
const listWhere = (businessId: string, filters: ActivityFiltersType) => {
  const search = filters.search ? `%${filters.search}%` : undefined;
  return and(
    eq(activity.business_id, businessId),
    filters.kind ? eq(activity.kind, filters.kind) : undefined,
    filters.accountId ? eq(activity.account_id, filters.accountId) : undefined,
    filters.refType ? eq(activity.ref_type, filters.refType) : undefined,
    filters.refId ? eq(activity.ref_id, filters.refId) : undefined,
    search ? or(ilike(activity.message, search), ilike(activity.ref_id, search)) : undefined,
  );
};

const List = (q: Queryable, businessId: string, filters: ActivityFiltersType, page?: PageType): Promise<ActivityRow[]> => {
  const query = q
    .select({ ...COLUMNS, actor_name: accounts.name })
    .from(activity)
    .leftJoin(accounts, eq(accounts.id, activity.account_id))
    .where(listWhere(businessId, filters))
    .orderBy(desc(activity.at), ...NewestIdFirst(activity.id))
    .limit(filters.limit)
    .$dynamic();
  return WithPage(query, page);
};

const Count = (q: Queryable, businessId: string, filters: ActivityFiltersType): Promise<number> => {
  return q.$count(activity, listWhere(businessId, filters));
};

export const activityRepository = { Insert, InsertMany, List, Count };
