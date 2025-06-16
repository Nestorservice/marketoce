import { useContext, createContext } from 'react';

const ToastContext = createContext(null);

const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

const toast = {
  success: (title, options = {}) => {
    const context = useContext(ToastContext);
    context?.addToast({ id: Date.now(), title, variant: 'default', ...options });
  },
  error: (title, options = {}) => {
    const context = useContext(ToastContext);
    context?.addToast({ id: Date.now(), title, variant: 'destructive', ...options });
  },
  dismiss: (id) => {
    const context = useContext(ToastContext);
    context?.removeToast(id);
  },
};

export { ToastContext, useToast, toast };