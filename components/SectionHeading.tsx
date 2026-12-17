import type { ReactNode } from "react";

export default function SectionHeading({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-6 border-b border-border pb-3">
      <div>
        <h2 className="font-heading text-lg font-semibold uppercase tracking-[0.14em] text-foreground">
          {title}
        </h2>
        {hint && <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p>}
      </div>
      {action}
    </div>
  );
}
