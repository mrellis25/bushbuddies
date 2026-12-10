import { Map, MessageCircle, Radio, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import { brand } from '../theme/theme.config';
import LiveBoard from '../components/checkin/LiveBoard';
import PendingNotice from '../components/layout/PendingNotice';
import Spinner from '../components/ui/Spinner';

const FEATURES = [
  { icon: Radio, title: 'Live roster', text: 'See who is playing, what they are growing and where they are on Gateway.' },
  { icon: Map, title: 'Our territory', text: 'Safe zones, nesting grounds and danger areas, marked by the moderators.' },
  { icon: Users, title: 'The pack', text: 'Profiles, favorite dinos and skin codes you can copy in one click.' },
];

export default function Dashboard() {
  const { user, loading, isApproved, openAuth } = useAuth();
  const { discordInvite } = useSite();

  if (loading) return <Spinner />;
  if (user) return isApproved ? <LiveBoard /> : <PendingNotice />;

  return (
    <>
      <section className="rise mx-auto max-w-3xl pb-14 text-center">
        <h1 className="sr-only">{brand.name}</h1>
        <img src={brand.logo} alt={`${brand.name} logo`} className="mx-auto mb-6 w-full max-w-sm drop-shadow-2xl" />
        <p className="gold-text mx-auto mb-3 max-w-2xl text-balance font-display text-3xl font-bold uppercase sm:text-4xl">{brand.tagline}</p>
        <p className="mx-auto mb-8 max-w-xl text-muted">
          A Discord community for The Isle: Evrima. Find your friends before something else finds you.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={openAuth} className="btn-primary rounded-full! px-8 py-3">Join the pack</button>
          {discordInvite && (
            <a href={discordInvite} target="_blank" rel="noreferrer" className="btn-ghost rounded-full! px-8 py-3">
              <MessageCircle className="size-4" aria-hidden /> Our Discord
            </a>
          )}
        </div>
      </section>
      <ul className="grid gap-4 md:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="card">
            <Icon className="mb-3 size-6 text-accent" aria-hidden />
            <h2 className="mb-1 text-xl uppercase">{title}</h2>
            <p className="text-sm text-muted">{text}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
