import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ size = 40, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="48" height="48" rx="14" fill="#1C293A" stroke="#334155" strokeWidth="1.5" />
    <path
      d="M24 35C24 35 12 28 12 19.5C12 15.8 15 13 18.8 13C21 13 23 14 24 15.6C25 14 27 13 29.2 13C33 13 36 15.8 36 19.5C36 28 24 35 24 35Z"
      fill="#38BDF8"
    />
    <circle cx="24" cy="22" r="4" fill="#0B0F17" />
  </svg>
);
