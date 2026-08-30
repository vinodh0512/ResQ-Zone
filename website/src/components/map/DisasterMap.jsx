import React, { useEffect, useRef } from 'react';
import { MapContainer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import { MAP_CONFIG } from './MapConstants';
import BaseTileLayer from './BaseTileLayer';
import MapControls from './MapControls';
import LayersContainer from './LayersContainer';
import StateBoundaryLayer from './StateBoundaryLayer';
import DistrictBoundaryLayer from './DistrictBoundaryLayer';
import VillageBoundaryLayer from './VillageBoundaryLayer';
import SafeShelterLayer from './SafeShelterLayer';
import SelectedStatePanel from './SelectedStatePanel';
import ShelterFilterToolbar from './ShelterFilterToolbar';

// Fix standard Leaflet default icon asset resolution when bundled with Vite/Webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

/**
 * DisasterMap Component
 * Core interactive full-screen map module built for the Disaster Management Web Application.
 * 
 * GIS Layer Stack:
 * 1. Base Tile Layer (OpenStreetMap)
 * 2. State Boundary GeoJSON Layer (All India)
 * 3. District Boundary GeoJSON Layer (Active State Only)
 * 4. Village/Habitation Boundary GeoJSON Layer (Active District Only)
 * 5. Safe Shelter & Evacuation Location Layer (Active Habitation Only)
 */
export const DisasterMap = ({ 
  children, 
  className = '', 
  selectedState = null,
  selectedDistrict = null,
  selectedVillage = null,
  selectedShelter = null,
  shelterFilter = 'all',
  onSelectState = () => {},
  onSelectDistrict = () => {},
  onSelectVillage = () => {},
  onSelectShelter = () => {},
  onShelterFilterChange = () => {},
  onClearSelection = () => {},
  onClearDistrict = () => {},
  onClearVillage = () => {}
}) => {
  const mapRef = useRef(null);

  // Ensure map container calculates dimensions properly on window resize
  useEffect(() => {
    const handleResize = () => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleResetToAllIndia = () => {
    onClearSelection();
    if (mapRef.current) {
      mapRef.current.flyTo(MAP_CONFIG.DEFAULT_CENTER, MAP_CONFIG.DEFAULT_ZOOM, {
        duration: 1.2,
      });
    }
  };

  const handleBackToStateDistricts = () => {
    onClearDistrict();
    if (mapRef.current && selectedState && selectedState.bounds) {
      mapRef.current.flyToBounds(selectedState.bounds, {
        padding: [50, 50],
        maxZoom: 9,
        duration: 1.2,
      });
    }
  };

  const handleBackToDistrictVillages = () => {
    onClearVillage();
    if (mapRef.current && selectedDistrict && selectedDistrict.bounds) {
      mapRef.current.flyToBounds(selectedDistrict.bounds, {
        padding: [60, 60],
        maxZoom: 12,
        duration: 1.2,
      });
    }
  };

  return (
    <div className={`disaster-map-wrapper ${className}`} id="disaster-map-wrapper">
      <MapContainer
        ref={mapRef}
        center={MAP_CONFIG.DEFAULT_CENTER}
        zoom={MAP_CONFIG.DEFAULT_ZOOM}
        minZoom={MAP_CONFIG.MIN_ZOOM}
        maxZoom={MAP_CONFIG.MAX_ZOOM}
        zoomControl={false}
        scrollWheelZoom={true}
        doubleClickZoom={true}
        dragging={true}
        attributionControl={true}
        className="disaster-leaflet-container"
        id="leaflet-map-root"
      >
        {/* Base Map Tile Provider (OpenStreetMap) */}
        <BaseTileLayer />

        {/* Modular GIS Layers */}
        <LayersContainer>
          {/* 1. India State Boundary Layer */}
          <StateBoundaryLayer 
            selectedState={selectedState} 
            onSelectState={onSelectState} 
          />

          {/* 2. Dynamic District Boundary Layer (Active State Only) */}
          <DistrictBoundaryLayer
            selectedState={selectedState}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={onSelectDistrict}
          />

          {/* 3. Dynamic Village Boundary Layer (Active District Only) */}
          <VillageBoundaryLayer
            selectedState={selectedState}
            selectedDistrict={selectedDistrict}
            selectedVillage={selectedVillage}
            onSelectVillage={onSelectVillage}
          />

          {/* 4. Safe Shelter & Evacuation Locations Layer (Active Village Only) */}
          <SafeShelterLayer
            selectedVillage={selectedVillage}
            selectedShelter={selectedShelter}
            onSelectShelter={onSelectShelter}
            shelterFilter={shelterFilter}
          />

          {/* Child layers (Reserved for future Hazard, Relief, Routing layers) */}
          {children}
        </LayersContainer>

        {/* Standard & Emergency Map Controls + Real-time Coordinate HUD */}
        <MapControls />
      </MapContainer>

      {/* Floating Shelter Filter Toolbar */}
      <ShelterFilterToolbar 
        activeFilter={shelterFilter}
        onFilterChange={onShelterFilterChange}
        selectedVillage={selectedVillage}
      />

      {/* Floating Selected Region Details Overlay */}
      <SelectedStatePanel 
        selectedState={selectedState} 
        selectedDistrict={selectedDistrict}
        selectedVillage={selectedVillage}
        selectedShelter={selectedShelter}
        onClearSelection={handleResetToAllIndia}
        onClearDistrict={handleBackToStateDistricts}
        onClearVillage={handleBackToDistrictVillages}
      />
    </div>
  );
};

export default DisasterMap;
