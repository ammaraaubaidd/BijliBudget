import React, { useCallback, useId, useState } from 'react';
import { Signal, BatteryFull, Wifi } from 'lucide-react';
import styles from './preview.module.css';

/* ── Device Presets ── */
interface DevicePreset {
  id: string;
  label: string;
  width: number;
  height: number;
}

const PRESETS: DevicePreset[] = [
  { id: 'compact', label: 'Compact (360 × 800)', width: 360, height: 800 },
  { id: 'iphone', label: 'iPhone (393 × 852)', width: 393, height: 852 },
  { id: 'android', label: 'Android (412 × 915)', width: 412, height: 915 },
];

/* ── Single Phone Mockup ── */
interface PhoneMockupProps {
  preset: DevicePreset;
  onPresetChange: (id: string) => void;
  showRemove: boolean;
  onRemove: () => void;
  children: React.ReactNode;
}

const PhoneMockup: React.FC<PhoneMockupProps> = ({
  preset,
  onPresetChange,
  showRemove,
  onRemove,
  children,
}) => {
  const selectId = useId();
  // Compute scale to fit height: frame padding adds ~28px + status ~32px + home ~19px = ~79px
  const innerH = preset.height;
  const statusH = 32;
  const homeH = 19;
  const viewportH = innerH - statusH - homeH;

  return (
    <div className={styles.mockupWrap}>
      {/* Per-device controls */}
      <div className={styles.mockupControls}>
        <select
          id={selectId}
          className={styles.deviceSelect}
          value={preset.id}
          onChange={(e) => onPresetChange(e.target.value)}
          aria-label="Device size"
        >
          {PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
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
      <div className={styles.deviceFrame} style={{ width: preset.width + 28 }}>
        <div className={styles.deviceScreen} style={{ width: preset.width, height: innerH }}>
          {/* Dynamic Island / Notch */}
          <div className={styles.notch}>
            <div className={styles.notchDot} />
          </div>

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
}

export const DevicePreview: React.FC<DevicePreviewProps> = ({ children }) => {
  const [mockups, setMockups] = useState<MockupState[]>([{ key: 'm-0', presetId: 'iphone' }]);

  const addMockup = useCallback(() => {
    setMockups((prev) => [...prev, { key: `m-${Date.now()}`, presetId: 'android' }]);
  }, []);

  const removeMockup = useCallback((key: string) => {
    setMockups((prev) => (prev.length > 1 ? prev.filter((m) => m.key !== key) : prev));
  }, []);

  const changePreset = useCallback((key: string, presetId: string) => {
    setMockups((prev) => prev.map((m) => (m.key === key ? { ...m, presetId } : m)));
  }, []);

  return (
    <div className={styles.canvas}>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <img src="/bijlibudget-logo.svg" alt="" className={styles.toolbarLogo} />
          <span className={styles.toolbarTitle}>
            Bijli<span className={styles.toolbarAccent}>Budget</span>
          </span>
          <div className={styles.toolbarSep} />
          <span className={styles.toolbarHint}>Prototype Preview</span>
        </div>
        <div className={styles.toolbarRight}>
          <button type="button" className={styles.addDeviceBtn} onClick={addMockup}>
            + Add device
          </button>
        </div>
      </div>

      {/* Device gallery */}
      <div className={styles.gallery}>
        {mockups.map((m) => {
          const preset = PRESETS.find((p) => p.id === m.presetId) ?? PRESETS[1];
          return (
            <PhoneMockup
              key={m.key}
              preset={preset}
              onPresetChange={(id) => changePreset(m.key, id)}
              showRemove={mockups.length > 1}
              onRemove={() => removeMockup(m.key)}
            >
              {children}
            </PhoneMockup>
          );
        })}
      </div>
    </div>
  );
};
