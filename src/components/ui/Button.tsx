import React from 'react';
import styles from './ui.module.css';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger';
  inline?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  inline = false,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const variantClass = {
    primary: styles.btnPrimary,
    secondary: styles.btnSecondary,
    soft: styles.btnSoft,
    ghost: styles.btnGhost,
    danger: styles.btnDanger,
  }[variant];

  return (
    <button
      type={type}
      className={`${styles.btn} ${variantClass} ${inline ? styles.btnInline : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
