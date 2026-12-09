import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface-muted mt-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-muted">
        <div className="space-y-1 max-w-2xl">
          <p className="font-bold text-foreground">
            STW DMG Calculator - Unofficial Fan Tool
          </p>
          <p>
            Portions of the materials used are trademarks and/or copyrighted works
            of Epic Games, Inc. All rights reserved by Epic. This material is
            not official and is not endorsed by Epic Games.
          </p>
        </div>
        <div className="flex items-center gap-4 font-bold text-foreground">
          <Link href="/calculator" className="hover:underline cursor-pointer">
            Damage Calculator
          </Link>
          <Link href="/weapons" className="hover:underline cursor-pointer">
            Weapon Database
          </Link>
        </div>
      </div>
    </footer>
  );
}
