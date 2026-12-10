import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ZONE_TYPES } from '../../data/isleData';
import { deleteZone, saveZone } from '../../lib/zones';
import { errorMessage } from '../../lib/format';

/** Controlled editor for a new or existing zone. */
export default function ZoneForm({ zone, onChange, onClose, uid }) {
  const [status, setStatus] = useState({ busy: false, error: '' });
  const set = (key, value) => onChange({ ...zone, [key]: value });

  async function run(action) {
    setStatus({ busy: true, error: '' });
    try {
      await action();
      onClose();
    } catch (error) {
      setStatus({ busy: false, error: errorMessage(error) });
    }
  }

  return (
    <form className="card space-y-3" onSubmit={(e) => { e.preventDefault(); run(() => saveZone(zone, uid)); }}>
      <h2 className="text-lg">{zone.id ? 'Edit' : 'New'} {zone.shape === 'circle' ? 'territory' : 'pin'}</h2>
      <label className="block">
        <span className="label">Type</span>
        <select value={zone.type} onChange={(e) => set('type', e.target.value)} className="input">
          {Object.entries(ZONE_TYPES).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="label">Title</span>
        <input value={zone.title} onChange={(e) => set('title', e.target.value)} maxLength={60} required pattern=".*\S.*" className="input" />
      </label>
      <label className="block">
        <span className="label">Note</span>
        <textarea value={zone.note} onChange={(e) => set('note', e.target.value)} maxLength={300} rows={3} className="input" />
      </label>
      {zone.shape === 'circle' && (
        <label className="block">
          <span className="label">Radius: {zone.radius}</span>
          <input type="range" min="10" max="300" value={zone.radius} onChange={(e) => set('radius', Number(e.target.value))}
            className="w-full accent-(--accent-primary)" />
        </label>
      )}
      <p className="text-xs text-muted">To move it, use Map → Territory → Edit mode and click the new spot.</p>
      {status.error && <p role="alert" className="text-sm text-danger">{status.error}</p>}
      <div className="flex gap-2">
        <button disabled={status.busy} className="btn-primary">Save</button>
        <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
        {zone.id && (
          <button type="button" disabled={status.busy} className="btn-danger ml-auto" aria-label="Delete zone"
            onClick={() => window.confirm(`Delete “${zone.title}”?`) && run(() => deleteZone(zone.id))}>
            <Trash2 className="size-4" />
          </button>
        )}
      </div>
    </form>
  );
}
