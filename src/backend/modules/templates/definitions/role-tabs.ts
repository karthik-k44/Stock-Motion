import { AppTabEnum } from '@/backend/types/template';

export const OWNER_TABS: AppTabEnum[] = Object.values(AppTabEnum);

export const MANAGER_TABS: AppTabEnum[] = [
  AppTabEnum.WORLD,
  AppTabEnum.ACTIVITY,
  AppTabEnum.INVENTORY,
  AppTabEnum.LOCATIONS,
  AppTabEnum.ORDERS,
  AppTabEnum.CUSTOMERS,
  AppTabEnum.DELIVERIES,
  AppTabEnum.SUPPLIERS,
  AppTabEnum.INVENTORIES,
];

export const StaffTabs = (...tabs: AppTabEnum[]): AppTabEnum[] => [...tabs, AppTabEnum.INVENTORIES];
