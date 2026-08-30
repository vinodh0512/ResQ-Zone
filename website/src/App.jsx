import React, { useState } from 'react';
import Header from './components/layout/Header';
import DisasterMap from './components/map/DisasterMap';
import './App.css';

/**
 * Main Application Component
 * 
 * Assembles the full-screen interactive disaster management map portal
 * with hierarchical GIS spatial drilldown:
 * 🇮🇳 India → State Boundaries → District Boundaries → Village / Habitation Boundaries → Safe Shelters & Evacuation Locations.
 */
function App() {
  const [selectedState, setSelectedState] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [selectedVillage, setSelectedVillage] = useState(null);
  const [selectedShelter, setSelectedShelter] = useState(null);
  const [shelterFilter, setShelterFilter] = useState('all');

  const handleSelectState = (stateData) => {
    setSelectedState(stateData);
    setSelectedDistrict(null);
    setSelectedVillage(null);
    setSelectedShelter(null);
  };

  const handleSelectDistrict = (districtData) => {
    setSelectedDistrict(districtData);
    setSelectedVillage(null);
    setSelectedShelter(null);
  };

  const handleSelectVillage = (villageData) => {
    setSelectedVillage(villageData);
    setSelectedShelter(null);
  };

  const handleSelectShelter = (shelterData) => {
    setSelectedShelter(shelterData);
  };

  const handleShelterFilterChange = (filterId) => {
    setShelterFilter(filterId);
  };

  const handleClearSelection = () => {
    setSelectedState(null);
    setSelectedDistrict(null);
    setSelectedVillage(null);
    setSelectedShelter(null);
    setShelterFilter('all');
  };

  const handleClearDistrict = () => {
    setSelectedDistrict(null);
    setSelectedVillage(null);
    setSelectedShelter(null);
    setShelterFilter('all');
  };

  const handleClearVillage = () => {
    setSelectedVillage(null);
    setSelectedShelter(null);
    setShelterFilter('all');
  };

  return (
    <div className="app-container" id="disaster-management-app">
      {/* Government Portal Header */}
      <Header 
        selectedState={selectedState} 
        selectedDistrict={selectedDistrict} 
        selectedVillage={selectedVillage}
        selectedShelter={selectedShelter}
      />

      {/* Main Interactive Map Module */}
      <main className="map-main-content">
        <DisasterMap
          selectedState={selectedState}
          selectedDistrict={selectedDistrict}
          selectedVillage={selectedVillage}
          selectedShelter={selectedShelter}
          shelterFilter={shelterFilter}
          onSelectState={handleSelectState}
          onSelectDistrict={handleSelectDistrict}
          onSelectVillage={handleSelectVillage}
          onSelectShelter={handleSelectShelter}
          onShelterFilterChange={handleShelterFilterChange}
          onClearSelection={handleClearSelection}
          onClearDistrict={handleClearDistrict}
          onClearVillage={handleClearVillage}
        >
          {/* Reserved for future child GIS layers (Hazard prediction, evacuation routes, sensor telemetry) */}
        </DisasterMap>
      </main>
    </div>
  );
}

export default App;
