import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useSearchParams } from 'react-router';
import { ErrorState } from '@/frontend/components/feedback';
import { Icon } from '@/frontend/components/icon';
import { Sheet, SheetContent, SheetTitle } from '@/frontend/components/ui/sheet';
import { Skeleton } from '@/frontend/components/ui/skeleton';
import { businessesService } from '@/frontend/features/businesses/services';
import { dashboardService } from '@/frontend/features/dashboard/services';
import { deliveriesService } from '@/frontend/features/deliveries/services';
import { DeliveryViewTypeEnum } from '@/frontend/features/deliveries/types';
import { inventoryService } from '@/frontend/features/inventory/services';
import { locationsService } from '@/frontend/features/locations/services';
import { ordersService } from '@/frontend/features/orders/services';
import { teamService } from '@/frontend/features/team/services';
import { useConnection } from '@/frontend/hooks/use-connection';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { useMotion } from '@/frontend/hooks/use-motion';
import { CameraToolbar } from './components/CameraToolbar';
import { Inspector } from './components/Inspector';
import { InspectorOverview } from './components/InspectorOverview';
import { IsoScene } from './components/IsoScene';
import { KpiBar } from './components/KpiBar';
import { LiveBadge } from './components/LiveBadge';
import { Tracker } from './components/Tracker';
import { InspectorFor } from './lib/inspector-for';
import { BuildKpis } from './lib/kpis';
import { FindItem, HighlightOf, StillExists } from './lib/selection';
import { SearchRows, TRACKER_ROWS } from './lib/tracker';
import { ApplyCommand, HOME_VIEW } from './lib/view';
import { WORLDS } from './lib/worlds';
import type { ViewType, WorldContextType, WorldSelectionType, WorldTrackerTabType } from './types';

const OPEN_ORDERS = { open: true };
/** Page widths (not window widths, so the sidebar can't squeeze the layout) — keep in step with styles/world.css. */
const WIDE_STAGE = 1000;
const PHONE_STAGE = 640;
/** Below this the scene's labels stay short (A, D1, Pack) so they don't run into each other; the selected one still reads in full. */
const FULL_TAGS_STAGE = 1280;
/** Room the scene keeps free for its own controls: LIVE top-left, the camera pill bottom-right. */
const SCENE_INSETS = { top: 52, right: 12, bottom: 60, left: 12 };

