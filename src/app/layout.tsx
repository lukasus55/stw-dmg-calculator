import type { Metadata } from "next";
import { JetBrains_Mono, Noto_Sans_Mayan_Numerals } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SettingsProvider } from "@/components/settings/SettingsContext";

const notoSansMayanNumerals = Noto_Sans_Mayan_Numerals({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-noto-sans-mayan-numerals",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: {
    default: "STW DMG Calculator - Fortnite: Save the World Weapon Math & Wiki",
    template: "%s | STW DMG Calculator",
  },
  description:
    "Transparent Fortnite: Save the World weapon damage calculator and schematic database covering Ore vs. Crystal evolutions, Superchargers, Crit Rating diminishing returns, conditional perk combos, and Affliction DoT.",
  openGraph: {
    title: "STW DMG Calculator - Fortnite: Save the World Weapon Math & Wiki",
    description:
      "Calculate real weapon damage, DPS, Hit #1 vs. Hit #2+ conditional combos, Affliction ticks, and elemental multipliers in Fortnite: Save the World.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${notoSansMayanNumerals.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen flex flex-col antialiased bg-background text-foreground">
        <SettingsProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </SettingsProvider>
      </body>
    </html>
  );
}
