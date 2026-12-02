import { ChevronsUpDown } from 'lucide-react';
import { NavLink } from 'react-router';
import { paths } from '@/frontend/config/paths';
import { Cn } from '@/frontend/lib/utils';
import { BusinessInitials } from '../lib/business-initials';
import { businessesService } from '../services';

/**
 * The inventory you're working in, at the top of the sidebar. It opens "Your inventories", where every inventory is a
 * card to switch to (or rename, or add another) — no dropdown.
 */
export const BusinessSwitcher = () => {
  const business = businessesService.useBusiness();
  return (
    <NavLink
      to={paths.inventories}
      aria-label={`Your inventories — working in ${business.name}`}
      className={({ isActive }) =>
        Cn(
          'flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 no-underline transition-colors',
          isActive ? 'border-primary-200 bg-primary-50' : 'border-transparent bg-sunken hover:bg-line',
        )
      }
    >
      <span className="switcher-avatar" aria-hidden>
        {BusinessInitials(business.name)}
      </span>
      <span className="switcher-text">
        <span className="switcher-name">{business.name}</span>
        <span className="switcher-type">{business.template.name}</span>
      </span>
      <ChevronsUpDown className="size-4 flex-none text-muted-foreground" aria-hidden />
    </NavLink>
  );
};
