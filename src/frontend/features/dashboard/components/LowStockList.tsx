import { EmptyState } from '@/frontend/components/feedback';
import { Button } from '@/frontend/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { StockStatusBadge } from '@/frontend/features/inventory/components/StockStatusBadge';
import type { ItemResponseType } from '@/frontend/features/inventory/types';
import { useItemDrawer } from '@/frontend/hooks/use-item-drawer';
import { FormatQty } from '@/frontend/utils/format';

export const LowStockList = ({ items, className }: { items: ItemResponseType[]; className?: string }) => {
  const drawer = useItemDrawer();
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Low stock</CardTitle>
        <CardDescription>Lowest cover against reorder level</CardDescription>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 overflow-y-auto">
        {!items.length ? (
          <EmptyState icon="check" title="Nothing below reorder level" />
        ) : (
          <ul className="mini-list">
            {items.map((i) => (
              <li key={i.sku}>
                <Button variant="unstyled" className="mini-row" onClick={() => drawer.open(i.sku)}>
                  <span>
                    <span className="strong">{i.name}</span>
                    <span className="muted small block">
                      <span className="mono">{i.sku}</span> · {FormatQty(i.available, i.unit)} available / reorder at {FormatQty(i.reorderLevel, i.unit)}
                      {i.incoming > 0 && ` · +${FormatQty(i.incoming, i.unit)} incoming`}
                    </span>
                  </span>
                  <StockStatusBadge item={i} />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};
