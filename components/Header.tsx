// "use client";

// import { useState } from "react";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import * as Dialog from "@radix-ui/react-dialog";
// import { Menu, Search, X } from "lucide-react";
// import Logo from "./Logo";
// import ThemeToggle from "./ThemeToggle";
// import { categories, headlines } from "@/lib/news";
// import { cn } from "@/lib/cn";

// function SectionNav() {
//   const pathname = usePathname();
//   return (
//     <nav aria-label="Sections" className="hidden items-center gap-5 xl:flex">
//       {categories.map((c) => {
//         const active = pathname === `/category/${c.slug}`;
//         return (
//           <Link
//             key={c.slug}
//             href={`/category/${c.slug}`}
//             className={cn(
//               "font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-primary",
//               active && "text-primary",
//             )}
//           >
//             {c.name}
//           </Link>
//         );
//       })}
//     </nav>
//   );
// }

// function MobileMenu() {
//   const [open, setOpen] = useState(false);
//   const close = () => setOpen(false);
//   return (
//     <Dialog.Root open={open} onOpenChange={setOpen}>
//       <Dialog.Trigger asChild>
//         <button
//           type="button"
//           aria-label="Open menu"
//           className="grid h-9 w-9 place-items-center rounded-[3px] border border-border text-muted-foreground xl:hidden"
//         >
//           <Menu className="h-4 w-4" />
//         </button>
//       </Dialog.Trigger>
//       <Dialog.Portal>
//         <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
//         <Dialog.Content
//           aria-describedby={undefined}
//           className={cn(
//             "fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out",
//             "inset-y-0 right-0 h-full w-3/4 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm",
//             "w-[300px] overflow-y-auto border-border bg-background",
//           )}
//         >
//           <Dialog.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary">
//             <X className="h-4 w-4" />
//             <span className="sr-only">Close</span>
//           </Dialog.Close>
//           <Dialog.Title className="text-lg font-semibold text-foreground font-heading text-sm uppercase tracking-[0.18em]">
//             Sections
//           </Dialog.Title>
//           <nav aria-label="All sections" className="mt-6 flex flex-col">
//             <Link
//               href="/"
//               onClick={close}
//               className="border-b border-border/60 py-3 font-heading text-sm uppercase tracking-[0.12em] text-foreground"
//             >
//               Home
//             </Link>
//             {categories.map((c) => (
//               <Link
//                 key={c.slug}
//                 href={`/category/${c.slug}`}
//                 onClick={close}
//                 className="border-b border-border/60 py-3 font-heading text-sm uppercase tracking-[0.12em] text-muted-foreground"
//               >
//                 {c.name}
//               </Link>
//             ))}
//           </nav>
//           <div className="mt-6 flex flex-col gap-3">
//             {[
//               { to: "/authors", label: "Authors" },
//               { to: "/advertise", label: "Advertise" },
//               { to: "/about", label: "About" },
//               { to: "/contact", label: "Contact" },
//             ].map((l) => (
//               <Link
//                 key={l.to}
//                 href={l.to}
//                 onClick={close}
//                 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground"
//               >
//                 {l.label}
//               </Link>
//             ))}
//           </div>
//         </Dialog.Content>
//       </Dialog.Portal>
//     </Dialog.Root>
//   );
// }

// function SearchDialog({
//   open,
//   onOpenChange,
// }: {
//   open: boolean;
//   onOpenChange: (open: boolean) => void;
// }) {
//   const [query, setQuery] = useState("");
//   const router = useRouter();

//   function onSubmit(e: React.FormEvent) {
//     e.preventDefault();
//     const q = query.trim();
//     if (!q) return;
//     onOpenChange(false);
//     router.push(`/search?q=${encodeURIComponent(q)}`);
//   }

