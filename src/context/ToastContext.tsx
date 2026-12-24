import type { ReactNode } from 'react';
import ToastContainer from '@/components/ToastContainer';
import { useToast } from '@/hooks/useToast';

interface ToastContextValue {
  success: (message: string) => void;
  error: (message: string) => void;
}

import { createContext, useContext } from 'react';

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const { toasts, dismiss, success, error } = useToast();

  return (
    <ToastContext.Provider value={{ success, error }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToastCtx() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToastCtx must be used within ToastProvider');
  return ctx;
}
