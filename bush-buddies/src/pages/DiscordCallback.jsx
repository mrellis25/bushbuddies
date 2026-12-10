import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { completeDiscordAuth } from '../lib/discord';
import { errorMessage } from '../lib/format';
import Spinner from '../components/ui/Spinner';

export default function DiscordCallback() {
  const { search } = useLocation();
  const navigate = useNavigate();
  const started = useRef(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (started.current) return; // the OAuth code is single-use (StrictMode runs effects twice)
    started.current = true;
    completeDiscordAuth(search)
      .then((mode) => navigate(mode === 'link' ? '/profile/me' : '/', { replace: true }))
      .catch((e) => setError(errorMessage(e)));
  }, [search, navigate]);

  if (!error) return <Spinner label="Signing in with Discord" />;
  return (
    <div className="card mx-auto max-w-md text-center">
      <p role="alert" className="mb-4 text-danger">{error}</p>
      <Link to="/" className="btn-ghost">Back home</Link>
    </div>
  );
}
