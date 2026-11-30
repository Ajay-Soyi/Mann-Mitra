import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  onClick,
}) => {
  const interactive = onClick
    ? 'cursor-pointer hover:border-[#38BDF8]/60 hover:bg-[#1C293A] transition-colors duration-150'
    : '';

  return (
    <div
      onClick={onClick}
      className={`bg-[#161F2E] rounded-2xl border border-[#334155] shadow-soft p-4 sm:p-5 ${interactive} ${className}`}
    >
      {children}
    </div>
  );
};
