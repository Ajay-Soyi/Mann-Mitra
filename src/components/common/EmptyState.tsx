import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  action,
}) => (
  <div className="bg-[#161F2E] rounded-2xl border border-[#334155] p-6 sm:p-8 text-center flex flex-col items-center">
    <div className="w-12 h-12 rounded-2xl bg-mitra-lavender text-mitra-primary flex items-center justify-center mb-3">
      <Icon className="w-6 h-6" />
    </div>
    <h3 className="text-base font-semibold text-mitra-text mb-1">{title}</h3>
    <p className="text-sm text-mitra-muted max-w-sm leading-relaxed mb-4">
      {description}
    </p>
    {action}
  </div>
);

