import type { IconName } from '@/frontend/components/icon';

export type NavItemType = {
  label: string;
  path: string;
  icon: IconName;
  group: string;
  badge?: string;
};
