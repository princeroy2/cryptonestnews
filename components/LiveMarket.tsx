"use client";

import { useEffect, useState } from "react";
import { formatChange, formatMarketCap, formatPrice } from "@/lib/format";

type Coin = {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  market_cap: number;
  sparkline: number[];
};

const IDS = "bitcoin,ethereum,binancecoin,solana,ripple,cardano";

async function fetchMarkets(): Promise<Coin[]> {
  const res = await fetch(
    `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${IDS}&order=market_cap_desc&sparkline=true&price_change_percentage=24h`,
    { headers: { accept: "application/json" } },
  );
  if (!res.ok) throw new Error(`Market request failed with ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Unexpected market response");
  return data.map((c) => ({
    id: c.id,
    symbol: String(c.symbol || "").toUpperCase(),
    name: c.name,
    price: c.current_price,
    change: c.price_change_percentage_24h,
    market_cap: c.market_cap,
    sparkline: c.sparkline_in_7d?.price || [],
  }));
}

function Sparkline({
  prices = [],
  positive = true,
  className = "",
}: {
  prices?: number[];
  positive?: boolean;
  className?: string;
}) {
  if (!prices || prices.length < 2) {
    return <div className={`h-8 w-full ${className}`} aria-hidden="true" />;
  }
  const min = Math.min(...prices);
  const range = Math.max(...prices) - min || 1;
  const points = prices
    .map((p, i) => {
      const x = (i / (prices.length - 1)) * 120;
      const y = 32 - ((p - min) / range) * 32;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg
      viewBox="0 0 120 32"
      preserveAspectRatio="none"
      className={`h-8 w-full ${positive ? "text-positive" : "text-negative"} ${className}`}
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

const SLOTS = [0, 1, 2, 3, 4, 5];

export default function LiveMarket() {
  const [coins, setCoins] = useState<Coin[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchMarkets()
      .then((data) => alive && setCoins(data))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section
      aria-label="Live cryptocurrency market"
      className="border-y border-border bg-card/40"
    >
      <div className="mx-auto max-w-[1180px] px-4 py-9 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-heading text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
            Live market
          </h2>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            CoinGecko · 24h change · market cap
          </p>
        </div>
        {failed ? (
          <p className="mt-6 text-sm text-muted-foreground">
            Live prices are unavailable right now. This panel reads directly from CoinGecko and
            returns as soon as the feed responds.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[4px] bg-border/70 md:grid-cols-3 xl:grid-cols-6">
            {SLOTS.map((i) => {
              const coin = coins?.[i];
              const up = (coin?.change ?? 0) >= 0;
              return (
                <div key={i} className="bg-card p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                      {coin ? coin.symbol : " "}
                    </span>
                    {coin ? (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          up ? "text-positive" : "text-negative"
                        }`}
                      >
                        {formatChange(coin.change)}
                      </span>
                    ) : (
                      <span className="h-3 w-10 animate-pulse rounded bg-secondary" />
                    )}
                  </div>
                  {coin ? (
                    <>
                      <p className="mt-2 font-mono text-lg tabular-nums text-foreground">
                        {formatPrice(coin.price)}
                      </p>
                      <Sparkline prices={coin.sparkline} positive={up} className="mt-3" />
                      <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                        {formatMarketCap(coin.market_cap)}
                      </p>
                    </>
                  ) : (
                    <div className="mt-3 space-y-2">
                      <div className="h-6 w-24 animate-pulse rounded bg-secondary" />
                      <div className="h-8 w-full animate-pulse rounded bg-secondary/70" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
