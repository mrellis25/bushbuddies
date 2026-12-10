import { useState } from 'react';
import { deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useCollection } from '../../hooks/useFirestore';
import { errorMessage, isStale, timeAgo } from '../../lib/format';
import Spinner from '../ui/Spinner';

export default function CheckInModeration() {
  const { data: checkIns, loading } = useCollection('checkIns');
  const [error, setError] = useState('');
  const stale = checkIns.filter(isStale);

  const checkOut = async (list, question) => {
    if (!window.confirm(question)) return;
    setError('');
    try {
      await Promise.all(list.map((c) => deleteDoc(doc(db, 'checkIns', c.id))));
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  if (loading) return <Spinner />;
  return (
    <div className="space-y-3">
      {stale.length > 0 && (
        <button className="btn-danger" onClick={() => checkOut(stale, `Check out ${stale.length} stale entries?`)}>
          Check out all stale (3h+): {stale.length}
        </button>
      )}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {checkIns.length === 0 && <p className="card text-center text-sm text-muted">No one is checked in.</p>}
      <ul className="space-y-2">
        {checkIns.map((c) => (
          <li key={c.id} className="card flex flex-wrap items-center gap-3 p-4">
            <div className="mr-auto">
              <p className="font-bold">{c.displayName}</p>
              <p className="text-sm text-muted">
                {c.species} · {c.growth}% · {c.region} · {timeAgo(c.updatedAt)}
                {isStale(c) && <span className="text-accent-2"> · stale</span>}
              </p>
              {c.note && <p className="text-sm break-words">“{c.note}”</p>}
            </div>
            <button className="btn-danger" onClick={() => checkOut([c], `Force check out ${c.displayName}?`)}>
              Force check out
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
