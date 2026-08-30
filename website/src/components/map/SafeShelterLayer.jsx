import React, { useEffect, useState } from 'react';
import { Marker, Popup, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import { fetchSafeShelters, SHELTER_TYPES } from '../../services/shelterService';

// Helper to create distinctive Leaflet DivIcons for each shelter category
const createShelterIcon = (shelter, isSelected = false) => {
  const typeKey = shelter.type.toUpperCase();
  const config = SHELTER_TYPES[typeKey] || SHELTER_TYPES.DISASTER_RELIEF_SHELTER;

  let iconSvg = '';
  if (shelter.type === 'hospital') {
    // Red Cross / Medical
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6v12"/><path d="M6 12h12"/></svg>`;
  } else if (shelter.type === 'school') {
    // School / Graduation cap
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`;
  } else if (shelter.type === 'disaster_relief_shelter') {
    // Shield
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
  } else if (shelter.type === 'community_hall') {
    // Users
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
  } else {
    // Government building / Landmark
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="2" y1="22" x2="22" y2="22"/><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="13" x2="20" y2="13"/><line x1="4" y1="17" x2="20" y2="17"/><path d="M6 9V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4"/><path d="M6 13v9"/><path d="M10 13v9"/><path d="M14 13v9"/><path d="M18 13v9"/></svg>`;
  }

  const selectedClass = isSelected ? 'shelter-marker-selected' : '';

  return L.divIcon({
    className: `shelter-custom-divicon ${selectedClass}`,
    html: `
      <div class="shelter-pin-wrapper type-${shelter.type}" style="--pin-color: ${config.color};">
        <div class="pin-head">
          ${iconSvg}
        </div>
        <div class="pin-pulse"></div>
        <div class="pin-capacity-badge">${shelter.availableCapacity}</div>
      </div>
    `,
    iconSize: [36, 46],
    iconAnchor: [18, 42],
    popupAnchor: [0, -38],
  });
};

/**
 * SafeShelterLayer Component
 * 
 * Renders designated safe evacuation locations and disaster relief centers.
 * Activated whenever a habitation/village is selected.
 */
export const SafeShelterLayer = ({
  selectedVillage,
  selectedShelter,
  onSelectShelter = () => {},
  shelterFilter = 'all', // 'all' | 'school' | 'hospital' | 'disaster_relief_shelter' | 'community_hall' | 'government_building'
}) => {
  const map = useMap();
  const [shelters, setShelters] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch safe shelter locations near the active village
  useEffect(() => {
    if (!selectedVillage) {
      setShelters([]);
      return;
    }

    let isMounted = true;
    setIsLoading(true);

    fetchSafeShelters(selectedVillage).then((data) => {
      if (isMounted) {
        setShelters(data);
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [selectedVillage]);

  // Filter shelters based on active filter criteria
  const filteredShelters = shelters.filter((shelter) => {
    if (shelterFilter === 'all') return true;
    return shelter.type === shelterFilter;
  });

  if (!selectedVillage || filteredShelters.length === 0) {
    return null;
  }

  return (
    <div className="safe-shelter-layer-group" data-layer="safe-shelters">
      {filteredShelters.map((shelter) => {
        const isSelected = selectedShelter && selectedShelter.id === shelter.id;
        const icon = createShelterIcon(shelter, isSelected);

        const occupancyPct = shelter.occupancyPercentage;
        let occupancyColorClass = 'occupancy-low'; // Green / Low load
        if (occupancyPct > 80) {
          occupancyColorClass = 'occupancy-high'; // Red / Near capacity
        } else if (occupancyPct > 50) {
          occupancyColorClass = 'occupancy-med'; // Amber / Moderate
        }

        return (
          <Marker
            key={shelter.id}
            position={shelter.coordinates}
            icon={icon}
            eventHandlers={{
              click: () => {
                onSelectShelter(shelter);
              },
            }}
          >
            {/* Tooltip on hover */}
            <Tooltip direction="top" offset={[0, -32]} className="gov-shelter-tooltip">
              <div className="shelter-tooltip-content">
                <span className="tooltip-shelter-name">{shelter.name}</span>
                <span className="tooltip-shelter-type" style={{ color: shelter.typeInfo.color }}>
                  {shelter.typeInfo.label}
                </span>
                <span className="tooltip-shelter-avail">
                  Available Slots: <strong>{shelter.availableCapacity} / {shelter.maxCapacity}</strong>
                </span>
              </div>
            </Tooltip>

            {/* Popup on click */}
            <Popup className="gov-leaflet-popup shelter-popup-wrapper" maxWidth={320}>
              <div className="gov-shelter-popup">
                {/* Popup Header */}
                <div className="shelter-popup-header">
                  <div className="shelter-popup-type-chip" style={{ backgroundColor: shelter.typeInfo.bgColor, color: shelter.typeInfo.color, borderColor: shelter.typeInfo.borderColor }}>
                    <span>{shelter.typeInfo.label}</span>
                  </div>
                  <div className="shelter-status-pill">{shelter.status}</div>
                </div>

                <h4 className="shelter-popup-title">{shelter.name}</h4>
                <p className="shelter-popup-id">ID: <strong>#{shelter.id}</strong> • Location: <strong>{shelter.villageName}, {shelter.districtName}</strong></p>

                {/* Capacity & Occupancy Meter */}
                <div className="shelter-capacity-meter-box">
                  <div className="meter-label-row">
                    <span className="meter-label">Live Occupancy Status</span>
                    <span className={`meter-percent ${occupancyColorClass}`}>{occupancyPct}% Full</span>
                  </div>
                  <div className="meter-progress-track">
                    <div 
                      className={`meter-progress-fill ${occupancyColorClass}`} 
                      style={{ width: `${occupancyPct}%` }}
                    ></div>
                  </div>
                  <div className="meter-values-row">
                    <span>Occupied: <strong>{shelter.currentOccupancy}</strong></span>
                    <span>Max Capacity: <strong>{shelter.maxCapacity}</strong></span>
                    <span className="text-emerald">Vacant: <strong>{shelter.availableCapacity}</strong></span>
                  </div>
                </div>

                {/* Emergency Facilities Badges */}
                <div className="shelter-facilities-section">
                  <span className="section-title">Emergency Facilities:</span>
                  <div className="facilities-tags-wrap">
                    {shelter.facilities.map((fac, i) => (
                      <span key={i} className="facility-pill">✓ {fac}</span>
                    ))}
                  </div>
                </div>

                {/* Contact Information */}
                <div className="shelter-contact-box">
                  <div className="contact-row">
                    <span className="contact-label">Contact Officer:</span>
                    <span className="contact-val">{shelter.contactPerson}</span>
                  </div>
                  <div className="contact-row">
                    <span className="contact-label">Emergency Phone:</span>
                    <a href={`tel:${shelter.contactPhone}`} className="contact-phone-link">
                      {shelter.contactPhone}
                    </a>
                  </div>
                </div>

                <div className="shelter-popup-footer">
                  <span className="coords-text">
                    {shelter.latitude.toFixed(4)}° N, {shelter.longitude.toFixed(4)}° E
                  </span>
                  <span className="api-notice">Ready for MongoDB Schema Sync</span>
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </div>
  );
};

export default SafeShelterLayer;
