import { Link, Navigate } from 'react-router';
import { EmptyState, ErrorState } from '@/frontend/components/feedback';
import { Logo } from '@/frontend/components/logo';
import { Toaster } from '@/frontend/components/ui/sonner';
import { Button } from '@/frontend/components/ui/button';
import { Card } from '@/frontend/components/ui/card';
import { paths } from '@/frontend/config/paths';
import { Inventories } from '@/frontend/features/billing/lib/billing-format';
import { NeedsPlan } from '@/frontend/features/billing/lib/plan-choice';
import { billingService } from '@/frontend/features/billing/services';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { FullPageStatus } from './FullPageStatus';
import { SignOutButton } from './SignOutButton';

/** The dashboard of an account with no inventory yet: setting one up can wait, choosing a plan can't. */
export const NoInventories = () => {
  useDocumentTitle('Dashboard');
  const billing = billingService.useGetBilling();

  if (billing.isPending) return <FullPageStatus title="Loading your account…" />;
  if (billing.isError) return <ErrorState message={billing.error.message} onRetry={() => billing.refetch()} />;
  if (NeedsPlan(billing.data)) return <Navigate to={paths.plans} replace />;

  const { maxBusinesses } = billing.data.usage;
  return (
    <div className="min-h-dvh bg-surface">
      <header className="mx-auto flex max-w-300 items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <Logo className="text-[20px]" markClassName="h-8" />
        <div>
          <SignOutButton />
        </div>
      </header>
      <main className="mx-auto w-full max-w-300 px-4 pt-4 pb-16 sm:px-6 sm:pt-8">
        <h1 className="m-0 mb-6 text-[28px] leading-tight font-bold tracking-tight text-ink">Dashboard</h1>
        <Card className="block border-line py-12 shadow-none">
          <EmptyState
            title="No inventories yet"
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild className="cta-gradient font-semibold">
                  <Link to={paths.onboarding}>Set up an inventory</Link>
                </Button>
                <Button asChild variant="outline" className="font-semibold">
                  <Link to={paths.plans}>Change plan</Link>
                </Button>
              </div>
            }
          >
            {maxBusinesses !== null && `Your plan covers ${Inventories(maxBusinesses)}. `}
            Set one up to see your stock, orders and sales here.{maxBusinesses !== 1 && ' You can add the others whenever you’re ready.'}
          </EmptyState>
        </Card>
      </main>
      <Toaster />
    </div>
  );
};
