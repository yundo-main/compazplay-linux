import React from 'react';

interface CompassLogoProps {
  className?: string;
}

export const CompassLogo: React.FC<CompassLogoProps> = ({ className = 'h-8 w-8' }) => {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer antique brass bezel */}
      <circle cx="20" cy="20" r="18" stroke="var(--primary)" strokeWidth="1.5" />
      <circle
        cx="20"
        cy="20"
        r="14.5"
        stroke="var(--border-strong)"
        strokeWidth="1"
        strokeDasharray="2 2.5"
      />
      {/* Cardinal degree ticks */}
      <path
        d="M20 3.5V6.5M20 33.5V36.5M3.5 20H6.5M33.5 20H36.5"
        stroke="var(--primary)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Compass Rose Needle: North (Patina) + South (Brass) */}
      <path d="M20 7.5L23.2 20L20 18.2L16.8 20L20 7.5Z" fill="var(--patina)" />
      <path d="M20 32.5L16.8 20L20 21.8L23.2 20L20 32.5Z" fill="var(--primary)" />
      {/* Center brass pivot */}
      <circle cx="20" cy="20" r="2.2" fill="var(--surface)" stroke="var(--primary)" strokeWidth="1.4" />
    </svg>
  );
};
