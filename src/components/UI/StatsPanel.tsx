import { useState, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { calculateSegmentStats } from '../../utils/statsCalculator';
import { analyzeSegments } from '../../utils/segmentAnalyzer';
import { useSelection } from '../../hooks/useSelection';
import type { SegmentStats, SortAttribute } from '../../types';

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatSpeed(mps: number): string {
  return `${(mps * 3.6).toFixed(1)} km/h`;
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-row">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
    </div>
  );
}

/** Compare a segment to the full track: show value, average, and diff% */
function CompareRow({ label, segVal, totalVal, unit, higherIsBetter }: {
  label: string;
  segVal: number;
  totalVal: number;
  unit: string;
  higherIsBetter?: boolean;
}) {
  const diff = totalVal !== 0 ? ((segVal - totalVal) / Math.abs(totalVal)) * 100 : 0;
  const diffStr = diff > 0 ? `+${diff.toFixed(0)}%` : `${diff.toFixed(0)}%`;
  // Determine color: green if better, red if worse
  let color = '#64748b'; // neutral
  if (Math.abs(diff) > 1) {
    const isBetter = higherIsBetter ? diff > 0 : diff < 0;
    color = isBetter ? '#16a34a' : '#dc2626';
  }
  return (
    <div className="compare-row">
      <span className="compare-label">{label}</span>
      <span className="compare-seg">{segVal} {unit}</span>
      <span className="compare-vs">vs</span>
      <span className="compare-total">{totalVal} {unit}</span>
      <span className="compare-diff" style={{ color }}>{diffStr}</span>
    </div>
  );
}

/** Segment card: shows segment stats with comparison to full track */
function SegmentCard({ segment, totalStats, onDelete }: {
  segment: { id: string; startIndex: number; endIndex: number; color: string };
  totalStats: SegmentStats;
  onDelete: (id: string) => void;
}) {
  const { activity } = useAppContext();
  if (!activity) return null;

  const stats = calculateSegmentStats(activity.trackPoints, segment.startIndex, segment.endIndex);

  const segSpeed = +(stats.avgSpeed * 3.6).toFixed(1);
  const totSpeed = +(totalStats.avgSpeed * 3.6).toFixed(1);
  const segHR = Math.round(stats.avgHeartRate);
  const totHR = Math.round(totalStats.avgHeartRate);
  const segEle = Math.round(stats.avgElevation);
  const totEle = Math.round(totalStats.avgElevation);
  const segDist = +(stats.totalDistance / 1000).toFixed(2);
  const segTime = formatTime(stats.totalTimeSeconds);

  return (
    <div className="stats-card segment-card" style={{ borderLeftColor: segment.color }}>
      <div className="segment-header">
        <h3 style={{ color: segment.color }}>
          📍 选段 #{segment.id.slice(-4)}
          <span className="segment-meta">{segDist} km · {segTime}</span>
        </h3>
        <button className="btn-icon" onClick={() => onDelete(segment.id)} title="删除此选段">✕</button>
      </div>
      <div className="compare-table">
        <CompareRow label="均速" segVal={segSpeed} totalVal={totSpeed} unit="km/h" higherIsBetter />
        {stats.avgHeartRate > 0 && (
          <CompareRow label="均心率" segVal={segHR} totalVal={totHR} unit="bpm" higherIsBetter={false} />
        )}
        <CompareRow label="海拔" segVal={segEle} totalVal={totEle} unit="m" higherIsBetter={false} />
        {stats.avgCadence > 0 && (
          <CompareRow label="均踏频" segVal={Math.round(stats.avgCadence)} totalVal={Math.round(totalStats.avgCadence)} unit="rpm" higherIsBetter />
        )}
        {stats.avgPower > 0 && (
          <CompareRow label="均功率" segVal={Math.round(stats.avgPower)} totalVal={Math.round(totalStats.avgPower)} unit="W" higherIsBetter />
        )}
      </div>
      <div className="segment-extras">
        <span>爬升 {Math.round(stats.elevationGain)}m</span>
        <span>下降 {Math.round(stats.elevationLoss)}m</span>
        <span>最高速 {formatSpeed(stats.maxSpeed)}</span>
      </div>
    </div>
  );
}

