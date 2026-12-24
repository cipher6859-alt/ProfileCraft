import { Check, Info } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'info';
}

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      className="fixed bottom-10 right-5 z-[60] pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <div className="pc-toast flex items-center gap-2 rounded-[9px] border border-line-strong bg-surface-elevated px-3.5 py-2.5 text-[13px] font-medium text-ink-primary shadow-layer">
        {toast.tone === 'info' ? (
          <Info className="h-3.5 w-3.5 text-accent-blue" />
        ) : (
          <Check className="h-3.5 w-3.5 text-accent-violet" />
        )}
        <span>{toast.text}</span>
      </div>
    </div>
  );
}
