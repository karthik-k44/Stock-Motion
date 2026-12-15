import { Copy, Link2 } from 'lucide-react';
import { useState } from 'react';
import { FormField, OptionSelect } from '@/frontend/components/form';
import { Badge } from '@/frontend/components/ui/badge';
import { Button } from '@/frontend/components/ui/button';
import { Card } from '@/frontend/components/ui/card';
import { Input } from '@/frontend/components/ui/input';
import { toast } from '@/frontend/components/ui/sonner';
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
      toast.success('Invite link copied', { description: 'Send it to your teammate. It works once, for 7 days.' });
    } catch {
      toast.info('Copy the link from the box', { description: 'Your browser blocked clipboard access.' });
    }
  };

  const pending = invites.data ?? [];

  return (
    <>
      <p className="m-0 mb-4 text-[13px] text-muted-foreground">They join from the link with the role you pick. Each link works once, for 7 days.</p>
      <div className="grid gap-3">
        <FormField id="invite-role" label="Their role">
          <OptionSelect id="invite-role" value={role} options={roles.map((r) => ({ value: r.code, label: r.label }))} onChange={setRole} />
        </FormField>
        <Button
          icon="plus"
          className="w-full"
          loading={create.isPending}
          onClick={() => create.mutate(role, { onSuccess: (i) => setLink(invitesService.InviteLink(i.token)) })}
        >
          Create invite link
        </Button>
        {link && (
          <Card className="grid gap-2 rounded-xl border-primary-200 bg-primary-50 p-3 shadow-none">
            <p className="m-0 flex items-center gap-1.5 text-[13px] font-semibold text-primary-800">
              <Link2 className="size-4" aria-hidden /> Link ready for a {label(role).toLowerCase()}
            </p>
            <div className="flex items-center gap-2">
              <Input readOnly value={link} aria-label="Invite link" onFocus={(e) => e.target.select()} className="h-8 min-w-0 flex-1 rounded-lg bg-surface font-mono text-[12px] shadow-none md:text-[12px]" />
              <Button variant="outline" size="sm" onClick={() => void copy(link)}>
                <Copy className="size-3.5" aria-hidden /> Copy
              </Button>
            </div>
          </Card>
        )}
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <p className="m-0 mb-2 flex items-center justify-between text-[13px] font-semibold text-ink">
          Waiting to be used <Badge variant="secondary" size="sm" className="tabular-nums">{pending.length}</Badge>
        </p>
        {pending.length === 0 ? (
          <p className="m-0 text-[13px] text-muted-foreground">No open invite links.</p>
        ) : (
          <ul className="m-0 grid list-none gap-1.5 p-0">
            {pending.map((i) => (
              <li key={i.id} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2">
                <Badge variant={RoleTone(i.role)} dot>{label(i.role)}</Badge>
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">expires {RelativeTime(i.expiresAt)}</span>
                <Button size="sm" variant="ghost" className="text-danger" onClick={() => revoke.mutate(i.id)}>
                  Revoke
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};
