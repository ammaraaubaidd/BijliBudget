import React, { useLayoutEffect, useMemo, useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, BarChart3, Bell, Home, ListChecks, PlugZap } from 'lucide-react';
import { useAppState } from '../../state/AppContext';
import { ToastHost } from '../ui/Toast';
import styles from './layout.module.css';

/*
 * Every route renders its own AppShell, so the bottom nav remounts on
 * navigation and a plain CSS transition on the glide indicator would never
 * play. We remember the previous tab position module-wide and animate from it
 * on mount, which restores the slide-between-tabs feel.
 */
let lastGlideRect: { left: number; width: number } | null = null;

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
  const location = useLocation();
  const { state } = useAppState();
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  /* Compute active tab index for glide indicator */
  const activeTabIndex = useMemo(() => {
    const p = location.pathname;
    if (p === '/') return 0;
    if (p.startsWith('/readings')) return 1;
    if (p.startsWith('/appliances')) return 2;
    if (p.startsWith('/insights')) return 3;
    return -1;
  }, [location.pathname]);

  /*
   * Glide indicator: measured from the actual NavLink positions so the pill
   * always lines up exactly with the item and stays inside the nav border
   * (grid math overflowed at the right edge). Each route remounts the shell,
   * so we animate from the previously measured position.
   */
  const navItemRefs = React.useRef<(HTMLAnchorElement | null)[]>([]);
  const navRef = React.useRef<HTMLElement | null>(null);
  const [glideRect, setGlideRect] = useState<{ left: number; width: number } | null>(
    lastGlideRect
  );

  const measureGlide = React.useCallback((index: number) => {
    const item = navItemRefs.current[index];
    if (!item) return null;
    return { left: item.offsetLeft, width: item.offsetWidth };
  }, []);

  useLayoutEffect(() => {
    if (activeTabIndex < 0) return;
    const next = measureGlide(activeTabIndex);
    if (!next) return;
    if (!lastGlideRect) {
      // First paint of the session: place the pill without animation.
      setGlideRect(next);
      lastGlideRect = next;
      return;
    }
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setGlideRect(next);
        lastGlideRect = next;
      })
    );
    return () => cancelAnimationFrame(id);
  }, [activeTabIndex, measureGlide]);

  /* Keep the pill aligned when the viewport (or device preset) resizes. */
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav || activeTabIndex < 0) return;
    const ro = new ResizeObserver(() => {
      const next = measureGlide(activeTabIndex);
      if (next) {
        setGlideRect(next);
        lastGlideRect = next;
      }
    });
    ro.observe(nav);
    return () => ro.disconnect();
  }, [activeTabIndex, measureGlide]);

  return (
    <div className={styles.frame}>
      {(title || showBack || showBell || headerRight) && (
        <header key={location.pathname} className={`${styles.header} ${styles.headerIn}`}>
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

      <main
        key={location.pathname}
        className={`${styles.main} ${showBottomNav ? styles.mainWithNav : ''} ${styles.routeTransition}`}
      >
        {children}
      </main>

      <ToastHost />

      {showBottomNav && (
        <div className={styles.navWrap}>
          <nav className={styles.nav} aria-label="Primary navigation" ref={navRef}>
            {/* Gliding active indicator, measured from the real item positions */}
            {activeTabIndex >= 0 && glideRect && (
              <div
                className={styles.navGlide}
                style={{ left: glideRect.left, width: glideRect.width }}
                aria-hidden="true"
              />
            )}

            <NavLink
              to="/"
              end
              ref={(el) => {
                navItemRefs.current[0] = el;
              }}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
              }
            >
              <Home size={19} strokeWidth={2} />
              <span>Overview</span>
            </NavLink>
            <NavLink
              to="/readings"
              ref={(el) => {
                navItemRefs.current[1] = el;
              }}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
              }
            >
              <ListChecks size={19} strokeWidth={2} />
              <span>Readings</span>
            </NavLink>
            <NavLink
              to="/appliances"
              ref={(el) => {
                navItemRefs.current[2] = el;
              }}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
              }
            >
              <PlugZap size={19} strokeWidth={2} />
              <span>Appliances</span>
            </NavLink>
            <NavLink
              to="/insights"
              ref={(el) => {
                navItemRefs.current[3] = el;
              }}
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
  );
};
