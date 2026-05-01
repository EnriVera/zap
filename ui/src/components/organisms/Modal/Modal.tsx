import { useEffect, type ReactNode } from "react";

interface ModalProps {
  children: ReactNode;
  onClose?: () => void;
}

export function Modal({ children, onClose }: ModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-ink/45 backdrop-blur-sm flex items-center justify-center z-[100] animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-bg-soft rounded-2xl p-10 w-[min(440px,92vw)] shadow-[0_24px_64px_rgba(28,25,23,0.14),0_4px_16px_rgba(28,25,23,0.08)] animate-scale-in"
      >
        {children}
      </div>
    </div>
  );
}
