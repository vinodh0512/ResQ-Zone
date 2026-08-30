import React from 'react';
import { ShieldAlert, Globe, Activity, Shield, MapPin } from 'lucide-react';

/**
 * Header Component
 * Professional government disaster management portal navigation and status bar.
 */
export const Header = ({ selectedState, selectedDistrict, selectedVillage, selectedShelter }) => {
  const getRegionText = () => {
    if (selectedShelter && selectedVillage && selectedDistrict && selectedState) {
      return `${selectedState.name} › ${selectedDistrict.name} › ${selectedVillage.name} › ${selectedShelter.name}`;
    }
    if (selectedVillage && selectedDistrict && selectedState) {
      return `${selectedState.name} › ${selectedDistrict.name} › ${selectedVillage.name}`;
    }
    if (selectedDistrict && selectedState) {
      return `${selectedState.name} › ${selectedDistrict.name}`;
    }
    if (selectedState) {
      return `${selectedState.name} (State Level)`;
    }
    return 'All India (35 States & UTs)';
  };

  const getStatusText = () => {
    if (selectedShelter) {
      return 'SAFE SHELTER ACTIVE';
    }
    if (selectedVillage) {
      return 'EVACUATION SITES LOADED';
    }
    if (selectedDistrict) {
      return 'DISTRICT LEVEL ACTIVE';
    }
    if (selectedState) {
      return 'DISTRICT BOUNDARIES LOADED';
    }
    return 'STATE BOUNDARIES ACTIVE';
  };

  return (
    <header className="gov-header" id="main-header">
      <div className="header-left">
        <div className="gov-brand-icon">
          <ShieldAlert className="brand-svg" size={22} />
        </div>
        <div className="gov-titles">
          <div className="gov-main-title">
            <span className="gov-badge-text">NDMA</span>
            DISASTER MANAGEMENT GIS PORTAL
          </div>
          <div className="gov-sub-title">
            Spatial Intelligence & Emergency Response System • Government of India
          </div>
        </div>
      </div>

      <div className="header-right">
        <div className="system-status-chip" title="Active spatial layer operational">
          <span className="pulse-indicator"></span>
          <span className="status-label">{getStatusText()}</span>
        </div>

        <div className="header-stat-tag">
          <Globe size={14} className="tag-icon" />
          <span>
            Region: <strong>{getRegionText()}</strong>
          </span>
        </div>

        <div className="header-stat-tag">
          <Activity size={14} className="tag-icon" />
          <span>Provider: <strong>OpenStreetMap</strong></span>
        </div>
      </div>
    </header>
  );
};

export default Header;
