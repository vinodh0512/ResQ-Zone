import React from 'react';

/**
 * LayersContainer Component
 * 
 * Modular container for registering and layering future GIS data layers:
 * - Hazard Zones (Floods, Earthquakes, Cyclones)
 * - Administrative / Village Boundaries
 * - Emergency Shelters & Evacuation Routes
 * - Sensor & Weather Station Overlays
 * 
 * Pass children layer components (e.g. GeoJSON, MarkerCluster, Polygon layers) to this container.
 */
export const LayersContainer = ({ children }) => {
  return (
    <div className="gis-layers-container" data-layer-container="true">
      {children}
    </div>
  );
};

export default LayersContainer;
