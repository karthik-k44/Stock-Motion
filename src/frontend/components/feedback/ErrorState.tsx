import { Icon } from '@/frontend/components/icon';
import { Button } from '@/frontend/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/frontend/components/ui/empty';

export const ErrorState = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
  <Empty role="alert">
    <EmptyHeader>
      <EmptyMedia variant="icon" className="bg-danger-bg text-danger" aria-hidden>
        <Icon name="alert" />
      </EmptyMedia>
      <EmptyTitle>Couldn’t load this</EmptyTitle>
      <EmptyDescription>{message}</EmptyDescription>
    </EmptyHeader>
    {onRetry && (
      <Button variant="outline" icon="refresh" size="sm" onClick={onRetry}>
        Try again
      </Button>
    )}
  </Empty>
);
