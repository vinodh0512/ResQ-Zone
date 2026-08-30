// Geographic configuration and constants for the Disaster Management Map Module

export const MAP_CONFIG = {
  // Center of India (Latitude, Longitude)
  DEFAULT_CENTER: [20.5937, 78.9629],
  DEFAULT_ZOOM: 5,
  MIN_ZOOM: 3,
  MAX_ZOOM: 19,
  
  // Approximate bounding box for India (South-West to North-East)
  INDIA_BOUNDS: [
    [6.5546079, 68.1113787], // South-West
    [37.084107, 97.395561]   // North-East
  ],

  // OpenStreetMap Tile Layer details
  OSM_TILE_URL: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  OSM_ATTRIBUTION: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
  OSM_SUBDOMAINS: ['a', 'b', 'c'],
};
