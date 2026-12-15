import { Minus, Plus } from 'lucide-react';
import { Button } from '@/frontend/components/ui/button';
import { Input } from '@/frontend/components/ui/input';

type Props = {
  id: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
};

export const InventoryStepper = ({ id, value, min, max, onChange, label }: Props) => {
  const set = (n: number) => onChange(Math.min(max, Math.max(min, Number.isFinite(n) ? Math.round(n) : min)));
  return (
    <div className="inline-flex items-center rounded-xl border border-line bg-surface p-1">
      <Button type="button" variant="ghost" size="icon" aria-label={`Fewer ${label}`} disabled={value <= min} onClick={() => set(value - 1)}>
        <Minus aria-hidden />
      </Button>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(e) => set(e.target.valueAsNumber)}
        className="w-14 border-0 bg-transparent px-0 text-center text-lg font-bold text-ink tabular-nums [appearance:textfield] md:text-lg [&::-webkit-inner-spin-button]:appearance-none"
        aria-label={`Number of ${label}`}
      />
      <Button type="button" variant="ghost" size="icon" aria-label={`More ${label}`} disabled={value >= max} onClick={() => set(value + 1)}>
        <Plus aria-hidden />
      </Button>
    </div>
  );
};
