import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Home, LogIn, LogOut, Map, Menu, MessageCircle, ShieldCheck, User, Users, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { brand } from '../../theme/theme.config';
import Avatar from '../ui/Avatar';

export default function Navbar() {
  const { user, profile, isApproved, isStaff, openAuth, logout } = useAuth();
  const { discordInvite } = useSite();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  const links = [
    { to: '/', label: 'Roster', icon: Home, show: true },
    { to: '/members', label: 'Members', icon: Users, show: isApproved },
    { to: '/map', label: 'Map', icon: Map, show: isApproved },
    { to: '/profile/me', label: 'My Profile', icon: User, show: Boolean(user) },
    { to: '/admin', label: 'Admin', icon: ShieldCheck, show: isStaff },
  ].filter((link) => link.show);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold ${
      isActive ? 'bg-accent/15 text-accent' : 'text-muted hover:text-ink'
    }`;

  const navLinks = links.map(({ to, label, icon: Icon }) => (
    <NavLink key={to} to={to} end={to === '/'} className={linkClass}>
      <Icon className="size-4" aria-hidden /> {label}
    </NavLink>
  ));

  return (
    <header className="sticky top-0 z-30 px-3 pt-3">
      <div className="mx-auto max-w-6xl rounded-[2rem] border border-line bg-bg-primary/80 shadow-2xl shadow-black/40 backdrop-blur-xl">
      <nav className="flex h-16 items-center gap-3 px-3">
        <Link to="/" className="mr-auto flex items-center gap-2 lg:mr-4">
          <img src={brand.emblem} alt="" className="size-11" />
          <span className="gold-text font-display text-xl font-bold uppercase">{brand.name}</span>
        </Link>
        <div className="mr-auto hidden items-center gap-1 lg:flex">{navLinks}</div>

        {discordInvite && (
          <a href={discordInvite} target="_blank" rel="noreferrer" className="btn-ghost hidden lg:inline-flex">
            <MessageCircle className="size-4" aria-hidden /> Discord
          </a>
        )}
        {user ? (
          <div className="hidden items-center gap-2 lg:flex">
            <Link to="/profile/me" aria-label="My profile">
              <Avatar src={profile?.photoURL} name={profile?.displayName} size="sm" />
            </Link>
            <button onClick={logout} className="btn-ghost" aria-label="Sign out" title="Sign out">
              <LogOut className="size-4" aria-hidden />
            </button>
          </div>
        ) : (
          <button onClick={openAuth} className="btn-primary">
            <LogIn className="size-4" aria-hidden /> Sign in
          </button>
        )}
        <button className="btn-ghost lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {open && (
        <div className="space-y-1 border-t border-line px-4 py-3 lg:hidden">
          {navLinks}
          {discordInvite && (
            <a href={discordInvite} target="_blank" rel="noreferrer" className={linkClass({ isActive: false })}>
              <MessageCircle className="size-4" aria-hidden /> Discord
            </a>
          )}
          {user && (
            <button onClick={logout} className={linkClass({ isActive: false })}>
              <LogOut className="size-4" aria-hidden /> Sign out
            </button>
          )}
        </div>
      )}
      </div>
    </header>
  );
}