const useWidth = (ref: RefObject<HTMLElement | null>) => {
  const [width, setWidth] = useState(() => (typeof window === 'undefined' ? 0 : window.innerWidth));
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(el.getBoundingClientRect().width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return width;
};
const UPCOMING = { view: DeliveryViewTypeEnum.UPCOMING };

export const World = () => {
  useDocumentTitle('Live world');
  const business = businessesService.useBusiness();
  const layout = WORLDS[business.template.type];
  const dashboard = dashboardService.useGetDashboard();
  const locations = locationsService.useGetLocations();
  const orders = ordersService.useGetOrders(OPEN_ORDERS);
  const deliveries = deliveriesService.useGetDeliveries(UPCOMING);
  const items = inventoryService.useGetItems();
  const { data: members = [] } = teamService.useGetMembers();
  const connected = useConnection();
  const { reduced } = useMotion();
  const [params, setParams] = useSearchParams();

  const [selection, setSelection] = useState<WorldSelectionType | null>(null);
  const [tab, setTab] = useState<WorldTrackerTabType>('deliveries');
  const [query, setQuery] = useState('');
  const search = useDeferredValue(query);
  const [tags, setTags] = useState(true);
  const [view, setView] = useState<ViewType>(HOME_VIEW);
  const [overviewOpen, setOverviewOpen] = useState(false);

  const page = useRef<HTMLDivElement>(null);
  const width = useWidth(page);
  const wide = width >= WIDE_STAGE;
  const phone = width < PHONE_STAGE;

  const ctx = useMemo<WorldContextType | null>(() => {
    if (!dashboard.data || !locations.data || !orders.data || !deliveries.data || !items.data) return null;
    return {
      dashboard: dashboard.data,
      locations: locations.data,
      orders: orders.data,
      deliveries: deliveries.data,
      items: items.data,
      template: business.template,
      currency: business.currency,
    };
  }, [dashboard.data, locations.data, orders.data, deliveries.data, items.data, business.template, business.currency]);

  const teamColors = useMemo(() => members.map((m) => m.color), [members]);
  const scene = useMemo(() => (ctx ? layout.scene(ctx, teamColors) : null), [layout, ctx, teamColors]);

  // "Show in world" from an item: select it, which rings the shelf that holds it.
  const focus = params.get('focus');
  useEffect(() => {
    if (!focus || !ctx) return;
    if (FindItem(ctx, focus)) setSelection({ kind: 'item', sku: focus });
    setParams((p) => (p.delete('focus'), p), { replace: true });
  }, [focus, ctx, setParams]);

  useEffect(() => {
    if (!selection) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelection(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selection]);

  // A record that was received, closed or archived meanwhile simply drops out of the selection.
  const active = ctx && selection && StillExists(ctx, layout, selection) ? selection : null;
  const inspector = useMemo(() => (ctx ? InspectorFor(layout, ctx, active) : null), [layout, ctx, active]);

  const queries = [dashboard, locations, orders, deliveries, items];
  const failed = queries.find((q) => q.isError);
  if (failed?.error) return <ErrorState message={failed.error.message} onRetry={() => queries.forEach((q) => q.isError && q.refetch())} />;

  const counts = ctx ? { deliveries: ctx.deliveries.length, orders: ctx.orders.length, alerts: TRACKER_ROWS.alerts(ctx).length } : { deliveries: 0, orders: 0, alerts: 0 };
  const rows = ctx ? (search.trim() ? SearchRows(ctx, search) : TRACKER_ROWS[tab](ctx)) : [];
  const pickObject = (id: string) => setSelection(scene?.links[id] ?? { kind: 'object', id });

  // Below WIDE_STAGE the details open in a sheet: the selection, or the overview from the scene's Details button.
  const sheetOpen = !wide && (Boolean(active) || overviewOpen);
  const closeSheet = () => {
    setSelection(null);
    setOverviewOpen(false);
  };

  const details = ctx && (
    <div key={active ? JSON.stringify(active) : 'overview'} className="world-swap flex min-h-0 flex-1 flex-col">
      {inspector ? (
        <Inspector model={inspector} currency={business.currency} animate={!reduced} onSelect={setSelection} onClose={() => setSelection(null)} />
      ) : (
        <InspectorOverview businessName={business.name} objects={layout.objects} ctx={ctx} onSelect={pickObject} />
      )}
    </div>
  );

  return (
    <div ref={page} className="page page-world">
      <div className="world-stage">
        {ctx ? (
          <KpiBar kpis={BuildKpis(ctx)} currency={business.currency} animate={!reduced} />
        ) : (
          <div className="world-kpis grid grid-cols-2 gap-2.5 @4xl/world:grid-cols-4 @4xl/world:gap-3" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-23 rounded-2xl" />
            ))}
          </div>
        )}
        <div className="world-scene">
          {ctx && scene ? (
            <>
              <IsoScene
                scene={scene}
                objects={layout.objects}
                ctx={ctx}
                view={view}
                onView={setView}
                highlighted={HighlightOf(scene, layout, ctx, active)}
                tab={tab}
                tags={tags}
                compact={width < FULL_TAGS_STAGE}
                animate={!reduced}
                insets={SCENE_INSETS}
                onSelect={setSelection}
                onClear={() => setSelection(null)}
              />
              <div className="pointer-events-none absolute top-3 left-3 z-20 max-w-[calc(100%-7rem)]">
                <LiveBadge updatedAt={dashboard.dataUpdatedAt} connected={connected} />
              </div>
              {!wide && (
                <button
                  type="button"
                  onClick={() => setOverviewOpen(true)}
                  className="absolute top-3 right-3 z-20 inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface/95 px-3 text-[13px] font-semibold text-ink shadow-card backdrop-blur hover:bg-sunken"
                >
                  <Icon name="layers" size={15} /> Details
                </button>
              )}
              <CameraToolbar
                className="absolute right-3 bottom-3 z-20"
                onCommand={(c) => setView((v) => ApplyCommand(v, c))}
                tags={tags}
                onToggleTags={() => setTags((t) => !t)}
              />
            </>
          ) : (
            <div className="world-loading" role="status">
              <span className="spinner spinner-lg" aria-hidden /> Building your world…
            </div>
          )}
        </div>
        {ctx && wide && (
          <aside className="world-inspector" aria-label="Details" aria-live="polite">
            {details}
          </aside>
        )}
        {ctx && <Tracker ctx={ctx} tab={tab} onTab={setTab} counts={counts} rows={rows} query={query} onQuery={setQuery} selection={active} onSelect={setSelection} />}
      </div>
      {!wide && (
        <Sheet open={sheetOpen} onOpenChange={(open) => !open && closeSheet()}>
          <SheetContent
            side={phone ? 'bottom' : 'right'}
            showCloseButton={!inspector}
            aria-describedby={undefined}
            className={phone ? 'max-h-[88dvh] gap-2 rounded-t-2xl bg-surface px-4 pt-2 pb-4' : 'w-full gap-0 bg-surface p-5 sm:max-w-md'}
          >
            {phone && <span className="mx-auto h-1.5 w-10 flex-none rounded-full bg-line-strong" aria-hidden />}
            <SheetTitle className="sr-only">Details</SheetTitle>
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{details}</div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
};
