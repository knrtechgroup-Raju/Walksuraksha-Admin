interface BrandLogoProps {
  compact?: boolean;
  darkSurface?: boolean;
}

export function BrandLogo({ compact = false, darkSurface = true }: BrandLogoProps) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
          darkSurface ? 'bg-[#A8E063] text-[#0A3D2A]' : 'bg-[#0A3D2A] text-[#A8E063]'
        }`}
      >
        {/* WalkSuraksha shield + stride mark */}
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L4.5 5.6V11.4C4.5 16.25 7.7 20.66 12 22C16.3 20.66 19.5 16.25 19.5 11.4V5.6L12 2.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M9 14.2L11.2 12L12.9 13.7L15.8 9.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="15.8" cy="9.2" r="1.1" fill="currentColor" />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <div
            className={`font-display font-bold text-[17px] leading-tight tracking-tight whitespace-nowrap ${
              darkSurface ? 'text-white' : 'text-[#0A3D2A]'
            }`}
          >
            WalkSuraksha
          </div>
          <div
            className={`text-[11px] font-medium leading-tight mt-0.5 whitespace-nowrap ${
              darkSurface ? 'text-[#A8E063]/85' : 'text-[#5A6B62]'
            }`}
          >
            Every Step. More Rewards.
          </div>
        </div>
      )}
    </div>
  );
}
