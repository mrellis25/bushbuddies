import { useState } from 'react';
import { Link } from 'react-router-dom';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { Check, X } from 'lucide-react';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { useCollection, useDocument } from '../../hooks/useFirestore';
import { assignableRoles, rankOf } from '../../lib/roles';
import { errorMessage } from '../../lib/format';
import Avatar from '../ui/Avatar';
import RoleBadge from '../ui/RoleBadge';
import Spinner from '../ui/Spinner';

const FILTERS = {
  pending: { label: 'Pending', match: (m) => m.role === 'pending' && m.applicationStatus !== 'denied' },
  approved: { label: 'Approved', match: (m) => m.role !== 'pending' },
  denied: { label: 'Denied', match: (m) => m.role === 'pending' && m.applicationStatus === 'denied' },
  all: { label: 'All', match: () => true },
};

async function setMembership(uid, role, applicationStatus = 'open') {
  const batch = writeBatch(db);
  batch.update(doc(db, 'users', uid), { role, applicationStatus, updatedAt: serverTimestamp() });
  if (role === 'pending') batch.delete(doc(db, 'checkIns', uid)); // revoke live presence too
  await batch.commit();
}

function MemberRow({ member, onAction }) {
  const { profile } = useAuth();
  const roles = assignableRoles(profile, member);
  const { data: account } = useDocument(`users/${member.id}/private/account`);

  return (
    <li className="card flex flex-wrap items-center gap-3 p-4">
      <Avatar src={member.photoURL} name={member.displayName} />
      <div className="mr-auto min-w-0">
        <Link to={`/profile/${member.id}`} className="font-bold hover:text-accent">{member.displayName}</Link>
        <p className="truncate text-xs text-muted">
          {[member.discordUsername && `Discord: ${member.discordUsername}`, account?.email].filter(Boolean).join(' · ') || 'No contact info'}
        </p>
      </div>
      <RoleBadge role={member.role} />
      {roles.length > 0 && member.role === 'pending' && (
        <>
          <button onClick={() => onAction(() => setMembership(member.id, 'member'))} className="btn-primary">
            <Check className="size-4" aria-hidden /> Approve
          </button>
          {member.applicationStatus !== 'denied' && (
            <button onClick={() => onAction(() => setMembership(member.id, 'pending', 'denied'))} className="btn-danger">
              <X className="size-4" aria-hidden /> Deny
            </button>
          )}
        </>
      )}
      {roles.length > 0 && member.role !== 'pending' && (
        <select value={member.role} aria-label={`Role for ${member.displayName}`} className="input w-auto!"
          onChange={(e) => {
            const role = e.target.value;
            if (window.confirm(`Change ${member.displayName} to ${role}?`)) onAction(() => setMembership(member.id, role));
          }}>
          {roles.map((role) => <option key={role} value={role}>{role}</option>)}
        </select>
      )}
    </li>
  );
}

export default function MemberManager() {
  const { data: members, loading, error } = useCollection('users');
  const [filter, setFilter] = useState('pending');
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState('');

  const onAction = async (action) => {
    setActionError('');
    try {
      await action();
    } catch (e) {
      setActionError(errorMessage(e));
    }
  };

  if (loading) return <Spinner />;
  const visible = members
    .filter(FILTERS[filter].match)
    .filter((m) => m.displayName.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => rankOf(b.role) - rankOf(a.role) || a.displayName.localeCompare(b.displayName));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {Object.entries(FILTERS).map(([key, { label, match }]) => (
          <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}
            className={`chip ${filter === key ? 'chip-on' : 'text-muted'}`}>
            {label} ({members.filter(match).length})
          </button>
        ))}
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search"
          aria-label="Search users" className="input ml-auto w-48!" />
      </div>
      {(error || actionError) && <p role="alert" className="text-sm text-danger">{actionError || error.message}</p>}
      {visible.length === 0 && <p className="card text-center text-sm text-muted">Nobody here.</p>}
      <ul className="space-y-2">
        {visible.map((m) => <MemberRow key={m.id} member={m} onAction={onAction} />)}
      </ul>
    </div>
  );
}
