import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useCollection } from '../hooks/useFirestore';
import { ALL_DINOSAURS } from '../data/isleData';
import { rankOf } from '../lib/roles';
import Avatar from '../components/ui/Avatar';
import RoleBadge from '../components/ui/RoleBadge';
import Spinner from '../components/ui/Spinner';

export default function Members() {
  const { data: members, loading, error } = useCollection('users', ['role', 'in', ['member', 'moderator', 'admin', 'owner']]);
  const { data: checkIns } = useCollection('checkIns');
  const [search, setSearch] = useState('');
  const [dino, setDino] = useState('');

  if (loading) return <Spinner />;

  const live = new Map(checkIns.map((c) => [c.id, c]));
  const term = search.trim().toLowerCase();
  const visible = members
    .filter((m) => m.displayName.toLowerCase().includes(term))
    .filter((m) => !dino || m.favoriteDinos?.includes(dino))
    .sort((a, b) => rankOf(b.role) - rankOf(a.role) || a.displayName.localeCompare(b.displayName));

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-3xl">Members <span className="text-accent">{visible.length}</span></h1>
        <div className="relative">
          <Search className="absolute top-2.5 left-3 size-4 text-muted" aria-hidden />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name" aria-label="Search members" className="input pl-9!" />
        </div>
        <select value={dino} onChange={(e) => setDino(e.target.value)} aria-label="Filter by favorite dinosaur" className="input w-auto!">
          <option value="">Any favorite dino</option>
          {ALL_DINOSAURS.map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>
      {error && <p role="alert" className="text-danger">{error.message}</p>}
      {visible.length === 0 && <p className="card text-center text-sm text-muted">No members match.</p>}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((m) => (
          <li key={m.id}>
            <Link to={`/profile/${m.id}`} className="card block h-full p-4 transition hover:border-accent">
              <div className="flex items-center gap-3">
                <Avatar src={m.photoURL} name={m.displayName} />
                <div className="min-w-0">
                  <p className="truncate font-bold">{m.displayName}</p>
                  <RoleBadge role={m.role} />
                </div>
              </div>
              {live.has(m.id) && (
                <p className="mt-3 text-sm text-accent-2">● Live: {live.get(m.id).species} · {live.get(m.id).region}</p>
              )}
              {m.favoriteDinos?.length > 0 && (
                <p className="mt-2 text-xs text-muted">{m.favoriteDinos.join(' · ')}</p>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
