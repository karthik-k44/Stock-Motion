import type { PageType } from '@/backend/common/utils/pagination';
import { BadRequest, Conflict, Forbidden, NotFound } from '@/backend/common/errors';
import { RecordActivity } from '@/backend/common/services/audit';
import { ToIso } from '@/backend/common/utils/dates';
import { db, type Queryable } from '@/backend/db/client';
import type { BusinessRow } from '@/backend/db/schema';
import { billingService } from '@/backend/modules/billing/billing.service';
import { ordersRepository } from '@/backend/modules/orders/orders.repository';
import { templatesService } from '@/backend/modules/templates/templates.service';
import { BroadcastChange, RevokeRealtimeAccess, RevokeRealtimeActivity } from '@/backend/realtime/socket';
import type { AccountResponseType } from '@/backend/types/account';
import { ActivityKindTypeEnum } from '@/backend/types/activity';
import {
  BaseRoleTypeEnum,
  type BusinessDetailResponseType,
  type BusinessResponseType,
  type MemberResponseType,
  type ScopeType,
} from '@/backend/types/business';
import { ResourceTypeEnum } from '@/backend/types/dashboard';
import { AppTabEnum, type BusinessTypeEnum } from '@/backend/types/template';
import { SetupBusiness } from './business-setup.service';
import { businessesRepository, type BusinessWithRoleRow } from './businesses.repository';
import type { CreateBusinessesInput, CreateBusinessInput, UpdateBusinessInput, UpdateMemberInput } from './businesses.validators';

/** Avatar / character colours handed out to members in join order. */
const MEMBER_COLORS = ['#2b4c7e', '#e86b2c', '#2f9e6d', '#d9b21c', '#3a7bd5', '#b5487a', '#6b5bd2', '#1f8a8a'];

const toBusiness = (r: BusinessWithRoleRow): BusinessResponseType => ({
  id: r.id,
  name: r.name,
  type: r.type as BusinessTypeEnum,
  currency: r.currency,
  role: r.role,
  createdAt: ToIso(r.created_at),
});

const Initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('') || '?';

const ListMine = async (accountId: string, page?: PageType): Promise<BusinessResponseType[]> => {
  return (await businessesRepository.ListForAccount(db, accountId, page)).map(toBusiness);
};

const CountMine = (accountId: string): Promise<number> => businessesRepository.CountForAccount(db, accountId);

const FindMembership = async (businessId: string, accountId: string, q: Queryable = db) => {
  return (await businessesRepository.FindMembership(q, businessId, accountId)) ?? null;
};

const detail = async (q: Queryable, businessId: string, accountId: string): Promise<BusinessDetailResponseType> => {
  const row = await businessesRepository.FindForAccount(q, businessId, accountId);
  if (!row) throw NotFound('Business', businessId);
  return { ...toBusiness(row), access: await billingService.BusinessAccess(q, businessId, accountId), template: templatesService.Get(row.type) };
};

const AddMember = async (q: Queryable, businessId: string, accountId: string, role: string): Promise<void> => {
  const count = await businessesRepository.CountMembers(q, businessId);
  await businessesRepository.InsertMembership(q, { businessId, accountId, role, color: MEMBER_COLORS[count % MEMBER_COLORS.length] });
};

/** Create a business owned by `accountId`, inside the caller's transaction. */
const CreateIn = async (tx: Queryable, accountId: string, input: CreateBusinessInput): Promise<BusinessRow> => {
  const business = await businessesRepository.Insert(tx, { name: input.name, type: input.type, currency: input.currency, createdBy: accountId });
  await AddMember(tx, business.id, accountId, BaseRoleTypeEnum.OWNER);
  await SetupBusiness(tx, business, accountId);
  return business;
};

const Create = (account: AccountResponseType, input: CreateBusinessInput): Promise<BusinessDetailResponseType> => {
  return db.transaction(async (tx) => {
    await billingService.AssertCanCreateBusiness(tx, account.id);
    return detail(tx, (await CreateIn(tx, account.id, input)).id, account.id);
  });
};

/** Create several inventories in one go; the plan must cover all of them, or none is created. */
const CreateMany = async (account: AccountResponseType, input: CreateBusinessesInput): Promise<BusinessResponseType[]> => {
  await db.transaction(async (tx) => {
    await billingService.AssertCanCreateBusiness(tx, account.id, input.inventories.length);
    for (const inventory of input.inventories) await CreateIn(tx, account.id, { ...inventory, currency: input.currency });
  });
  return ListMine(account.id);
};

const Get = (scope: ScopeType) => detail(db, scope.businessId, scope.actor.id);

