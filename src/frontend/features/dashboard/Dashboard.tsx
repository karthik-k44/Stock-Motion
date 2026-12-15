import { EmptyState, ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { PageHeader } from '@/frontend/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Skeleton } from '@/frontend/components/ui/skeleton';
import { ActivityFeed } from '@/frontend/features/activity/components/ActivityFeed';
import { activityService } from '@/frontend/features/activity/services';
import { businessesService } from '@/frontend/features/businesses/services';
import { categoriesService } from '@/frontend/features/inventory/services';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { CategoryColor } from '@/frontend/utils/category';
import { FormatMoney, FormatNumber } from '@/frontend/utils/format';
import { BarList } from './components/BarList';
import { KpiGrid } from './components/KpiGrid';
import { LowStockList } from './components/LowStockList';
import { StockHealthChart } from './components/StockHealthChart';
import { UpcomingDeliveries } from './components/UpcomingDeliveries';
import { dashboardService } from './services';

/** Each row of cards shares one height; longer content scrolls inside its card. */
const ROW_TOP = 'h-72';
const ROW_LISTS = 'h-[26rem]';

export const Dashboard = () => {
  useDocumentTitle('Dashboard');
  const business = businessesService.useBusiness();
  const { labels, orderFlow } = business.template;
  const { data, isPending, isError, error, refetch } = dashboardService.useGetDashboard();
  const { data: categories } = categoriesService.useGetCategories();
  const activity = activityService.useGetActivity({ limit: 8 });

  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  return (
    <div className="page">
      <PageHeader title={business.name} description={`${business.template.name} · money, stock and ${labels.orders.toLowerCase()} at a glance. Updates live as your team works.`} />
      {isPending ? (
        <div className="overview overview-dense" role="status" aria-label="Loading dashboard">
          <Skeleton className="overview-lead" style={{ height: 216 }} />
          {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} style={{ height: 100 }} />)}
        </div>
      ) : (
        <KpiGrid kpis={data.kpis} trends={data.trends} />
      )}
      <div className="grid-3">
        {isPending ? <SkeletonRows rows={3} height={60} /> : <StockHealthChart health={data.stockHealth} className={ROW_TOP} />}
        <Card className={ROW_TOP}>
          <CardHeader>
            <CardTitle>{`Open ${labels.orders.toLowerCase()} by stage`}</CardTitle>
          </CardHeader>
          <CardContent className="min-h-0 flex-1 overflow-y-auto">
            {isPending ? (
              <SkeletonRows rows={4} height={24} />
            ) : (
              <BarList label="Open by stage" rows={orderFlow.filter((s) => !s.closed).map((s) => ({ key: s.status, label: s.label, value: data.ordersByStatus[s.status] ?? 0 }))} />
            )}
          </CardContent>
        </Card>
        <Card className={ROW_TOP}>
          <CardHeader>
            <CardTitle>Best sellers this month</CardTitle>
          </CardHeader>
          <CardContent className="min-h-0 flex-1 overflow-y-auto">
            {isPending ? (
              <SkeletonRows rows={5} height={20} />
            ) : !data.topSellers.length ? (
              <EmptyState icon="orders" title={`No closed ${labels.orders.toLowerCase()} this month yet`} />
            ) : (
              <BarList label="Best sellers by quantity" rows={data.topSellers.map((t) => ({ key: t.sku, label: t.name, value: t.qty, display: `${t.qty} · ${FormatMoney(t.revenue, business.currency)}` }))} />
            )}
          </CardContent>
        </Card>
      </div>
      <div className="grid-3">
        {isPending ? <SkeletonRows rows={4} /> : <LowStockList items={data.lowStockItems} className={ROW_LISTS} />}
        {isPending ? <SkeletonRows rows={4} /> : <UpcomingDeliveries deliveries={data.upcomingDeliveries} className={ROW_LISTS} />}
        <Card className={ROW_LISTS}>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardContent className="min-h-0 flex-1 overflow-y-auto">
            <ActivityFeed query={activity} compact />
          </CardContent>
        </Card>
      </div>
      {!isPending && data.unitsByCategory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Units on hand by category</CardTitle>
          </CardHeader>
          <CardContent>
            <BarList
              label="Units on hand by category"
              rows={data.unitsByCategory.map((c) => ({
                key: c.category,
                label: (
                  <>
                    <span className="cat-swatch" style={{ background: CategoryColor(categories, c.category) }} aria-hidden />
                    {c.name}
                  </>
                ),
                value: c.units,
                display: FormatNumber(c.units),
              }))}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
};
