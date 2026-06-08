import { XMLParser } from 'fast-xml-parser';
import type { TrackPoint, ParsedActivity } from '../types';

function toNumber(val: unknown): number | null {
  const n = Number(val);
  return isNaN(n) ? null : n;
}

/** Find a key in an object that ends with the given suffix (handles ns3:TPX, etc.) */
function findBySuffix(obj: Record<string, unknown> | undefined, suffix: string): unknown {
  if (!obj) return undefined;
  if (suffix in obj) return obj[suffix];
  for (const key of Object.keys(obj)) {
    if (key.endsWith(':' + suffix) || key === suffix) return obj[key];
  }
  return undefined;
}

export function parseTcx(text: string, fileName: string): ParsedActivity {
  const parser = new XMLParser({
    ignoreAttributes: false,
    isArray: () => false,
  });

  const xml = parser.parse(text);
  const trackpoints: TrackPoint[] = [];

  // Navigate: TrainingCenterDatabase > Activities > Activity (may be array)
  const activities = xml?.TrainingCenterDatabase?.Activities?.Activity;
  if (!activities) throw new Error('No activities found in TCX file');

  const acts = Array.isArray(activities) ? activities : [activities];

  for (const act of acts) {
    const laps = Array.isArray(act.Lap) ? act.Lap : [act.Lap];

    for (const lap of laps) {
      if (!lap?.Track?.Trackpoint) continue;
      const pts = Array.isArray(lap.Track.Trackpoint)
        ? lap.Track.Trackpoint
        : [lap.Track.Trackpoint];

      for (const pt of pts) {
        const pos = pt.Position;
        const lat = pos ? toNumber(pos.LatitudeDegrees) : null;
        const lng = pos ? toNumber(pos.LongitudeDegrees) : null;
        if (lat === null || lng === null) continue;

        // Handle namespace-prefixed extensions (ns3:TPX, etc.)
        const extRaw = pt.Extensions ? findBySuffix(pt.Extensions, 'TPX') as Record<string, unknown> | undefined : undefined;
        const speed = extRaw ? toNumber(findBySuffix(extRaw, 'Speed')) : null;
        const power = extRaw ? toNumber(findBySuffix(extRaw, 'Watts')) : null;
        const temp = extRaw ? toNumber(findBySuffix(extRaw, 'Temp')) : null;

        trackpoints.push({
          index: trackpoints.length,
          time: pt.Time ? new Date(pt.Time) : new Date(),
          lat,
          lng,
          elevation: toNumber(pt.AltitudeMeters),
          speed,
          heartRate: toNumber(pt.HeartRateBpm?.Value),
          cadence: toNumber(pt.Cadence),
          power,
          temperature: temp,
          distance: toNumber(pt.DistanceMeters),
        });
      }
    }
  }

  // Ensure indices are sequential
  trackpoints.forEach((pt, i) => { pt.index = i; });

  const totalTime = trackpoints.length > 1
    ? (trackpoints[trackpoints.length - 1].time.getTime() - trackpoints[0].time.getTime()) / 1000
    : 0;

  const totalDist = trackpoints.length > 0
    ? (trackpoints[trackpoints.length - 1].distance ?? 0)
    : 0;

  return {
    trackPoints: trackpoints,
    totalTimeSeconds: totalTime,
    totalDistanceMeters: totalDist,
    fileName,
    fileType: 'tcx',
  };
}
