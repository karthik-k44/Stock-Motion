import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/frontend/components/icon';
import { Button } from '@/frontend/components/ui/button';
import { Card } from '@/frontend/components/ui/card';
import { Cn } from '@/frontend/lib/utils';

type StatCardProps = {
  label: string;
  value: ReactNode;
  icon: IconName;
  hint?: ReactNode;
  /** A pill in the corner, for the one thing worth noticing about this number */
  badge?: ReactNode;
  tone?: 'neutral' | 'warning' | 'critical';
  onClick?: () => void;
};

export const StatCard = ({ label, value, icon, hint, badge, tone = 'neutral', onClick }: StatCardProps) => {
  const body = (
    <>
      <span className="stat-icon" aria-hidden>
        <Icon name={icon} size={17} />
      </span>
      <span className="stat-label">{label}</span>
      {badge && <span className="stat-badge">{badge}</span>}
      <span className="stat-value">{value}</span>
      {hint && <span className="stat-hint">{hint}</span>}
    </>
  );
  const look = Cn('stat grid gap-x-2.5 gap-y-0 px-4 py-3.5 text-left', `stat-${tone}`);
  return onClick ? (
    <Card asChild className={Cn(look, 'stat-link')}>
      <Button variant="unstyled" onClick={onClick}>
        {body}
      </Button>
    </Card>
  ) : (
    <Card className={look}>{body}</Card>
  );
};