const Update = async (scope: ScopeType, input: UpdateBusinessInput): Promise<BusinessDetailResponseType> => {
  await businessesRepository.Update(db, scope.businessId, input);
  BroadcastChange(scope.businessId, [ResourceTypeEnum.BUSINESS, ResourceTypeEnum.DASHBOARD]);
  return Get(scope);
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * Owner only, "Clear all data": every product, order, delivery, customer and supplier is marked deleted — hidden
 * everywhere, but nothing is erased. The team, invites, categories, storage and the history all stay.
 */
const Reset = async (scope: ScopeType): Promise<{ ok: true }> => {
  await db.transaction(async (tx) => {
    const business = await businessesRepository.Lock(tx, scope.businessId);
    if (!business) throw NotFound('Business', scope.businessId);
    const n = await businessesRepository.SoftClear(tx, scope.businessId, new Date());
    const { labels } = scope.template;
    await RecordActivity(tx, scope, {
      kind: ActivityKindTypeEnum.SYSTEM,
      message: `Cleared all data: ${plural(n.items, labels.item.toLowerCase())}, ${plural(n.orders, labels.order.toLowerCase())}, ${n.deliveries} ${n.deliveries === 1 ? 'delivery' : 'deliveries'}, ${plural(n.customers, 'customer')}, ${plural(n.suppliers, 'supplier')} (kept in the records, no longer shown)`,
    });
  });
  BroadcastChange(scope.businessId, Object.values(ResourceTypeEnum));
  return { ok: true };
};

/**
 * Owner only: delete the inventory. It is marked deleted, not erased — it disappears for its whole team (their open
 * tabs are cut off at once) and its plan slot is free again, while every row stays in the database.
 */
const Delete = async (scope: ScopeType): Promise<{ ok: true }> => {
  const members = await db.transaction(async (tx) => {
    const business = await businessesRepository.Lock(tx, scope.businessId);
    if (!business) throw NotFound('Business', scope.businessId);
    await RecordActivity(tx, scope, { kind: ActivityKindTypeEnum.SYSTEM, message: `Deleted the inventory ${business.name}` });
    await businessesRepository.SoftDelete(tx, scope.businessId, new Date());
    return businessesRepository.ListMemberIds(tx, scope.businessId);
  });
  BroadcastChange(scope.businessId, Object.values(ResourceTypeEnum));
  for (const accountId of members) RevokeRealtimeAccess(scope.businessId, accountId);
  return { ok: true };
};

const CountMembers = (scope: ScopeType): Promise<number> => businessesRepository.CountMembers(db, scope.businessId);

const ListMembers = async (scope: ScopeType, page?: PageType): Promise<MemberResponseType[]> => {
  const rows = await businessesRepository.ListMembers(db, scope.businessId, page);
  return rows.map((r) => ({
    accountId: r.account_id,
    name: r.name,
    email: r.email,
    role: r.role,
    color: r.color,
    initials: Initials(r.name),
    joinedAt: ToIso(r.created_at),
  }));
};

const lockMember = async (tx: Queryable, scope: ScopeType, accountId: string) => {
  const member = await businessesRepository.LockMember(tx, scope.businessId, accountId);
  if (!member) throw NotFound('Team member', accountId);
  const owners = await businessesRepository.CountMembers(tx, scope.businessId, BaseRoleTypeEnum.OWNER);
  return { member, owners };
};

const UpdateMember = async (scope: ScopeType, accountId: string, input: UpdateMemberInput): Promise<MemberResponseType[]> => {
  if (!scope.template.roles.some((r) => r.code === input.role)) {
    throw BadRequest(`${input.role} is not a role in a ${scope.template.name.toLowerCase()}`);
  }
  const activity = await db.transaction(async (tx) => {
    const { member, owners } = await lockMember(tx, scope, accountId);
    if (member.role === BaseRoleTypeEnum.OWNER && input.role !== BaseRoleTypeEnum.OWNER && owners === 1) {
      throw Conflict('A business needs at least one owner. Make someone else an owner first');
    }
    await businessesRepository.UpdateMemberRole(tx, scope.businessId, accountId, input.role);
    return RecordActivity(tx, scope, {
      kind: ActivityKindTypeEnum.TEAM,
      message: `${member.name} is now ${templatesService.RoleLabel(scope.template, input.role)}`,
    });
  });
  if (!templatesService.CanOpen(scope.template, input.role, AppTabEnum.ACTIVITY)) RevokeRealtimeActivity(scope.businessId, accountId);
  // BUSINESS makes the member's open browser tabs reload their role.
  BroadcastChange(scope.businessId, [ResourceTypeEnum.MEMBERS, ResourceTypeEnum.ACTIVITY, ResourceTypeEnum.BUSINESS], [activity]);
  return ListMembers(scope);
};

/** Owners can remove anyone who is not an owner; everyone else can only remove themselves (leave). */
const RemoveMember = async (scope: ScopeType, accountId: string): Promise<MemberResponseType[]> => {
  const leaving = accountId === scope.actor.id;
  if (!leaving && scope.actor.role !== BaseRoleTypeEnum.OWNER) throw Forbidden('Only an owner can remove team members');
  const activity = await db.transaction(async (tx) => {
    const { member } = await lockMember(tx, scope, accountId);
    if (member.role === BaseRoleTypeEnum.OWNER) throw Conflict('An owner cannot be removed. Change their role first');
    await businessesRepository.DeleteMember(tx, scope.businessId, accountId);
    await ordersRepository.ClearAssignee(tx, scope.businessId, accountId);
    return RecordActivity(tx, scope, {
      kind: ActivityKindTypeEnum.TEAM,
      message: leaving ? `${member.name} left the team` : `Removed ${member.name} from the team`,
    });
  });
  RevokeRealtimeAccess(scope.businessId, accountId);
  BroadcastChange(scope.businessId, [ResourceTypeEnum.MEMBERS, ResourceTypeEnum.ACTIVITY, ResourceTypeEnum.ORDERS], [activity]);
  return leaving ? [] : ListMembers(scope);
};

export const businessesService = { CreateIn, ListMine, CountMine, FindMembership, AddMember, Create, CreateMany, Get, Update, Reset, Delete, ListMembers, CountMembers, UpdateMember, RemoveMember, Initials };
