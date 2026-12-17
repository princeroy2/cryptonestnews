export default function AdSlot({
  label = "Advertisement",
  height = "h-24",
  className = "",
}: {
  label?: string;
  height?: string;
  className?: string;
}) {
  return (
    <aside
      aria-label={label}
      className={`flex ${height} w-full items-center justify-center rounded-[4px] border border-dashed border-border/80 bg-card/30 ${className}`}
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground/70">
        {label}
      </span>
    </aside>
  );
}
