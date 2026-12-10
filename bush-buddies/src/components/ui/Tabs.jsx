export default function Tabs({ tabs, active, onChange }) {
  return (
    <div role="tablist" className="mb-5 flex gap-2 overflow-x-auto border-b border-line">
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          role="tab"
          aria-selected={active === id}
          onClick={() => onChange(id)}
          className={`-mb-px shrink-0 border-b-2 px-3 py-2 text-sm font-semibold ${
            active === id ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
