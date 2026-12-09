import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="font-header font-extrabold text-base tracking-tight text-foreground cursor-pointer hover:opacity-80 transition-opacity"
        >
          STW DMG Calculator
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/calculator"
            className="px-3 py-1.5 text-sm font-bold text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
          >
            Calculator
          </Link>
          <Link
            href="/weapons"
            className="px-3 py-1.5 text-sm font-bold text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
          >
            Weapon Wiki
          </Link>
        </nav>
      </div>
    </header>
  );
}
