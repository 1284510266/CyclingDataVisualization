import { useMemo } from 'react';
import { MapContainer, TileLayer, Polyline, CircleMarker, useMapEvents } from 'react-leaflet';
import { useAppContext } from '../../context/AppContext';
import { useSelection } from '../../hooks/useSelection';
import { Legend } from '../UI/Legend';
import { MAP_THEMES } from '../../types';
import type { TrackPoint, ColorMode, MapTheme } from '../../types';
import 'leaflet/dist/leaflet.css';

function getColor(value: number, min: number, max: number): string {
  if (max === min) return '#22c55e';
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const r = t < 0.5 ? Math.round(255 * (t * 2)) : 255;
  const g = t < 0.5 ? 200 : Math.round(200 * (1 - (t - 0.5) * 2));
  return `rgb(${r},${g},40)`;
}

function getColorForPoint(pt: TrackPoint, mode: ColorMode): number {
  switch (mode) {
    case 'speed': return pt.speed ?? 0;
    case 'heartRate': return pt.heartRate ?? 0;
    case 'elevation': return pt.elevation ?? 0;
    case 'cadence': return pt.cadence ?? 0;
    case 'power': return pt.power ?? 0;
    case 'temperature': return pt.temperature ?? 0;
  }
}

function ClickHandler() {
  const { activity } = useAppContext();
  const { mapClickMode, handleMapClick } = useSelection();

  useMapEvents({
    click(e) {
      if (!mapClickMode || !activity) return;
      handleMapClick(e.latlng.lat, e.latlng.lng, activity.trackPoints);
    },
  });

  return null;
}

/** Theme selector bar */
function ThemeSelector() {
  const { mapTheme, setMapTheme } = useAppContext();

  return (
    <div className="theme-selector">
      {(Object.entries(MAP_THEMES) as [MapTheme, typeof MAP_THEMES[MapTheme]][]).map(([key, cfg]) => (
        <button
          key={key}
          className={`theme-btn ${mapTheme === key ? 'active' : ''}`}
          onClick={() => setMapTheme(key)}
          title={cfg.label}
        >
          <span className="theme-icon">{cfg.icon}</span>
          <span className="theme-label">{cfg.label}</span>
        </button>
      ))}
    </div>
  );
}

export function MapView() {
  const { activity, colorMode, selection, segments, hoveredIndex, mapClickMode, mapClickPoints, mapTheme } = useAppContext();

  if (!activity) return null;

  const points = activity.trackPoints;
  const theme = MAP_THEMES[mapTheme];

  // Compute color range
  const colorValues = useMemo(() => points.map(p => getColorForPoint(p, colorMode)), [points, colorMode]);
  const colorMin = Math.min(...colorValues);
  const colorMax = Math.max(...colorValues);

  // Build colored track segments
  const coloredSegments = useMemo(() => {
    const segs: { coords: [number, number][]; color: string }[] = [];
    let currentCoords: [number, number][] = [];
    let currentColor = '';

    for (const pt of points) {
      const color = getColor(getColorForPoint(pt, colorMode), colorMin, colorMax);
      if (color !== currentColor && currentCoords.length > 0) {
        segs.push({ coords: [...currentCoords], color: currentColor });
        currentCoords = [currentCoords[currentCoords.length - 1]];
      }
      currentCoords.push([pt.lat, pt.lng]);
      currentColor = color;
    }
    if (currentCoords.length > 0) {
      segs.push({ coords: currentCoords, color: currentColor });
    }
    return segs;
  }, [points, colorMode, colorMin, colorMax]);

  // Chart brush selection coords
  const chartSelectionCoords = useMemo(() =>
    selection && selection.source === 'chart'
      ? points.slice(selection.startIndex, selection.endIndex + 1).map(p => [p.lat, p.lng] as [number, number])
      : [],
    [selection, points]
  );

  // Map segment coords
  const segmentCoordsList = useMemo(() =>
    segments.map(seg => ({
      id: seg.id,
      color: seg.color,
      coords: points.slice(seg.startIndex, seg.endIndex + 1).map(p => [p.lat, p.lng] as [number, number]),
    })),
    [segments, points]
  );

  const center: [number, number] = points.length > 0
    ? [points[0].lat, points[0].lng]
    : [39.9, 116.3];

  const clickHint = mapClickPoints
    ? '点击地图选择第二个点（已选第 1 个点）'
    : '点击地图选择第一个点';

  const isDark = mapTheme === 'darkGreen' || mapTheme === 'phantomBlack' || mapTheme === 'polarNight' || mapTheme === 'satellite';

  return (
    <div className="map-wrapper" style={{ backgroundColor: theme.bgColor }}>
      <ThemeSelector />
      {mapClickMode && (
        <div className="map-click-hint">{clickHint}</div>
      )}
      <MapContainer
        center={center}
        zoom={13}
        className={`leaflet-map ${theme.className ?? ''}`}
        preferCanvas
        zoomAnimation={false}
        markerZoomAnimation={false}
      >
        {/* Tile layer — only when theme has a tileUrl */}
        {theme.tileUrl && (
          <TileLayer
            key={mapTheme}
            url={theme.tileUrl}
            attribution={theme.attribution ?? ''}
            maxZoom={18}
            updateWhenZooming={false}
            updateWhenIdle={true}
            keepBuffer={2}
          />
        )}
        <ClickHandler />

        {/* Colored track segments */}
        {coloredSegments.map((seg, i) => (
          <Polyline
            key={`track-${i}`}
            positions={seg.coords}
            pathOptions={{
              color: seg.color,
              weight: isDark ? 5 : 4,
              opacity: 0.85,
              ...(isDark ? { shadowColor: seg.color, shadowBlur: 4 } : {}),
            }}
          />
        ))}

        {/* Chart brush selection highlight */}
        {chartSelectionCoords.length > 1 && (
          <Polyline
            positions={chartSelectionCoords}
            pathOptions={{ color: '#3b82f6', weight: 7, opacity: 0.6 }}
          />
        )}

        {/* Map segment highlights */}
        {segmentCoordsList.map(seg => (
          <Polyline
            key={seg.id}
            positions={seg.coords}
            pathOptions={{ color: seg.color, weight: 6, opacity: 0.7 }}
          />
        ))}

        {/* Map click marker */}
        {mapClickPoints && (
          <CircleMarker
            center={[points[mapClickPoints[0]].lat, points[mapClickPoints[0]].lng]}
            radius={8}
            pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 1 }}
          />
        )}

        {/* Hovered position marker */}
        {hoveredIndex !== null && hoveredIndex < points.length && (
          <CircleMarker
            center={[points[hoveredIndex].lat, points[hoveredIndex].lng]}
            radius={6}
            pathOptions={{ color: '#ffffff', fillColor: '#f97316', fillOpacity: 1, weight: 2 }}
          />
        )}
      </MapContainer>
      <Legend colorMode={colorMode} min={colorMin} max={colorMax} />
    </div>
  );
}
