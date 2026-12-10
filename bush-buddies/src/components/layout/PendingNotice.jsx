import { Link } from 'react-router-dom';
import { Hourglass } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';

export default function PendingNotice() {
  const { profile } = useAuth();
  const { discordInvite } = useSite();
  const denied = profile?.applicationStatus === 'denied';

  return (
    <div className="card mx-auto max-w-md text-center">
      <Hourglass className="mx-auto mb-3 size-8 text-accent-2" aria-hidden />
      <h2 className="mb-2 text-xl">{denied ? 'Application not approved' : 'Waiting for approval'}</h2>
      <p className="mb-4 text-sm text-muted">
        {denied
          ? 'Message a moderator on Discord if you think this is a mistake.'
          : 'A moderator will review your sign-up. This page unlocks as soon as you are approved.'}
      </p>
      <div className="flex justify-center gap-2">
        <Link to="/profile/me" className="btn-ghost">Set up profile</Link>
        {discordInvite && (
          <a href={discordInvite} target="_blank" rel="noreferrer" className="btn-primary">Join Discord</a>
        )}
      </div>
    </div>
  );
}
