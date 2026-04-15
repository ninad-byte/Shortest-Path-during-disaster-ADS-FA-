// Geographic configuration for Live Leaflet Map Data spanning Greater Mumbai Region
export const initialNodes = [
  // Deep South
  { id: 9, label: 'Colaba Point', group: 'village', title: 'Naval Base Vicinity', position: [18.9067, 72.8147] },
  { id: 1, label: 'CST Terminus', group: 'shelter', title: 'Main Operations Hub', position: [18.9400, 72.8353] },
  { id: 10, label: 'Malabar Hill', group: 'village', title: 'Elevated Safe Zone', position: [18.9548, 72.7950] },
  { id: 11, label: 'Worli SeaFace', group: 'shelter', title: 'Coastal Defense Base', position: [18.9986, 72.8174] },
  // Central
  { id: 2, label: 'KEM Hospital', group: 'hospital', title: 'Central Medical Hub (Parel)', position: [19.0039, 72.8398] },
  { id: 3, label: 'Dharavi', group: 'village', title: 'High Density Zone', position: [19.0380, 72.8538] },
  { id: 4, label: 'Bandra West', group: 'village', title: 'Western Coastal Area', position: [19.0596, 72.8295] },
  { id: 5, label: 'BKC Relief Camp', group: 'shelter', title: 'Commercial Block: Capacity: 8000', position: [19.0658, 72.8687] },
  // Suburbs
  { id: 6, label: 'Nanavati Hosp (Vile Parle)', group: 'hospital', title: 'Trauma Center Level 1', position: [19.0963, 72.8427] },
  { id: 8, label: 'Juhu Airbase', group: 'shelter', title: 'Helicopter Rescue Pad', position: [19.1005, 72.8263] },
  { id: 7, label: 'Andheri East', group: 'village', title: 'Industrial/Residential Zone', position: [19.1136, 72.8697] },
  { id: 12, label: 'Powai Lake Camp', group: 'village', title: 'Inland High Ground', position: [19.1176, 72.9060] },
  // Far North & East
  { id: 13, label: 'Borivali National Park', group: 'shelter', title: 'Mass Evacuation Staging', position: [19.2288, 72.8567] },
  { id: 14, label: 'Vashi NMMC Hosp', group: 'hospital', title: 'Navi Mumbai Gateway Hosp', position: [19.0771, 72.9986] },
  { id: 15, label: 'Thane Civil Hosp', group: 'hospital', title: 'Northern Corridor Medical', position: [19.1979, 72.9772] },
];

export const initialEdges = [
  // South
  { id: 'e9-1', from: 9, to: 1, distance: 4 },   // Colaba to CST
  { id: 'e10-1', from: 10, to: 1, distance: 3 }, // Malabar to CST
  { id: 'e10-11', from: 10, to: 11, distance: 5 }, // Malabar to Worli
  { id: 'e1-2', from: 1, to: 2, distance: 7 },   // CST to Parel
  // Central
  { id: 'e11-2', from: 11, to: 2, distance: 4 }, // Worli to Parel
  { id: 'e11-4', from: 11, to: 4, distance: 8 }, // Worli to Bandra (Sea Link Ext)
  { id: 'e2-3', from: 2, to: 3, distance: 5 },   // Parel to Dharavi
  { id: 'e3-5', from: 3, to: 5, distance: 4 },   // Dharavi to BKC
  { id: 'e5-4', from: 5, to: 4, distance: 3 },   // BKC to Bandra
  { id: 'e3-4', from: 3, to: 4, distance: 5 },   // Dharavi to Bandra
  // Suburbs
  { id: 'e4-6', from: 4, to: 6, distance: 6 },   // Bandra to Vile Parle
  { id: 'e6-8', from: 6, to: 8, distance: 2 },   // Vile Parle to Juhu
  { id: 'e8-7', from: 8, to: 7, distance: 4 },   // Juhu to Andheri E
  { id: 'e5-7', from: 5, to: 7, distance: 8 },   // BKC to Andheri E
  { id: 'e7-12', from: 7, to: 12, distance: 6 }, // Andheri E to Powai
  { id: 'e5-12', from: 5, to: 12, distance: 7 }, // BKC to Powai
  // Far North & East
  { id: 'e7-13', from: 7, to: 13, distance: 14}, // Andheri to Borivali
  { id: 'e12-15', from: 12, to: 15, distance: 11},// Powai to Thane
  { id: 'e5-14', from: 5, to: 14, distance: 16}, // BKC to Vashi
  { id: 'e12-14', from: 12, to: 14, distance: 13},// Powai to Vashi
  { id: 'e13-15', from: 13, to: 15, distance: 12} // Borivali to Thane
];

export const MAP_CENTER = [19.0600, 72.8850]; // Centered shifted slightly East to accommodate extended nodes
