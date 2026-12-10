import { Link } from 'react-router-dom';
import { ArrowRight, Map, Palette, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { brand } from '../../theme/theme.config';

const SHORTCUTS = [
  { to: '/map', label: 'Territory map', hint: 'Safe zones and nests', icon: Map },
  { to: '/members', label: 'The pack', hint: 'Find your buddies', icon: Users },
  { to: '/profile/me', label: 'Skin codes', hint: 'Your saved looks', icon: Palette },
];

export default function HomeHeader({ checkedIn, onCheckIn }) {
  const { profile } = useAuth();
  return (
    <header className="rise grid items-center gap-6 py-4 md:grid-cols-[auto_1fr]">
      <img src={brand.logo} alt={`${brand.name} logo`} className="mx-auto w-52 drop-shadow-2xl md:w-64" />
      <div className="text-center md:text-left">
        <p className="text-sm font-semibold text-accent-2">Welcome back, {profile.displayName}</p>
        <h1 className="gold-text mb-4 text-4xl font-bold uppercase sm:text-5xl">
          {checkedIn ? "The pack knows where you are" : 'Where are you hiding today?'}
        </h1>
        <button onClick={onCheckIn} className="btn-primary mb-5 rounded-full! px-7 py-3">
          {checkedIn ? 'Update my status' : 'Check in now'} <ArrowRight className="size-4" aria-hidden />
        </button>
        <nav aria-label="Shortcuts" className="grid gap-3 sm:grid-cols-3">
          {SHORTCUTS.map(({ to, label, hint, icon: Icon }) => (
            <Link key={to} to={to} className="card flex items-center gap-3 p-3! text-left transition hover:-translate-y-0.5 hover:border-accent">
              <Icon className="size-5 shrink-0 text-accent" aria-hidden />
              <span>
                <span className="block text-sm font-bold">{label}</span>
                <span className="block text-xs text-muted">{hint}</span>
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
