import type { ReactNode } from 'react';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/frontend/components/ui/field';

type FormFieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
};

/** A labelled control with its hint or error (shadcn/ui Field). Point the control at them with `describedBy`. */
export const FormField = ({ id, label, error, hint, children }: FormFieldProps) => (
  <Field data-invalid={error ? true : undefined}>
    <FieldLabel htmlFor={id}>{label}</FieldLabel>
    {children}
    {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : hint ? <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription> : null}
  </Field>
);

export const describedBy = (id: string, error?: string, hint?: unknown) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;
