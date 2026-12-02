import { Icon } from '@/frontend/components/icon';
import { Cn } from '@/frontend/lib/utils';

type ClearFiltersProps = {
  active: boolean;
  onClear: () => void;
  className?: string;
};

export const ClearFilters = ({ active, onClear, className }: ClearFiltersProps) =>
  active ? (
    <button
      type="button"
      onClick={onClear}
      className={Cn(
        'inline-flex h-8 flex-none items-center gap-1 rounded-lg border-0 bg-transparent px-2 text-[13px] font-semibold whitespace-nowrap text-primary-700 hover:bg-primary-50 hover:text-primary-800',
        className,
      )}
    >
      <Icon name="x" size={14} /> Clear filters
    </button>
  ) : null;
