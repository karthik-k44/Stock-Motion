import { useQueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { Badge } from '@/frontend/components/badge';
import { Card } from '@/frontend/components/card';
import { ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { PageHeader } from '@/frontend/components/layout';
import { ConfirmManager } from '@/frontend/components/modal';
import { Pagination } from '@/frontend/components/pagination';
import { paths } from '@/frontend/config/paths';
import { authService } from '@/frontend/features/auth/services';
import { businessesService } from '@/frontend/features/businesses/services';
import { BaseRoleTypeEnum, IsManagementRole } from '@/frontend/features/businesses/types';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { usePagination } from '@/frontend/hooks/use-pagination';
import { InvitePanel } from './components/InvitePanel';
import { MemberRow } from './components/MemberRow';
import { RoleCan, RoleTone } from './lib/roles';
import { invitesService, teamService } from './services';

const Stat = ({ label, value, note }: { label: string; value: ReactNode; note: string }) => (
  <div className="rounded-2xl border border-line bg-surface p-4 shadow-card">
    <p className="m-0 text-[12px] font-semibold text-muted-foreground">{label}</p>
    <p className="m-0 mt-1 text-2xl leading-none font-extrabold tracking-tight text-ink tabular-nums">{value}</p>
    <p className="m-0 mt-1.5 truncate text-xs text-muted-foreground">{note}</p>
  </div>
);

export const Team = () => {
  useDocumentTitle('Team');
  const qc = useQueryClient();
  const navigate = useNavigate();
  const business = businessesService.useBusiness();
  const { labels, roles } = business.template;
  const { data: me } = authService.useGetSession();
  const pagination = usePagination(null, 10);
  const { data: page, isPending, isError, error, refetch } = teamService.useGetMembersPage(pagination);
  const { data: everyone = [] } = teamService.useGetMembers();
  const manager = IsManagementRole(business.role);
  const { data: invites = [] } = invitesService.useGetInvites(manager);
  const updateRole = teamService.useUpdateMemberRole();
  const remove = teamService.useRemoveMember();
  const owner = business.role === BaseRoleTypeEnum.OWNER;
  const leads = everyone.filter((m) => IsManagementRole(m.role)).length;

  const removeMember = async (accountId: string, name: string) => {
    const leaving = accountId === me?.id;
    const ok = await ConfirmManager.Ask({
      title: leaving ? `Leave ${business.name}?` : `Remove ${name}?`,
      message: leaving ? 'You lose access until someone invites you again.' : 'They lose access straight away. Their history stays.',
      confirmLabel: leaving ? 'Leave' : 'Remove',
      tone: 'danger',
    });
    if (!ok) return;
    remove.mutate(accountId, {
      onSuccess: async () => {
        if (!leaving) return;
        businessesService.SelectBusiness(qc, null);
        await qc.invalidateQueries({ queryKey: businessesService.businessesKeys.mine() });
        navigate(paths.home);
      },
    });
  };

  return (
    <div className="page">
      <PageHeader title="Team" description={`Everyone working in ${business.name}, their role and what they can do.`} />

      <section aria-label="Team at a glance" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Members" value={everyone.length} note={everyone.length === 1 ? 'Just you so far' : 'People with access'} />
        <Stat label="Owners & managers" value={leads} note="Run the catalogue and settings" />
        <Stat label="Staff" value={everyone.length - leads} note={`Work ${labels.orders.toLowerCase()} and stock`} />
        <Stat label="Open invites" value={manager ? invites.length : '—'} note={manager ? 'Links not used yet' : 'Managers invite people'} />
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card title="Members" subtitle={owner ? 'As an owner you can change anyone’s role.' : 'Only owners change roles.'} flush>
          <div className="hidden grid-cols-[auto_minmax(0,1fr)_170px_84px_36px] gap-x-3 border-y border-line bg-canvas px-5 py-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase sm:grid">
            <span className="w-9" />
            <span>Person</span>
            <span>Role</span>
            <span>Joined</span>
            <span />
          </div>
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
                  canRemove={owner || m.accountId === me?.id}
                  roles={roles}
                  onRole={(role) => updateRole.mutate({ accountId: m.accountId, role })}
                  onRemove={() => void removeMember(m.accountId, m.name)}
                />
              ))}
            </ul>
          )}
          {page && <Pagination pagination={pagination} total={page.total} noun="members" compact />}
        </Card>

        <div className="grid gap-5">
          {manager && <InvitePanel />}
          <Card title="What each role can do">
            <ul className="m-0 grid list-none gap-4 p-0">
              {[...roles.filter((r) => IsManagementRole(r.code)).map((r) => [r]), roles.filter((r) => !IsManagementRole(r.code))]
                .filter((group) => group.length > 0)
                .map((group) => (
                  <li key={group[0].code} className="grid gap-1.5">
                    <span className="flex flex-wrap gap-1.5">
                      {group.map((r) => (
                        <Badge key={r.code} tone={RoleTone(r.code)}>
                          {r.label}
                        </Badge>
                      ))}
                    </span>
                    <span className="text-[13px] text-muted-foreground">{RoleCan(group[0].code, labels.orders.toLowerCase())}</span>
                  </li>
                ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
};
