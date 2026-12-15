import { useSyncExternalStore } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/frontend/components/ui/alert-dialog';
import { ConfirmManager } from './confirm-manager';

export const ConfirmHost = () => {
  const pending = useSyncExternalStore(ConfirmManager.Subscribe, ConfirmManager.Get);
  if (!pending) return null;
  return (
    <AlertDialog open onOpenChange={(open) => !open && ConfirmManager.Resolve(false)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{pending.title}</AlertDialogTitle>
          <AlertDialogDescription>{pending.message}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          {/* Answers before Radix closes the dialog, which on its own means "no" */}
          <AlertDialogAction data-autofocus variant={pending.tone === 'danger' ? 'destructive' : 'default'} onClick={() => ConfirmManager.Resolve(true)}>
            {pending.confirmLabel ?? 'Confirm'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
