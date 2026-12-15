import { Eye, EyeOff } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/frontend/components/ui/input-group';
import { Cn } from '@/frontend/lib/utils';

type PasswordInputProps = Omit<ComponentProps<'input'>, 'type'> & {
  /** Restyles the box around the field and its eye button */
  wrapperClassName?: string;
};

/**
 * A password field with an eye button to show or hide what was typed. The button is a toggle (`aria-pressed`) and
 * doesn't take focus from the field, so typing carries on. Edge's own reveal button is hidden so there is only one.
 */
export const PasswordInput = ({ className, wrapperClassName, ...props }: PasswordInputProps) => {
  const [visible, setVisible] = useState(false);
  return (
    <InputGroup className={wrapperClassName}>
      <InputGroupInput {...props} type={visible ? 'text' : 'password'} className={Cn('[&::-ms-reveal]:hidden', className)} />
      <InputGroupAddon align="inline-end" className="py-0">
        <InputGroupButton
          size="icon-xs"
          aria-label="Show password"
          aria-pressed={visible}
          aria-controls={props.id}
          title={visible ? 'Hide password' : 'Show password'}
          disabled={props.disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
};
