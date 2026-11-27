import * as SliderPrimitive from '@radix-ui/react-slider';
import { Minus, Plus } from 'lucide-react';
import { cn } from '../../../lib/cn';

export interface EditorialSliderProps {
  id?: string;
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  quickValues?: number[];
  onValueChange: (val: number) => void;
  className?: string;
}

export function EditorialSlider({
  id,
  label,
  hint,
  value,
  min,
  max,
  step = 1,
  unit,
  quickValues,
  onValueChange,
  className,
}: EditorialSliderProps) {
  const clamp = (next: number) => {
    const rounded = step < 1 ? Math.round(next * 10) / 10 : Math.round(next);
    return Math.min(max, Math.max(min, rounded));
  };

  return (
    <div className={cn('space-y-2.5', className)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-[#111111]">
          {label}
          {hint && <span className="ml-1.5 font-normal text-[#6B6B6A]">· {hint}</span>}
        </label>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onValueChange(clamp(value - step))}
            disabled={value <= min}
            aria-label={`Giảm ${label}`}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#111111]/15 bg-white text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-white disabled:opacity-35"
          >
            <Minus size={12} />
          </button>
          <span className="min-w-[64px] text-center text-xs font-bold tabular-nums text-[#111111]">
            {step < 1 ? value.toFixed(1) : value} {unit}
          </span>
          <button
            type="button"
            onClick={() => onValueChange(clamp(value + step))}
            disabled={value >= max}
            aria-label={`Tăng ${label}`}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#111111]/15 bg-white text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-white disabled:opacity-35"
          >
            <Plus size={12} />
          </button>
        </div>
      </div>

      <SliderPrimitive.Root
        id={id}
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([v]) => {
          if (typeof v === 'number') onValueChange(v);
        }}
        aria-label={label}
        className="relative flex h-6 w-full cursor-pointer touch-none select-none items-center"
      >
        <SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-[#111111]/12 dark:bg-white/15">
          <SliderPrimitive.Range className="absolute h-full rounded-full bg-[#9E1B24]" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb className="block h-5 w-5 rounded-full border-2 border-[#111111] bg-[#FFFFFF] shadow-sm transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1B24] dark:border-[#F4F4F5] dark:bg-[#15151A]" />
      </SliderPrimitive.Root>

      {quickValues && quickValues.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {quickValues.map((qv) => {
            const active = Math.abs(value - qv) < 0.05;
            return (
              <button
                key={qv}
                type="button"
                onClick={() => onValueChange(clamp(qv))}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium tabular-nums transition-all active:scale-95 ${
                  active
                    ? 'border-[#111111] bg-[#111111] font-semibold text-white dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:!text-[#111111]'
                    : 'border-[#111111]/12 bg-white text-[#52525B] hover:border-[#111111] hover:text-[#111111] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#A1A1AA] dark:hover:border-white/40 dark:hover:text-white'
                }`}
              >
                {step < 1 ? qv.toFixed(1) : qv} {unit}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
