import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { ParsedActivity, SegmentSelection, ColorMode, MapSegment, MapTheme } from '../types';
import { SEGMENT_COLORS } from '../types';

interface AppContextType {
  activity: ParsedActivity | null;
  setActivity: (activity: ParsedActivity | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
  colorMode: ColorMode;
  setColorMode: (mode: ColorMode) => void;
  // Chart brush selection (single)
  selection: SegmentSelection | null;
  setSelection: (sel: SegmentSelection | null) => void;
  // Map multi-segments
  segments: MapSegment[];
  addSegment: (startIndex: number, endIndex: number) => void;
  removeSegment: (id: string) => void;
  clearSegments: () => void;
  // Hover
  hoveredIndex: number | null;
  setHoveredIndex: (index: number | null) => void;
  // Map click mode
  mapClickMode: boolean;
  setMapClickMode: (mode: boolean) => void;
  mapClickPoints: [number, number] | null;
  setMapClickPoints: (pts: [number, number] | null) => void;
  mapTheme: MapTheme;
  setMapTheme: (theme: MapTheme) => void;
}

const AppContext = createContext<AppContextType | null>(null);

let segmentCounter = 0;

export function AppProvider({ children }: { children: ReactNode }) {
  const [activity, setActivity] = useState<ParsedActivity | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [colorMode, setColorMode] = useState<ColorMode>('speed');
  const [selection, setSelection] = useState<SegmentSelection | null>(null);
  const [segments, setSegments] = useState<MapSegment[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [mapClickMode, setMapClickMode] = useState(false);
  const [mapClickPoints, setMapClickPoints] = useState<[number, number] | null>(null);
  const [mapTheme, setMapTheme] = useState<MapTheme>('standard');

  const addSegment = useCallback((startIndex: number, endIndex: number) => {
    const color = SEGMENT_COLORS[segmentCounter % SEGMENT_COLORS.length];
    segmentCounter++;
    const id = `seg-${Date.now()}-${segmentCounter}`;
    setSegments(prev => [...prev, { id, startIndex, endIndex, color }]);
  }, []);

  const removeSegment = useCallback((id: string) => {
    setSegments(prev => prev.filter(s => s.id !== id));
  }, []);

  const clearSegments = useCallback(() => {
    setSegments([]);
    segmentCounter = 0;
  }, []);

  return (
    <AppContext.Provider value={{
      activity, setActivity,
      isLoading, setIsLoading,
      error, setError,
      colorMode, setColorMode,
      selection, setSelection,
      segments, addSegment, removeSegment, clearSegments,
      hoveredIndex, setHoveredIndex,
      mapClickMode, setMapClickMode,
      mapClickPoints, setMapClickPoints,
      mapTheme, setMapTheme,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}
