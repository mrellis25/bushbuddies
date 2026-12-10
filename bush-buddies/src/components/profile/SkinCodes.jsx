import { useState } from 'react';
import { Check, Copy, Trash2 } from 'lucide-react';

export function SkinCodeList({ codes = [], onRemove }) {
  const [copied, setCopied] = useState(null);

  async function copy({ id, code }) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(id);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      window.prompt('Copy your skin code:', code); // clipboard blocked
    }
  }

  if (!codes.length) return <p className="text-sm text-muted">No saved skins yet.</p>;
  return (
    <ul className="space-y-2">
      {codes.map((skin) => (
        <li key={skin.id} className="flex items-center gap-2 rounded-lg border border-line p-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">{skin.title}</p>
            <code className="block truncate text-xs text-muted">{skin.code}</code>
          </div>
          <button type="button" onClick={() => copy(skin)} className="btn-ghost" aria-label={`Copy ${skin.title}`}>
            {copied === skin.id ? <Check className="size-4 text-accent" /> : <Copy className="size-4" />}
          </button>
          {onRemove && (
            <button type="button" onClick={() => onRemove(skin.id)} className="btn-danger" aria-label={`Remove ${skin.title}`}>
              <Trash2 className="size-4" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

export function SkinCodeEditor({ codes, onChange }) {
  const [draft, setDraft] = useState({ title: '', code: '' });
  const canAdd = draft.title.trim() && draft.code.trim() && codes.length < 30;

  const add = () => {
    if (!canAdd) return;
    onChange([...codes, { id: crypto.randomUUID(), title: draft.title.trim(), code: draft.code.trim() }]);
    setDraft({ title: '', code: '' });
  };
  const onEnter = (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } };

  return (
    <fieldset className="space-y-2">
      <legend className="label">Saved skin codes ({codes.length}/30)</legend>
      <SkinCodeList codes={codes} onRemove={(id) => onChange(codes.filter((c) => c.id !== id))} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          onKeyDown={onEnter} maxLength={40} placeholder="Title" aria-label="Skin title" className="input sm:w-40!" />
        <input value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value })}
          onKeyDown={onEnter} maxLength={600} placeholder="Skin code" aria-label="Skin code" className="input" />
        <button type="button" onClick={add} disabled={!canAdd} className="btn-ghost">Add</button>
      </div>
    </fieldset>
  );
}
