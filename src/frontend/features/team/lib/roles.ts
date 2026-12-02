import type { BadgeTone } from '@/frontend/components/badge';
import { BaseRoleTypeEnum } from '@/frontend/features/businesses/types';

/** Owners stand out in the primary shade, managers in their own tone; the template's staff roles stay neutral. */
export const RoleTone = (role: string): BadgeTone =>
  role === BaseRoleTypeEnum.OWNER ? 'info' : role === BaseRoleTypeEnum.MANAGER ? 'reserved' : 'neutral';

/** What a role can do, in one line (the server's rules: RequireRole on each route). */
export const RoleCan = (role: string, orders: string): string =>
  role === BaseRoleTypeEnum.OWNER
    ? 'Everything, including the team, billing and starting over.'
    : role === BaseRoleTypeEnum.MANAGER
      ? `Runs the catalogue, settings, imports and deliveries; can cancel ${orders}.`
      : `Works ${orders}, counts and moves stock, and receives deliveries.`;
