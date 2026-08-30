import React from 'react';
import { Landmark, X, ArrowLeft, ChevronRight, Layers, Shield, HeartPulse, Building2, School } from 'lucide-react';

/**
 * SelectedStatePanel Component
 * 
 * Informational HUD overlay displaying active State, District, Village, and Shelter details.
 * Supports hierarchical navigation: India → State → District → Village.
 */
export const SelectedStatePanel = ({ 
  selectedState, 
  selectedDistrict, 
  selectedVillage,
  selectedShelter,
  onClearSelection,
  onClearDistrict,
  onClearVillage,
}) => {
  if (!selectedState) return null;

  const getBadgeLabel = () => {
    if (selectedShelter) return 'EVACUATION SHELTER ACTIVE';
    if (selectedVillage) return 'VILLAGE / HABITATION LEVEL';
    if (selectedDistrict) return 'DISTRICT LEVEL';
    return 'STATE LEVEL';
  };

  const getPrimaryTitle = () => {
    if (selectedShelter) return selectedShelter.name;
    if (selectedVillage) return selectedVillage.name;
    if (selectedDistrict) return selectedDistrict.name;
    return selectedState.name;
  };

  const getSubTitle = () => {
    if (selectedShelter) return `${selectedShelter.typeInfo.label} • ${selectedVillage?.name}`;
    if (selectedVillage) return `${selectedDistrict?.name} District, ${selectedState?.name}`;
    if (selectedDistrict) return `${selectedState.name} District`;
    return selectedState.type;
  };

  return (
    <aside className="selected-state-card" id="selected-state-info-panel" aria-label="Selected Spatial Region Details">
      {/* Card Header */}
      <div className="card-header">
        <div className="card-badge">
          {selectedShelter ? (
            <Shield size={13} className="badge-icon text-emerald" />
          ) : (
            <Landmark size={13} className="badge-icon" />
          )}
          <span>{getBadgeLabel()}</span>
        </div>
        <button
          type="button"
          className="card-close-btn"
          onClick={onClearSelection}
          title="Reset to All-India view"
          aria-label="Close panel"
        >
          <X size={15} />
        </button>
      </div>

      {/* Card Body */}
      <div className="card-body">
        {/* Breadcrumb Navigation Trail */}
        <div className="region-breadcrumb">
          <span className="crumb-item crumb-link" onClick={onClearSelection}>India</span>
          <ChevronRight size={11} className="crumb-sep" />
          <span 
            className={`crumb-item ${selectedDistrict || selectedVillage ? 'crumb-link' : 'crumb-active'}`} 
            onClick={selectedDistrict || selectedVillage ? onClearDistrict : undefined}
          >
            {selectedState.name}
          </span>
          {selectedDistrict && (
            <>
              <ChevronRight size={11} className="crumb-sep" />
              <span 
                className={`crumb-item ${selectedVillage ? 'crumb-link' : 'crumb-active'}`}
                onClick={selectedVillage ? onClearVillage : undefined}
              >
                {selectedDistrict.name}
              </span>
            </>
          )}
          {selectedVillage && (
            <>
              <ChevronRight size={11} className="crumb-sep" />
              <span className="crumb-item crumb-active">{selectedVillage.name}</span>
            </>
          )}
        </div>

        {/* Primary Selected Name */}
        <div className="selection-titles-block">
          <h3 className="state-name-heading" id="selected-region-title">
            {getPrimaryTitle()}
          </h3>
          <span className="selection-sub-badge">{getSubTitle()}</span>
        </div>
        
        {/* Attribute Details Grid */}
        <div className="state-details-grid">
          {selectedShelter ? (
            <>
              <div className="detail-item">
                <span className="detail-label">Shelter Type</span>
                <span className="detail-value text-emerald">{selectedShelter.typeInfo.label}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Status</span>
                <span className="detail-value mono-text text-cyan">{selectedShelter.status}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Max Capacity</span>
                <span className="detail-value">{selectedShelter.maxCapacity} Persons</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Available Space</span>
                <span className="detail-value text-emerald">{selectedShelter.availableCapacity} Vacant</span>
              </div>
            </>
          ) : selectedVillage ? (
            <>
              <div className="detail-item">
                <span className="detail-label">Village / Ward</span>
                <span className="detail-value text-emerald">{selectedVillage.name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Census Code</span>
                <span className="detail-value mono-text">#{selectedVillage.villageCode || selectedVillage.id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Population (Est.)</span>
                <span className="detail-value">{selectedVillage.population?.toLocaleString() || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Safe Shelters</span>
                <span className="detail-value text-emerald">5 Sites Active</span>
              </div>
            </>
          ) : selectedDistrict ? (
            <>
              <div className="detail-item">
                <span className="detail-label">District</span>
                <span className="detail-value text-amber">{selectedDistrict.name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">District ID</span>
                <span className="detail-value mono-text">#{selectedDistrict.id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">State</span>
                <span className="detail-value">{selectedState.name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Villages Loaded</span>
                <span className="detail-value text-emerald">Active</span>
              </div>
            </>
          ) : (
            <>
              <div className="detail-item">
                <span className="detail-label">State</span>
                <span className="detail-value">{selectedState.name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">State ID</span>
                <span className="detail-value mono-text">#{selectedState.id}</span>
              </div>
            </>
          )}
        </div>

        {/* Dynamic Context Notice / Downstream Preparedness */}
        <div className="next-step-notice">
          <Layers size={13} className="notice-icon text-cyan" />
          <span>
            {selectedShelter
              ? `Safe evacuation point focused. Click popup for hotline and emergency facilities.`
              : selectedVillage
              ? `Safe evacuation markers loaded (Schools, Relief Shelters, Hospitals, Mandapams).`
              : selectedDistrict
              ? `Showing village boundaries inside ${selectedDistrict.name}. Click any village to inspect.`
              : `Showing all ${selectedState.name} district boundaries. Click any district to zoom.`}
          </span>
        </div>
      </div>

      {/* Card Action Footer */}
      <div className="card-footer">
        {selectedVillage ? (
          <div className="action-buttons-stack">
            <button
              type="button"
              className="btn-back-village"
              onClick={onClearVillage}
            >
              <ArrowLeft size={13} />
              <span>Back to {selectedDistrict?.name} Villages</span>
            </button>
            <button
              type="button"
              className="btn-back-state"
              onClick={onClearDistrict}
            >
              <span>Back to {selectedState?.name} Districts</span>
            </button>
          </div>
        ) : selectedDistrict ? (
          <div className="action-buttons-stack">
            <button
              type="button"
              className="btn-back-state"
              onClick={onClearDistrict}
            >
              <ArrowLeft size={13} />
              <span>Back to {selectedState.name} Districts</span>
            </button>
            <button
              type="button"
              className="btn-back-all-india secondary"
              onClick={onClearSelection}
            >
              <span>Reset to All-India View</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn-back-all-india"
            onClick={onClearSelection}
          >
            <ArrowLeft size={14} />
            <span>Reset to All-India View</span>
          </button>
        )}
      </div>
    </aside>
  );
};

export default SelectedStatePanel;
