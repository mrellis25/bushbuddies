import { useEffect, useState } from 'react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from '../../firebase';
import { useDocument } from '../../hooks/useFirestore';
import { useSite } from '../../context/SiteContext';
import { errorMessage } from '../../lib/format';
import Spinner from '../ui/Spinner';

function SettingsForm({ initial }) {
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState({ busy: false, error: '', saved: false });
  const set = (key, value) => { setForm({ ...form, [key]: value }); setStatus((s) => ({ ...s, saved: false })); };

  async function save(e) {
    e.preventDefault();
    setStatus({ busy: true, error: '', saved: false });
    try {
      const { requireApproval, discordInvite, announcement, announcementActive, mapRoomName, mapRoomPassword } = form;
      const batch = writeBatch(db);
      batch.set(doc(db, 'siteConfig', 'settings'), {
        requireApproval, announcementActive,
        discordInvite: discordInvite.trim(),
        announcement: announcement.trim(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'siteConfig', 'private'), { mapRoomName, mapRoomPassword });
      await batch.commit();
      setStatus({ busy: false, error: '', saved: true });
    } catch (error) {
      setStatus({ busy: false, error: errorMessage(error), saved: false });
    }
  }

  const text = (key, label, props) => (
    <label className="block">
      <span className="label">{label}</span>
      <input value={form[key]} onChange={(e) => set(key, e.target.value)} className="input" {...props} />
    </label>
  );
  const toggle = (key, label, hint) => (
    <label className="flex items-start gap-3">
      <input type="checkbox" checked={form[key]} onChange={(e) => set(key, e.target.checked)}
        className="mt-1 size-4 accent-(--accent-primary)" />
      <span className="text-sm font-semibold">{label}{hint && <span className="block font-normal text-muted">{hint}</span>}</span>
    </label>
  );

  return (
    <form onSubmit={save} className="card max-w-xl space-y-4">
      {toggle('requireApproval', 'New sign-ups require admin approval', 'Applies to new accounts only. Existing pending users still need approving.')}
      {text('discordInvite', 'Discord invite link', { type: 'url', placeholder: 'https://discord.gg/…',
        pattern: 'https://(discord\\.gg|discord\\.com/invite)/[A-Za-z0-9\\-]+' })}
      {text('announcement', 'Announcement', { maxLength: 300 })}
      {toggle('announcementActive', 'Show announcement banner')}
      <div className="grid gap-3 sm:grid-cols-2">
        {text('mapRoomName', 'Map room name (members only)', { maxLength: 60 })}
        {text('mapRoomPassword', 'Map room password', { maxLength: 60 })}
      </div>
      {status.error && <p role="alert" className="text-sm text-danger">{status.error}</p>}
      <button disabled={status.busy} className="btn-primary">{status.saved ? 'Saved' : 'Save settings'}</button>
    </form>
  );
}

export default function SiteSettings() {
  const site = useSite();
  const { data: room, loading } = useDocument('siteConfig/private');
  const [ready, setReady] = useState(false);
  useEffect(() => { if (!loading) setReady(true); }, [loading]);

  if (!ready) return <Spinner />;
  const { requireApproval, discordInvite, announcement, announcementActive } = site;
  return (
    <SettingsForm initial={{
      requireApproval, discordInvite, announcement, announcementActive,
      mapRoomName: room?.mapRoomName ?? '',
      mapRoomPassword: room?.mapRoomPassword ?? '',
    }} />
  );
}
