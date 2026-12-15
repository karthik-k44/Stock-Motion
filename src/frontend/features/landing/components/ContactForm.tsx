import { useState, type ChangeEvent, type FormEvent } from 'react';
import { describedBy, FormField, OptionSelect } from '@/frontend/components/form';
import { Text } from '@/frontend/components/text';
import { Button } from '@/frontend/components/ui/button';
import { Checkbox } from '@/frontend/components/ui/checkbox';
import { FieldError } from '@/frontend/components/ui/field';
import { Input } from '@/frontend/components/ui/input';
import { InputGroup, InputGroupInput } from '@/frontend/components/ui/input-group';
import { Label } from '@/frontend/components/ui/label';
import { Textarea } from '@/frontend/components/ui/textarea';
import { FieldErrors } from '@/frontend/lib/form';
import { ContactMailto, ContactSchema, COUNTRY_CODES, DialCode } from '../lib/contact-form';
import { CONTACT } from '../lib/landing-content';

type TextField = 'firstName' | 'email' | 'phone' | 'message';

export const ContactForm = () => {
  const [values, setValues] = useState({ firstName: '', email: '', country: 'US', phone: '', message: '', consent: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [opened, setOpened] = useState(false);
  const set = (key: TextField) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues((v) => ({ ...v, [key]: e.target.value }));
  const input = (key: TextField) => ({
    id: `contact-${key}`,
    value: values[key],
    onChange: set(key),
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': describedBy(`contact-${key}`, errors[key]),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = ContactSchema.safeParse(values);
    if (!parsed.success) {
      setOpened(false);
      return setErrors(FieldErrors(parsed.error));
    }
    setErrors({});
    setOpened(true);
    window.location.href = ContactMailto(parsed.data);
  };

  return (
    <form className="grid gap-4" onSubmit={submit} noValidate>
      <FormField id="contact-firstName" label="First name" error={errors.firstName}>
        <Input className="h-10" autoComplete="given-name" placeholder="First name" {...input('firstName')} />
      </FormField>
      <FormField id="contact-email" label="Email" error={errors.email}>
        <Input className="h-10" type="email" autoComplete="email" placeholder="you@company.com" {...input('email')} />
      </FormField>
      <FormField id="contact-phone" label="Phone number (optional)" error={errors.phone}>
        <InputGroup className="h-10">
          <OptionSelect
            aria-label="Country code"
            className="h-full w-[72px] flex-none rounded-lg border-0 bg-transparent px-2.5 shadow-none focus-visible:ring-0"
            value={values.country}
            options={COUNTRY_CODES.map((c) => ({ value: c.code, label: c.code }))}
            onChange={(country) => setValues((v) => ({ ...v, country }))}
          />
          <InputGroupInput className="h-full px-1.5" type="tel" autoComplete="tel-national" placeholder={`${DialCode(values.country)} (555) 000-0000`} {...input('phone')} />
        </InputGroup>
      </FormField>
      <FormField id="contact-message" label="Message" error={errors.message}>
        <Textarea className="rounded-lg border-line-strong" rows={4} placeholder="Leave us a message…" {...input('message')} />
      </FormField>
      <div>
        <Label className="font-normal text-ink-2">
          <Checkbox
            checked={values.consent}
            onCheckedChange={(next) => setValues((v) => ({ ...v, consent: next === true }))}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? 'contact-consent-error' : undefined}
          />
          I’m happy for the team to reply to me about this message.
        </Label>
        {errors.consent && <FieldError id="contact-consent-error" className="mt-1">{errors.consent}</FieldError>}
      </div>
      <Button type="submit" className="h-11 w-full rounded-lg text-[15px]">Send message</Button>
      <Text variant="small" tone="muted" role="status" className="text-center">
        {opened ? `Your email app should now be open with this message ready to send. If it isn’t, write to ${CONTACT.email}.` : 'This opens your email app with your message ready to send.'}
      </Text>
    </form>
  );
};
