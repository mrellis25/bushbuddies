const SIZES = { sm: 'size-8 text-xs', md: 'size-12 text-sm', lg: 'size-24 text-2xl' };

export default function Avatar({ src, name = '?', size = 'md' }) {
  const base = `${SIZES[size]} shrink-0 rounded-full border border-line`;
  return src ? (
    <img src={src} alt="" referrerPolicy="no-referrer" className={`${base} object-cover`} />
  ) : (
    <span aria-hidden className={`${base} grid place-items-center bg-accent/15 font-bold text-accent`}>
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}
