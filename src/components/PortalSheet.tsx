import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface PortalSheetProps {
  open: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  variant?: 'reader' | 'dialog';
  maxWidthClass?: string;
  ariaLabelledBy?: string;
  closeOnBackdrop?: boolean;
}

export const PortalSheet: React.FC<PortalSheetProps> = ({
  open,
  onClose,
  children,
  variant = 'reader',
  maxWidthClass = 'sm:max-w-3xl',
  ariaLabelledBy,
  closeOnBackdrop = true,
}) => {
  useEffect(() => {
    if (!open || typeof document === 'undefined') return;

    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.documentElement.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'contain';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overscrollBehavior = prevOverscroll;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const isReader = variant === 'reader';

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy}
      onClick={() => {
        if (closeOnBackdrop && onClose) onClose();
      }}
      className={`fixed inset-0 z-50 h-[100dvh] w-full flex justify-center bg-black/55 backdrop-blur-xs overflow-hidden ${
        isReader
          ? 'items-stretch sm:items-center sm:p-4'
          : 'items-end sm:items-center p-0 sm:p-4'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClass} flex flex-col overflow-hidden bg-[#FAF8F4] shadow-2xl animate-sheet-in ${
          isReader
            ? 'h-[100dvh] sm:h-auto sm:max-h-[92dvh] sm:rounded-3xl sm:border sm:border-[#E5DEC9]'
            : 'max-h-[90dvh] rounded-t-3xl sm:rounded-3xl border border-[#EAE4D9]'
        }`}
      >
        {children}
      </div>
    </div>,
    document.body
  );
};
