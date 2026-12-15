import { businessesService } from '../services';
import type { AppTabEnum, TemplateResponseType } from '../types';

export const TabsOf = (template: TemplateResponseType, role: string): AppTabEnum[] => template.roles.find((r) => r.code === role)?.tabs ?? [];

/** Whether the signed-in member may open a tab of the current business. The API enforces the same list. */
export const useCanOpen = (): ((tab: AppTabEnum) => boolean) => {
  const business = businessesService.useBusiness();
  const tabs = TabsOf(business.template, business.role);
  return (tab) => tabs.includes(tab);
};
