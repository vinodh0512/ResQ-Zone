import React, { useState, useEffect } from 'react';
import { useMap, useMapEvents, ScaleControl } from 'react-leaflet';
import { MAP_CONFIG } from './MapConstants';
import { 
  RotateCcw, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Minimize2, 
  Compass, 
  MapPin, 
  Layers
} from 'lucide-react';

/**
 * Live Coordinate & Viewport Tracker
 */
const CoordinateTracker = () => {
  const [coords, setCoords] = useState({ lat: MAP_CONFIG.DEFAULT_CENTER[0], lng: MAP_CONFIG.DEFAULT_CENTER[1] });
  const [currentZoom, setCurrentZoom] = useState(MAP_CONFIG.DEFAULT_ZOOM);

  const map = useMapEvents({
    mousemove(e) {
      setCoords({
        lat: e.latlng.lat,
        lng: e.latlng.lng,
      });
    },
    zoomend() {
      setCurrentZoom(map.getZoom());
    },
  });

  return (
    <div className="map-hud-coordinates" id="coordinates-hud">
      <div className="hud-item">
        <MapPin size={13} className="hud-icon text-primary" />
        <span className="hud-label">LAT:</span>
        <span className="hud-value">{coords.lat.toFixed(4)}° N</span>
      </div>
      <div className="hud-divider"></div>
      <div className="hud-item">
        <span className="hud-label">LNG:</span>
        <span className="hud-value">{coords.lng.toFixed(4)}° E</span>
      </div>
      <div className="hud-divider"></div>
      <div className="hud-item">
        <span className="hud-label">ZOOM:</span>
        <span className="hud-value">{currentZoom}</span>
      </div>
    </div>
  );
};

/**
 * Standard & Custom Map Action Controls
 */
export const MapControls = () => {
  const map = useMap();
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Handle Zoom In
  const handleZoomIn = () => {
    map.zoomIn();
  };

  // Handle Zoom Out
  const handleZoomOut = () => {
    map.zoomOut();
  };

  // Reset to India default center & zoom
  const handleResetView = () => {
    map.flyTo(MAP_CONFIG.DEFAULT_CENTER, MAP_CONFIG.DEFAULT_ZOOM, {
      duration: 1.2,
      easeLinearity: 0.25
    });
  };

  // Fit India Bounds
  const handleFitIndia = () => {
    map.flyToBounds(MAP_CONFIG.INDIA_BOUNDS, {
      padding: [20, 20],
      duration: 1.2
    });
  };

  // Toggle browser fullscreen for the app
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch((err) => {
        console.warn('Fullscreen request failed:', err);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => {
          setIsFullscreen(false);
        });
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      // Invalidate map size to adapt immediately to fullscreen change
      setTimeout(() => {
        map.invalidateSize();
      }, 200);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [map]);

  return (
    <>
      {/* Metric Scale Control */}
      <ScaleControl position="bottomleft" imperial={false} metric={true} />

      {/* Floating Action Controls on Top-Right */}
      <div className="custom-map-controls-group" id="map-action-controls">
        <div className="control-card">
          <button
            type="button"
            className="map-control-btn"
            onClick={handleZoomIn}
            title="Zoom In (+)"
            aria-label="Zoom In"
            id="btn-zoom-in"
          >
            <ZoomIn size={18} />
          </button>
          
          <button
            type="button"
            className="map-control-btn"
            onClick={handleZoomOut}
            title="Zoom Out (-)"
            aria-label="Zoom Out"
            id="btn-zoom-out"
          >
            <ZoomOut size={18} />
          </button>
        </div>

        <div className="control-card">
          <button
            type="button"
            className="map-control-btn"
            onClick={handleResetView}
            title="Reset to India View"
            aria-label="Reset to India View"
            id="btn-reset-view"
          >
            <RotateCcw size={17} />
          </button>

          <button
            type="button"
            className="map-control-btn"
            onClick={handleFitIndia}
            title="Fit Entire India Boundary"
            aria-label="Fit Entire India Boundary"
            id="btn-fit-india"
          >
            <Compass size={17} />
          </button>
        </div>

        <div className="control-card">
          <button
            type="button"
            className="map-control-btn"
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit Fullscreen" : "Toggle Fullscreen"}
            aria-label="Toggle Fullscreen"
            id="btn-fullscreen"
          >
            {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </button>
        </div>
      </div>

      {/* Realtime Coordinates HUD */}
      <CoordinateTracker />
    </>
  );
};

export default MapControls;
