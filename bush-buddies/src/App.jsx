import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import AnnouncementBanner from './components/layout/AnnouncementBanner';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AuthModal from './components/auth/AuthModal';
import Spinner from './components/ui/Spinner';
import { brand } from './theme/theme.config';
import { isConfigured } from './firebase';
import Dashboard from './pages/Dashboard';
import DiscordCallback from './pages/DiscordCallback';
import NotFound from './pages/NotFound';

const Members = lazy(() => import('./pages/Members'));
const Profile = lazy(() => import('./pages/Profile'));
const MapHub = lazy(() => import('./pages/MapHub'));
const Admin = lazy(() => import('./pages/Admin'));

const guard = (page, access) => <ProtectedRoute access={access}>{page}</ProtectedRoute>;

export default function App() {
  return (
    <>
      <img src={brand.backdrop} alt="" aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 h-full w-full object-cover object-bottom" />
      <Navbar />
      <AnnouncementBanner />
      {!isConfigured && (
        <p className="bg-danger/15 px-4 py-2 text-center text-sm">
          Firebase is not configured. Copy .env.example to .env and add your project keys.
        </p>
      )}
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Suspense fallback={<Spinner />}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/members" element={guard(<Members />, 'approved')} />
            <Route path="/profile/:uid" element={guard(<Profile />, 'signedIn')} />
            <Route path="/map" element={guard(<MapHub />, 'approved')} />
            <Route path="/admin" element={guard(<Admin />, 'staff')} />
            <Route path="/auth/discord/callback" element={<DiscordCallback />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <AuthModal />
    </>
  );
}
