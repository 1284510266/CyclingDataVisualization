import type { TrackPoint, ParsedActivity } from '../types';
import FitParser from 'fit-file-parser';

export function parseFitFile(buffer: ArrayBuffer, fileName: string): Promise<ParsedActivity> {
  return new Promise((resolve, reject) => {
    const parser = new FitParser({
      force: true,
      speedUnit: 'm/s',
      lengthUnit: 'm',
      temperatureUnit: 'celsius',
    });

    parser.parse(buffer, (error: unknown, data: any) => {
      if (error) return reject(error);

      const records = (data.records || []) as Record<string, unknown>[];

      const trackPoints: TrackPoint[] = records.map((record, index) => {
        // fit-file-parser returns timestamp as Date or string
        const ts = record.timestamp;
        let time: Date;
        if (ts instanceof Date) {
          time = ts;
        } else if (typeof ts === 'string') {
          time = new Date(ts);
        } else if (typeof ts === 'number') {
          // Raw FIT epoch: 1989-12-31T00:00:00Z = 631065600s after Unix epoch
          time = new Date((ts + 631065600) * 1000);
        } else {
          time = new Date();
        }

        return {
          index,
          time,
          lat: record.position_lat as number ?? null,
          lng: record.position_long as number ?? null,
          elevation: record.altitude as number ?? null,
          speed: record.speed as number ?? null,
          heartRate: record.heart_rate as number ?? null,
          cadence: record.cadence as number ?? null,
          power: record.power as number ?? null,
          temperature: record.temperature as number ?? null,
          distance: record.distance as number ?? null,
        };
      });

      // Use track points for total time/distance (most reliable)
      const totalTime = trackPoints.length > 1
        ? (trackPoints[trackPoints.length - 1].time.getTime() - trackPoints[0].time.getTime()) / 1000
        : 0;

      const totalDist = trackPoints.length > 0
        ? trackPoints[trackPoints.length - 1].distance ?? 0
        : 0;

      resolve({
        trackPoints,
        totalTimeSeconds: totalTime,
        totalDistanceMeters: totalDist,
        fileName,
        fileType: 'fit',
      });
    });
  });
}
