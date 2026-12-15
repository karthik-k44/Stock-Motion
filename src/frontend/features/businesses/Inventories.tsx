import { useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { PageHeader } from '@/frontend/components/layout';
import { LandingPath } from '@/frontend/config/navigation';
import { paths } from '@/frontend/config/paths';
import { billingService } from '@/frontend/features/billing/services';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { InventoryCard } from './components/InventoryCard';
import { TabsOf } from './lib/role-tabs';
import { businessesService } from './services';
import type { BusinessResponseType } from './types';

export const Inventories = () => {
  useDocumentTitle('Your inventories');
  const qc = useQueryClient();
  const navigate = useNavigate();
  const business = businessesService.useBusiness();
  const mine = businessesService.useGetMyBusinesses();
  const { data: templates = [] } = businessesService.useGetTemplates();

  const { data: billing } = billingService.useGetBilling();
  const canAdd = billing?.canAddInventories ?? false;
  // Paid for but not set up yet; null when the plan has no limit.
  const left = billing && billing.usage.maxBusinesses !== null ? billing.usage.maxBusinesses - billing.usage.businesses : null;
  const templateOf = (b: BusinessResponseType) => templates.find((t) => t.type === b.type);

  const open = (b: BusinessResponseType) => {
    const template = templateOf(b);
    // Leave this page first, so nothing on screen re-asks the new business for a record only the old one had.
    navigate(template ? LandingPath(TabsOf(template, b.role)) : paths.home);
    if (b.id !== business.id) businessesService.SelectBusiness(qc, b.id);
  };

  const count = mine.data?.length ?? 0;

  return (
    <div className="page">
      <PageHeader
        title="Your inventories"
        description={
          mine.data
            ? `You work in ${count} ${count === 1 ? 'inventory' : 'inventories'}. Open one to switch to it, and everything else in the app follows.`
            : 'Every shop, café or trades business you work in.'
        }
      />
      {mine.isPending ? (
        <SkeletonRows rows={3} height={180} label="Loading your inventories" />
      ) : mine.isError ? (
        <ErrorState message={mine.error.message} onRetry={() => mine.refetch()} />
      ) : (
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
          {mine.data.map((b) => (
            <li key={b.id} className="grid">
              <InventoryCard business={b} template={templateOf(b)} current={b.id === business.id} onOpen={() => open(b)} />
            </li>
          ))}
          {canAdd && (
            <li className="grid">
              <Link
                to={paths.onboarding}
                className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-line-strong bg-transparent p-6 text-center no-underline transition-colors hover:border-primary-300 hover:bg-primary-50"
              >
                <span className="grid size-12 place-items-center rounded-full bg-primary-50 text-primary-700" aria-hidden>
                  <Plus className="size-6" />
                </span>
                <span className="text-[16px] font-bold text-ink">Add an inventory</span>
                <span className="max-w-64 text-[13px] text-muted-foreground">
                  {left !== null && left > 0
                    ? `Your plan covers ${left} more. Set up another shop, café or trades business.`
                    : 'Set up another shop, café or trades business. If your plan is full, you can add an inventory to it first.'}
                </span>
              </Link>
            </li>
          )}
        </ul>
      )}
    </div>
  );
};
