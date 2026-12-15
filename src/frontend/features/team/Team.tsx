import { useState } from 'react';
import { ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { SegmentedControl } from '@/frontend/components/form';
import { PageHeader } from '@/frontend/components/layout';
import { ConfirmManager } from '@/frontend/components/modal';
import { TablePagination } from '@/frontend/components/pagination';
import { Badge } from '@/frontend/components/ui/badge';
import { Card } from '@/frontend/components/ui/card';
import { ScrollArea } from '@/frontend/components/ui/scroll-area';
import { authService } from '@/frontend/features/auth/services';
import { businessesService } from '@/frontend/features/businesses/services';
import { BaseRoleTypeEnum, IsManagementRole } from '@/frontend/features/businesses/types';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { usePagination } from '@/frontend/hooks/use-pagination';
import { Cn } from '@/frontend/lib/utils';
import { InvitePanel } from './components/InvitePanel';
import { MemberRow } from './components/MemberRow';
import { RoleSees, RoleTone } from './lib/roles';
import { invitesService, teamService } from './services';
import type { MemberResponseType } from './types';

const Count = ({ n, noun }: { n: number; noun: string }) => (
  <span>
    <strong className="text-ink tabular-nums">{n}</strong> {noun}
    {n !== 1 && 's'}
  </span>
);

const PANELS = [
  { value: 'INVITE', label: 'Invite' },
  { value: 'ROLES', label: 'What each role sees' },
] as const;
type PanelType = (typeof PANELS)[number]['value'];

const COLUMNS = 'sm:grid-cols-[auto_minmax(0,1fr)_170px_84px_36px]';
const PANEL = 'min-h-0 gap-0 overflow-hidden p-0';

export const Team = () => {
  useDocumentTitle('Team');
  const business = businessesService.useBusiness();
  const { labels, roles } = business.template;
  const { data: me } = authService.useGetSession();
  const [panel, setPanel] = useState<PanelType>('INVITE');
  const pagination = usePagination(null, 10);
  const { data: page, isPending, isError, error, refetch } = teamService.useGetMembersPage(pagination);
  const { data: everyone = [] } = teamService.useGetMembers();
  const { data: invites = [] } = invitesService.useGetInvites(true);
  const updateRole = teamService.useUpdateMemberRole();
  const remove = teamService.useRemoveMember();
  const owner = business.role === BaseRoleTypeEnum.OWNER;
  const leads = everyone.filter((m) => IsManagementRole(m.role)).length;

  const changeRole = async (member: MemberResponseType, code: string) => {
    const role = roles.find((x) => x.code === code);
    if (!role || code === member.role) return;
    const current = roles.find((x) => x.code === member.role)?.label ?? member.role;
    const you = member.accountId === me?.id;
    const ok = await ConfirmManager.Ask({
      title: 'Do you really want to change the role?',
      message: you
        ? `Currently you are ${current}. Are you sure you want to change your own role to ${role.label}?`
        : `Currently ${member.name} is ${current}. Are you sure you want to change ${member.name} to ${role.label}?`,
      confirmLabel: 'Change role',
    });
    if (ok) updateRole.mutate({ accountId: member.accountId, role: code });
  };

  const removeMember = async (member: MemberResponseType) => {
    const ok = await ConfirmManager.Ask({
      title: `Remove ${member.name}?`,
      message: 'They lose access straight away. Their history stays.',
      confirmLabel: 'Remove',
      tone: 'danger',
    });
    if (ok) remove.mutate(member.accountId);
  };

  return (
    <div className="page page-fit">
      <PageHeader
        title="Team"
        description={`Everyone working in ${business.name}`}
        actions={
          <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
            <Count n={everyone.length} noun="member" />
            <Count n={everyone.length - leads} noun="staff member" />
            <Count n={invites.length} noun="open invite" />
          </p>
        }
      />

      <div className="page-fit-body grid gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">
        <Card role="region" className={PANEL} aria-label="Members">
          <div className={Cn('hidden flex-none gap-x-3 border-b border-line px-5 py-2.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase sm:grid', COLUMNS)}>
            <span className="w-9" />
            <span>Person</span>
            <span>Role</span>
            <span>Joined</span>
            <span />
          </div>
          <ScrollArea className="flex-1">
            {isPending ? (
              <SkeletonRows rows={4} label="Loading team" />
            ) : isError ? (
              <ErrorState message={error.message} onRetry={() => refetch()} />
            ) : (
              <ul className="m-0 list-none divide-y divide-line p-0">
                {page.rows.map((m) => (
                  <MemberRow
                    key={m.accountId}
                    member={m}
                    you={m.accountId === me?.id}
                    canEditRole={owner}
                    canRemove={owner && m.role !== BaseRoleTypeEnum.OWNER}
                    roles={roles}
                    onRole={(role) => void changeRole(m, role)}
                    onRemove={() => void removeMember(m)}
                  />
                ))}
              </ul>
            )}
          </ScrollArea>
          {page && <TablePagination pagination={pagination} total={page.total} noun="members" compact className="flex-none" />}
        </Card>

        <Card role="region" className={PANEL} aria-label="Invites and roles">
          <SegmentedControl label="Show" tabs value={panel} options={[...PANELS]} onChange={setPanel} className="flex-none px-3" />
          <ScrollArea className="flex-1" viewportProps={{ className: 'p-5' }}>
            {panel === 'INVITE' ? (
              <InvitePanel />
            ) : (
              <ul className="m-0 grid list-none divide-y divide-line p-0">
                {roles.map((r) => (
                  <li key={r.code} className="grid justify-items-start gap-1.5 py-3 first:pt-0 last:pb-0">
                    <Badge variant={RoleTone(r.code)} dot>{r.label}</Badge>
                    <span className="text-[13px] text-muted-foreground">{RoleSees(r, labels)}</span>
                  </li>
                ))}
              </ul>
            )}
          </ScrollArea>
        </Card>
      </div>
    </div>
  );
};
