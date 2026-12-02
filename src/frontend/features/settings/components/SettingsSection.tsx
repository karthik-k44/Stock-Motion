import type { ReactNode } from 'react';
import { Cn } from '@/frontend/lib/utils';

type Props = {
  id: string;
  title: string;
  description: ReactNode;
  children: ReactNode;
  danger?: boolean;
};

export const SettingsSection = ({ id, title, description, children, danger }: Props) => (
  <section aria-labelledby={`${id}-title`} className="grid gap-4 border-t border-line py-7 first:border-t-0 first:pt-0 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">
    <div>
      <h2 id={`${id}-title`} className={Cn('m-0 text-[15px] font-bold', danger ? 'text-danger' : 'text-ink')}>
        {title}
      </h2>
      <p className="m-0 mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{description}</p>
    </div>
    <div className="min-w-0">{children}</div>
  </section>
);
