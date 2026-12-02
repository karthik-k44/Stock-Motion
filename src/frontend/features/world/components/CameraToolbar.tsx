import { Icon, type IconName } from '@/frontend/components/icon';
import { Button } from '@/frontend/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/frontend/components/ui/tooltip';
import { Cn } from '@/frontend/lib/utils';
import type { CameraCommandType } from '../types';

type Props = {
  onCommand: (command: CameraCommandType) => void;
  tags: boolean;
  onToggleTags: () => void;
  className?: string;
};

const MOVES: { command: CameraCommandType; icon: IconName; label: string }[] = [
  { command: 'zoomIn', icon: 'plus', label: 'Zoom in' },
  { command: 'zoomOut', icon: 'minus', label: 'Zoom out' },
  { command: 'rotateLeft', icon: 'rotateLeft', label: 'Turn left' },
  { command: 'rotateRight', icon: 'rotateRight', label: 'Turn right' },
  { command: 'reset', icon: 'warehouse', label: 'Back to the whole view' },
];

const ToolButton = ({ icon, label, pressed, onClick }: { icon: IconName; label: string; pressed?: boolean; onClick: () => void }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label={label}
        aria-pressed={pressed}
        onClick={onClick}
        className={Cn('size-9 rounded-lg text-ink-2 @2xl/world:size-10 hover:bg-accent hover:text-accent-foreground', pressed && 'bg-accent text-accent-foreground')}
      >
        <Icon name={icon} size={18} />
      </Button>
    </TooltipTrigger>
    <TooltipContent side="top">{label}</TooltipContent>
  </Tooltip>
);

export const CameraToolbar = ({ onCommand, tags, onToggleTags, className }: Props) => (
  <div role="toolbar" aria-label="Camera" className={Cn('flex gap-0.5 rounded-xl border border-line bg-surface/95 p-1 shadow-card backdrop-blur', className)}>
    {MOVES.map((m) => (
      <ToolButton key={m.command} icon={m.icon} label={m.label} onClick={() => onCommand(m.command)} />
    ))}
    <ToolButton icon="layers" label={tags ? 'Hide labels' : 'Show labels'} pressed={tags} onClick={onToggleTags} />
  </div>
);
