import { TriangleAlert } from 'lucide-react';
import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/frontend/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/frontend/components/ui/dialog';
import { Input } from '@/frontend/components/ui/input';
import { Label } from '@/frontend/components/ui/label';

export const CONFIRM_DELETE_WORD = 'delete';

type ConfirmDeleteProps = {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

/**
 * The confirmation for anything destructive: the person types "delete" before the red button works. Re-mounted on
 * every open (render it with `key` or only while open), so the typed word never carries over.
 */
export const ConfirmDelete = ({ open, title, description, confirmLabel, loading, onConfirm, onClose }: ConfirmDeleteProps) => {
  const id = useId();
  const [typed, setTyped] = useState('');
  const ready = typed.trim().toLowerCase() === CONFIRM_DELETE_WORD;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (ready && !loading) onConfirm();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-105" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form id={id} className="grid gap-4" onSubmit={submit}>
          <div className="flex gap-3 rounded-xl bg-danger-bg px-3.5 py-3 text-[13px] text-danger">
            <TriangleAlert className="mt-0.5 size-4 flex-none" aria-hidden />
            <div className="text-ink-2">{description}</div>
          </div>
          <Label className="grid gap-1.5 text-[13px] font-semibold text-ink" htmlFor={`${id}-word`}>
            <span>
              Type <span className="rounded bg-sunken px-1.5 py-0.5 font-mono text-danger">{CONFIRM_DELETE_WORD}</span> to confirm
            </span>
            <Input
              id={`${id}-word`}
              data-autofocus
              autoComplete="off"
              spellCheck={false}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder={CONFIRM_DELETE_WORD}
              className="h-9 rounded-lg font-mono shadow-none focus-visible:border-danger focus-visible:ring-danger/20"
            />
          </Label>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" form={id} variant="destructive" icon="trash" loading={loading} disabled={!ready}>
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
