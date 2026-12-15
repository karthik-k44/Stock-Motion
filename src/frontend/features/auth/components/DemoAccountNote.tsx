import { Button } from '@/frontend/components/ui/button';
import { DEMO_ACCOUNT } from '../lib/demo-account';

type Props = { busy: boolean; onUse: () => void };

export const DemoAccountNote = ({ busy, onUse }: Props) => (
  <aside aria-labelledby="demo-account-title" className="mt-5 flex items-center gap-3 rounded-lg border border-line bg-sunken px-3 py-2">
    <div className="min-w-0 flex-1 text-xs leading-snug">
      <p id="demo-account-title" className="m-0 text-ink-2">
        <span className="font-semibold text-ink">Just looking?</span> Shared demo, resets daily.
      </p>
      <p className="mono m-0 mt-0.5 truncate text-muted-foreground">
        {DEMO_ACCOUNT.email} / {DEMO_ACCOUNT.password}
      </p>
    </div>
    <Button size="sm" variant="outline" className="flex-none" loading={busy} onClick={onUse}>
      Try demo
    </Button>
  </aside>
);
