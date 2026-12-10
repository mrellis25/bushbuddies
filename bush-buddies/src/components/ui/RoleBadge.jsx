import { Clock, Crown, Shield, ShieldCheck, Leaf } from 'lucide-react';

const ROLES = {
  pending: { label: 'Pending', icon: Clock, className: 'text-muted' },
  member: { label: 'Member', icon: Leaf, className: 'text-accent' },
  moderator: { label: 'Moderator', icon: Shield, className: 'text-sky-300' },
  admin: { label: 'Admin', icon: ShieldCheck, className: 'text-violet-300' },
  owner: { label: 'Owner', icon: Crown, className: 'text-accent-2' },
};

export default function RoleBadge({ role }) {
  const { label, icon: Icon, className } = ROLES[role] ?? ROLES.pending;
  return (
    <span className={`chip ${className}`}>
      <Icon className="size-3" aria-hidden /> {label}
    </span>
  );
}
