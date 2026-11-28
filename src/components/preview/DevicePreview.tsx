import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Signal, BatteryFull, Wifi } from 'lucide-react';
import { Dropdown } from '../ui/Dropdown';
import styles from './preview.module.css';

/* ── Device Presets ──
   Real devices with their logical viewport sizes; each preset also drives
   the mockup body (Dynamic Island vs punch-hole camera). */
interface DevicePreset {
  id: string;
  label: string;
  width: number;
  height: number;
  notch: 'island' | 'punch';
  custom?: boolean;
}

const PRESETS: DevicePreset[] = [
  { id: 'iphone-16', label: 'iPhone 16 · 393 × 852', width: 393, height: 852, notch: 'island' },
  { id: 'iphone-18', label: 'iPhone 18 · 402 × 874', width: 402, height: 874, notch: 'island' },
  { id: 'iphone-18-pro', label: 'iPhone 18 Pro · 422 × 918', width: 422, height: 918, notch: 'island' },
  { id: 'galaxy-s24', label: 'Galaxy S24 · 360 × 780', width: 360, height: 780, notch: 'punch' },
  { id: 'pixel-10', label: 'Pixel 10 · 412 × 915', width: 412, height: 915, notch: 'punch' },
  { id: 'custom', label: 'Custom size…', width: 360, height: 800, notch: 'island', custom: true },
];

const CUSTOM_MIN_W = 280;
const CUSTOM_MAX_W = 600;
const CUSTOM_MIN_H = 600;
const CUSTOM_MAX_H = 1024;

/* Maximum side-by-side mockups, so the workspace stays readable. */
const MAX_MOCKUPS = 2;

/* Layout metrics used by the auto-fit scaler (px).
   Frame = device screen + 14px bezel padding on each side.
   Controls row (~30px) + column gap (10px) above it. */
const FRAME_PADDING = 28;
const CONTROLS_BLOCK = 40;
/* Vertical room reserved for the floating corner controls. */
const GALLERY_CLEARANCE = 76;
const GALLERY_SIDE_PADDING = 48;

/* ── Single Phone Mockup ── */
interface PhoneMockupProps {
  preset: DevicePreset;
  onPresetChange: (id: string) => void;
  onCustomSizeChange: (width: number, height: number) => void;
  onCustomNotchChange: (notch: 'island' | 'punch') => void;
  showRemove: boolean;
  onRemove: () => void;
  children: React.ReactNode;
}

