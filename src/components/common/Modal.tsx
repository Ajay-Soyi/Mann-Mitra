import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-mitra-text/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-[#161F2E] text-[#F8FAFC] rounded-2xl border border-[#334155] shadow-card w-full max-w-md p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h3 id="modal-title" className="text-lg font-semibold text-mitra-text">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-mitra-muted hover:text-mitra-text hover:bg-mitra-lavender/60 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
};

