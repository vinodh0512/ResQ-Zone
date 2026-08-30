import React, { useEffect, useState, useRef } from 'react';
import { GeoJSON, useMap } from 'react-leaflet';
import L from 'leaflet';

/**
 * StateBoundaryLayer Component
 * 
 * Renders GeoJSON polygon boundaries for all Indian States & Union Territories.
 * Provides interactive hover highlights, sticky state name tooltips, click-to-zoom,
 * and dims when a state is selected so district boundaries take visual prominence.
 */
export const StateBoundaryLayer = ({ selectedState, onSelectState }) => {
  const map = useMap();
  const [geoData, setGeoData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const geoJsonRef = useRef(null);

  // Fetch GeoJSON state boundary data
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    fetch('/data/india_states.geojson')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load state boundary data (HTTP ${res.status})`);
        }
        return res.json();
      })
      .then((data) => {
        if (isMounted) {
          setGeoData(data);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error('Error fetching state boundaries:', err);
        if (isMounted) {
          setLoadError(err.message);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Default polygon style for state boundaries
  const defaultStyle = (feature) => {
    const isSelected = selectedState && selectedState.id === feature.properties.ID_1;

    // When a state is selected, make selected state an outline container and dim others
    if (selectedState) {
      if (isSelected) {
        return {
          fillColor: 'transparent',
          fillOpacity: 0,
          weight: 2.5,
          opacity: 0.95,
          color: '#38bdf8', // Outer boundary guide
          dashArray: '',
        };
      }
      return {
        fillColor: '#0284c7',
        fillOpacity: 0.02,
        weight: 1,
        opacity: 0.35,
        color: '#0369a1',
        dashArray: '',
      };
    }

    // Default all-India state boundary view
    return {
      fillColor: '#0284c7',
      fillOpacity: 0.08,
      weight: 1.5,
      opacity: 0.85,
      color: '#38bdf8',
      dashArray: '',
    };
  };

  // Hover highlight style
  const hoverStyle = {
    fillColor: '#38bdf8',
    fillOpacity: 0.3,
    weight: 2.2,
    opacity: 1,
    color: '#ffffff',
  };

  const onEachFeature = (feature, layer) => {
    const stateName = feature.properties.NAME_1 || 'State';
    const stateId = feature.properties.ID_1;
    const stateType = feature.properties.TYPE_1 || 'State / UT';

    // Tooltip showing state name on hover
    layer.bindTooltip(
      `
      <div class="state-tooltip-content">
        <span class="tooltip-state-name">${stateName}</span>
        <span class="tooltip-state-type">${stateType}</span>
      </div>
      `,
      {
        sticky: true,
        direction: 'top',
        className: 'gov-state-tooltip',
        offset: [0, -10],
      }
    );

    layer.on({
      mouseover: (e) => {
        // Only highlight if no state is selected or hovering on a different state
        if (!selectedState) {
          const currentLayer = e.target;
          currentLayer.setStyle(hoverStyle);
          if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) {
            currentLayer.bringToFront();
          }
        }
      },
      mouseout: (e) => {
        if (!selectedState && geoJsonRef.current) {
          const currentLayer = e.target;
          geoJsonRef.current.resetStyle(currentLayer);
        }
      },
      click: (e) => {
        const currentLayer = e.target;
        const bounds = currentLayer.getBounds();

        // Smooth zoom to clicked state
        map.fitBounds(bounds, {
          padding: [50, 50],
          maxZoom: 9,
          duration: 1.2,
        });

        // Store selected state in application state
        if (onSelectState) {
          onSelectState({
            id: stateId,
            name: stateName,
            type: stateType,
            bounds: bounds,
          });
        }
      },
    });
  };

  useEffect(() => {
    if (geoJsonRef.current) {
      geoJsonRef.current.setStyle(defaultStyle);
    }
  }, [selectedState]);

  if (isLoading || loadError) {
    return null;
  }

  return (
    <GeoJSON
      key={selectedState ? `state-layer-active-${selectedState.id}` : 'state-layer-all'}
      ref={geoJsonRef}
      data={geoData}
      style={defaultStyle}
      onEachFeature={onEachFeature}
    />
  );
};

export default StateBoundaryLayer;
