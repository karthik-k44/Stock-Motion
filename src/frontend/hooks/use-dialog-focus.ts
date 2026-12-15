import { useRef } from 'react';

/**
 * What every dialog, sheet and alert shares on top of Radix. Focus starts on `[data-autofocus]` when there is one, and
 * goes back to whatever opened the dialog (Radix only does that for its own Trigger, and ours open from state).
 * Dismissing a toast doesn't count as a click outside.
 */
export const useDialogFocus = () => {
  const opener = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: (e: Event) => {
      const content = e.currentTarget as HTMLElement;
      const active = document.activeElement as HTMLElement | null;
      if (!content.contains(active)) opener.current = active;
      const target = content.querySelector<HTMLElement>('[data-autofocus]');
      if (!target) return;
      e.preventDefault();
      target.focus();
    },
    onCloseAutoFocus: (e: Event) => {
      e.preventDefault();
      if (opener.current && document.contains(opener.current)) opener.current.focus();
    },
    onInteractOutside: (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest('[data-sonner-toaster]')) e.preventDefault();
    },
  };
};
