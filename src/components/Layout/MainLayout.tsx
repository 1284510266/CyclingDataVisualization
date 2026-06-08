/* MainLayout */
import { useAppContext } from '../../context/AppContext';
import { FileUpload } from '../UI/FileUpload';
import { MapView } from '../Map/MapView';
import { ChartPanel } from '../Charts/ChartPanel';
import { StatsPanel } from '../UI/StatsPanel';

export function MainLayout() {
  const { activity, isLoading, error } = useAppContext();

  if (!activity) {
    return (
      <div className="app-container">
        <header className="app-header">
          <h1>🚴 IGPSPORT GPS 数据可视化</h1>
        </header>
        <main className="app-main">
          {isLoading && <div className="loading">解析中...</div>}
          {error && <div className="error-banner">{error}</div>}
          <FileUpload />
        </main>
      </div>
    );
  }

  return (
    <div className="app-container app-loaded">
      <header className="app-header">
        <h1>🚴 IGPSPORT GPS 数据可视化</h1>
        <span className="file-info">
          {activity.fileName} — {activity.fileType.toUpperCase()} — {(activity.totalDistanceMeters / 1000).toFixed(2)} km
        </span>
      </header>
      <main className="app-main">
        <div className="main-grid">
          <div className="map-section">
            <MapView />
          </div>
          <div className="chart-section">
            <ChartPanel />
          </div>
          <StatsPanel />
        </div>
      </main>
    </div>
  );
}
