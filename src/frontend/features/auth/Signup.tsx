import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { SegmentedControl } from '@/frontend/components/form';
import { paths } from '@/frontend/config/paths';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { AccountForm } from './components/AccountForm';
import { AuthSplitLayout } from './components/AuthSplitLayout';
import { JoinTeamForm } from './components/JoinTeamForm';
import { SafeNext } from './lib/safe-next';
import { authService } from './services';

export const Signup = () => {
  useDocumentTitle('Create an account');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const session = authService.useGetSession();
  const [joining, setJoining] = useState(false);
  const register = authService.useRegister();
  // A brand-new account chooses its plan first, unless they came from an invite link or a plan on the pricing page.
  const next = params.get('next') ? SafeNext(params.get('next')) : paths.plans;

  // Already signed in when they arrived. (Not after registering here: that session goes to `next` instead.)
  if (session.data && register.isIdle) return <Navigate to={paths.home} replace />;

  return (
    <AuthSplitLayout
      title={joining ? 'Join your team' : 'Create your account'}
      subtitle={
        joining
          ? 'Team members don’t need a plan. Your invite link takes you straight in.'
          : 'Then choose your plan, or start a 14-day free trial, and set up your inventories in a minute.'
      }
      tab={{ active: 'signup', search: params.get('next') ? `?next=${encodeURIComponent(next)}` : '' }}
    >
      {!params.get('next') && (
        <SegmentedControl
          className="mb-5"
          label="How will you use StockMotion?"
          value={joining ? 'TEAM' : 'OWNER'}
          options={[
            { value: 'OWNER', label: 'I own a business' },
            { value: 'TEAM', label: 'I’m joining a team' },
          ]}
          onChange={(v) => setJoining(v === 'TEAM')}
        />
      )}
      {joining ? (
        <JoinTeamForm />
      ) : (
        <AccountForm
          mode="register"
          initialEmail={params.get('email') ?? ''}
          submitLabel="Continue"
          busy={register.isPending}
          error={register.error}
          onSubmit={(input) => register.mutate(input, { onSuccess: () => navigate(next, { replace: true }) })}
        />
      )}
    </AuthSplitLayout>
  );
};
