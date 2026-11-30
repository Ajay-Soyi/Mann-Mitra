import React from 'react';

interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  accent?: 'cyan' | 'violet' | 'emerald' | 'amber' | 'blue';
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max,
  label,
  accent = 'blue',
}) => {
  const percentage = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  const fillClass =
    accent === 'violet'
      ? 'bg-violet-500'
      : accent === 'emerald'
      ? 'bg-emerald-500'
      : accent === 'amber'
      ? 'bg-amber-400'
      : accent === 'cyan'
      ? 'bg-[#22D3EE]'
      : 'bg-[#38BDF8]';

  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between text-xs text-[#CBD5E1] mb-1.5">
          <span>{label}</span>
          <span className="font-semibold text-[#F8FAFC]">{percentage}%</span>
        </div>
      )}
      <div
        className="w-full h-2.5 bg-[#0B0F17] border border-[#334155] rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${fillClass}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
