import type { ReactNode } from 'react';
import { Spinner } from '@/frontend/components/ui/spinner';

export const FullPageStatus = ({ title, children }: { title: string; children?: ReactNode }) => {
  return (
    <div className="full-status" role="status" aria-live="polite">
      <Spinner className="size-7 text-primary" aria-hidden />
      <p className="strong">{title}</p>
      {children}
    </div>
  );
};
