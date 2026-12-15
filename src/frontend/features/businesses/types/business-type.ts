import type { BusinessAccessType } from '@/frontend/features/billing/types';
import type { OrderStatusTypeEnum } from '@/frontend/features/orders/types';
import { z } from 'zod';

export const BusinessTypeEnum = {
  RETAIL: 'RETAIL',
  CAFE: 'CAFE',
  TRADES: 'TRADES',
} as const;
export type BusinessTypeEnum = (typeof BusinessTypeEnum)[keyof typeof BusinessTypeEnum];

export const BaseRoleTypeEnum = {
  OWNER: 'OWNER',
  MANAGER: 'MANAGER',
} as const;
export type BaseRoleTypeEnum = (typeof BaseRoleTypeEnum)[keyof typeof BaseRoleTypeEnum];

export const IsManagementRole = (role: string) => role === BaseRoleTypeEnum.OWNER || role === BaseRoleTypeEnum.MANAGER;

export type OrderStageType = {
  status: OrderStatusTypeEnum;
  label: string;
  action: string | null;
  reserves: boolean;
  consumeLines: boolean;
  consumeOnEnter: boolean;
  requiresAllDone: boolean;
  closed: boolean;
};

export type StorageZoneType = { code: string; name: string; levels: number; bins: number; levelLabel: string; binLabel: string };

export type TemplateLabelsType = {
  item: string;
  items: string;
  made: string;
  madePlural: string;
  order: string;
  orders: string;
  customer: string;
  customers: string;
  delivery: string;
  deliveries: string;
  supplier: string;
  suppliers: string;
  location: string;
  locations: string;
  consume: string;
  consumed: string;
  vehicle: string;
};

/** Mirrors the backend enum in types/template.ts. */
export const AppTabEnum = {
  WORLD: 'WORLD',
  DASHBOARD: 'DASHBOARD',
  ACTIVITY: 'ACTIVITY',
  INVENTORY: 'INVENTORY',
  LOCATIONS: 'LOCATIONS',
  ORDERS: 'ORDERS',
  CUSTOMERS: 'CUSTOMERS',
  DELIVERIES: 'DELIVERIES',
  SUPPLIERS: 'SUPPLIERS',
  INVENTORIES: 'INVENTORIES',
  TEAM: 'TEAM',
  BILLING: 'BILLING',
  INVOICES: 'INVOICES',
  SETTINGS: 'SETTINGS',
} as const;
export type AppTabEnum = (typeof AppTabEnum)[keyof typeof AppTabEnum];

/** `tabs`: what the role may open, most important first. */
export type TemplateRoleType = { code: string; label: string; tabs: AppTabEnum[] };

export type TemplateResponseType = {
  type: BusinessTypeEnum;
  name: string;
  tagline: string;
  labels: TemplateLabelsType;
  orderPrefix: string;
  deliveryPrefix: string;
  orderFlow: OrderStageType[];
  roles: TemplateRoleType[];
  categories: { code: string; name: string }[];
  units: string[];
  zones: StorageZoneType[];
  exclusiveLocations: boolean;
};

export type BusinessResponseType = {
  id: string;
  name: string;
  type: BusinessTypeEnum;
  currency: string;
  role: string;
  createdAt: string;
};

export type BusinessDetailResponseType = BusinessResponseType & { access: BusinessAccessType; template: TemplateResponseType };

/**
 * Every business counts in Indian rupees for now — not chosen at sign-up, not editable in Settings (the API refuses
 * any other currency too). Widen this, the backend's BUSINESS_CURRENCY and the two screens when more are offered.
 */
export const BUSINESS_CURRENCY = 'INR';
export const BUSINESS_CURRENCY_NAME = 'Indian rupee';
export const BUSINESS_CURRENCY_SYMBOL = '₹';

export const CreateBusinessSchema = z.object({
  name: z.string().trim().min(1, 'Name your business').max(80),
  type: z.nativeEnum(BusinessTypeEnum, { errorMap: () => ({ message: 'Choose a business type' }) }),
});
export type CreateBusinessInput = z.infer<typeof CreateBusinessSchema>;

export type CreateBusinessesInput = { currency: string; inventories: { name: string; type: BusinessTypeEnum }[] };

export type UpdateBusinessInput = { name?: string };
