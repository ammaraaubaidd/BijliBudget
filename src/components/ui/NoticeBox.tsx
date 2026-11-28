import React from 'react';
import styles from './ui.module.css';

interface NoticeBoxProps {
  tone?: 'blue' | 'amber' | 'teal' | 'danger';
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const NoticeBox: React.FC<NoticeBoxProps> = ({
  tone = 'blue',
  icon,
  children,
  className = '',
}) => {
  const toneClass = {
    blue: styles.noticeBlue,
    amber: styles.noticeAmber,
    teal: styles.noticeTeal,
    danger: styles.noticeDanger,
  }[tone];

  return (
    <div className={`${styles.notice} ${toneClass} ${className}`} role="note">
      {icon && <span className={styles.noticeIcon}>{icon}</span>}
      <div>{children}</div>
    </div>
  );
};
