import { ArrowDown, ArrowUp } from "lucide-react";

interface DeltaBadgeProps {
  current: number;
  preview: number | null | undefined;
  suffix?: string;
  decimals?: number;
}

export function DeltaBadge({
  current,
  preview,
  suffix = "",
  decimals = 0,
}: DeltaBadgeProps) {
  if (preview === null || preview === undefined) return null;
  const diff = preview - current;
  const threshold = decimals > 0 ? Math.pow(10, -decimals) / 2 : 0.5;
  if (Math.abs(diff) < threshold) return null;

  const isPositive = diff > 0;
  const formatted =
    decimals > 0
      ? Math.abs(diff).toFixed(decimals)
      : Math.round(Math.abs(diff)).toLocaleString("en-US");

  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[11px] font-mono tabular-nums font-bold ${
        isPositive ? "text-positive" : "text-negative"
      }`}
    >
      {isPositive ? (
        <ArrowUp className="w-3 h-3" aria-hidden="true" />
      ) : (
        <ArrowDown className="w-3 h-3" aria-hidden="true" />
      )}
      <span>
        {isPositive ? "+" : "-"}
        {formatted}
        {suffix}
      </span>
    </span>
  );
}
