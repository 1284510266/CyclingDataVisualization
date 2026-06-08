import { useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  ReferenceArea, ReferenceLine, Brush,
} from 'recharts';
import { useAppContext } from '../../context/AppContext';
import { useSelection } from '../../hooks/useSelection';
import type { TrackPoint } from '../../types';

interface ChartDataPoint {
  index: number;
  time: string;
  distance: number;
  speed: number | null;
  elevation: number | null;
  heartRate: number | null;
  cadence: number | null;
  power: number | null;
  temperature: number | null;
}

function formatTime(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

function formatAxisTime(idx: number, points: TrackPoint[]): string {
  if (idx < 0 || idx >= points.length) return '';
  return formatTime(points[idx].time);
}

function ChartComponent({
  title, dataKey, unit, color, points, chartData, selection, segments, hoveredIndex,
  onBrushChange, showBrush,
}: {
  title: string;
  dataKey: string;
  unit: string;
  color: string;
  points: TrackPoint[];
  chartData: ChartDataPoint[];
  selection: ReturnType<typeof useSelection>['selection'];
  segments: ReturnType<typeof useSelection>['segments'];
  hoveredIndex: number | null;
  onBrushChange?: (start: number, end: number) => void;
  showBrush?: boolean;
}) {
  const { setHoveredIndex } = useAppContext();

  const hasData = chartData.some(d => d[dataKey as keyof ChartDataPoint] !== null);
  if (!hasData) return null;

  return (
    <div className="chart-card">
      <h4 className="chart-title">{title} ({unit})</h4>
      <ResponsiveContainer width="100%" height={showBrush ? 164 : 140}>
        <LineChart
          data={chartData}
          onMouseMove={(state: any) => {
            if (state?.activeTooltipIndex != null) {
              setHoveredIndex(Number(state.activeTooltipIndex));
            }
          }}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <XAxis
            dataKey="index"
            tickFormatter={(idx) => formatAxisTime(idx, points)}
            interval={Math.floor(points.length / 6)}
            tick={{ fontSize: 10 }}
          />
          <YAxis
            width={45}
            tick={{ fontSize: 10 }}
            domain={['auto', 'auto']}
          />
          <Tooltip
            formatter={(value: any) => [`${Number(value)?.toFixed(1)} ${unit}`, title]}
            labelFormatter={(idx) => formatAxisTime(Number(idx), points)}
          />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            connectNulls
          />
          {/* Chart brush selection highlight */}
          {selection && selection.source === 'chart' && (
            <ReferenceArea
              x1={selection.startIndex}
              x2={selection.endIndex}
              fill="#3b82f6"
              fillOpacity={0.15}
              stroke="#3b82f6"
              strokeOpacity={0.3}
            />
          )}
          {/* Map segment highlights */}
          {segments.map(seg => (
            <ReferenceArea
              key={seg.id}
              x1={seg.startIndex}
              x2={seg.endIndex}
              fill={seg.color}
              fillOpacity={0.12}
              stroke={seg.color}
              strokeOpacity={0.4}
              strokeWidth={1}
            />
          ))}
          {/* Hovered position line */}
          {hoveredIndex !== null && (
            <ReferenceLine x={hoveredIndex} stroke="#f97316" strokeWidth={1} strokeDasharray="3 3" />
          )}
          {/* Brush on the first chart - fixed white bar */}
          {showBrush && (
            <Brush
              dataKey="index"
              height={30}
              stroke="#94a3b8"
              fill="transparent"
              travellerWidth={8}
              tickFormatter={(idx) => formatAxisTime(idx, points)}
              onChange={(range: { startIndex?: number; endIndex?: number } | null) => {
                if (range?.startIndex !== undefined && range?.endIndex !== undefined && onBrushChange) {
                  onBrushChange(range.startIndex, range.endIndex);
                }
              }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ChartPanel() {
  const { activity, selection, segments, hoveredIndex } = useAppContext();
  const { handleChartBrush } = useSelection();

  if (!activity) return null;

  const points = activity.trackPoints;

  const chartData: ChartDataPoint[] = useMemo(() => points.map((pt, i) => ({
    index: i,
    time: formatTime(pt.time),
    distance: pt.distance ?? 0,
    speed: pt.speed !== null ? +(pt.speed * 3.6).toFixed(1) : null,
    elevation: pt.elevation,
    heartRate: pt.heartRate,
    cadence: pt.cadence,
    power: pt.power,
    temperature: pt.temperature,
  })), [points]);

  return (
    <div className="chart-panel">
      <ChartComponent
        title="速度" dataKey="speed" unit="km/h" color="#22c55e"
        points={points} chartData={chartData} selection={selection} segments={segments}
        hoveredIndex={hoveredIndex} onBrushChange={handleChartBrush} showBrush
      />
      <ChartComponent
        title="海拔" dataKey="elevation" unit="m" color="#8b5cf6"
        points={points} chartData={chartData} selection={selection} segments={segments}
        hoveredIndex={hoveredIndex}
      />
      <ChartComponent
        title="心率" dataKey="heartRate" unit="bpm" color="#ef4444"
        points={points} chartData={chartData} selection={selection} segments={segments}
        hoveredIndex={hoveredIndex}
      />
      <ChartComponent
        title="踏频" dataKey="cadence" unit="rpm" color="#f97316"
        points={points} chartData={chartData} selection={selection} segments={segments}
        hoveredIndex={hoveredIndex}
      />
      <ChartComponent
        title="功率" dataKey="power" unit="W" color="#eab308"
        points={points} chartData={chartData} selection={selection} segments={segments}
        hoveredIndex={hoveredIndex}
      />
      <ChartComponent
        title="温度" dataKey="temperature" unit="°C" color="#06b6d4"
        points={points} chartData={chartData} selection={selection} segments={segments}
        hoveredIndex={hoveredIndex}
      />
    </div>
  );
}
