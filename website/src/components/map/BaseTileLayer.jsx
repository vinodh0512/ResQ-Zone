import React from 'react';
import { TileLayer } from 'react-leaflet';
import { MAP_CONFIG } from './MapConstants';

/**
 * BaseTileLayer Component
 * Renders the primary OpenStreetMap base layer for the disaster management application.
 * Modularized so additional base tile providers (e.g. Humanitarian, Satellite, Topo) can be added or switched easily.
 */
export const BaseTileLayer = () => {
  return (
    <TileLayer
      url={MAP_CONFIG.OSM_TILE_URL}
      attribution={MAP_CONFIG.OSM_ATTRIBUTION}
      subdomains={MAP_CONFIG.OSM_SUBDOMAINS}
      maxZoom={MAP_CONFIG.MAX_ZOOM}
      minZoom={MAP_CONFIG.MIN_ZOOM}
    />
  );
};

export default BaseTileLayer;
