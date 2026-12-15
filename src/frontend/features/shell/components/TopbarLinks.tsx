import { Link } from 'react-router';
import { Icon } from '@/frontend/components/icon';
import { paths } from '@/frontend/config/paths';
import { useCanOpen } from '@/frontend/features/businesses/lib/role-tabs';
import { AppTabEnum } from '@/frontend/features/businesses/types';
import type { SummaryResponseType } from '@/frontend/features/dashboard/types';

export const TopbarLinks = ({ kpis }: { kpis?: SummaryResponseType['kpis'] }) => {
  const canOpen = useCanOpen();
  const alerts = kpis ? kpis.lowStock + kpis.outOfStock : 0;
  return (
    <>
      {canOpen(AppTabEnum.INVENTORY) && (
        <Link
          to={paths.inventoryWith({ status: kpis?.outOfStock ? 'OUT' : 'LOW' })}
          className="icon-link"
          aria-label={alerts ? `${alerts} stock alert${alerts === 1 ? '' : 's'}` : 'No stock alerts'}
          title="Stock alerts"
        >
          <Icon name="bell" size={18} />
          {alerts > 0 && <span className="icon-dot" aria-hidden />}
        </Link>
      )}
      {canOpen(AppTabEnum.SETTINGS) && (
        <Link to={paths.settings} className="icon-link" aria-label="Settings" title="Settings">
          <Icon name="cog" size={18} />
        </Link>
      )}
    </>
  );
};
