import { REGIONS } from '../../data/isleData';

export default function StatStrip({ checkIns }) {
  const located = checkIns.filter((c) => c.region !== 'Traveling');
  const [hotspot, hotCount] = REGIONS
    .map((region) => [region, located.filter((c) => c.region === region).length])
    .sort((a, b) => b[1] - a[1])[0];
  const average = checkIns.length
    ? Math.round(checkIns.reduce((sum, c) => sum + c.growth, 0) / checkIns.length) : 0;

  const stats = [
    { value: checkIns.length, label: 'Out in the bush', tone: 'text-accent-2' },
    { value: new Set(checkIns.map((c) => c.species)).size, label: 'Species in play' },
    { value: `${average}%`, label: 'Average growth' },
    { value: hotCount ? hotspot : '—', label: hotCount ? `Hotspot · ${hotCount} here` : 'Hotspot', small: true },
  ];

  return (
    <dl className="card grid grid-cols-2 gap-px overflow-hidden bg-line! p-0! md:grid-cols-4">
      {stats.map(({ value, label, tone = '', small }) => (
        <div key={label} className="flex flex-col-reverse items-center justify-center bg-bg-elevated/95 px-3 py-5 text-center">
          <dt className="text-xs font-semibold text-muted">{label}</dt>
          <dd className={`font-display font-bold ${small ? 'text-2xl' : 'text-4xl'} ${tone}`}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
