import { Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../ui/Spinner';
import PendingNotice from './PendingNotice';

const Notice = ({ title, children }) => (
  <div className="card mx-auto max-w-md text-center">
    <Lock className="mx-auto mb-3 size-8 text-accent" aria-hidden />
    <h1 className="mb-2 text-xl">{title}</h1>
    {children}
  </div>
);

/** UI gate only; firestore.rules is what actually protects data. */
export default function ProtectedRoute({ access, children }) {
  const { user, loading, error, isApproved, isStaff, openAuth } = useAuth();

  if (loading) return <Spinner />;
  if (!user) {
    return (
      <Notice title="Members only">
        <p className="mb-4 text-sm text-muted">Sign in to see this page.</p>
        <button onClick={openAuth} className="btn-primary">Sign in</button>
      </Notice>
    );
  }
  if (error) return <Notice title="Could not load your profile"><p className="text-sm text-muted">{error.message}</p></Notice>;
  if (access === 'approved' && !isApproved) return <PendingNotice />;
  if (access === 'staff' && !isStaff) {
    return <Notice title="Staff only"><p className="text-sm text-muted">Your role can't open this page.</p></Notice>;
  }
  return children;
}
