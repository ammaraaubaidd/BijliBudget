import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import styles from './ui.module.css';

export interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** Small muted hint on the right side of the row (e.g. "Already open"). */
  trailing?: string;
}

interface DropdownProps {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  ariaLabel?: string;
  /** `field` matches in-app form inputs; `pill` is the compact preview-shell control. */
  variant?: 'field' | 'pill';
  error?: boolean;
  className?: string;
}

const MENU_ITEM_HEIGHT = 40;
const MENU_MAX_HEIGHT = 288;

/**
 * Custom animated select: trigger + floating animated listbox with keyboard
 * support (arrows, Home/End, Enter/Escape), outside-click close, and an
 * upward flip when there is no room below the trigger.
 */
export const Dropdown: React.FC<DropdownProps> = ({
  value,
  options,
  onChange,
  ariaLabel,
  variant = 'field',
  error = false,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [dropUp, setDropUp] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value))
  );
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const selected = options.find((o) => o.value === value);

  const openMenu = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const menuH = Math.min(options.length * MENU_ITEM_HEIGHT + 12, MENU_MAX_HEIGHT);
      setDropUp(rect.bottom + menuH > window.innerHeight && rect.top - menuH > 8);
    }
    setActiveIndex(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  }, [options, value]);

  const selectOption = useCallback(
    (opt: DropdownOption) => {
      if (opt.disabled) return;
      onChange(opt.value);
      setOpen(false);
      triggerRef.current?.focus();
    },
    [onChange]
  );

  // Close on Escape, or on any pointer press outside the dropdown, while open.
  // (A fixed backdrop is unreliable inside the scaled preview mockups, whose
  // transformed ancestors become the containing block for fixed children.)
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, [open]);

  // Keep the keyboard-highlighted option in view.
  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.querySelector('[data-active="true"]');
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => {
        let next = i;
        for (let step = 0; step < options.length; step++) {
          next = e.key === 'ArrowDown' ? (next + 1) % options.length : (next - 1 + options.length) % options.length;
          if (!options[next].disabled) break;
        }
        return next;
      });
    } else if (e.key === 'Home') {
      e.preventDefault();
      const first = options.findIndex((o) => !o.disabled);
      if (first >= 0) setActiveIndex(first);
    } else if (e.key === 'End') {
      e.preventDefault();
      for (let i = options.length - 1; i >= 0; i--) {
        if (!options[i].disabled) {
          setActiveIndex(i);
          break;
        }
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const opt = options[activeIndex];
      if (opt) selectOption(opt);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  const triggerClass =
    variant === 'pill'
      ? `${styles.dropdownTriggerPill} ${className}`
      : `${styles.dropdownTriggerField} ${error ? styles.dropdownTriggerError : ''} ${className}`;

  return (
    <div className={styles.dropdown} ref={rootRef}>
      <button
        type="button"
        ref={triggerRef}
        className={triggerClass}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={ariaLabel}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className={`${styles.dropdownValue} ${!selected ? styles.dropdownPlaceholder : ''}`}>
          {selected?.label ?? 'Select…'}
        </span>
        <ChevronDown
          size={variant === 'pill' ? 13 : 17}
          strokeWidth={2.2}
          className={`${styles.dropdownChevron} ${open ? styles.dropdownChevronOpen : ''}`}
        />
      </button>

      {open && (
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          className={`${styles.dropdownMenu} ${dropUp ? styles.dropdownMenuUp : ''}`}
        >
            {options.map((opt, i) => (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={opt.value === value}
                disabled={opt.disabled}
                data-active={i === activeIndex}
                className={`${styles.dropdownItem} ${
                  i === activeIndex && !opt.disabled ? styles.dropdownItemActive : ''
                } ${opt.value === value ? styles.dropdownItemSelected : ''}`}
                style={{ animationDelay: `${Math.min(i, 8) * 22}ms` }}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => selectOption(opt)}
              >
                <span className={styles.dropdownValue}>{opt.label}</span>
                {opt.trailing && <span className={styles.dropdownItemTrailing}>{opt.trailing}</span>}
                {opt.value === value && (
                  <Check size={15} strokeWidth={2.5} className={styles.dropdownItemCheck} />
                )}
              </button>
            ))}
          </div>
      )}
    </div>
  );
};
