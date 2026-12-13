import theme from '@/theme'

export function Brand({ settings, sub, hideLogo }) {
  const name = settings?.siteName || theme.name
  const logo = settings?.logoUrl || theme.logo
  return (
    <div className="flex items-center gap-3">
      {hideLogo ? null : logo ? <img src={logo} alt="" className="size-10 rounded-full object-contain" />
        : <span className="grid size-11 place-items-center rounded-full bg-accent font-display text-lg font-bold text-accent-ink">{name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>}
      <span className="leading-tight">
        <span className="block font-display text-lg uppercase tracking-wide">{name}</span>
        <span className="block text-xs text-muted">{sub || theme.tagline}</span>
      </span>
    </div>
  )
}
export const Avatar = ({ user, size = 'size-10' }) =>
  user.avatarUrl ? <img src={user.avatarUrl} alt="" className={`${size} shrink-0 rounded-full object-cover`} />
    : <span className={`${size} grid shrink-0 place-items-center rounded-full border border-line bg-bg font-display text-highlight`}>{user.displayName.slice(0, 2).toUpperCase()}</span>
export const Title = ({ children, sub, action }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div><h1 className="text-3xl font-semibold">{children}</h1>{sub && <p className="mt-1 text-sm text-muted">{sub}</p>}</div>
    {action}
  </div>
)
export const Stat = ({ label, value, icon: Icon }) => (
  <div className="card">
    <div className="flex items-center justify-between text-sm text-muted">{label}{Icon && <Icon size={18} className="text-highlight" />}</div>
    <div className="mt-2 font-display text-4xl">{value}</div>
  </div>
)
export const Bars = ({ title, rows }) => (
  <div className="card">
    <h2 className="mb-4 text-lg">{title}</h2>
    {rows.length === 0 && <p className="text-sm text-muted">No data yet.</p>}
    {rows.slice(0, 6).map(([label, n]) => (
      <div key={label} className="mb-3">
        <div className="mb-1 flex justify-between text-sm"><span>{label}</span><span className="text-muted">{n}</span></div>
        <div className="h-2 rounded-full bg-bg"><div className="h-2 rounded-full bg-accent" style={{ width: `${(n / rows[0][1]) * 100}%` }} /></div>
      </div>
    ))}
  </div>
)
export const Shell = ({ brand, nav, user, onSignOut, children, demo }) => (
  <div className="min-h-screen">
    <header className="sticky top-0 z-30 border-b border-line bg-panel/90 backdrop-blur">
      <div className="mx-auto flex max-w-[96rem] flex-wrap items-center gap-x-4 2xl:flex-nowrap gap-y-2 px-4 py-2.5">
        <div className="shrink-0">{brand}</div>
        <nav aria-label="Main" className="order-last flex w-full gap-2 overflow-x-auto pb-1 2xl:order-none 2xl:w-auto 2xl:min-w-0 2xl:flex-1 2xl:justify-center 2xl:pb-0 max-2xl:justify-center">{nav}</nav>
        <div className="ml-auto flex shrink-0 items-center gap-3">
          <span className="hidden text-right text-sm leading-tight sm:block"><span className="block max-w-40 truncate">{user.displayName}</span><span className="text-xs capitalize text-muted">{user.role}</span></span>
          <Avatar user={user} size="size-9" />
          <button className="btn-ghost" onClick={onSignOut}>Exit</button>
        </div>
      </div>
    </header>
    <main className="mx-auto max-w-6xl p-4 md:p-8">
      {children}
      {demo && <p className="mt-8 text-center text-xs text-muted">Design preview with sample data</p>}
    </main>
  </div>
)
export const navClass = ({ isActive }) => `flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition ${isActive ? 'border-accent bg-accent font-semibold text-accent-ink' : 'border-line bg-bg/40 text-muted hover:border-accent hover:text-text'}`
export const navLinkClass = 'flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-bg/40 px-3.5 py-1.5 text-sm text-muted transition hover:border-accent hover:text-text'
export const timeAgo = (at) => {
  const m = Math.max(1, Math.round((Date.now() - at) / 60000))
  return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : `${Math.floor(m / 1440)}d ago`
}
