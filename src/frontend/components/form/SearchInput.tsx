import { SearchIcon } from 'lucide-react';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/frontend/components/ui/input-group';
import { Spinner } from '@/frontend/components/ui/spinner';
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
 * The app's search bar: shadcn/ui's InputGroup with a search icon, 32px tall like every filter control (OptionSelect
 * matches it). A typed search is tinted in the primary shade, like a chosen filter. Escape clears it.
 */
export const SearchInput = ({ value, onChange, placeholder, label, busy, className }: SearchInputProps) => (
  <InputGroup className={Cn('search h-8', value && 'border-primary-300 bg-primary-50', className)}>
    <InputGroupAddon className="pl-2.5">
      <SearchIcon className={Cn('size-3.75', value && 'text-primary-700')} aria-hidden />
    </InputGroupAddon>
    <InputGroupInput
      type="search"
      value={value}
      placeholder={placeholder}
      aria-label={label}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => e.key === 'Escape' && value && onChange('')}
      className={Cn('h-full text-[13px] md:text-[13px]', value && 'text-primary-900')}
    />
    {busy && (
      <InputGroupAddon align="inline-end">
        <Spinner aria-label="Searching" className="size-3.5" />
      </InputGroupAddon>
    )}
  </InputGroup>
);
