import { useState } from 'react';
import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { MessageCircle, Upload } from 'lucide-react';
import { db, storage } from '../../firebase';
import { ALL_DINOSAURS } from '../../data/isleData';
import { discordEnabled, startDiscordAuth } from '../../lib/discord';
import { errorMessage } from '../../lib/format';
import Avatar from '../ui/Avatar';
import { SkinCodeEditor } from './SkinCodes';

export default function ProfileEditor({ profile, onDone }) {
  const [form, setForm] = useState({
    displayName: profile.displayName,
    bio: profile.bio ?? '',
    steamId: profile.steamId ?? '',
    photoURL: profile.photoURL ?? '',
    avatarSource: profile.avatarSource ?? 'none',
    favoriteDinos: profile.favoriteDinos ?? [],
    skinCodes: profile.skinCodes ?? [],
  });
  const [servers, setServers] = useState((profile.preferredServers ?? []).join(', '));
  const [status, setStatus] = useState({ busy: false, error: '' });

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const toggleDino = (name) => setForm({
    ...form,
    favoriteDinos: form.favoriteDinos.includes(name)
      ? form.favoriteDinos.filter((d) => d !== name)
      : [...form.favoriteDinos, name],
  });

  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size >= 3 * 1024 * 1024 || !/^image\/(png|jpeg|webp|gif)$/.test(file.type)) {
      setStatus({ busy: false, error: 'Use a PNG, JPG, WEBP or GIF under 3 MB.' });
      return;
    }
    setStatus({ busy: true, error: '' });
    try {
      const fileRef = ref(storage, `avatars/${profile.uid}/avatar`);
      await uploadBytes(fileRef, file, { contentType: file.type });
      const photoURL = await getDownloadURL(fileRef);
      setForm((f) => ({ ...f, photoURL, avatarSource: 'upload' }));
      setStatus({ busy: false, error: '' });
    } catch (error) {
      setStatus({ busy: false, error: errorMessage(error) });
    }
  }

  async function save(e) {
    e.preventDefault();
    setStatus({ busy: true, error: '' });
    try {
      const displayName = form.displayName.trim();
      const batch = writeBatch(db);
      batch.update(doc(db, 'users', profile.uid), {
        ...form,
        displayName,
        preferredServers: servers.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 10),
        updatedAt: serverTimestamp(),
      });
      // Keep the live roster entry in step with name / avatar changes.
      const checkInRef = doc(db, 'checkIns', profile.uid);
      if ((await getDoc(checkInRef)).exists() && profile.role !== 'pending') {
        batch.update(checkInRef, { displayName, photoURL: form.photoURL, updatedAt: serverTimestamp() });
      }
      await batch.commit();
      onDone();
    } catch (error) {
      setStatus({ busy: false, error: errorMessage(error) });
    }
  }

  return (
    <form onSubmit={save} className="card space-y-5">
      <h2 className="text-xl">Edit profile</h2>
      <div className="flex flex-wrap items-center gap-3">
        <Avatar src={form.photoURL} name={form.displayName} size="lg" />
        <label className="btn-ghost cursor-pointer focus-within:outline-2 focus-within:outline-accent">
          <Upload className="size-4" aria-hidden /> Upload avatar
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={upload} className="sr-only" />
        </label>
        {profile.discordAvatarUrl && (
          <button type="button" className="btn-ghost"
            onClick={() => setForm({ ...form, photoURL: profile.discordAvatarUrl, avatarSource: 'discord' })}>
            Use Discord avatar
          </button>
        )}
        {!profile.discordId && discordEnabled && (
          <button type="button" className="btn-ghost" onClick={() => startDiscordAuth('link')}>
            <MessageCircle className="size-4" aria-hidden /> Link Discord
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="label">Display name</span>
          <input value={form.displayName} onChange={set('displayName')} minLength={2} maxLength={32} required className="input" />
        </label>
        <label>
          <span className="label">Steam ID (optional, 17 digits)</span>
          <input value={form.steamId} onChange={set('steamId')} pattern="\d{17}" inputMode="numeric" className="input" />
        </label>
      </div>
      <label className="block">
        <span className="label">Bio</span>
        <textarea value={form.bio} onChange={set('bio')} maxLength={500} rows={3} className="input" />
      </label>
      <label className="block">
        <span className="label">Preferred servers (comma separated)</span>
        <input value={servers} onChange={(e) => setServers(e.target.value)} maxLength={300} className="input" />
      </label>

      <fieldset>
        <legend className="label">Favorite dinosaurs</legend>
        <div className="flex flex-wrap gap-2">
          {ALL_DINOSAURS.map((name) => {
            const on = form.favoriteDinos.includes(name);
            return (
              <button key={name} type="button" aria-pressed={on} onClick={() => toggleDino(name)}
                className={`chip ${on ? 'chip-on' : 'text-muted'}`}>
                {name}
              </button>
            );
          })}
        </div>
      </fieldset>

      <SkinCodeEditor codes={form.skinCodes} onChange={(skinCodes) => setForm({ ...form, skinCodes })} />

      {status.error && <p role="alert" className="text-sm text-danger">{status.error}</p>}
      <div className="flex gap-2">
        <button disabled={status.busy} className="btn-primary">Save profile</button>
        <button type="button" onClick={onDone} className="btn-ghost">Cancel</button>
      </div>
    </form>
  );
}
