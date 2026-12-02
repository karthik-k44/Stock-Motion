import { Select as UiSelect, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/frontend/components/ui/select';
import { Cn } from '@/frontend/lib/utils';

type Option = { value: string; label: string; disabled?: boolean };

type SelectProps = {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  id?: string;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
};

/** Radix forbids an empty item value; "All …" / "None" options use '' in the app, so they travel as this. */
const EMPTY = '__none__';
const toUi = (v: string) => (v === '' ? EMPTY : v);
const fromUi = (v: string) => (v === EMPTY ? '' : v);

/**
 * The app's select: shadcn/ui's Select (Radix) behind the same `options` / `onChange(value)` API as before. 32px tall,
 * like the search bar. Inside a filter bar (`.filters`) a chosen filter is tinted in the primary shade — a filter's
 * first option is its "All …" default, so anything else counts as chosen. In the menu the hovered and the chosen
 * option use the primary shade too (no grey).
 */
export const Select = ({ options, value, onChange, id, disabled, className, ...aria }: SelectProps) => (
  <UiSelect value={toUi(value)} onValueChange={(v) => onChange(fromUi(v))} disabled={disabled}>
    <SelectTrigger
      id={id}
      size="sm"
      data-filled={value !== (options[0]?.value ?? '') || undefined}
      className={Cn(
        'w-full rounded-lg border-line-strong bg-surface text-[13px] shadow-none hover:border-primary-300',
        'focus-visible:border-primary-400 focus-visible:ring-primary-500/20',
        'in-[.filters]:w-auto in-[.filters]:min-w-40',
        'in-[.filters]:data-filled:border-primary-300 in-[.filters]:data-filled:bg-primary-50 in-[.filters]:data-filled:font-medium in-[.filters]:data-filled:text-primary-800',
        "in-[.filters]:data-filled:[&_svg:not([class*='text-'])]:text-primary-700",
        className,
      )}
      {...aria}
    >
      <SelectValue />
    </SelectTrigger>
    {/* Above modals and drawers (z-index 100–150 in overlay.css) */}
    <SelectContent position="popper" className="z-300 max-h-80">
      {options.map((o) => (
        <SelectItem
          key={toUi(o.value)}
          value={toUi(o.value)}
          disabled={o.disabled}
          className={Cn(
            'text-[13px] focus:bg-primary-50 focus:text-primary-900',
            'data-[state=checked]:font-semibold data-[state=checked]:text-primary-700',
            "[&_svg:not([class*='text-'])]:text-primary-600",
          )}
        >
          {o.label}
        </SelectItem>
      ))}
    </SelectContent>
  </UiSelect>
);
