import { Link } from 'react-router';
import { Icon } from '@/frontend/components/icon';
import { Text } from '@/frontend/components/text';
import { Alert, AlertDescription } from '@/frontend/components/ui/alert';
import { Badge } from '@/frontend/components/ui/badge';
import { Button } from '@/frontend/components/ui/button';
import { Progress } from '@/frontend/components/ui/progress';
import { TabOfPath } from '@/frontend/config/navigation';
import { useCanOpen } from '@/frontend/features/businesses/lib/role-tabs';
import { useItemDrawer } from '@/frontend/hooks/use-item-drawer';
import type { WorldActionType, WorldInspectorType, WorldSelectionType } from '../types';
import { BinMap, FactList, StatTiles } from './InspectorParts';

type Props = {
  model: WorldInspectorType;
  currency: string;
  animate: boolean;
  onSelect: (s: WorldSelectionType) => void;
  onClose: () => void;
};

const Action = ({ action }: { action: WorldActionType }) => {
  const drawer = useItemDrawer();
  const canOpen = useCanOpen();
  const variant = action.primary ? 'default' : 'outline';
  if ('item' in action) {
    return (
      <Button variant={variant} className="h-10 flex-1 text-[13px]" onClick={() => drawer.open(action.item)}>
        {action.label}
      </Button>
    );
  }
  const tab = TabOfPath(action.to);
  if (tab && !canOpen(tab)) return null;
  return (
    <Button asChild variant={variant} className="h-10 flex-1 text-[13px]">
      <Link to={action.to}>{action.label}</Link>
    </Button>
  );
};

export const Inspector = ({ model, currency, animate, onSelect, onClose }: Props) => (
  <div className="flex min-h-0 flex-1 flex-col gap-4">
    <header className="flex items-start gap-3">
      <span className="grid size-11 flex-none place-items-center rounded-xl bg-primary-50 text-primary-700" aria-hidden>
        <Icon name={model.icon} size={21} />
      </span>
      <div className="min-w-0 flex-1">
        <Text variant="eyebrow" truncate>
          {model.eyebrow}
        </Text>
        <Text variant="heading" as="h2" className="mt-1 break-words">
          {model.title}
        </Text>
        {model.subtitle && (
          <Text variant="caption" className="mt-0.5">
            {model.subtitle}
          </Text>
        )}
      </div>
      <Button variant="ghost" icon="x" aria-label="Close details" onClick={onClose} className="text-muted-foreground" />
    </header>

    {model.status && (
      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-3">
          <Badge variant={model.status.tone}>{model.status.label}</Badge>
          {model.status.note && (
            <Text variant="caption" className="text-right">
              {model.status.note}
            </Text>
          )}
        </div>
        {model.progress && (
          <>
            <Progress value={model.progress.value} max={model.progress.max} aria-label={model.progress.label} />
            <Text variant="caption">{model.progress.label}</Text>
          </>
        )}
      </div>
    )}

    {model.alert && (
      <Alert variant="destructive">
        <Icon name="alert" />
        <AlertDescription>{model.alert}</AlertDescription>
      </Alert>
    )}

    {model.bins && <BinMap columns={model.bins.columns} cells={model.bins.cells} label={`${model.title}: shelf map, ${model.bins.cells.length} slots`} />}
    {model.stats.length > 0 && <StatTiles stats={model.stats} currency={currency} animate={animate} />}
    <FactList facts={model.facts} empty={model.emptyFacts} onSelect={onSelect} />

    {model.actions.length > 0 && (
      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        {model.actions.map((a) => (
          <Action key={a.label} action={a} />
        ))}
      </div>
    )}
  </div>
);
