import React from 'react';
import styles from './charts.module.css';

export interface BarDatum {
  label: string;
  value: number;
  highlight?: boolean;
}

interface BarChartProps {
  data: BarDatum[];
  unit?: string;
  height?: number;
  ariaLabel: string;
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  unit = 'kWh',
  height = 148,
  ariaLabel,
}) => {
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const viewWidth = 340;
  const paddingTop = 22;
  const paddingBottom = 26;
  const chartHeight = height - paddingTop - paddingBottom;
  const slotWidth = viewWidth / Math.max(data.length, 1);
  const barWidth = Math.min(28, slotWidth * 0.56);

  return (
    <div className={styles.chartWrap}>
      <svg
        viewBox={`0 0 ${viewWidth} ${height}`}
        className={styles.svg}
        role="img"
        aria-label={ariaLabel}
      >
        {data.map((item, idx) => {
          const barH = Math.max(8, (item.value / maxVal) * chartHeight);
          const x = idx * slotWidth + (slotWidth - barWidth) / 2;
          const y = paddingTop + (chartHeight - barH);
          const isHighlight = item.highlight ?? idx === data.length - 1;

          return (
            <g key={`${item.label}-${idx}`}>
              <title>{`${item.label}: ${item.value} ${unit}`}</title>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barH}
                rx={barWidth / 2}
                fill={isHighlight ? '#2F63F2' : '#D4E2FC'}
                className={styles.bar}
              />
              {isHighlight && (
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#17243C"
                >
                  {Math.round(item.value)}
                </text>
              )}
              <text
                x={x + barWidth / 2}
                y={height - 6}
                textAnchor="middle"
                fontSize="11"
                fontWeight={isHighlight ? '700' : '500'}
                fill={isHighlight ? '#17243C' : '#718096'}
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

interface HorizontalBreakdownProps {
  items: { id: string; label: string; kwh: number; tag?: string }[];
}

export const HorizontalBreakdown: React.FC<HorizontalBreakdownProps> = ({ items }) => {
  const maxKwh = Math.max(...items.map((i) => i.kwh), 1);

  return (
    <div className={styles.horizList}>
      {items.map((item) => {
        const pct = Math.max(6, Math.round((item.kwh / maxKwh) * 100));
        return (
          <div key={item.id} className={styles.horizRow}>
            <div className={styles.horizMeta}>
              <span className={styles.horizLabel}>
                {item.label}
                {item.tag ? ` · ${item.tag}` : ''}
              </span>
              <span className={styles.horizValue}>{item.kwh} kWh</span>
            </div>
            <div className={styles.horizTrack} aria-hidden="true">
              <div className={styles.horizFill} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
