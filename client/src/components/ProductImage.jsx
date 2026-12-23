export default function ProductImage({ p }) {
  if (p.image) return <img src={p.image} alt={p.name} />;
  return (
    <svg viewBox="0 0 120 150" role="img" aria-label={p.name}>
      <rect x="14" y="6" width="92" height="14" fill={p.color2 || '#7aa42a'} />
      <path d="M16 20H104L109 130H11Z" fill={p.color1 || '#8dbb34'} />
      <rect x="12" y="130" width="96" height="14" fill={p.color2 || '#7aa42a'} />
      <rect x="30" y="46" width="60" height="62" rx="10" fill="#fff" />
      <text x="60" y="88" fontSize="30" textAnchor="middle">{p.emoji || '🛍️'}</text>
    </svg>
  );
}
