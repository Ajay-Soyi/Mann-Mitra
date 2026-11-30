import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  disabled,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/50 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99]';

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[#0284C7] text-[#F8FAFC] hover:bg-[#0EA5E9] shadow-sm',
    secondary:
      'bg-[#1C293A] text-[#F8FAFC] border border-[#334155] hover:bg-[#223249]',
    ghost:
      'bg-transparent text-[#CBD5E1] hover:bg-[#1C293A] hover:text-[#F8FAFC]',
    danger:
      'bg-red-950/70 text-red-200 border border-red-500/40 hover:bg-red-900/70',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'text-sm px-3.5 py-2 min-h-[38px]',
    md: 'text-sm px-4 py-2.5 min-h-[44px]',
    lg: 'text-base px-5 py-3 min-h-[48px]',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};
