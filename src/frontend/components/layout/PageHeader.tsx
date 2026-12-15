import type { ReactNode } from 'react';
import { Text } from '@/frontend/components/text';

export const PageHeader = ({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) => {
  return (
    <div className="page-head">
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <Text variant="title" className="text-[18px] leading-tight">{title}</Text>
        {description && (
          <Text tone="secondary" className="text-[13px]">
            {description}
          </Text>
        )}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
};
