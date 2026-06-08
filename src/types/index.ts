export interface TrackPoint {
  index: number;
  time: Date;
  lat: number;
  lng: number;
  elevation: number | null;
  speed: number | null;
  heartRate: number | null;
  cadence: number | null;
  power: number | null;
  temperature: number | null;
  distance: number | null;
}

export interface ParsedActivity {
  trackPoints: TrackPoint[];
  totalTimeSeconds: number;
  totalDistanceMeters: number;
  fileName: string;
  fileType: 'fit' | 'gpx' | 'tcx';
}

export type ColorMode = 'speed' | 'heartRate' | 'elevation' | 'cadence' | 'power' | 'temperature';

export interface SegmentSelection {
  startIndex: number;
  endIndex: number;
  source: 'chart' | 'map';
}

/** A user-defined map segment with unique id and color */
export interface MapSegment {
  id: string;
  startIndex: number;
  endIndex: number;
  color: string;
}

/** Available colors for map segments */
export const SEGMENT_COLORS = [
  '#3b82f6', // blue
  '#ef4444', // red
  '#22c55e', // green
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
];

export interface SegmentStats {
  avgSpeed: number;
  maxSpeed: number;
  avgHeartRate: number;
  maxHeartRate: number;
  avgElevation: number;
  totalDistance: number;
  totalTimeSeconds: number;
  elevationGain: number;
  elevationLoss: number;
  avgCadence: number;
  avgPower: number;
  avgTemperature: number;
  pointCount: number;
}

/** For extreme analysis: a segment with its stats and sort value */
export interface RankedSegment {
  startIndex: number;
  endIndex: number;
  stats: SegmentStats;
  sortValue: number;
}

export type SortAttribute = 'speed' | 'heartRate' | 'elevation' | 'cadence' | 'power' | 'temperature';
export type SortDirection = 'highest' | 'lowest';

export type MapTheme = 'standard' | 'privacy' | 'satellite' | 'darkGreen' | 'graffiti' | 'phantomBlack' | 'polarNight';

export interface MapThemeConfig {
  label: string;
  icon: string;
  tileUrl?: string;        // undefined = no tiles (privacy mode)
  attribution?: string;
  bgColor: string;         // background when no tiles
  className?: string;      // extra CSS class on map container
}

export const MAP_THEMES: Record<MapTheme, MapThemeConfig> = {
  standard: {
    label: '标准',
    icon: '🗺️',
    tileUrl: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    bgColor: '#e8e4df',
  },
  privacy: {
    label: '隐私',
    icon: '🔒',
    bgColor: '#e8e4df',
  },
  satellite: {
    label: '卫星',
    icon: '🛰️',
    tileUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri',
    bgColor: '#1a1a2e',
  },
  darkGreen: {
    label: '远山黛',
    icon: '🌿',
    tileUrl: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; CARTO',
    bgColor: '#1a2332',
    className: 'map-dark',
  },
  graffiti: {
    label: '涂鸦',
    icon: '🎨',
    tileUrl: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; CARTO',
    bgColor: '#f5f5f0',
  },
  phantomBlack: {
    label: '幻影黑',
    icon: '🌑',
    tileUrl: 'https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png',
    attribution: '&copy; Stadia Maps',
    bgColor: '#111111',
    className: 'map-dark',
  },
  polarNight: {
    label: '极夜蓝',
    icon: '🌌',
    tileUrl: 'https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png',
    attribution: '&copy; CARTO',
    bgColor: '#0d1b2a',
    className: 'map-dark',
  },
};
