import type { BadgeTone } from '@/frontend/components/ui/badge';
import { BuildNavigation } from '@/frontend/config/navigation';
import { BaseRoleTypeEnum, type TemplateLabelsType, type TemplateRoleType } from '@/frontend/features/businesses/types';

/** Owners stand out in the primary shade, managers in their own tone; the template's staff roles stay neutral. */
export const RoleTone = (role: string): BadgeTone =>
  role === BaseRoleTypeEnum.OWNER ? 'info' : role === BaseRoleTypeEnum.MANAGER ? 'reserved' : 'neutral';

/** The tabs a role sees, in its own order. */
export const RoleSees = (role: TemplateRoleType, labels: TemplateLabelsType): string =>
  role.code === BaseRoleTypeEnum.OWNER
    ? 'Everything, including the dashboard, team, billing, invoices and settings.'
    : BuildNavigation(labels, role.tabs)
        .map((item) => item.label)
        .join(' · ');
