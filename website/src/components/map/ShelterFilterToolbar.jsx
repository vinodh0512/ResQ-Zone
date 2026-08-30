import React from 'react';
import { 
  Shield, 
  Plus, 
  GraduationCap, 
  Users, 
  Building2, 
  Layers 
} from 'lucide-react';

/**
 * ShelterFilterToolbar Component
 * 
 * Floating filter pill bar allowing disaster managers to toggle shelter types
 * (Schools, Relief Centers, Hospitals, Community Halls, Govt Buildings).
 */
export const ShelterFilterToolbar = ({ 
  activeFilter = 'all', 
  onFilterChange = () => {},
  selectedVillage = null 
}) => {
  if (!selectedVillage) return null;

  const filterOptions = [
    { id: 'all', label: 'All Shelters', icon: <Layers size={13} /> },
    { id: 'disaster_relief_shelter', label: 'Relief Shelters', icon: <Shield size={13} /> },
    { id: 'hospital', label: 'Hospitals / PHC', icon: <Plus size={13} /> },
    { id: 'school', label: 'Schools / Colleges', icon: <GraduationCap size={13} /> },
    { id: 'community_hall', label: 'Community Halls', icon: <Users size={13} /> },
    { id: 'government_building', label: 'Govt Buildings', icon: <Building2 size={13} /> },
  ];

  return (
    <div className="shelter-filter-toolbar" id="shelter-filter-toolbar" role="toolbar" aria-label="Shelter Category Filters">
      <div className="toolbar-header">
        <Shield size={13} className="header-icon text-emerald" />
        <span className="toolbar-title">SAFE SHELTER FILTERS:</span>
      </div>
      <div className="filter-chips-list">
        {filterOptions.map((opt) => {
          const isActive = activeFilter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              className={`shelter-filter-chip ${isActive ? 'active' : ''} type-${opt.id}`}
              onClick={() => onFilterChange(opt.id)}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ShelterFilterToolbar;
