"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

export default function NewsletterForm({ variant = "card" }: { variant?: "card" | "band" }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "pending" | "done">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setStatus("pending");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: value, source: "site" }),
      });
      if (!res.ok) throw new Error("request failed");
      setStatus("done");
      setEmail("");
    } catch {
      setStatus("idle");
      setError("That did not go through. Try again in a moment.");
    }
  }

  const wrap = variant === "band" ? "w-full" : "mt-4";

  if (status === "done") {
    return (
      <div className={wrap}>
        <p className="flex items-center gap-2 rounded-[3px] border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-foreground">
          <Check className="h-4 w-4 text-primary" />
          You are on the list. The next briefing lands in your inbox.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={wrap}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          aria-label="Email address"
          className="h-11 w-full rounded-[3px] border border-border bg-background px-3 font-mono text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
        />
        <button
          type="submit"
          disabled={status === "pending"}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[3px] bg-primary px-4 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {status === "pending" ? "Subscribing" : "Subscribe"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
    </form>
  );
}
