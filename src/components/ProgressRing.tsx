import React from 'react';

interface ProgressRingProps {
  completed: number;
  total?: number;
  size?: number;
  strokeWidth?: number;
  darkSurface?: boolean;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  completed,
  total = 21,
  size = 82,
  strokeWidth = 7,
  darkSurface = false,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(total, completed));
  const ratio = total > 0 ? clamped / total : 0;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`${clamped} de ${total} dias concluídos`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={darkSurface ? 'rgba(255,255,255,0.18)' : '#EAE3D3'}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={darkSurface ? '#E8CFA1' : '#C59B52'}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span
          className={`font-serif text-lg font-bold tabular-nums ${
            darkSurface ? 'text-white' : 'text-[#22402C]'
          }`}
        >
          {clamped}/{total}
        </span>
        <span
          className={`text-[10px] font-medium mt-0.5 ${
            darkSurface ? 'text-[#E8CFA1]' : 'text-[#6B655D]'
          }`}
        >
          dias
        </span>
      </div>
    </div>
  );
};
