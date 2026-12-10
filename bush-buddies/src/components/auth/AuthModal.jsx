import { useEffect, useRef, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { discordEnabled, startDiscordAuth } from '../../lib/discord';
import { errorMessage } from '../../lib/format';
import { brand } from '../../theme/theme.config';

export default function AuthModal() {
  const { user, authModal, closeAuth, login, register, resetPassword } = useAuth();
  const dialog = useRef(null);
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ displayName: '', email: '', password: '' });
  const [status, setStatus] = useState({ busy: false, error: '', info: '' });
  const isRegister = mode === 'register';

  // Native <dialog> gives focus trapping and Escape-to-close.
  useEffect(() => {
    const node = dialog.current;
    if (authModal && !node.open) node.showModal();
    if (!authModal && node.open) node.close();
  }, [authModal]);

  useEffect(() => { if (user) closeAuth(); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const field = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
    className: 'input',
    required: true,
  });

  async function run(action, info = '') {
    setStatus({ busy: true, error: '', info: '' });
    try {
      await action();
      setStatus({ busy: false, error: '', info });
    } catch (error) {
      setStatus({ busy: false, error: errorMessage(error), info: '' });
    }
  }

  const submit = (e) => {
    e.preventDefault();
    run(() => (isRegister
      ? register(form.email, form.password, form.displayName)
      : login(form.email, form.password)));
  };

  return (
    <dialog
      ref={dialog}
      onClose={closeAuth}
      className="m-auto w-[min(92vw,24rem)] rounded-2xl border border-line bg-bg-elevated p-6 text-ink backdrop:bg-black/75"
    >
      <button onClick={closeAuth} className="float-right text-muted hover:text-ink" aria-label="Close">
        <X className="size-5" />
      </button>
      <img src={brand.emblem} alt="" className="mb-3 size-16" />
      <h2 className="mb-4 text-2xl">{isRegister ? 'Join the pack' : 'Welcome back'}</h2>

      <button
        onClick={() => startDiscordAuth('login')}
        disabled={!discordEnabled}
        title={discordEnabled ? undefined : 'Set VITE_DISCORD_CLIENT_ID to enable'}
        className="btn w-full bg-[#5865F2] text-white hover:brightness-110"
      >
        <MessageCircle className="size-4" aria-hidden /> Continue with Discord
      </button>
      <p className="my-4 text-center text-xs text-muted">or use email</p>

      <form onSubmit={submit} className="space-y-3">
        {isRegister && (
          <input {...field('displayName')} placeholder="Display name" minLength={2} maxLength={32} autoComplete="nickname" />
        )}
        <input {...field('email')} type="email" placeholder="Email" autoComplete="email" />
        <input {...field('password')} type="password" placeholder="Password" minLength={6}
          autoComplete={isRegister ? 'new-password' : 'current-password'} />
        {status.error && <p role="alert" className="text-sm text-danger">{status.error}</p>}
        {status.info && <p className="text-sm text-accent">{status.info}</p>}
        <button disabled={status.busy} className="btn-primary w-full">
          {isRegister ? 'Create account' : 'Sign in'}
        </button>
      </form>

      <div className="mt-4 flex justify-between text-xs text-muted">
        <button onClick={() => setMode(isRegister ? 'login' : 'register')} className="underline">
          {isRegister ? 'Have an account? Sign in' : 'Create an account'}
        </button>
        {!isRegister && (
          <button
            className="underline"
            onClick={() => (form.email
              ? run(() => resetPassword(form.email), 'If that account exists, a reset email is on its way.')
              : setStatus({ busy: false, error: 'Enter your email first.', info: '' }))}
          >
            Forgot password?
          </button>
        )}
      </div>
    </dialog>
  );
}
