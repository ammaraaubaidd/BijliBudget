import React from 'react';
import { X } from 'lucide-react';
import { useAppState } from '../../state/AppContext';
import styles from './ui.module.css';

export const ToastHost: React.FC = () => {
  const { toast, dismissToast } = useAppState();

  if (!toast) return null;

  return (
    <div className={styles.toastWrap} aria-live="polite">
      <div className={`${styles.toast} ${toast.tone === 'error' ? styles.toastError : ''}`}>
        <span>{toast.message}</span>
        <div className={styles.toastActions}>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              className={styles.toastActionBtn}
              onClick={() => {
                toast.onAction?.();
                dismissToast();
              }}
            >
              {toast.actionLabel}
            </button>
          )}
          <button
            type="button"
            className={styles.toastCloseBtn}
            onClick={dismissToast}
            aria-label="Dismiss notification"
          >
            <X size={16} strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
};
