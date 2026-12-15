import { ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { PageHeader } from '@/frontend/components/layout';
import { Alert, AlertDescription } from '@/frontend/components/ui/alert';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { BillingFaq } from './components/BillingFaq';
import { PlanStatusPanel } from './components/PlanStatusPanel';
import { billingService } from './services';
import { CheckoutModeTypeEnum } from './types';

export const Billing = () => {
  useDocumentTitle('Billing');
  const billing = billingService.useGetBilling();

  return (
    <div className="page">
      <PageHeader title="Billing" description="Priced per inventory: one plan covers every inventory you own. Change or stop it any time. Your data always stays." />
      {billing.isPending ? (
        <SkeletonRows rows={3} height={140} label="Loading your plan" />
      ) : billing.isError ? (
        <ErrorState message={billing.error.message} onRetry={() => billing.refetch()} />
      ) : (
        <>
          {billing.data.checkout === CheckoutModeTypeEnum.MANUAL && (
            <Alert variant="warning"><AlertDescription>Development mode: no Razorpay keys are set, so paying switches the plan at once, with no charge.</AlertDescription></Alert>
          )}
          {billing.data.checkout === CheckoutModeTypeEnum.NONE && <Alert variant="warning"><AlertDescription>Payments aren’t set up on this server yet, so plans can’t be bought here.</AlertDescription></Alert>}
          <PlanStatusPanel billing={billing.data} />
          <BillingFaq billing={billing.data} />
        </>
      )}
    </div>
  );
};
