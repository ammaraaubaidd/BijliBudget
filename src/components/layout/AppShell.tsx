import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ArrowLeft, BarChart3, Bell, Home, ListChecks, PlugZap } from 'lucide-react';
import { useAppState } from '../../state/AppContext';
import { ToastHost } from '../ui/Toast';
import styles from './layout.module.css';

interface AppShellProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  showBell?: boolean;
  showBottomNav?: boolean;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  title,
  subtitle,
  showBack = false,
  onBack,
  showBell = false,
  showBottomNav = false,
  headerRight,
  children,
}) => {
  const navigate = useNavigate();
  const { state } = useAppState();
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <div className={styles.outer}>
      <div className={styles.frame}>
        {(title || showBack || showBell || headerRight) && (
          <header className={styles.header}>
            <div className={styles.headerLeft}>
              {showBack && (
                <button
                  type="button"
                  className={styles.backBtn}
                  onClick={handleBack}
                  aria-label="Go back"
                >
                  <ArrowLeft size={18} strokeWidth={2} />
                </button>
              )}
              {title && (
                <div className={styles.headerTitles}>
                  <h1 className={styles.title}>{title}</h1>
                  {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
                </div>
              )}
            </div>
            <div className={styles.headerRight}>
              {headerRight}
              {showBell && (
                <button
                  type="button"
                  className={styles.bellBtn}
                  onClick={() => navigate('/notifications')}
                  aria-label={
                    unreadCount > 0
                      ? `Notifications, ${unreadCount} unread`
                      : 'Notifications'
                  }
                >
                  <Bell size={19} strokeWidth={2} />
                  {unreadCount > 0 && <span className={styles.bellBadge}>{unreadCount}</span>}
                </button>
              )}
            </div>
          </header>
        )}

        <main className={`${styles.main} ${showBottomNav ? styles.mainWithNav : ''}`}>
          {children}
        </main>

        <ToastHost />

        {showBottomNav && (
          <div className={styles.navWrap}>
            <nav className={styles.nav} aria-label="Primary navigation">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
                }
              >
                <Home size={19} strokeWidth={2} />
                <span>Overview</span>
              </NavLink>
              <NavLink
                to="/readings"
                className={({ isActive }) =>
                  `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
                }
              >
                <ListChecks size={19} strokeWidth={2} />
                <span>Readings</span>
              </NavLink>
              <NavLink
                to="/appliances"
                className={({ isActive }) =>
                  `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
                }
              >
                <PlugZap size={19} strokeWidth={2} />
                <span>Appliances</span>
              </NavLink>
              <NavLink
                to="/insights"
                className={({ isActive }) =>
                  `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
                }
              >
                <BarChart3 size={19} strokeWidth={2} />
                <span>Insights</span>
              </NavLink>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};
