import { useEffect, useState } from 'react';
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { LogOut, Radio } from 'lucide-react';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { DIET_LABELS, DINOSAURS, REGIONS, dietOf } from '../../data/isleData';
import { errorMessage } from '../../lib/format';

const EMPTY = { species: '', growth: 25, skin: '', region: '', note: '' };
const pick = (data) => Object.fromEntries(Object.keys(EMPTY).map((key) => [key, data?.[key] ?? EMPTY[key]]));

export default function CheckInForm({ current }) {
  const { user, profile } = useAuth();
  const [form, setForm] = useState(() => pick(current));
  const [status, setStatus] = useState({ busy: false, error: '' });
  const checkedIn = Boolean(current);

  // Re-sync when the saved entry changes (other tab, force check-out).
  const version = current?.updatedAt?.toMillis();
  useEffect(() => { if (current) setForm(pick(current)); }, [version]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const setGrowth = (e) => {
    const value = Math.round(Number(e.target.value));
    setForm({ ...form, growth: Math.min(100, Math.max(0, value || 0)) });
  };

  async function run(action) {
    setStatus({ busy: true, error: '' });
    try {
      await action();
      setStatus({ busy: false, error: '' });
    } catch (error) {
      setStatus({ busy: false, error: errorMessage(error) });
    }
  }

  const submit = (e) => {
    e.preventDefault();
    run(() => setDoc(doc(db, 'checkIns', user.uid), {
      ...form,
      skin: form.skin.trim(),
      note: form.note.trim(),
      uid: user.uid,
      displayName: profile.displayName,
      photoURL: profile.photoURL ?? '',
      diet: dietOf(form.species),
      checkedInAt: current?.checkedInAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
    }));
  };

  const checkOut = () => run(async () => {
    await deleteDoc(doc(db, 'checkIns', user.uid));
    setForm(EMPTY);
  });

  return (
    <form onSubmit={submit} className="card space-y-4">
      <h2 className="flex items-center gap-2 text-xl">
        <Radio className={`size-5 ${checkedIn ? 'animate-pulse text-accent-2' : 'text-muted'}`} aria-hidden />
        {checkedIn ? "You're live" : 'Check in'}
      </h2>

      <label className="block">
        <span className="label">Species</span>
        <select value={form.species} onChange={set('species')} required className="input">
          <option value="" disabled>Choose your dino</option>
          {Object.entries(DINOSAURS).map(([diet, list]) => (
            <optgroup key={diet} label={DIET_LABELS[diet]}>
              {list.map((name) => <option key={name}>{name}</option>)}
            </optgroup>
          ))}
        </select>
      </label>

      <div>
        <span className="label">Growth %</span>
        <div className="flex items-center gap-3">
          <input type="range" min="0" max="100" value={form.growth} onChange={setGrowth}
            aria-label="Growth percentage" className="w-full accent-(--accent-primary)" />
          <input type="number" min="0" max="100" value={form.growth} onChange={setGrowth}
            aria-label="Growth percentage value" className="input w-20!" />
        </div>
      </div>

      <label className="block">
        <span className="label">Skin / color markings</span>
        <input value={form.skin} onChange={set('skin')} maxLength={80} className="input"
          placeholder="Dark green, orange crest" />
      </label>

      <label className="block">
        <span className="label">Gateway region</span>
        <select value={form.region} onChange={set('region')} required className="input">
          <option value="" disabled>Where are you?</option>
          {REGIONS.map((region) => <option key={region}>{region}</option>)}
        </select>
      </label>

      <label className="block">
        <span className="label">Status note (optional)</span>
        <input value={form.note} onChange={set('note')} maxLength={140} className="input"
          placeholder="Server, nesting, need food…" />
      </label>

      {status.error && <p role="alert" className="text-sm text-danger">{status.error}</p>}
      <button disabled={status.busy} className="btn-primary w-full">
        {checkedIn ? 'Update status' : 'Go live'}
      </button>
      {checkedIn && (
        <button type="button" onClick={checkOut} disabled={status.busy} className="btn-danger w-full py-3">
          <LogOut className="size-4" aria-hidden /> Check Out
        </button>
      )}
    </form>
  );
}
