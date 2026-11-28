import React from 'react';
import styles from './ui.module.css';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick, ariaLabel }) => {
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className={`${styles.card} ${styles.cardInteractive} ${className}`}
      >
        {children}
      </button>
    );
  }

  return <div className={`${styles.card} ${className}`}>{children}</div>;
};
