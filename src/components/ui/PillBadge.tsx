import React from 'react';
import styles from './ui.module.css';

interface PillBadgeProps {
  tone?: 'blue' | 'teal' | 'amber' | 'danger' | 'neutral';
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const PillBadge: React.FC<PillBadgeProps> = ({
  tone = 'blue',
  icon,
  children,
  className = '',
}) => {
  const toneClass = {
    blue: styles.pillBlue,
    teal: styles.pillTeal,
    amber: styles.pillAmber,
    danger: styles.pillDanger,
    neutral: styles.pillNeutral,
  }[tone];

  return (
    <span className={`${styles.pill} ${toneClass} ${className}`}>
      {icon}
      <span>{children}</span>
    </span>
  );
};
