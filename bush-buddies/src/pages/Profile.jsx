import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDocument } from '../hooks/useFirestore';
import Avatar from '../components/ui/Avatar';
import RoleBadge from '../components/ui/RoleBadge';
import Spinner from '../components/ui/Spinner';
import LiveStatus from '../components/profile/LiveStatus';
import ProfileEditor from '../components/profile/ProfileEditor';
import { SkinCodeList } from '../components/profile/SkinCodes';

const Tags = ({ items, empty }) => (items?.length
  ? <div className="flex flex-wrap gap-2">{items.map((item) => <span key={item} className="chip">{item}</span>)}</div>
  : <p className="text-sm text-muted">{empty}</p>);

export default function Profile() {
  const params = useParams();
  const { user, isApproved } = useAuth();
  const uid = params.uid === 'me' ? user.uid : params.uid;
  const own = uid === user.uid;
  const { data: profile, loading, error } = useDocument(`users/${uid}`);
  const [editing, setEditing] = useState(false);

  useEffect(() => setEditing(false), [uid]);

  if (loading) return <Spinner />;
  if (error || !profile) {
    return <p className="card text-center text-muted">{error && !isApproved ? 'Only approved members can view other profiles.' : 'Profile not found.'}</p>;
  }
  if (editing && own) return <ProfileEditor profile={profile} onDone={() => setEditing(false)} />;

  return (
    <div className="space-y-4">
      <header className="card flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <Avatar src={profile.photoURL} name={profile.displayName} size="lg" />
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="text-3xl break-words">{profile.displayName}</h1>
          <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
            <RoleBadge role={profile.role} />
            {profile.discordUsername && <span className="chip text-muted">Discord: {profile.discordUsername}</span>}
          </div>
          {(isApproved || own) && <LiveStatus uid={uid} />}
        </div>
        {own && (
          <button onClick={() => setEditing(true)} className="btn-ghost">
            <Pencil className="size-4" aria-hidden /> Edit
          </button>
        )}
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="card space-y-4">
          <div>
            <h2 className="mb-2 text-lg">About</h2>
            <p className="text-sm break-words whitespace-pre-wrap text-muted">{profile.bio || 'No bio yet.'}</p>
          </div>
          <div>
            <h2 className="mb-2 text-lg">Favorite dinosaurs</h2>
            <Tags items={profile.favoriteDinos} empty="None picked yet." />
          </div>
          <div>
            <h2 className="mb-2 text-lg">Preferred servers</h2>
            <Tags items={[...new Set(profile.preferredServers ?? [])]} empty="None listed." />
          </div>
          {profile.steamId && <p className="text-sm text-muted">Steam ID: {profile.steamId}</p>}
        </section>
        <section className="card">
          <h2 className="mb-3 text-lg">Saved skin codes</h2>
          <SkinCodeList codes={profile.skinCodes} />
        </section>
      </div>
    </div>
  );
}
