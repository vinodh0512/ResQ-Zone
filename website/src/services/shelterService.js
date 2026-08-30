/**
 * Shelter Service
 * 
 * Provides disaster evacuation shelter and safe location datasets.
 * Structured with full MongoDB / REST API schema compatibility so this service
 * can easily switch to `fetch('/api/v1/shelters')` when backend integration is connected.
 */

export const SHELTER_TYPES = {
  DISASTER_RELIEF_SHELTER: {
    id: 'disaster_relief_shelter',
    label: 'Disaster Relief Shelter',
    icon: 'Shield',
    color: '#10b981', // Emerald
    bgColor: 'rgba(16, 185, 129, 0.18)',
    borderColor: '#10b981',
  },
  HOSPITAL: {
    id: 'hospital',
    label: 'Emergency Hospital / Primary Health Centre',
    icon: 'Cross',
    color: '#ef4444', // Red
    bgColor: 'rgba(239, 68, 68, 0.18)',
    borderColor: '#ef4444',
  },
  SCHOOL: {
    id: 'school',
    label: 'Government School / College',
    icon: 'GraduationCap',
    color: '#3b82f6', // Blue
    bgColor: 'rgba(59, 130, 246, 0.18)',
    borderColor: '#3b82f6',
  },
  COMMUNITY_HALL: {
    id: 'community_hall',
    label: 'Community Hall / Marriage Mandapam',
    icon: 'Users',
    color: '#a855f7', // Purple
    bgColor: 'rgba(168, 85, 247, 0.18)',
    borderColor: '#a855f7',
  },
  GOVERNMENT_BUILDING: {
    id: 'government_building',
    label: 'Government Office / Block Development Center',
    icon: 'Building2',
    color: '#f59e0b', // Amber
    bgColor: 'rgba(245, 158, 11, 0.18)',
    borderColor: '#f59e0b',
  },
};

/**
 * Generates realistic safe shelters clustered near a village's geographic center.
 * In a production backend, this query would execute:
 * `db.shelters.find({ villageCode: village.villageCode })` or geospatial `$nearSphere`.
 */
export const generateMockSheltersForVillage = (village) => {
  if (!village) return [];

  // Determine center coordinates of the village
  let centerLat = 13.0827;
  let centerLng = 80.2707;

  if (village.coordinates && village.coordinates.length === 2) {
    centerLat = village.coordinates[0];
    centerLng = village.coordinates[1];
  } else if (village.bounds) {
    const center = village.bounds.getCenter ? village.bounds.getCenter() : null;
    if (center) {
      centerLat = center.lat;
      centerLng = center.lng;
    }
  }

  const villageName = village.name || 'Local Area';
  const districtName = village.district || 'District';
  const stateName = village.state || 'State';
  const villageCode = village.villageCode || '638001';

  // Specific shelters for Chennai villages or standard template
  const shelterTemplates = [
    {
      nameSuffix: 'Government Model Higher Secondary School',
      type: 'school',
      maxCapacity: 750,
      currentOccupancy: 180,
      facilities: ['Drinking Water', 'Generator Backup', 'Separate Sanitation', 'First Aid Center'],
      contactPerson: 'Headmaster / Relief Officer',
      contactPhone: '+91 94440 21540',
      status: 'OPERATIONAL',
      offsetLat: 0.0035,
      offsetLng: 0.0028,
    },
    {
      nameSuffix: 'Urban Community Hall & Cyclone Relief Center',
      type: 'disaster_relief_shelter',
      maxCapacity: 1200,
      currentOccupancy: 340,
      facilities: ['Emergency Kitchen', 'Helipad Access', 'Medical Camp', 'Solar Power Backing', 'Ham Radio'],
      contactPerson: 'NDRF Station In-Charge',
      contactPhone: '+91 94440 10088',
      status: 'OPERATIONAL',
      offsetLat: -0.0025,
      offsetLng: 0.0032,
    },
    {
      nameSuffix: 'Government General / Taluk Hospital',
      type: 'hospital',
      maxCapacity: 450,
      currentOccupancy: 290,
      facilities: ['24x7 Emergency Ward', 'ICU & Trauma Care', 'Blood Bank', 'Ambulance Bay', 'Oxygen Plant'],
      contactPerson: 'Chief Medical Officer',
      contactPhone: '+91 94440 10800',
      status: 'OPERATIONAL',
      offsetLat: 0.0022,
      offsetLng: -0.0035,
    },
    {
      nameSuffix: 'Panchayat Union Community Center',
      type: 'community_hall',
      maxCapacity: 500,
      currentOccupancy: 95,
      facilities: ['Drinking Water Supply', 'High Ceiling Hall', 'Restrooms', 'Mobile Charging Station'],
      contactPerson: 'Village Administrative Officer (VAO)',
      contactPhone: '+91 94440 76543',
      status: 'OPERATIONAL',
      offsetLat: -0.0038,
      offsetLng: -0.0022,
    },
    {
      nameSuffix: 'Taluk Office & Revenue Administrative Complex',
      type: 'government_building',
      maxCapacity: 350,
      currentOccupancy: 60,
      facilities: ['Communication Room', 'Secure Storage', 'VHF Wireless Base', 'Water Tanks'],
      contactPerson: 'Tahsildar / Disaster Coordinator',
      contactPhone: '+91 94440 55100',
      status: 'OPERATIONAL',
      offsetLat: 0.0010,
      offsetLng: 0.0045,
    },
  ];

  return shelterTemplates.map((item, idx) => {
    const lat = centerLat + item.offsetLat;
    const lng = centerLng + item.offsetLng;
    const occupancyRate = Number((item.currentOccupancy / item.maxCapacity).toFixed(3));
    const availableCapacity = item.maxCapacity - item.currentOccupancy;

    return {
      _id: `shelter_${villageCode}_${idx + 1}`, // MongoDB ObjectID shape
      id: `SHT-${districtName.substring(0, 3).toUpperCase()}-${String(idx + 1).padStart(3, '0')}`,
      name: `${villageName} ${item.nameSuffix}`,
      type: item.type,
      typeInfo: SHELTER_TYPES[item.type.toUpperCase()] || SHELTER_TYPES.DISASTER_RELIEF_SHELTER,
      latitude: lat,
      longitude: lng,
      coordinates: [lat, lng],
      maxCapacity: item.maxCapacity,
      currentOccupancy: item.currentOccupancy,
      availableCapacity: availableCapacity,
      occupancyRate: occupancyRate,
      occupancyPercentage: Math.round(occupancyRate * 100),
      status: item.status,
      facilities: item.facilities,
      contactPerson: item.contactPerson,
      contactPhone: item.contactPhone,
      villageName: villageName,
      villageCode: villageCode,
      districtName: districtName,
      stateName: stateName,
      updatedAt: new Date().toISOString(),
    };
  });
};

/**
 * Service API function
 * Ready for future async API call replacement:
 * `const res = await fetch(`/api/v1/shelters?villageCode=${village.villageCode}`); return await res.json();`
 */
export const fetchSafeShelters = async (village) => {
  if (!village) return [];
  // Simulate lightweight async network fetch
  return new Promise((resolve) => {
    setTimeout(() => {
      const data = generateMockSheltersForVillage(village);
      resolve(data);
    }, 150);
  });
};
