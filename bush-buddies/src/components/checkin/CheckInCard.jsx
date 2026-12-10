import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import Avatar from '../ui/Avatar';
import { isStale, timeAgo } from '../../lib/format';

export default function CheckInCard({ checkIn }) {
  const { uid, displayName, photoURL, species, growth, region, skin, note, updatedAt } = checkIn;
  const stale = isStale(checkIn);

  return (
    <li className={`card p-4 ${stale ? 'opacity-60' : ''}`}>
      <div className="flex items-center gap-3">
        <Avatar src={photoURL} name={displayName} />
        <div className="min-w-0">
          <Link to={`/profile/${uid}`} className="block truncate font-bold hover:text-accent">{displayName}</Link>
          <p className="text-sm font-semibold" style={{ color: `var(--diet-${checkIn.diet})` }}>{species}</p>
        </div>
        <span className="ml-auto text-lg font-bold tabular-nums">{growth}%</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full bg-accent" style={{ width: `${growth}%` }} />
      </div>
      <p className="mt-3 flex items-center gap-1 text-sm">
        <MapPin className="size-4 text-accent" aria-hidden /> {region}
      </p>
      {skin && <p className="mt-1 text-sm text-muted">Markings: {skin}</p>}
      {note && <p className="mt-1 text-sm break-words text-muted">“{note}”</p>}
      <p className="mt-2 text-xs text-muted">{stale ? 'Possibly AFK · ' : ''}Updated {timeAgo(updatedAt)}</p>
    </li>
  );
}
