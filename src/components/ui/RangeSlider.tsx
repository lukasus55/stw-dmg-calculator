"use client";

import type { CSSProperties } from "react";

interface RangeSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
  presets?: number[];
  onChange: (value: number) => void;
}

export function RangeSlider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  disabled = false,
  presets,
  onChange,
}: RangeSliderProps) {
  const clamped = Math.max(min, Math.min(max, value));
  const progress = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  return (
    <div className={`space-y-1.5 ${disabled ? "opacity-50" : ""}`}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-bold text-foreground">
          {label}
        </label>
        <span className="text-xs font-mono tabular-nums font-bold text-foreground">
          {clamped}
          {unit}
        </span>
      </div>

      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={clamped}
        disabled={disabled}
        aria-valuetext={`${clamped}${unit}`}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--slider-progress": `${progress}%` } as CSSProperties}
        className="stw-slider"
      />

      {presets && presets.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              disabled={disabled}
              onClick={() => onChange(p)}
              className={`px-2 py-0.5 text-[11px] font-mono tabular-nums font-bold rounded-sm border transition-colors ${
                disabled ? "cursor-not-allowed" : "cursor-pointer active:scale-[0.97]"
              } ${
                clamped === p
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-surface-muted text-muted border-border hover:text-foreground"
              }`}
            >
              {p}
              {unit}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
