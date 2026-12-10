import { useState } from 'react';
import L from 'leaflet';
import { Circle, Marker, Popup, useMapEvents } from 'react-leaflet';
import { CircleDashed, MapPin, Pencil } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import { ZONE_TYPES } from '../../data/isleData';
import { MAP_SIZE } from '../../lib/zones';
import BaseMap from './BaseMap';
import ZoneForm from './ZoneForm';

const clamp = (n) => Math.round(Math.min(MAP_SIZE, Math.max(0, n)));

const pinIcon = (type) => L.divIcon({
  className: '',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  html: `<span style="display:block;width:20px;height:20px;border-radius:50%;border:3px solid #fff;background:${ZONE_TYPES[type].color}"></span>`,
});

function ClickCapture({ onPick }) {
  useMapEvents({ click: ({ latlng }) => onPick({ x: clamp(latlng.lng), y: clamp(latlng.lat) }) });
  return null;
}

function ZoneShape({ zone, editing, onSelect }) {
  const position = [zone.y, zone.x];
  const color = ZONE_TYPES[zone.type].color;
  // In edit mode a click selects the shape; otherwise it opens the popup.
  const events = editing ? { click: (e) => { L.DomEvent.stopPropagation(e); onSelect(zone); } } : {};
  const popup = !editing && (
    <Popup>
      <strong>{zone.title}</strong>
      <div style={{ color }}>{ZONE_TYPES[zone.type].label}</div>
      {zone.note && <div>{zone.note}</div>}
    </Popup>
  );
  // key forces Leaflet to rebind handlers when edit mode flips
  return zone.shape === 'circle' ? (
    <Circle key={String(editing)} center={position} radius={zone.radius} eventHandlers={events}
      bubblingMouseEvents={false} pathOptions={{ color, fillColor: color, fillOpacity: 0.22 }}>
      {popup}
    </Circle>
  ) : (
    <Marker key={`${editing}-${zone.type}`} position={position} icon={pinIcon(zone.type)} eventHandlers={events} title={zone.title}>
      {popup}
    </Marker>
  );
}

export default function TerritoryMap() {
  const { user, isStaff } = useAuth();
  const { data: zones, error } = useCollection('mapZones');
  const [editing, setEditing] = useState(false);
  const [tool, setTool] = useState('circle');
  const [draft, setDraft] = useState(null);
  const active = editing && isStaff;

  const pick = (point) => {
    if (!active) return;
    setDraft(draft
      ? { ...draft, ...point }
      : { shape: tool, type: 'safe', title: '', note: '', radius: 60, ...point });
  };

  // The draft replaces its saved version while being edited.
  const shapes = zones.filter((z) => z.id !== draft?.id);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {Object.entries(ZONE_TYPES).map(([key, { label, color }]) => (
          <span key={key} className="chip"><span className="size-2 rounded-full" style={{ background: color }} />{label}</span>
        ))}
        {isStaff && (
          <div className="ml-auto flex gap-2">
            {active && [['circle', CircleDashed, 'Circle'], ['pin', MapPin, 'Pin']].map(([id, Icon, label]) => (
              <button key={id} aria-pressed={tool === id} onClick={() => { setTool(id); setDraft(null); }}
                className={tool === id ? 'btn-ghost chip-on' : 'btn-ghost'}>
                <Icon className="size-4" aria-hidden /> {label}
              </button>
            ))}
            <button aria-pressed={active} onClick={() => { setEditing(!editing); setDraft(null); }}
              className={active ? 'btn-primary' : 'btn-ghost'}>
              <Pencil className="size-4" aria-hidden /> {active ? 'Done editing' : 'Edit Territory Mode'}
            </button>
          </div>
        )}
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
      <div className={`grid items-start gap-4 ${active ? 'lg:grid-cols-[1fr_20rem]' : ''}`}>
        <BaseMap className={active ? 'cursor-crosshair!' : ''}>
          <ClickCapture onPick={pick} />
          {shapes.map((zone) => (
            <ZoneShape key={zone.id} zone={zone} editing={active} onSelect={setDraft} />
          ))}
          {active && draft && <ZoneShape key="draft" zone={draft} editing onSelect={() => {}} />}
        </BaseMap>
        {active && (draft
          ? <ZoneForm key={draft.id ?? 'new'} zone={draft} onChange={setDraft} onClose={() => setDraft(null)} uid={user.uid} />
          : <p className="card text-sm text-muted">Click empty map to add a {tool === 'circle' ? 'territory circle' : 'pin'}, or click an existing one to edit it.</p>)}
      </div>
    </div>
  );
}
