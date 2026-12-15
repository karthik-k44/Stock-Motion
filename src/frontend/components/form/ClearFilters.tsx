import { Button } from '@/frontend/components/ui/button';
import { Cn } from '@/frontend/lib/utils';

type ClearFiltersProps = {
  active: boolean;
  onClear: () => void;
  className?: string;
};

export const ClearFilters = ({ active, onClear, className }: ClearFiltersProps) =>
  active ? (
    <Button variant="ghost" size="sm" icon="x" onClick={onClear} className={Cn('gap-1 px-2 text-[13px] text-primary-700 hover:text-primary-800', className)}>
      Clear filters
    </Button>
  ) : null;
