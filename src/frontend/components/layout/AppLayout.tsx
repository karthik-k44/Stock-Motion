import { useState, type ReactNode } from 'react';
import { Button } from '@/frontend/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/frontend/components/ui/sheet';
import { useMediaQuery } from '@/frontend/hooks/use-media-query';
import type { NavItemType } from './nav-type';
import { Sidebar } from './Sidebar';

type AppLayoutProps = {
  nav: NavItemType[];
  badges: Record<string, number | undefined>;
  topbarStart: ReactNode;
  topbarEnd: ReactNode;
  sidebarFooter?: ReactNode;
  brand?: ReactNode;
  busy?: boolean;
  children: ReactNode;
};

export const AppLayout = ({ nav, badges, topbarStart, topbarEnd, sidebarFooter, brand, busy, children }: AppLayoutProps) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const narrow = useMediaQuery('(max-width: 900px)');
  const sidebar = (className?: string) => <Sidebar nav={nav} badges={badges} className={className} onNavigate={() => setMenuOpen(false)} footer={sidebarFooter} brand={brand} />;

  return (
    <div className="shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {narrow ? (
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" showCloseButton={false} aria-describedby={undefined} className="w-(--sidebar-w) gap-0 sm:max-w-none">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            {sidebar('sidebar-sheet')}
          </SheetContent>
        </Sheet>
      ) : (
        sidebar()
      )}
      <div className="shell-main">
        <header className="topbar">
          <Button
            variant="ghost"
            icon="menu"
            className="min-[901px]:hidden"
            aria-label="Open navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          />
          <div className="topbar-start">{topbarStart}</div>
          <div className="topbar-end">{topbarEnd}</div>
          {busy && <span className="route-progress" aria-hidden />}
        </header>
        <main id="main" className="content" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
};
