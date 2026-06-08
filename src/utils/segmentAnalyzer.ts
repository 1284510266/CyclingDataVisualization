import type { TrackPoint, SegmentStats, RankedSegment, SortAttribute } from '../types';
import { calculateSegmentStats } from './statsCalculator';

/**
 * Split the track into fixed-size windows and rank them by a given attribute.
 */
export function analyzeSegments(
  points: TrackPoint[],
  attribute: SortAttribute,
  direction: 'highest' | 'lowest',
  topN: number,
  windowSize: number = 50, // points per window
): RankedSegment[] {
  if (points.length === 0) return [];

  const segments: RankedSegment[] = [];

  for (let start = 0; start < points.length; start += windowSize) {
    const end = Math.min(start + windowSize - 1, points.length - 1);
    const stats = calculateSegmentStats(points, start, end);
    const sortValue = getSortValue(stats, attribute);

    segments.push({
      startIndex: start,
      endIndex: end,
      stats,
      sortValue,
    });
  }

  // Sort by sortValue
  segments.sort((a, b) => direction === 'highest'
    ? b.sortValue - a.sortValue
    : a.sortValue - b.sortValue
  );

  return segments.slice(0, topN);
}

function getSortValue(stats: SegmentStats, attribute: SortAttribute): number {
  switch (attribute) {
    case 'speed': return stats.avgSpeed;
    case 'heartRate': return stats.avgHeartRate;
    case 'elevation': return stats.avgElevation;
    case 'cadence': return stats.avgCadence;
    case 'power': return stats.avgPower;
    case 'temperature': return stats.avgTemperature;
  }
}
