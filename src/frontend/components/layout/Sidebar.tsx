import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { Icon } from '@/frontend/components/icon';
import { LogoMark, LogoName } from '@/frontend/components/logo';
import { Badge } from '@/frontend/components/ui/badge';
import { Cn } from '@/frontend/lib/utils';
import type { NavItemType } from './nav-type';

type SidebarProps = {
  nav: NavItemType[];
  badges: Record<string, number | undefined>;
  onNavigate: () => void;
  footer?: ReactNode;
  brand?: ReactNode;
  className?: string;
};

export const Sidebar = ({ nav, badges, className, onNavigate, footer, brand }: SidebarProps) => {
  const groups = [...new Set(nav.map((item) => item.group))];
  return (
    <nav id="app-nav" className={Cn('sidebar', className)} aria-label="Main">
      <div className="brand">
        <span className="brand-mark" aria-hidden>
          <LogoMark className="h-6" />
        </span>
        <span className="brand-name">
          <LogoName />
        </span>
      </div>
      {brand && <div className="brand-switch">{brand}</div>}
      <div className="nav-scroll">
        {groups.map((group) => (
          <div key={group} className="nav-group">
            <p className="nav-heading">{group}</p>
            <ul className="nav-list">
              {nav.filter((item) => item.group === group).map((item) => {
                const count = item.badge ? badges[item.badge] : undefined;
                return (
                  <li key={item.path}>
                    <NavLink to={item.path} className={({ isActive }) => Cn('nav-link', isActive && 'nav-link-active')} onClick={onNavigate}>
                      <Icon name={item.icon} size={18} />
                      <span className="nav-label">{item.label}</span>
                      {count ? (
                        <Badge className="min-w-5.5 bg-primary-100 px-1.5 py-0 text-primary-800" aria-label={`${count} need attention`}>
                          {count}
                        </Badge>
                      ) : null}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      {footer && <div className="sidebar-foot">{footer}</div>}
    </nav>
  );
};
