const COLOR_CLASSES = {
  gold: { bg: 'bg-gold-light', text: 'text-gold' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-600' },
  green: { bg: 'bg-green-50', text: 'text-green-600' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-600' },
  red: { bg: 'bg-red-50', text: 'text-red-600' },
  amber: { bg: 'bg-amber-50', text: 'text-amber-600' },
};

export default function StatCard({ label, value, icon: Icon, color = 'gold', onClick }) {
  const c = COLOR_CLASSES[color] || COLOR_CLASSES.gold;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`text-left bg-card rounded-xl border border-border shadow-card p-5 transition-all ${
        onClick ? 'hover:shadow-md cursor-pointer' : 'cursor-default'
      } disabled:cursor-default`}
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-medium text-muted-foreground font-inter uppercase tracking-wide">
          {label}
        </p>
        {Icon ? (
          <div className={`w-9 h-9 rounded-lg ${c.bg} flex items-center justify-center`}>
            <Icon className={`w-4 h-4 ${c.text}`} />
          </div>
        ) : null}
      </div>
      <p className="font-playfair text-3xl text-foreground">{value}</p>
    </button>
  );
}
