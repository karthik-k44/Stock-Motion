import { Navigate, Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router';
import { AppLayout, MotionToggle } from '@/frontend/components/layout';
import { ConfirmHost } from '@/frontend/components/modal';
import { Toaster } from '@/frontend/components/ui/sonner';
import { BuildNavigation, LandingPath, TabOfPath } from '@/frontend/config/navigation';
import { BillingBanner } from '@/frontend/features/billing/components/BillingBanner';
import { BusinessSwitcher } from '@/frontend/features/businesses/components/BusinessSwitcher';
import { TabsOf } from '@/frontend/features/businesses/lib/role-tabs';
import { businessesService } from '@/frontend/features/businesses/services';
import { AppTabEnum } from '@/frontend/features/businesses/types';
import { dashboardService } from '@/frontend/features/dashboard/services';
import { ItemDrawer } from '@/frontend/features/inventory/components/ItemDrawer';
import { ConnectionStatus } from '@/frontend/features/system/components/ConnectionStatus';
import { useRealtime } from '@/frontend/hooks/use-realtime';
import { AccountMenu } from './components/AccountMenu';
import { BusinessGate } from './components/BusinessGate';
import { Greeting } from './components/Greeting';
import { SessionGate } from './components/SessionGate';
import { SignOutButton } from './components/SignOutButton';
import { TopbarLinks } from './components/TopbarLinks';
import { TopbarSearch } from './components/TopbarSearch';

const Frame = () => {
  const { connected } = useRealtime();
  const navigation = useNavigation();
  const business = businessesService.useBusiness();
  const { pathname } = useLocation();
  const tabs = TabsOf(business.template, business.role);
  const tab = TabOfPath(pathname);
  const { data } = dashboardService.useGetSummary();
  const badges = {
    inventory: data ? data.kpis.lowStock + data.kpis.outOfStock : undefined,
    orders: data?.kpis.openOrders,
    deliveries: data?.kpis.incomingDeliveries,
  };
  return (
    <>
      <AppLayout
        nav={BuildNavigation(business.template.labels, tabs)}
        badges={badges}
        busy={navigation.state === 'loading'}
        brand={<BusinessSwitcher />}
        topbarStart={<Greeting />}
        topbarEnd={
          <>
            <TopbarSearch />
            {tabs.includes(AppTabEnum.WORLD) && <MotionToggle />}
            <TopbarLinks kpis={data?.kpis} />
            <AccountMenu />
          </>
        }
        sidebarFooter={
          <>
            <ConnectionStatus connected={connected} />
            <SignOutButton />
          </>
        }
      >
        <BillingBanner />
        {tab && !tabs.includes(tab) ? <Navigate to={LandingPath(tabs)} replace /> : <Outlet />}
      </AppLayout>
      <ItemDrawer />
      <ConfirmHost />
      <Toaster />
      <ScrollRestoration />
    </>
  );
};

export const Shell = () => {
  return (
    <SessionGate>
      <BusinessGate>
        <Frame />
      </BusinessGate>
    </SessionGate>
  );
};
