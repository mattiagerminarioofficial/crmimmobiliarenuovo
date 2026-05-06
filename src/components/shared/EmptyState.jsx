export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 bg-card border border-dashed border-border rounded-xl">
      {Icon ? (
        <div className="w-14 h-14 rounded-full bg-gold-light flex items-center justify-center mb-4">
          <Icon className="w-6 h-6 text-gold" />
        </div>
      ) : null}
      {title ? (
        <h3 className="font-playfair text-lg text-foreground mb-1">{title}</h3>
      ) : null}
      {description ? (
        <p className="text-sm text-muted-foreground font-inter max-w-md mb-5">{description}</p>
      ) : null}
      {action ? <div>{action}</div> : null}
    </div>
  );
}