//   return (
//     <Dialog.Root open={open} onOpenChange={onOpenChange}>
//       <Dialog.Portal>
//         <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
//         <Dialog.Content
//           aria-describedby={undefined}
//           className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg max-w-xl gap-0 rounded-[6px] border-border bg-card p-0"
//         >
//           <Dialog.Title className="sr-only text-lg font-semibold leading-none tracking-tight">
//             Search CryptoNestNews
//           </Dialog.Title>
//           <form onSubmit={onSubmit} className="flex items-center gap-3 px-5 py-4">
//             <input
//               value={query}
//               onChange={(e) => setQuery(e.target.value)}
//               placeholder="Search stories, assets, topics"
//               aria-label="Search stories"
//               className="w-full bg-transparent font-mono text-sm text-foreground outline-none placeholder:text-muted-foreground"
//             />
//             <kbd className="hidden rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:block">
//               Enter
//             </kbd>
//           </form>
//           <div className="border-t border-border px-5 py-4">
//             <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
//               Suggested
//             </p>
//             <div className="mt-3 flex flex-wrap gap-2">
//               {["Bitcoin ETFs", "Bitcoin", "Ethereum", "DeFi risk", "AI agents"].map((s) => (
//                 <button
//                   key={s}
//                   type="button"
//                   onClick={() => setQuery(s)}
//                   className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
//                 >
//                   {s}
//                 </button>
//               ))}
//             </div>
//           </div>
//           <Dialog.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
//             <X className="h-4 w-4" />
//             <span className="sr-only">Close</span>
//           </Dialog.Close>
//         </Dialog.Content>
//       </Dialog.Portal>
//     </Dialog.Root>
//   );
// }

// function Ticker() {
//   return (
//     <div className="ticker border-t border-border/70 bg-card/40">
//       <div className="mx-auto flex max-w-[1180px] items-center gap-4 px-4 sm:px-6">
//         <span className="flex shrink-0 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
//           <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
//           Breaking
//         </span>
//         <div className="relative flex-1 overflow-hidden">
//           <div className="ticker-track flex w-max items-center gap-8 whitespace-nowrap py-2">
//             {[...headlines, ...headlines].map((h, i) => (
//               <span
//                 key={i}
//                 className="flex items-center gap-3 font-mono text-[11px] tracking-tight text-muted-foreground"
//               >
//                 <span className="h-1 w-1 rounded-full bg-primary/60" />
//                 {h}
//               </span>
//             ))}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function Header() {
//   const [searchOpen, setSearchOpen] = useState(false);
//   const companyLink =
//     "font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground";

//   return (
//     <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
//       <div className="hidden border-b border-border/70 lg:block">
//         <div className="mx-auto flex h-10 max-w-[1180px] items-center justify-between px-6">
//           <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
//             Independent crypto intelligence
//           </p>
//           <nav aria-label="Company" className="flex items-center gap-5">
//             <Link href="/advertise" className={companyLink}>
//               Advertise
//             </Link>
//             <Link href="/editorial-policy" className={companyLink}>
//               Editorial policy
//             </Link>
//             <Link href="/authors" className={companyLink}>
//               Authors
//             </Link>
//             <Link href="/about" className={companyLink}>
//               About
//             </Link>
//             <div className="hidden xl:block">
//               <ThemeToggle />
//             </div>
//           </nav>
//         </div>
//       </div>
//       <div className="mx-auto flex max-w-[1180px] items-center gap-6 px-4 py-3 sm:px-6">
//         <Logo />
//         <SectionNav />
//         <div className="ml-auto flex items-center gap-2">
//           <button
//             type="button"
//             onClick={() => setSearchOpen(true)}
//             aria-label="Search"
//             className="grid h-9 w-9 place-items-center rounded-[3px] border border-border text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
//           >
//             <Search className="h-4 w-4" />
//           </button>
//           <div className="xl:hidden">
//             <ThemeToggle />
//           </div>
//           <MobileMenu />
//         </div>
//       </div>
//       <Ticker />
//       <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
//     </header>
//   );
// }



"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Menu, Search, X } from "lucide-react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { categories } from "@/lib/news";
import { cn } from "@/lib/cn";

interface Headline {
  title: string;
  slug: string;
  published_at: string;
}

const NEWS_API = "https://www.crytponews.fun";

function SectionNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Sections" className="hidden items-center gap-5 xl:flex">
      {categories.map((c) => {
        const active = pathname === `/category/${c.slug}`;

        return (
          <Link
            key={c.slug}
            href={`/category/${c.slug}`}
            className={cn(
              "font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-primary",
              active && "text-primary",
            )}
          >
            {c.name}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="grid h-9 w-9 place-items-center rounded-[3px] border border-border text-muted-foreground xl:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />

        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            "fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out",
            "inset-y-0 right-0 h-full w-3/4 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm",
            "w-[300px] overflow-y-auto border-border bg-background",
          )}
        >
          <Dialog.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </Dialog.Close>

          <Dialog.Title className="text-lg font-semibold text-foreground font-heading text-sm uppercase tracking-[0.18em]">
            Sections
          </Dialog.Title>

          <nav aria-label="All sections" className="mt-6 flex flex-col">
            <Link
              href="/"
              onClick={close}
              className="border-b border-border/60 py-3 font-heading text-sm uppercase tracking-[0.12em] text-foreground"
            >
              Home
            </Link>

            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                onClick={close}
                className="border-b border-border/60 py-3 font-heading text-sm uppercase tracking-[0.12em] text-muted-foreground"
              >
                {c.name}
              </Link>
            ))}
          </nav>

          <div className="mt-6 flex flex-col gap-3">
            {[
              { to: "/authors", label: "Authors" },
              { to: "/advertise", label: "Advertise" },
              { to: "/about", label: "About" },
              { to: "/contact", label: "Contact" },
            ].map((l) => (
              <Link
                key={l.to}
                href={l.to}
                onClick={close}
                className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    const q = query.trim();
    if (!q) return;

    onOpenChange(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />

        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg max-w-xl gap-0 rounded-[6px] border-border bg-card p-0"
        >
          <Dialog.Title className="sr-only text-lg font-semibold leading-none tracking-tight">
            Search CryptoNestNews
          </Dialog.Title>

          <form onSubmit={onSubmit} className="flex items-center gap-3 px-5 py-4">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search stories, assets, topics"
              aria-label="Search stories"
              className="w-full bg-transparent font-mono text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />

            <kbd className="hidden rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:block">
              Enter
            </kbd>
          </form>

          <div className="border-t border-border px-5 py-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Suggested
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {["Bitcoin ETFs", "Bitcoin", "Ethereum", "DeFi", "AI agents"].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setQuery(s)}
                  className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <Dialog.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// Dynamic headlines from Django API
function Ticker() {
  const [headlines, setHeadlines] = useState<Headline[]>([]);

  useEffect(() => {
    let active = true;

    async function fetchHeadlines() {
  try {
    const response = await fetch(
      `${NEWS_API}/news?page=1&page_size=20`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(
        `API Error: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();

    if (!active) return;

    const items = Array.isArray(data.items) ? data.items : [];

    setHeadlines(
      items
        .filter((item: any) => item.title && item.slug)
        .map((item: any) => ({
          title: item.title,
          slug: item.slug,
          published_at: item.published_at,
        }))
    );
  } catch (error) {
    console.error("Headline API fetch failed:", error);
  }
}

    fetchHeadlines();

    const interval = setInterval(fetchHeadlines, 60000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (!headlines.length) {
    return (
      <div className="ticker border-t border-border/70 bg-card/40">
        <div className="mx-auto flex max-w-[1180px] items-center gap-4 px-4 sm:px-6">
          <span className="flex shrink-0 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
            Breaking
          </span>
        </div>
      </div>
    );
  }

  const tickerItems = [...headlines, ...headlines];

  return (
    <div className="ticker border-t border-border/70 bg-card/40">
      <div className="mx-auto flex max-w-[1180px] items-center gap-4 px-4 sm:px-6">
        <span className="flex shrink-0 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
          Breaking
        </span>

        <div className="relative flex-1 overflow-hidden">
          <div className="ticker-track flex w-max items-center gap-8 whitespace-nowrap py-2" style={{ animationDuration: "150s" }}>
            {tickerItems.map((item, i) => (
              <Link
                key={`${item.slug}-${i}`}
                href={`/news/${item.slug}`}
                className="flex items-center gap-3 font-mono text-[11px] tracking-tight text-muted-foreground transition-colors hover:text-primary"
              >
                <span className="h-1 w-1 rounded-full bg-primary/60" />
                {item.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const [searchOpen, setSearchOpen] = useState(false);

  const companyLink =
    "font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="hidden border-b border-border/70 lg:block">
        <div className="mx-auto flex h-10 max-w-[1180px] items-center justify-between px-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Independent crypto intelligence
          </p>

          <nav aria-label="Company" className="flex items-center gap-5">
            <Link href="/advertise" className={companyLink}>
              Advertise
            </Link>

            <Link href="/editorial-policy" className={companyLink}>
              Editorial policy
            </Link>

            <Link href="/authors" className={companyLink}>
              Authors
            </Link>

            <Link href="/about" className={companyLink}>
              About
            </Link>

            <div className="hidden xl:block">
              <ThemeToggle />
            </div>
          </nav>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1180px] items-center gap-6 px-4 py-3 sm:px-6">
        <Logo />

        <SectionNav />

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className="grid h-9 w-9 place-items-center rounded-[3px] border border-border text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
          >
            <Search className="h-4 w-4" />
          </button>

          <div className="xl:hidden">
            <ThemeToggle />
          </div>

          <MobileMenu />
        </div>
      </div>

      <Ticker />

      <SearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
      />
    </header>
  );
}
