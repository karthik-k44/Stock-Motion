import type { NavItemType } from '@/frontend/components/layout';
import { AppTabEnum, type TemplateLabelsType } from '@/frontend/features/businesses/types';
import { paths } from './paths';

const NavGroupEnum = {
  OVERVIEW: 'Overview',
  STOCK: 'Stock',
  SALES: 'Sales',
  PURCHASING: 'Purchasing',
  BUSINESS: 'Business',
} as const;

const TAB_PATHS: Record<AppTabEnum, string> = {
  WORLD: paths.world,
  DASHBOARD: paths.dashboard,
  ACTIVITY: paths.activity,
  INVENTORY: paths.inventory,
  LOCATIONS: paths.locations,
  ORDERS: paths.orders,
  CUSTOMERS: paths.customers,
  DELIVERIES: paths.deliveries,
  SUPPLIERS: paths.suppliers,
  INVENTORIES: paths.inventories,
  TEAM: paths.team,
  BILLING: paths.billing,
  INVOICES: paths.invoices,
  SETTINGS: paths.settings,
};

const navItems = (labels: TemplateLabelsType): Record<AppTabEnum, Omit<NavItemType, 'path'>> => ({
  WORLD: { label: 'Live world', icon: 'globe', group: NavGroupEnum.OVERVIEW },
  DASHBOARD: { label: 'Dashboard', icon: 'dashboard', group: NavGroupEnum.OVERVIEW },
  ACTIVITY: { label: 'Activity history', icon: 'clock', group: NavGroupEnum.OVERVIEW },
  INVENTORY: { label: labels.items, icon: 'box', group: NavGroupEnum.STOCK, badge: 'inventory' },
  LOCATIONS: { label: labels.locations, icon: 'grid', group: NavGroupEnum.STOCK },
  ORDERS: { label: labels.orders, icon: 'orders', group: NavGroupEnum.SALES, badge: 'orders' },
  CUSTOMERS: { label: labels.customers, icon: 'user', group: NavGroupEnum.SALES },
  DELIVERIES: { label: labels.deliveries, icon: 'truck', group: NavGroupEnum.PURCHASING, badge: 'deliveries' },
  SUPPLIERS: { label: labels.suppliers, icon: 'store', group: NavGroupEnum.PURCHASING },
  INVENTORIES: { label: 'Your inventories', icon: 'layers', group: NavGroupEnum.BUSINESS },
  TEAM: { label: 'Team', icon: 'users', group: NavGroupEnum.BUSINESS },
  BILLING: { label: 'Billing', icon: 'money', group: NavGroupEnum.BUSINESS },
  INVOICES: { label: 'Invoices', icon: 'receipt', group: NavGroupEnum.BUSINESS },
  SETTINGS: { label: 'Settings', icon: 'cog', group: NavGroupEnum.BUSINESS },
});

/** The sidebar for a role, in its own order: the group holding its most important tab comes first. */
export const BuildNavigation = (labels: TemplateLabelsType, tabs: AppTabEnum[]): NavItemType[] => {
  const items = navItems(labels);
  return tabs.map((tab) => ({ ...items[tab], path: TAB_PATHS[tab] }));
};

/** The tab a path belongs to: `/orders/SO-1` → ORDERS. Undefined for addresses that aren't a tab. */
export const TabOfPath = (path: string): AppTabEnum | undefined => {
  const root = `/${path.split(/[/?#]/)[1] ?? ''}`;
  return Object.values(AppTabEnum).find((tab) => TAB_PATHS[tab] === root);
};

/** Where a role starts: the dashboard for owners, else its most important tab. */
export const LandingPath = (tabs: AppTabEnum[]): string =>
  tabs.includes(AppTabEnum.DASHBOARD) || !tabs.length ? paths.dashboard : TAB_PATHS[tabs[0]];
