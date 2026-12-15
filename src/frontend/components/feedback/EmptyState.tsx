import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/frontend/components/icon';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/frontend/components/ui/empty';

type EmptyStateProps = { icon?: IconName; title: string; children?: ReactNode; action?: ReactNode };

export const EmptyState = ({ icon = 'box', title, children, action }: EmptyStateProps) => (
  <Empty role="status">
    <EmptyHeader>
      <EmptyMedia variant="icon" aria-hidden>
        <Icon name={icon} />
      </EmptyMedia>
      <EmptyTitle>{title}</EmptyTitle>
      {children && <EmptyDescription>{children}</EmptyDescription>}
    </EmptyHeader>
    {action}
  </Empty>
);