/** Extreme analysis panel */
function ExtremeAnalysis() {
  const { activity, segments } = useAppContext();
  const { addSegment, removeSegment } = useSelection();
  const [attr, setAttr] = useState<SortAttribute>('speed');
  const [direction, setDirection] = useState<'highest' | 'lowest'>('highest');
  const [topN, setTopN] = useState(5);

  if (!activity) return null;

  const ranked = useMemo(() =>
    analyzeSegments(activity.trackPoints, attr, direction, topN),
    [activity.trackPoints, attr, direction, topN]
  );

  const attrLabels: Record<SortAttribute, string> = {
    speed: '速度', heartRate: '心率', elevation: '海拔',
    cadence: '踏频', power: '功率', temperature: '温度',
  };

  const attrUnits: Record<SortAttribute, string> = {
    speed: 'km/h', heartRate: 'bpm', elevation: 'm',
    cadence: 'rpm', power: 'W', temperature: '°C',
  };

  const formatVal = (v: number, a: SortAttribute): string => {
    if (a === 'speed') return `${(v * 3.6).toFixed(1)}`;
    return `${Math.round(v)}`;
  };

  // Find the segment id for a given range (for toggle remove)
  const findSegmentId = (startIndex: number, endIndex: number) =>
    segments.find(s => s.startIndex === startIndex && s.endIndex === endIndex)?.id;

  const handleToggle = (startIndex: number, endIndex: number) => {
    const existingId = findSegmentId(startIndex, endIndex);
    if (existingId) {
      removeSegment(existingId);
    } else {
      addSegment(startIndex, endIndex);
    }
  };

  return (
    <div className="stats-card extreme-panel">
      <h3>🔍 极值分析</h3>
      <div className="extreme-controls">
        <select value={attr} onChange={e => setAttr(e.target.value as SortAttribute)}>
          {Object.entries(attrLabels).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select value={direction} onChange={e => setDirection(e.target.value as 'highest' | 'lowest')}>
          <option value="highest">最高</option>
          <option value="lowest">最低</option>
        </select>
        <select value={topN} onChange={e => setTopN(Number(e.target.value))}>
          <option value={3}>Top 3</option>
          <option value={5}>Top 5</option>
          <option value={10}>Top 10</option>
        </select>
      </div>
      <p className="extreme-hint">点击选中/取消，选中后地图高亮该段</p>
      <div className="extreme-list">
        {ranked.map((r, i) => {
          const active = !!findSegmentId(r.startIndex, r.endIndex);
          return (
            <div
              key={i}
              className={`extreme-item ${active ? 'extreme-item-active' : ''}`}
              onClick={() => handleToggle(r.startIndex, r.endIndex)}
            >
              <span className="extreme-rank">#{i + 1}</span>
              <div className="extreme-info">
                <span className="extreme-value">
                  {formatVal(r.sortValue, attr)} {attrUnits[attr]}
                </span>
                <span className="extreme-detail">
                  {(r.stats.totalDistance / 1000).toFixed(2)}km ·
                  {' '}{formatTime(r.stats.totalTimeSeconds)} ·
                  {' '}{formatSpeed(r.stats.avgSpeed)}
                  {r.stats.avgHeartRate > 0 && ` · ${Math.round(r.stats.avgHeartRate)}bpm`}
                </span>
              </div>
              <span className="extreme-badge">
                {active ? '✓ 已选' : '+ 添加'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function StatsPanel() {
  const { activity, selection, segments, mapClickMode, mapClickPoints, setMapClickMode } = useAppContext();
  const { removeSegment, clearAll, exitMapClickMode } = useSelection();

  if (!activity) return null;

  const totalStats = calculateSegmentStats(activity.trackPoints, 0, activity.trackPoints.length - 1);

  let mapBtnText = '🗺️ 地图选段';
  if (mapClickMode) {
    mapBtnText = mapClickPoints ? '📍 选择第二个点' : '📍 选择第一个点';
  }

  const hasSelection = selection || segments.length > 0;

  return (
    <div className="stats-panel">
      <div className="stats-controls">
        <button
          className={`btn btn-map ${mapClickMode ? 'active' : ''}`}
          onClick={() => mapClickMode ? exitMapClickMode() : setMapClickMode(true)}
        >
          {mapBtnText}
        </button>
        {hasSelection && (
          <button className="btn btn-clear" onClick={clearAll}>
            ✕ 清除全部
          </button>
        )}
      </div>

      {/* Chart brush selection */}
      {selection && selection.source === 'chart' && (() => {
        const stats = calculateSegmentStats(activity.trackPoints, selection.startIndex, selection.endIndex);
        return (
          <div className="stats-card stats-selection">
            <h3>📊 图表选段</h3>
            <StatRow label="距离" value={`${(stats.totalDistance / 1000).toFixed(2)} km`} />
            <StatRow label="时间" value={formatTime(stats.totalTimeSeconds)} />
            <StatRow label="平均速度" value={formatSpeed(stats.avgSpeed)} />
            <StatRow label="最高速度" value={formatSpeed(stats.maxSpeed)} />
            <StatRow label="平均心率" value={`${Math.round(stats.avgHeartRate)} bpm`} />
            <StatRow label="最高心率" value={`${Math.round(stats.maxHeartRate)} bpm`} />
            <StatRow label="累计爬升" value={`${Math.round(stats.elevationGain)} m`} />
            <StatRow label="累计下降" value={`${Math.round(stats.elevationLoss)} m`} />
          </div>
        );
      })()}

      {/* Map multi-segments */}
      {segments.map(seg => (
        <SegmentCard
          key={seg.id}
          segment={seg}
          totalStats={totalStats}
          onDelete={removeSegment}
        />
      ))}

      {/* Extreme analysis */}
      <ExtremeAnalysis />

      {/* Full track stats */}
      <div className="stats-card stats-total">
        <h3>📋 全程统计</h3>
        <StatRow label="距离" value={`${(totalStats.totalDistance / 1000).toFixed(2)} km`} />
        <StatRow label="时间" value={formatTime(totalStats.totalTimeSeconds)} />
        <StatRow label="平均速度" value={formatSpeed(totalStats.avgSpeed)} />
        <StatRow label="平均心率" value={`${Math.round(totalStats.avgHeartRate)} bpm`} />
        <StatRow label="累计爬升" value={`${Math.round(totalStats.elevationGain)} m`} />
        {totalStats.avgCadence > 0 && <StatRow label="平均踏频" value={`${Math.round(totalStats.avgCadence)} rpm`} />}
        {totalStats.avgPower > 0 && <StatRow label="平均功率" value={`${Math.round(totalStats.avgPower)} W`} />}
      </div>
    </div>
  );
}
