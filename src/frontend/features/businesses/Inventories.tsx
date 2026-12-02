import { useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { PageHeader } from '@/frontend/components/layout';
import { paths } from '@/frontend/config/paths';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { InventoryCard } from './components/InventoryCard';
import { businessesService } from './services';

/**
 * "Your inventories": every business this account belongs to, as cards. Open one to work in it (the sidebar's chip
 * links here), rename the ones you run, or add another.
 */
export const Inventories = () => {
  useDocumentTitle('Your inventories');
  const qc = useQueryClient();
  const navigate = useNavigate();
  const business = businessesService.useBusiness();
  const mine = businessesService.useGetMyBusinesses();
  const { data: templates = [] } = businessesService.useGetTemplates();

  const open = (id: string) => {
    // Leave for the dashboard first, so nothing on screen re-asks the new business for a record only the old one had.
    navigate(paths.dashboard);
    if (id !== business.id) businessesService.SelectBusiness(qc, id);
  };

  const count = mine.data?.length ?? 0;

  return (
    <div className="page">
      <PageHeader
        title="Your inventories"
        description={
          mine.data
            ? `You work in ${count} ${count === 1 ? 'inventory' : 'inventories'}. Open one to switch to it — everything else in the app follows.`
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
              <InventoryCard business={b} template={templates.find((t) => t.type === b.type)} current={b.id === business.id} onOpen={() => open(b.id)} />
            </li>
          ))}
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
                Set up another shop, café or trades business. If your plan is full, you can add an inventory to it first.
              </span>
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
};
