import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import { ZONE_TYPES } from '../../data/isleData';
import { deleteZone } from '../../lib/zones';
import { errorMessage } from '../../lib/format';
import ZoneForm from '../map/ZoneForm';
import Spinner from '../ui/Spinner';

export default function ZoneManager() {
  const { user } = useAuth();
  const { data: zones, loading } = useCollection('mapZones');
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');

  const remove = async (zone) => {
    if (!window.confirm(`Delete “${zone.title}”?`)) return;
    try {
      await deleteZone(zone.id);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  if (loading) return <Spinner />;
  return (
    <div className="space-y-2">
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {zones.length === 0 && <p className="card text-center text-sm text-muted">No zones yet. Add them from Map → Territory.</p>}
      {zones.map((zone) => (draft?.id === zone.id ? (
        // Text and radius only here; reposition on the map itself.
        <ZoneForm key={zone.id} zone={draft} onChange={setDraft} onClose={() => setDraft(null)} uid={user.uid} />
      ) : (
        <div key={zone.id} className="card flex items-center gap-3 p-4">
          <span className="size-3 shrink-0 rounded-full" style={{ background: ZONE_TYPES[zone.type].color }} />
          <div className="mr-auto min-w-0">
            <p className="font-bold">{zone.title}</p>
            <p className="truncate text-sm text-muted">
              {ZONE_TYPES[zone.type].label} · {zone.shape === 'circle' ? `radius ${zone.radius}` : 'pin'} · {zone.x}, {zone.y}
            </p>
          </div>
          <button onClick={() => setDraft(zone)} className="btn-ghost" aria-label={`Edit ${zone.title}`}><Pencil className="size-4" /></button>
          <button onClick={() => remove(zone)} className="btn-danger" aria-label={`Delete ${zone.title}`}><Trash2 className="size-4" /></button>
        </div>
      )))}
    </div>
  );
}
