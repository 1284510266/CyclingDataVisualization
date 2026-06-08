import { useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import type { TrackPoint } from '../types';

export function useSelection() {
  const {
    selection, setSelection,
    segments, addSegment, removeSegment, clearSegments,
    mapClickMode, setMapClickMode,
    mapClickPoints, setMapClickPoints,
  } = useAppContext();

  const handleChartBrush = useCallback((startIndex: number, endIndex: number) => {
    setSelection({ startIndex, endIndex, source: 'chart' });
  }, [setSelection]);

  const clearAll = useCallback(() => {
    setSelection(null);
    clearSegments();
    setMapClickMode(false);
    setMapClickPoints(null);
  }, [setSelection, clearSegments, setMapClickMode, setMapClickPoints]);

  const findNearestPoint = useCallback((lat: number, lng: number, points: TrackPoint[]): number => {
    let minDist = Infinity;
    let minIdx = 0;
    for (let i = 0; i < points.length; i++) {
      const dLat = points[i].lat - lat;
      const dLng = points[i].lng - lng;
      const dist = dLat * dLat + dLng * dLng;
      if (dist < minDist) {
        minDist = dist;
        minIdx = i;
      }
    }
    return minIdx;
  }, []);

  const handleMapClick = useCallback((lat: number, lng: number, points: TrackPoint[]) => {
    if (!mapClickMode) return;

    const nearestIdx = findNearestPoint(lat, lng, points);

    if (!mapClickPoints) {
      // First click: store start point
      setMapClickPoints([nearestIdx, nearestIdx]);
    } else {
      // Second click: create segment and stay in click mode for more segments
      const [first] = mapClickPoints;
      const start = Math.min(first, nearestIdx);
      const end = Math.max(first, nearestIdx);
      if (start !== end) {
        addSegment(start, end);
      }
      // Reset for next segment selection
      setMapClickPoints(null);
      // Stay in mapClickMode so user can continue selecting
    }
  }, [mapClickMode, mapClickPoints, addSegment, setMapClickPoints, findNearestPoint]);

  const exitMapClickMode = useCallback(() => {
    setMapClickMode(false);
    setMapClickPoints(null);
  }, [setMapClickMode, setMapClickPoints]);

  return {
    selection,
    segments,
    addSegment,
    removeSegment,
    clearSegments,
    mapClickMode,
    mapClickPoints,
    setMapClickMode,
    handleChartBrush,
    handleMapClick,
    clearAll,
    exitMapClickMode,
  };
}
