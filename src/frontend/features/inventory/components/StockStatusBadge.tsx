import { Badge } from '@/frontend/components/ui/badge';
import { HumanizeStockStatus } from '@/frontend/utils/humanize';
import { ItemKindTypeEnum, type ItemResponseType } from '../types';

const TONE = { IN_STOCK: 'good', LOW: 'warning', OUT: 'critical' } as const;
const ICON = { IN_STOCK: 'check', LOW: 'alert', OUT: 'x' } as const;

export const StockStatusBadge = ({ item, withExtras = false }: { item: ItemResponseType; withExtras?: boolean }) => {
  if (item.kind === ItemKindTypeEnum.SERVICE) return <Badge variant="info" icon="clock">Service</Badge>;
  const made = item.kind === ItemKindTypeEnum.MADE;
  return (
    <span className="inline-flex flex-wrap gap-1">
      <Badge variant={TONE[item.status]} icon={ICON[item.status]}>
        {made && item.status === 'OUT' ? 'Can’t make' : made && item.status === 'LOW' ? 'Few left' : HumanizeStockStatus(item.status)}
      </Badge>
      {withExtras && item.reserved > 0 && (
        <Badge variant="reserved" icon="package">
          {item.reserved} reserved
        </Badge>
      )}
      {withExtras && item.incoming > 0 && (
        <Badge variant="incoming" icon="truck">
          {item.incoming} incoming
        </Badge>
      )}
    </span>
  );
};
