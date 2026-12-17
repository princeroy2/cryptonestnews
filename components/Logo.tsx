import Link from "next/link";

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="CryptoNestNews home">
      <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-[3px] bg-primary">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path
            d="M5 19V5l14 14V5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            className="text-primary-foreground"
          />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-heading text-[15px] font-semibold uppercase tracking-[0.14em] text-foreground">
            Crypto<span className="text-primary">Nest</span>News
          </span>
          <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
            Markets · Policy · Web3
          </span>
        </span>
      )}
    </Link>
  );
}
