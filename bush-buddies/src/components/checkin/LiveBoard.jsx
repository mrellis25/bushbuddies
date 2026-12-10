import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import { DIET_LABELS, REGIONS } from '../../data/isleData';
import HomeHeader from '../home/HomeHeader';
import SpeciesGrid from '../home/SpeciesGrid';
import StatStrip from '../home/StatStrip';
import Spinner from '../ui/Spinner';
import CheckInCard from './CheckInCard';
import CheckInForm from './CheckInForm';

export default function LiveBoard() {
  const { user } = useAuth();
  const { data: checkIns, loading, error } = useCollection('checkIns');
  const [region, setRegion] = useState('');
  const [diet, setDiet] = useState('');
  const [species, setSpecies] = useState('');
  const board = useRef(null);
  const roster = useRef(null);
  const scrollTo = (ref) => ref.current?.scrollIntoView({ behavior: 'smooth' });

  const pickSpecies = (name) => {
    setSpecies(name);
    if (!name) return;
    // Clear other filters so the count on the card matches what the roster shows.
    setRegion('');
    setDiet('');
    scrollTo(roster);
  };

  // Keeps "x minutes ago" and the AFK flag current.
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 60000);
    return () => clearInterval(id);
  }, []);

  if (loading) return <Spinner />;

  const visible = checkIns
    .filter((c) => (!region || c.region === region) && (!diet || c.diet === diet) && (!species || c.species === species))
    .sort((a, b) => (b.updatedAt?.toMillis() ?? Infinity) - (a.updatedAt?.toMillis() ?? Infinity));

  const mine = checkIns.find((c) => c.id === user.uid);

  return (
    <div className="space-y-6">
      <HomeHeader checkedIn={Boolean(mine)} onCheckIn={() => scrollTo(board)} />
      <StatStrip checkIns={checkIns} />
      <SpeciesGrid checkIns={checkIns} selected={species} onSelect={pickSpecies} />
      <div ref={board} className="grid scroll-mt-24 items-start gap-6 lg:grid-cols-[22rem_1fr]">
      <CheckInForm current={mine} />
      <section ref={roster} aria-labelledby="roster-title" className="scroll-mt-24">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <h2 id="roster-title" className="mr-auto text-xl">
            Live roster <span className="text-accent">{visible.length}</span>
          </h2>
          <select value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Filter by region" className="input w-auto!">
            <option value="">All regions</option>
            {REGIONS.map((r) => <option key={r}>{r}</option>)}
          </select>
          <select value={diet} onChange={(e) => setDiet(e.target.value)} aria-label="Filter by diet" className="input w-auto!">
            <option value="">All diets</option>
            {Object.entries(DIET_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>
        {species && (
          <button onClick={() => setSpecies('')} className="chip chip-on mb-3">{species} ✕</button>
        )}
        {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
        {visible.length === 0 ? (
          <p className="card text-center text-sm text-muted">
            {checkIns.length ? 'Nobody matches those filters.' : 'The jungle is quiet. Be the first to check in.'}
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {visible.map((c) => <CheckInCard key={c.id} checkIn={c} />)}
          </ul>
        )}
      </section>
      </div>
    </div>
  );
}
