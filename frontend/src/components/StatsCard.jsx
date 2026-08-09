const icons = {
  purple: '🏠',
  blue:   '👤',
  green:  '💼',
  orange: '🔑',
}

const accents = {
  purple: { color: '#a78bfa', bg: 'rgba(167,139,250,0.1)', border: 'rgba(167,139,250,0.2)' },
  blue:   { color: '#60a5fa', bg: 'rgba(96,165,250,0.1)',  border: 'rgba(96,165,250,0.2)' },
  green:  { color: '#34d399', bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.2)' },
  orange: { color: '#fb923c', bg: 'rgba(251,146,60,0.1)',  border: 'rgba(251,146,60,0.2)' },
}

export default function StatsCard({ label, value, accent = 'blue' }) {
  const a = accents[accent] || accents.blue
  return (
    <div className="stat-card" style={{ borderColor: a.border }}>
      <div className="stat-icon" style={{ background: a.bg, color: a.color }}>
        {icons[accent]}
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={{ color: a.color }}>{value}</div>
    </div>
  )
}
