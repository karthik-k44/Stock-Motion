import { LogOut, Trash2 } from 'lucide-react';
import { Avatar } from '@/frontend/components/avatar';
import { Badge } from '@/frontend/components/badge';
import { Select } from '@/frontend/components/form';
import { Button } from '@/frontend/components/ui/button';
import { FormatDate } from '@/frontend/utils/format';
import { RoleTone } from '../lib/roles';
import type { MemberResponseType } from '../types';

type Props = {
  member: MemberResponseType;
  you: boolean;
  canEditRole: boolean;
  canRemove: boolean;
  roles: { code: string; label: string }[];
  onRole: (role: string) => void;
  onRemove: () => void;
};

export const MemberRow = ({ member, you, canEditRole, canRemove, roles, onRole, onRemove }: Props) => {
  const label = roles.find((r) => r.code === member.role)?.label ?? member.role;
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-5 py-3.5 sm:grid-cols-[auto_minmax(0,1fr)_170px_84px_36px]">
      <Avatar initials={member.initials} color={member.color} name={member.name} />
      <div className="min-w-0">
        <p className="m-0 flex items-center gap-2 text-sm font-semibold text-ink">
          <span className="truncate">{member.name}</span>
          {you && <span className="flex-none rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-semibold text-primary-700">You</span>}
        </p>
        <p className="m-0 truncate text-[13px] text-muted-foreground">{member.email}</p>
      </div>
      <div className="col-span-3 col-start-2 sm:col-span-1 sm:col-start-auto">
        {canEditRole ? (
          <Select aria-label={`Role of ${member.name}`} value={member.role} options={roles.map((r) => ({ value: r.code, label: r.label }))} onChange={onRole} />
        ) : (
          <Badge tone={RoleTone(member.role)}>{label}</Badge>
        )}
      </div>
      <p className="m-0 hidden text-[13px] whitespace-nowrap text-muted-foreground sm:block">{FormatDate(member.joinedAt)}</p>
      <div className="col-start-3 row-start-1 flex justify-end sm:col-start-auto sm:row-start-auto">
        {canRemove && (
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-lg text-muted-foreground hover:bg-danger-bg hover:text-danger"
            aria-label={you ? 'Leave this business' : `Remove ${member.name}`}
            title={you ? 'Leave' : 'Remove'}
            onClick={onRemove}
          >
            {you ? <LogOut className="size-4" /> : <Trash2 className="size-4" />}
          </Button>
        )}
      </div>
    </li>
  );
};
