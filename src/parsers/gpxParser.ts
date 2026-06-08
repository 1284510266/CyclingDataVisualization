import { XMLParser } from 'fast-xml-parser';
import type { TrackPoint, ParsedActivity } from '../types';

function toNumber(val: unknown): number | null {
  const n = Number(val);
  return isNaN(n) ? null : n;
}

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function extractExtensions(ext: Record<string, unknown> | undefined): {
  hr: number | null;
  cad: number | null;
  power: number | null;
  temp: number | null;
} {
  if (!ext) return { hr: null, cad: null, power: null, temp: null };

  // Try various IGPSPORT extension formats
  const find = (keys: string[]): number | null => {
    for (const k of keys) {
      if (k in ext) return toNumber(ext[k]);
      // Handle namespaced keys like 'gpxtpx:hr'
      for (const ek of Object.keys(ext)) {
        if (ek.endsWith(':' + k) || ek === k) return toNumber(ext[ek]);
      }
    }
    return null;
  };

  return {
    hr: find(['hr', 'heartRate', 'gpxtpx:hr']),
    cad: find(['cad', 'cadence', 'gpxtpx:cad']),
    power: find(['power', 'watts', 'gpxtpx:power']),
    temp: find(['atemp', 'temp', 'temperature', 'gpxtpx:atemp']),
  };
}

export function parseGpx(text: string, fileName: string): ParsedActivity {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    isArray: () => false,
  });

  const xml = parser.parse(text);
  const trackpoints: TrackPoint[] = [];

  // Navigate to trackpoints: gpx > trk > trkseg > trkpt
  const trk = xml?.gpx?.trk;
  if (!trk) throw new Error('No track found in GPX file');

  const segments = Array.isArray(trk.trkseg) ? trk.trkseg : [trk.trkseg];

  for (const seg of segments) {
    if (!seg?.trkpt) continue;
    const pts = Array.isArray(seg.trkpt) ? seg.trkpt : [seg.trkpt];

    for (const pt of pts) {
      const lat = toNumber(pt['@_lat']);
      const lng = toNumber(pt['@_lon']);
      if (lat === null || lng === null) continue;

      const time = pt.time ? new Date(pt.time) : new Date();
      const ext = extractExtensions(pt.extensions);

      trackpoints.push({
        index: trackpoints.length,
        time,
        lat,
        lng,
        elevation: toNumber(pt.ele),
        speed: toNumber(pt.speed) ?? toNumber(pt.extensions?.speed),
        heartRate: ext.hr,
        cadence: ext.cad,
        power: ext.power,
        temperature: ext.temp,
        distance: null, // Will compute below
      });
    }
  }

  // Compute speed and distance if not present
  let cumulativeDistance = 0;
  let prevSpeed: number | null = null;

  for (let i = 0; i < trackpoints.length; i++) {
    const pt = trackpoints[i];
    pt.index = i;

    if (i === 0) {
      pt.distance = 0;
      continue;
    }

    const prev = trackpoints[i - 1];
    const dist = haversineDistance(prev.lat, prev.lng, pt.lat, pt.lng);
    cumulativeDistance += dist;
    pt.distance = cumulativeDistance;

    // Compute speed if not in file
    if (pt.speed === null) {
      const timeDiff = (pt.time.getTime() - prev.time.getTime()) / 1000;
      if (timeDiff > 0) {
        pt.speed = dist / timeDiff;
        prevSpeed = pt.speed;
      } else {
        pt.speed = prevSpeed;
      }
    }
  }

  const totalTime = trackpoints.length > 1
    ? (trackpoints[trackpoints.length - 1].time.getTime() - trackpoints[0].time.getTime()) / 1000
    : 0;

  return {
    trackPoints: trackpoints,
    totalTimeSeconds: totalTime,
    totalDistanceMeters: cumulativeDistance,
    fileName,
    fileType: 'gpx',
  };
}
