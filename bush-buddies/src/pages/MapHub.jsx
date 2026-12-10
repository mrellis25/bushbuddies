import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useDocument } from '../hooks/useFirestore';
import Tabs from '../components/ui/Tabs';
import BaseMap from '../components/map/BaseMap';
import TerritoryMap from '../components/map/TerritoryMap';

const TABS = [{ id: 'intel', label: 'Live Intel Map' }, { id: 'territory', label: 'Bush Buddies Territory' }];
const INTEL_URL = 'https://myislemap.com/';

function IntelMap() {
  const { data: room } = useDocument('siteConfig/private');
  const [source, setSource] = useState('live');

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-start gap-4 text-sm">
        <ol className="mr-auto list-inside list-decimal space-y-1 text-muted">
          <li>Open the map below, or in its own tab.</li>
          <li>Choose the option to join a map room.</li>
          <li>Enter the squad room name and password shown here.</li>
        </ol>
        <dl className="grid grid-cols-[auto_auto] gap-x-3 gap-y-1">
          <dt className="text-muted">Room</dt>
          <dd><code>{room?.mapRoomName || 'Ask a moderator'}</code></dd>
          <dt className="text-muted">Password</dt>
          <dd><code>{room?.mapRoomPassword || 'Ask a moderator'}</code></dd>
        </dl>
        <a href={INTEL_URL} target="_blank" rel="noreferrer" className="btn-ghost">
          <ExternalLink className="size-4" aria-hidden /> Open in new tab
        </a>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {[['live', 'Live (myislemap)'], ['static', 'Static map']].map(([id, label]) => (
          <button key={id} aria-pressed={source === id} onClick={() => setSource(id)}
            className={`chip ${source === id ? 'chip-on' : 'text-muted'}`}>
            {label}
          </button>
        ))}
        <span className="text-xs text-muted">
          {source === 'live' ? 'Blank frame? Switch to the static map or open in a new tab.' : 'Reference only: no live positions.'}
        </span>
      </div>
      {source === 'live' ? (
        <iframe src={INTEL_URL} title="myislemap.com live map" loading="lazy"
          allow="clipboard-read; clipboard-write" referrerPolicy="strict-origin-when-cross-origin"
          className="h-[75vh] min-h-96 w-full rounded-2xl border border-line bg-bg-elevated" />
      ) : (
        <BaseMap />
      )}
    </div>
  );
}

export default function MapHub() {
  const [tab, setTab] = useState('intel');
  return (
    <>
      <h1 className="mb-4 text-3xl">Gateway</h1>
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'intel' ? <IntelMap /> : <TerritoryMap />}
    </>
  );
}
