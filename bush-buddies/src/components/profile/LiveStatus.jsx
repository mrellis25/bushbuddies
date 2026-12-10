import { Radio } from 'lucide-react';
import { useDocument } from '../../hooks/useFirestore';

export default function LiveStatus({ uid }) {
  const { data } = useDocument(`checkIns/${uid}`);
  if (!data) return null;
  return (
    <p className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-accent-2/40 bg-accent-2/10 px-3 py-2 text-sm">
      <Radio className="size-4 animate-pulse text-accent-2" aria-hidden />
      <strong>Live</strong> {data.species} · {data.growth}% · {data.region}
    </p>
  );
}
