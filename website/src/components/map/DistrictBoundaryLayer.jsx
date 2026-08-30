import React, { useEffect, useState, useRef } from 'react';
import { GeoJSON, useMap } from 'react-leaflet';
import L from 'leaflet';

/**
 * DistrictBoundaryLayer Component
 * 
 * Reusable dynamic GeoJSON layer that loads and renders district boundaries
 * strictly for the active selected Indian State/UT.
 * 
 * Features:
 * - Lazy on-demand GeoJSON fetching per state (no full-India load overhead)
 * - Visible, high-contrast district boundary polygons
 * - Hover highlight + sticky district name tooltip
 * - Click-to-zoom to district bounds + state selection update
 * - Maintains visible container boundary when a district is selected to host village boundaries
 */
export const DistrictBoundaryLayer = ({
  selectedState,
  selectedDistrict,
  onSelectDistrict = () => {},
}) => {
  const map = useMap();
  const [districtGeoData, setDistrictGeoData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const geoJsonRef = useRef(null);

  // Dynamically load district GeoJSON when selectedState changes
  useEffect(() => {
    if (!selectedState) {
      setDistrictGeoData(null);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setLoadError(null);

    const slug = (selectedState.name || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const primaryUrl = `/data/districts/state-${selectedState.id}.geojson`;
    const fallbackUrl = `/data/districts/${slug}.geojson`;

    fetch(primaryUrl)
      .then((res) => {
        if (!res.ok) {
          return fetch(fallbackUrl);
        }
        return res;
      })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`District data not found for state ${selectedState.name}`);
        }
        return res.json();
      })
      .then((data) => {
        if (isMounted) {
          setDistrictGeoData(data);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.warn('Error loading district boundaries:', err);
        if (isMounted) {
          setLoadError(err.message);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedState]);

  // District polygon styling
  const districtStyle = (feature) => {
    const districtId = feature.properties.ID_2 || feature.properties.id;
    const isSelected = selectedDistrict && (selectedDistrict.id === districtId || selectedDistrict.name === feature.properties.NAME_2);

    // If a district is focused, keep its container boundary visible and dim others
    if (selectedDistrict) {
      if (isSelected) {
        return {
          fillColor: 'transparent',
          fillOpacity: 0,
          weight: 2.8,
          opacity: 1,
          color: '#f59e0b', // Golden/Amber boundary container for villages
          dashArray: '',
        };
      }
      return {
        fillColor: '#0284c7',
        fillOpacity: 0.02,
        weight: 1,
        opacity: 0.25,
        color: '#0369a1',
        dashArray: '4, 4',
      };
    }

    return {
      fillColor: '#38bdf8',
      fillOpacity: 0.12,
      weight: 1.8,
      opacity: 0.9,
      color: '#38bdf8',
      dashArray: '3, 3',
    };
  };

  // Hover highlight style for district
  const hoverStyle = {
    fillColor: '#67e8f9',
    fillOpacity: 0.38,
    weight: 2.5,
    opacity: 1,
    color: '#ffffff',
    dashArray: '',
  };

  const onEachFeature = (feature, layer) => {
    const districtName = feature.properties.NAME_2 || feature.properties.district || 'District';
    const districtId = feature.properties.ID_2 || feature.properties.id || 0;
    const stateName = feature.properties.NAME_1 || selectedState?.name || '';

    // District hover tooltip
    layer.bindTooltip(
      `
      <div class="district-tooltip-content">
        <span class="tooltip-district-name">${districtName}</span>
        <span class="tooltip-district-parent">${stateName} District</span>
      </div>
      `,
      {
        sticky: true,
        direction: 'top',
        className: 'gov-district-tooltip',
        offset: [0, -8],
      }
    );

    layer.on({
      mouseover: (e) => {
        // Only hover if no specific district is currently locked/selected
        if (!selectedDistrict) {
          const currentLayer = e.target;
          currentLayer.setStyle(hoverStyle);
          if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) {
            currentLayer.bringToFront();
          }
        }
      },
      mouseout: (e) => {
        if (!selectedDistrict && geoJsonRef.current) {
          const currentLayer = e.target;
          geoJsonRef.current.resetStyle(currentLayer);
        }
      },
      click: (e) => {
        const currentLayer = e.target;
        const bounds = currentLayer.getBounds();

        // Smoothly zoom to district boundary
        map.fitBounds(bounds, {
          padding: [60, 60],
          maxZoom: 12,
          duration: 1.2,
        });

        // Store selected district in state
        if (onSelectDistrict) {
          onSelectDistrict({
            id: districtId,
            name: districtName,
            stateName: stateName,
            stateId: selectedState?.id,
            bounds: bounds,
          });
        }
      },
    });
  };

  useEffect(() => {
    if (geoJsonRef.current) {
      geoJsonRef.current.setStyle(districtStyle);
    }
  }, [selectedDistrict]);

  if (!selectedState || !districtGeoData) {
    return null;
  }

  return (
    <GeoJSON
      key={`districts-${selectedState.id}-${selectedDistrict?.id || 'none'}`}
      ref={geoJsonRef}
      data={districtGeoData}
      style={districtStyle}
      onEachFeature={onEachFeature}
    />
  );
};

export default DistrictBoundaryLayer;
