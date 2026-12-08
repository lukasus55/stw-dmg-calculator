import Link from "next/link";
import { Calculator, Database, Crosshair } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-header font-extrabold text-base tracking-tight text-foreground cursor-pointer hover:opacity-80 transition-opacity"
        >
          <Crosshair className="w-4 h-4 text-foreground" aria-hidden="true" />
          <span>STW DMG Calculator</span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/calculator"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold text-foreground rounded-sm hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <Calculator className="w-4 h-4" aria-hidden="true" />
            <span>Calculator</span>
          </Link>
          <Link
            href="/weapons"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold text-foreground rounded-sm hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <Database className="w-4 h-4" aria-hidden="true" />
            <span>Weapon Wiki</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
