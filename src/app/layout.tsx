import type { Metadata } from "next";
import { JetBrains_Mono, Nanum_Gothic } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

const nanumGothic = Nanum_Gothic({
  subsets: ["latin"],
  weight: ["400", "700", "800"],
  variable: "--font-nanum-gothic",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: {
    default: "STW DMG Calculator — Fortnite: Save the World Weapon Math & Wiki",
    template: "%s | STW DMG Calculator",
  },
  description:
    "Transparent Fortnite: Save the World weapon damage calculator and schematic database covering Ore vs. Crystal evolutions, Superchargers, Crit Rating diminishing returns, conditional perk combos, and Affliction DoT.",
  openGraph: {
    title: "STW DMG Calculator — Fortnite: Save the World Weapon Math & Wiki",
    description:
      "Calculate real weapon damage, DPS, Hit #1 vs. Hit #2+ conditional combos, Affliction ticks, and elemental multipliers in Fortnite: Save the World.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nanumGothic.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen flex flex-col antialiased bg-background text-foreground">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
