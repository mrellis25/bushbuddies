import { useState } from 'react';
import { ALL_DINOSAURS, DIET_LABELS, dietOf } from '../../data/isleData';
import { speciesArt } from '../../data/speciesArt';

function Medallion({ species }) {
  const art = speciesArt[species.toLowerCase()];
  const color = `var(--diet-${dietOf(species)})`;
  return (
    <span aria-hidden className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border-2 bg-black/40 font-display text-lg"
      style={{ borderColor: color, color }}>
      {art ? <img src={art} alt="" className="size-full object-cover" /> : species.slice(0, 2).toUpperCase()}
    </span>
  );
}

/** Which species the pack is playing right now. Clicking one filters the roster. */
export default function SpeciesGrid({ checkIns, selected, onSelect }) {
  const [diet, setDiet] = useState('');
  const [showAll, setShowAll] = useState(false);

  const stats = ALL_DINOSAURS.map((species) => {
    const live = checkIns.filter((c) => c.species === species);
    const growth = live.reduce((sum, c) => sum + c.growth, 0);
    return { species, count: live.length, growth: live.length ? Math.round(growth / live.length) : 0 };
  })
    .filter((s) => !diet || dietOf(s.species) === diet)
    .sort((a, b) => b.count - a.count || a.species.localeCompare(b.species));

  const active = stats.filter((s) => s.count);
  const idle = stats.filter((s) => !s.count);

  return (
    <section aria-labelledby="species-title" className="card">
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="mr-auto">
          <h2 id="species-title" className="text-3xl font-bold uppercase">Who's out there</h2>
          <p className="text-sm text-muted">Based on member check-ins. Pick a species to see who's playing it.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[['', 'All'], ...Object.entries(DIET_LABELS)].map(([key, label]) => (
            <button key={key} aria-pressed={diet === key} onClick={() => setDiet(key)}
              className={`chip ${diet === key ? 'chip-on' : 'text-muted'}`}>{label}</button>
          ))}
        </div>
      </div>

      {active.length === 0 && <p className="mb-4 text-sm text-muted">Nobody is checked in as these yet.</p>}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {active.map(({ species, count, growth }) => (
          <li key={species}>
            <button aria-pressed={selected === species} onClick={() => onSelect(selected === species ? '' : species)}
              className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition hover:-translate-y-0.5 hover:border-accent ${
                selected === species ? 'border-accent bg-accent/15' : 'border-line bg-white/5'
              }`}>
              <Medallion species={species} />
              <span className="min-w-0">
                <span className="block truncate font-display text-lg">{species}</span>
                <span className="block text-sm text-accent-2">{count} playing</span>
                <span className="block text-xs text-muted">avg {growth}% grown</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button onClick={() => setShowAll(!showAll)} aria-expanded={showAll} className="chip text-accent">
          {showAll ? 'Hide' : 'Show'} {idle.length} not in play
        </button>
        {showAll && idle.map(({ species }) => <span key={species} className="chip text-muted">{species}</span>)}
      </div>
    </section>
  );
}
