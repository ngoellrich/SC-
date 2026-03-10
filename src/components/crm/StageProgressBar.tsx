"use client";

interface StageConfig {
  key: string;
  label: string;
  color: string;
}

interface StageProgressBarProps {
  stages: StageConfig[];
  counts: Record<string, number>;
}

export default function StageProgressBar({ stages, counts }: StageProgressBarProps) {
  const total = Object.values(counts).reduce((sum, c) => sum + c, 0);

  return (
    <div className="w-full">
      <div className="flex items-stretch w-full">
        {stages.map((stage, i) => {
          const count = counts[stage.key] || 0;
          const isFirst = i === 0;
          const isLast = i === stages.length - 1;
          const hasItems = count > 0;

          // Muted version of stage color for background
          const bgColor = hasItems ? stage.color : "#D1D5DB";
          const textColor = hasItems ? "#fff" : "#6B7280";
          const bgOpacity = hasItems ? 1 : 0.5;

          return (
            <div key={stage.key} className="flex items-stretch flex-1 min-w-0" style={{ zIndex: stages.length - i }}>
              <div className="relative flex-1 min-w-0">
                {/* Chevron shape via SVG */}
                <svg
                  viewBox="0 0 200 60"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full"
                >
                  {isFirst ? (
                    <path
                      d="M 0 0 L 180 0 L 200 30 L 180 60 L 0 60 Z"
                      fill={bgColor}
                      opacity={bgOpacity}
                    />
                  ) : isLast ? (
                    <path
                      d="M 0 0 L 200 0 L 200 60 L 0 60 L 20 30 Z"
                      fill={bgColor}
                      opacity={bgOpacity}
                    />
                  ) : (
                    <path
                      d="M 0 0 L 180 0 L 200 30 L 180 60 L 0 60 L 20 30 Z"
                      fill={bgColor}
                      opacity={bgOpacity}
                    />
                  )}
                </svg>

                {/* Content */}
                <div className="relative z-10 flex flex-col items-center justify-center py-3 px-6 min-h-[56px]">
                  <span
                    className="text-xs font-bold tracking-wide text-center leading-tight truncate max-w-full"
                    style={{ color: textColor }}
                  >
                    {stage.label}
                  </span>
                  {count > 0 && (
                    <span
                      className="mt-0.5 text-[10px] font-semibold"
                      style={{ color: textColor, opacity: 0.8 }}
                    >
                      {count}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-[11px] text-gray-400 mt-1.5 ml-1">{total} total</p>
    </div>
  );
}
