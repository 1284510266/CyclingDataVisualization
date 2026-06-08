import type { TrackPoint, SegmentStats } from '../types';

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function calculateSegmentStats(
  points: TrackPoint[],
  startIndex: number,
  endIndex: number
): SegmentStats {
  const segment = points.slice(startIndex, endIndex + 1);
  if (segment.length === 0) {
    return {
      avgSpeed: 0, maxSpeed: 0, avgHeartRate: 0, maxHeartRate: 0,
      avgElevation: 0, totalDistance: 0, totalTimeSeconds: 0,
      elevationGain: 0, elevationLoss: 0, avgCadence: 0, avgPower: 0,
      avgTemperature: 0, pointCount: 0,
    };
  }

  const valid = (arr: (number | null)[]) => arr.filter((v): v is number => v !== null);

  const speeds = valid(segment.map(p => p.speed));
  const hrs = valid(segment.map(p => p.heartRate));
  const cadences = valid(segment.map(p => p.cadence));
  const powers = valid(segment.map(p => p.power));
  const temps = valid(segment.map(p => p.temperature));
  const elevations = valid(segment.map(p => p.elevation));

  const avg = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

  const totalTimeSeconds =
    (segment[segment.length - 1].time.getTime() - segment[0].time.getTime()) / 1000;

  // Use cumulative distance if available, else compute from Haversine
  let totalDistance = 0;
  if (segment[0].distance !== null && segment[segment.length - 1].distance !== null) {
    totalDistance = segment[segment.length - 1].distance! - segment[0].distance!;
  } else {
    for (let i = 1; i < segment.length; i++) {
      totalDistance += haversineDistance(
        segment[i - 1].lat, segment[i - 1].lng,
        segment[i].lat, segment[i].lng
      );
    }
  }

  let elevationGain = 0;
  let elevationLoss = 0;
  for (let i = 1; i < segment.length; i++) {
    const prev = segment[i - 1].elevation;
    const curr = segment[i].elevation;
    if (prev !== null && curr !== null) {
      const diff = curr - prev;
      if (diff > 0) elevationGain += diff;
      else elevationLoss += Math.abs(diff);
    }
  }

  return {
    avgSpeed: avg(speeds),
    maxSpeed: speeds.length ? Math.max(...speeds) : 0,
    avgHeartRate: avg(hrs),
    maxHeartRate: hrs.length ? Math.max(...hrs) : 0,
    avgElevation: avg(elevations),
    totalDistance,
    totalTimeSeconds,
    elevationGain,
    elevationLoss,
    avgCadence: avg(cadences),
    avgPower: avg(powers),
    avgTemperature: avg(temps),
    pointCount: segment.length,
  };
}
