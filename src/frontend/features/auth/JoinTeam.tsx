import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { AuthSplitLayout } from './components/AuthSplitLayout';
import { JoinTeamForm } from './components/JoinTeamForm';

export const JoinTeam = () => {
  useDocumentTitle('Join a team');
  return (
    <AuthSplitLayout title="Join your team" subtitle="Team members don’t need a plan. Your invite link takes you straight in.">
      <JoinTeamForm />
    </AuthSplitLayout>
  );
};
