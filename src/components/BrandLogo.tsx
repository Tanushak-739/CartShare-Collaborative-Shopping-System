import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', size = 'md' }) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };
  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  };

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        viewBox="0 0 36 36"
        className={`${iconSizes[size]} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cartshareBrandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6D28D9" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="9" fill="url(#cartshareBrandGrad)" />
        <path
          d="M8.5 11.5h2.6l2.1 10.2a1.4 1.4 0 0 0 1.37 1.1h9.1a1.4 1.4 0 0 0 1.34-1l1.79-6.2H12.4"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="15.3" cy="26.2" r="1.6" fill="#FFFFFF" />
        <circle cx="23.5" cy="26.2" r="1.6" fill="#FFFFFF" />
        <circle cx="25.2" cy="10.2" r="2.2" fill="#C4B5FD" />
      </svg>
      <span
        className={`${textSizes[size]} font-bold tracking-tight text-slate-900 font-display`}
      >
        CartShare
      </span>
    </span>
  );
};
