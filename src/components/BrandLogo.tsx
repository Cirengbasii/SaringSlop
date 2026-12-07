import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light' | 'badge';
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = 'dark',
  size = 32,
  showWordmark = false,
  className = '',
}: BrandLogoProps) {
  const secondaryColor = variant === 'light' ? '#18191C' : '#FFFFFF';
  const showContainer = variant === 'badge';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="SaringSlop logo"
        className="shrink-0"
      >
        {showContainer && <rect width="32" height="32" rx="8" fill="#18191C" />}
        <path
          d="M23 7H11.5A3.2 3.2 0 0 0 11.5 13.4H17.5"
          stroke="#D2F159"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <circle cx="23" cy="13.4" r="1.9" fill="#D2F159" />
        <path
          d="M9 25H20.5A3.2 3.2 0 0 0 20.5 18.6H14.5"
          stroke={secondaryColor}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <circle cx="9" cy="18.6" r="1.9" fill={secondaryColor} />
      </svg>
      {showWordmark && (
        <span
          className={`font-display text-lg font-semibold tracking-tight ${
            variant === 'light' ? 'text-[#141518]' : 'text-white'
          }`}
        >
          Saring<span className="text-[#D2F159]">Slop</span>
        </span>
      )}
    </span>
  );
}
