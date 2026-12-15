import { Link2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/frontend/components/ui/button';
import { Input } from '@/frontend/components/ui/input';
import { paths } from '@/frontend/config/paths';
import { InviteTokenFrom } from '../lib/invite-token';
import { AUTH_INPUT, AuthField } from './AuthField';

export const JoinTeamForm = () => {
  const navigate = useNavigate();
  const [link, setLink] = useState('');
  const [error, setError] = useState<string>();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const token = InviteTokenFrom(link);
    if (!token) return setError('Paste the whole invite link you were sent');
    navigate(paths.invite(token));
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <AuthField id="invite-link" label="Invite link" icon={Link2} error={error} hint="No link yet? Ask the owner of the business to send you one from their Team page.">
        <Input
          id="invite-link"
          className={AUTH_INPUT}
          value={link}
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'invite-link-error' : 'invite-link-hint'}
          onChange={(e) => {
            setLink(e.target.value);
            setError(undefined);
          }}
        />
      </AuthField>
      <Button type="submit" className="w-full">
        Join the team
      </Button>
    </form>
  );
};
