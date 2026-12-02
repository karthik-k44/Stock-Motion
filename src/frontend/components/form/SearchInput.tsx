import { Icon } from '@/frontend/components/icon';
import { Input } from '@/frontend/components/ui/input';
import { Cn } from '@/frontend/lib/utils';

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  busy?: boolean;
  className?: string;
};

/**
 * The app's search bar: shadcn/ui's Input with a search icon, 32px tall like every filter control (Select matches it).
 * A typed search is tinted in the primary shade, like a chosen filter. Escape clears it.
 */
export const SearchInput = ({ value, onChange, placeholder, label, busy, className }: SearchInputProps) => (
  <div className={Cn('search', className)}>
    <Icon name="search" size={15} className={Cn('search-icon', value && 'text-primary-700')} />
    <Input
      type="search"
      value={value}
      placeholder={placeholder}
      aria-label={label}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => e.key === 'Escape' && value && onChange('')}
      className={Cn(
        'h-8 rounded-lg border-line-strong bg-surface pr-8 pl-8 text-[13px] shadow-none md:text-[13px]',
        'focus-visible:border-primary-400 focus-visible:ring-primary-500/20',
        value && 'border-primary-300 bg-primary-50 text-primary-900',
      )}
    />
    {busy && <span className="spinner search-spinner" aria-label="Searching" />}
  </div>
);
