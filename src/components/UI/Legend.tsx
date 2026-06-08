import type { ColorMode } from '../../types';

interface LegendProps {
  colorMode: ColorMode;
  min: number;
  max: number;
}

const LABELS: Record<ColorMode, string> = {
  speed: '速度 (km/h)',
  heartRate: '心率 (bpm)',
  elevation: '海拔 (m)',
  cadence: '踏频 (rpm)',
  power: '功率 (W)',
  temperature: '温度 (°C)',
};

export function Legend({ colorMode, min, max }: LegendProps) {
  const gradients: Record<ColorMode, string> = {
    speed: 'linear-gradient(to right, #22c55e, #eab308, #ef4444)',
    heartRate: 'linear-gradient(to right, #3b82f6, #22c55e, #eab308, #ef4444)',
    elevation: 'linear-gradient(to right, #22c55e, #3b82f6, #8b5cf6)',
    cadence: 'linear-gradient(to right, #3b82f6, #22c55e, #eab308)',
    power: 'linear-gradient(to right, #3b82f6, #22c55e, #eab308, #ef4444)',
    temperature: 'linear-gradient(to right, #3b82f6, #22c55e, #eab308, #ef4444)',
  };

  const formatVal = (v: number, mode: ColorMode): string => {
    if (mode === 'speed') return `${(v * 3.6).toFixed(0)}`;
    return `${Math.round(v)}`;
  };

  return (
    <div className="legend">
      <span className="legend-label">{LABELS[colorMode]}</span>
      <div className="legend-bar" style={{ background: gradients[colorMode] }} />
      <div className="legend-range">
        <span>{formatVal(min, colorMode)}</span>
        <span>{formatVal(max, colorMode)}</span>
      </div>
    </div>
  );
}