const PhoneMockup: React.FC<PhoneMockupProps> = ({
  preset,
  onPresetChange,
  onCustomSizeChange,
  onCustomNotchChange,
  showRemove,
  onRemove,
  children,
}) => {
  // Compute scale to fit height: frame padding adds ~28px + status ~32px + home ~19px = ~79px
  const innerH = preset.height;
  const statusH = 32;
  const homeH = 19;
  const viewportH = innerH - statusH - homeH;

  return (
    <div className={styles.mockupWrap}>
      {/* Per-device controls */}
      <div className={styles.mockupControls}>
        <Dropdown
          variant="pill"
          ariaLabel="Device size"
          value={preset.id}
          onChange={onPresetChange}
          options={PRESETS.map((p) => ({ value: p.id, label: p.label }))}
        />
        {preset.custom && (
          <div className={styles.customSizeRow} aria-label="Custom viewport size">
            <input
              type="number"
              className={styles.customSizeInput}
              aria-label="Custom width in pixels"
              min={CUSTOM_MIN_W}
              max={CUSTOM_MAX_W}
              value={preset.width}
              onChange={(e) => {
                const w = Number(e.target.value);
                if (Number.isFinite(w)) {
                  onCustomSizeChange(
                    Math.min(CUSTOM_MAX_W, Math.max(CUSTOM_MIN_W, Math.round(w))),
                    preset.height
                  );
                }
              }}
            />
            <span className={styles.customSizeX}>×</span>
            <input
              type="number"
              className={styles.customSizeInput}
              aria-label="Custom height in pixels"
              min={CUSTOM_MIN_H}
              max={CUSTOM_MAX_H}
              value={preset.height}
              onChange={(e) => {
                const h = Number(e.target.value);
                if (Number.isFinite(h)) {
                  onCustomSizeChange(
                    preset.width,
                    Math.min(CUSTOM_MAX_H, Math.max(CUSTOM_MIN_H, Math.round(h)))
                  );
                }
              }}
            />
          </div>
        )}
        {preset.custom && (
          <button
            type="button"
            className={styles.notchToggle}
            onClick={() => onCustomNotchChange(preset.notch === 'island' ? 'punch' : 'island')}
            aria-label="Toggle front camera style"
            title="Toggle camera style"
          >
            {preset.notch === 'island' ? '◉ Island' : 'ⵀ Punch'}
          </button>
        )}
        {showRemove && (
          <button
            type="button"
            className={styles.removeBtn}
            onClick={onRemove}
            aria-label="Remove this device mockup"
          >
            ×
          </button>
        )}
      </div>

      {/* Phone hardware frame */}
      <div className={styles.deviceFrame} style={{ width: preset.width + FRAME_PADDING }}>
        <div className={styles.deviceScreen} style={{ width: preset.width, height: innerH }}>
          {/* Front camera: Dynamic Island (iPhone) or punch-hole (Android) */}
          {preset.notch === 'island' ? (
            <div className={styles.notch}>
              <div className={styles.notchDot} />
            </div>
          ) : (
            <div className={styles.punchHole} />
          )}

          {/* Status bar */}
          <div className={styles.statusBar}>
            <span className={styles.statusTime}>9:41</span>
            <div className={styles.statusIcons}>
              <Signal size={13} strokeWidth={2} />
              <Wifi size={13} strokeWidth={2} />
              <BatteryFull size={15} strokeWidth={2} />
            </div>
          </div>

          {/* App viewport (scrollable) */}
          <div className={styles.appViewport} style={{ height: viewportH }}>
            {children}
          </div>

          {/* Home indicator */}
          <div className={styles.homeIndicator}>
            <div className={styles.homeBar} />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Device Preview Shell ── */
interface DevicePreviewProps {
  children: React.ReactNode;
}

interface MockupState {
  key: string;
  presetId: string;
  customWidth?: number;
  customHeight?: number;
  customNotch?: 'island' | 'punch';
}

export const DevicePreview: React.FC<DevicePreviewProps> = ({ children }) => {
  const [mockups, setMockups] = useState<MockupState[]>([{ key: 'm-0', presetId: 'iphone-16' }]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const galleryRef = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(1);

  const resolvePreset = useCallback(
    (m: MockupState): DevicePreset => {
      const base = PRESETS.find((p) => p.id === m.presetId) ?? PRESETS[0];
      if (!base.custom) return base;
      return {
        ...base,
        width: m.customWidth ?? base.width,
        height: m.customHeight ?? base.height,
        notch: m.customNotch ?? base.notch,
      };
    },
    []
  );

  /* Auto-fit: scale mockups down (never up) so the tallest frame — plus the
     whole gallery row on narrow windows — always fits the viewport without a
     page-level scrollbar. */
  useLayoutEffect(() => {
    const el = galleryRef.current;
    if (!el) return;
    const compute = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const presets = mockups.map(resolvePreset);
      const maxFrameH = Math.max(...presets.map((p) => p.height)) + FRAME_PADDING;
      const scaleH = (h - GALLERY_CLEARANCE - 40) / (maxFrameH + CONTROLS_BLOCK);
      const rowWidth =
        presets.reduce((sum, p) => sum + p.width + FRAME_PADDING, 0) +
        32 * (mockups.length - 1);
      const scaleW = (w - GALLERY_SIDE_PADDING) / rowWidth;
      setFitScale(Math.max(0.3, Math.min(1, scaleH, scaleW)));
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mockups, resolvePreset]);

  const addMockup = useCallback((presetId: string) => {
    setPickerOpen(false);
    setMockups((prev) =>
      prev.length >= MAX_MOCKUPS ? prev : [...prev, { key: `m-${Date.now()}`, presetId }]
    );
  }, []);

  const removeMockup = useCallback((key: string) => {
    setMockups((prev) => (prev.length > 1 ? prev.filter((m) => m.key !== key) : prev));
  }, []);

  const changePreset = useCallback((key: string, presetId: string) => {
    setMockups((prev) => prev.map((m) => (m.key === key ? { ...m, presetId } : m)));
  }, []);

  const changeCustomSize = useCallback((key: string, width: number, height: number) => {
    setMockups((prev) =>
      prev.map((m) => (m.key === key ? { ...m, customWidth: width, customHeight: height } : m))
    );
  }, []);

  const changeCustomNotch = useCallback((key: string, notch: 'island' | 'punch') => {
    setMockups((prev) => prev.map((m) => (m.key === key ? { ...m, customNotch: notch } : m)));
  }, []);

  const atCapacity = mockups.length >= MAX_MOCKUPS;

  return (
    <div className={styles.canvas}>
      {/* Floating corner controls (no toolbar bar — keeps every pixel for the mockups) */}
      <div className={styles.floatingBrand}>
        {/* Lockup SVG already contains the "BijliBudget" wordmark */}
        <img
          src="/bijlibudget-logo.svg"
          alt="BijliBudget — Prototype Preview"
          className={styles.toolbarLogo}
        />
      </div>

      <div className={styles.floatingActions}>
        <div className={styles.addDeviceWrap}>
          <button
            type="button"
            className={styles.addDeviceBtn}
            onClick={() => setPickerOpen((v) => !v)}
            disabled={atCapacity}
            aria-expanded={pickerOpen}
            aria-haspopup="menu"
            title={
              atCapacity
                ? `Up to ${MAX_MOCKUPS} devices side by side`
                : 'Add a second device preview'
            }
          >
            + Add device
          </button>
          {pickerOpen && (
            <>
              {/* Backdrop: click anywhere else to close */}
              <button
                type="button"
                className={styles.menuBackdrop}
                aria-label="Close device picker"
                onClick={() => setPickerOpen(false)}
              />
              <div className={styles.addMenu} role="menu" aria-label="Choose a device profile">
                <p className={styles.addMenuTitle}>Add a device preview</p>
                {PRESETS.map((p, i) => {
                  const inUse = mockups.some((m) => m.presetId === p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="menuitem"
                      className={styles.addMenuItem}
                      disabled={inUse}
                      style={{ animationDelay: `${i * 30}ms` }}
                      onClick={() => addMockup(p.id)}
                    >
                      <span>{p.label}</span>
                      <span className={styles.addMenuState}>
                        {inUse ? 'Already open' : p.custom ? 'Set size after adding' : 'Add'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Device gallery — scaled to fit the viewport, no page scrolling */}
      <div className={styles.gallery} ref={galleryRef}>
        {mockups.map((m) => {
          const preset = resolvePreset(m);
          const frameW = preset.width + FRAME_PADDING;
          const totalH = CONTROLS_BLOCK + preset.height + FRAME_PADDING;
          return (
            <div
              key={m.key}
              className={styles.scaledBox}
              style={{ width: frameW * fitScale, height: totalH * fitScale }}
            >
              <div
                className={styles.scaledInner}
                style={{ transform: `scale(${fitScale})`, width: frameW }}
              >
                <PhoneMockup
                  preset={preset}
                  onPresetChange={(id) => changePreset(m.key, id)}
                  onCustomSizeChange={(w, h) => changeCustomSize(m.key, w, h)}
                  onCustomNotchChange={(n) => changeCustomNotch(m.key, n)}
                  showRemove={mockups.length > 1}
                  onRemove={() => removeMockup(m.key)}
                >
                  {children}
                </PhoneMockup>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
