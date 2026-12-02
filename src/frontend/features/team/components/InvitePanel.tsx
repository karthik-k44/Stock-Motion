import { Copy, Link2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/frontend/components/badge';
import { Button } from '@/frontend/components/button';
import { Card } from '@/frontend/components/card';
import { Field, Select } from '@/frontend/components/form';
import { ToastManager } from '@/frontend/components/toast';
import { Input } from '@/frontend/components/ui/input';
import { businessesService } from '@/frontend/features/businesses/services';
import { BaseRoleTypeEnum } from '@/frontend/features/businesses/types';
import { RelativeTime } from '@/frontend/utils/format';
import { RoleTone } from '../lib/roles';
import { invitesService } from '../services';

export const InvitePanel = () => {
  const business = businessesService.useBusiness();
  const roles = business.template.roles.filter((r) => r.code !== BaseRoleTypeEnum.OWNER || business.role === BaseRoleTypeEnum.OWNER);
  const [role, setRole] = useState(roles.find((r) => r.code !== BaseRoleTypeEnum.OWNER && r.code !== BaseRoleTypeEnum.MANAGER)?.code ?? roles[0].code);
  const [link, setLink] = useState<string | null>(null);
  const invites = invitesService.useGetInvites(true);
  const create = invitesService.useCreateInvite();
  const revoke = invitesService.useRevokeInvite();
  const label = (code: string) => business.template.roles.find((r) => r.code === code)?.label ?? code;

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      ToastManager.Success('Invite link copied', 'Send it to your teammate — it works once, for 7 days.');
    } catch {
      ToastManager.Info('Copy the link from the box', 'Your browser blocked clipboard access.');
    }
  };

  const pending = invites.data ?? [];

  return (
    <Card title="Invite someone" subtitle="They sign up (or sign in) from the link and join with the role you pick. Each link works once, for 7 days.">
      <div className="grid gap-3">
        <Field id="invite-role" label="Their role">
          <Select id="invite-role" value={role} options={roles.map((r) => ({ value: r.code, label: r.label }))} onChange={setRole} />
        </Field>
        <Button
          variant="primary"
          icon="plus"
          className="w-full"
          loading={create.isPending}
          onClick={() => create.mutate(role, { onSuccess: (i) => setLink(invitesService.InviteLink(i.token)) })}
        >
          Create invite link
        </Button>
        {link && (
          <div className="grid gap-2 rounded-xl border border-primary-200 bg-primary-50 p-3">
            <p className="m-0 flex items-center gap-1.5 text-[13px] font-semibold text-primary-800">
              <Link2 className="size-4" aria-hidden /> Link ready for a {label(role).toLowerCase()}
            </p>
            <div className="flex items-center gap-2">
              <Input readOnly value={link} aria-label="Invite link" onFocus={(e) => e.target.select()} className="h-8 min-w-0 flex-1 rounded-lg bg-surface font-mono text-[12px] shadow-none md:text-[12px]" />
              <Button size="sm" onClick={() => void copy(link)}>
                <Copy className="size-3.5" aria-hidden /> Copy
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <p className="m-0 mb-2 flex items-center justify-between text-[13px] font-semibold text-ink">
          Waiting to be used <span className="rounded-full bg-sunken px-2 text-[11px] text-muted-foreground tabular-nums">{pending.length}</span>
        </p>
        {pending.length === 0 ? (
          <p className="m-0 text-[13px] text-muted-foreground">No open invite links.</p>
        ) : (
          <ul className="m-0 grid list-none gap-1.5 p-0">
            {pending.map((i) => (
              <li key={i.id} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2">
                <Badge tone={RoleTone(i.role)}>{label(i.role)}</Badge>
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">expires {RelativeTime(i.expiresAt)}</span>
                <Button size="sm" variant="ghost" className="text-danger" onClick={() => revoke.mutate(i.id)}>
                  Revoke
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
};
