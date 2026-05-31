// SmartSpace Database - Delhi NCR Spatial Data & Market Insights

const OFFICE_HUBS = {
  "connaught_place": {
    name: "Connaught Place (Central Delhi)",
    lat: 28.6304,
    lng: 77.2177
  },
  "gurgaon_cyber_city": {
    name: "Gurgaon Cyber City (Business Hub)",
    lat: 28.4950,
    lng: 77.0898
  },
  "noida_sector_62": {
    name: "Noida Sector 62 (IT Hub)",
    lat: 28.6219,
    lng: 77.3639
  }
};

const LOCALITY_STATS = {
  "saket": {
    name: "Saket",
    avgRent: 45000,
    priceTrend: "+6.8% YoY",
    investmentScore: 82,
    livabilityScore: 88,
    safetyScore: 4.5,
    walkabilityScore: 85,
    rentalCompetitiveness: "High",
    description: "Premium South Delhi residential hub with high-end retail, abundant parks, and excellent metro connectivity."
  },
  "dwarka": {
    name: "Dwarka",
    avgRent: 28000,
    priceTrend: "+4.2% YoY",
    investmentScore: 78,
    livabilityScore: 82,
    safetyScore: 4.0,
    walkabilityScore: 75,
    rentalCompetitiveness: "Moderate",
    description: "Well-planned residential sub-city in West Delhi, popular among families and hybrid-working professionals."
  },
  "indirapuram": {
    name: "Indirapuram",
    avgRent: 20000,
    priceTrend: "+5.5% YoY",
    investmentScore: 74,
    livabilityScore: 75,
    safetyScore: 3.5,
    walkabilityScore: 70,
    rentalCompetitiveness: "Moderate-High",
    description: "Highly affordable township adjacent to Noida, offering spacious apartments and robust shopping markets."
  },
  "vasant_kunj": {
    name: "Vasant Kunj",
    avgRent: 65000,
    priceTrend: "+8.1% YoY",
    investmentScore: 89,
    livabilityScore: 92,
    safetyScore: 4.8,
    walkabilityScore: 80,
    rentalCompetitiveness: "Very High",
    description: "Ultra-premium South Delhi locality surrounded by the Aravali biodiversity park, featuring luxury villas and gated societies."
  },
  "gurgaon_sector_45": {
    name: "Gurgaon Sector 45",
    avgRent: 38000,
    priceTrend: "+7.5% YoY",
    investmentScore: 85,
    livabilityScore: 80,
    safetyScore: 3.8,
    walkabilityScore: 68,
    rentalCompetitiveness: "High",
    description: "Strategically located close to Cyber City and Huda City Centre, preferred by corporate executives."
  },
  "noida_sector_50": {
    name: "Noida Sector 50",
    avgRent: 25000,
    priceTrend: "+3.9% YoY",
    investmentScore: 76,
    livabilityScore: 83,
    safetyScore: 4.2,
    walkabilityScore: 78,
    rentalCompetitiveness: "Moderate",
    description: "Green and peaceful residential sector in Noida, highly rated for family living and metro connectivity."
  },
  "rajouri_garden": {
    name: "Rajouri Garden",
    avgRent: 32000,
    priceTrend: "+5.0% YoY",
    investmentScore: 80,
    livabilityScore: 85,
    safetyScore: 4.1,
    walkabilityScore: 90,
    rentalCompetitiveness: "High",
    description: "Vibrant West Delhi locality known for its lively markets, food joints, shopping malls, and excellent dual-line metro access."
  }
};

const PROPERTIES = [
  {
    id: "prop_saket_01",
    title: "Sylvan Heights Residences",
    locality: "saket",
    lat: 28.5230,
    lng: 77.2085,
    rent: 55000,
    bedrooms: 3,
    bathrooms: 3,
    areaSqFt: 1800,
    metroDistanceKm: 0.4,
    safetyRating: 4.7,
    amenities: ["24/7 Security", "Power Backup", "Gym", "High-speed Internet", "Balcony", "Gated Community"],
    lifestyleTags: ["nightlife", "walkability", "family"],
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
    description: "Spacious 3 BHK apartment, just 5 minutes walk from Saket Metro. Features premium woodwork, modular kitchen, and park view balcony."
  },
  {
    id: "prop_dwarka_01",
    title: "Metro-Walk Society Apartments",
    locality: "dwarka",
    lat: 28.5910,
    lng: 77.0510,
    rent: 28000,
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 1200,
    metroDistanceKm: 0.3,
    safetyRating: 4.2,
    amenities: ["Power Backup", "Lift", "Metro Proximity", "Pet Friendly", "Park Facing"],
    lifestyleTags: ["family", "hybrid_work", "walkability"],
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
    description: "Cozy 2 BHK in a gated cooperative society in Dwarka Sector 12. Ideal for families seeking park access and immediate metro transit."
  },
  {
    id: "prop_indirapuram_01",
    title: "Vaishali View Heights",
    locality: "indirapuram",
    lat: 28.6385,
    lng: 77.3680,
    rent: 19500,
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 1050,
    metroDistanceKm: 1.8,
    safetyRating: 3.6,
    amenities: ["Car Parking", "Power Backup", "Security Guard", "Market Proximity"],
    lifestyleTags: ["family", "hybrid_work"],
    image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80",
    description: "Budget-friendly 2 BHK apartment with spacious rooms, close to local markets. Shared auto services directly connect to Noida Electronic City metro."
  },
  {
    id: "prop_vasant_kunj_01",
    title: "Aravali Meadows Luxury Villa",
    locality: "vasant_kunj",
    lat: 28.5320,
    lng: 77.1550,
    rent: 95000,
    bedrooms: 4,
    bathrooms: 4,
    areaSqFt: 3200,
    metroDistanceKm: 3.2,
    safetyRating: 4.9,
    amenities: ["Private Lawn", "Pet Friendly", "24/7 Security", "Water Purifier", "Servant Room", "Gym"],
    lifestyleTags: ["green_spaces", "family", "pet_friendly"],
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
    description: "Exquisite 4 BHK builder floor overlooking the Aravali forest. Features private garden space, pet-friendly zone, and top-tier neighborhood security."
  },
  {
    id: "prop_gurgaon_01",
    title: "Cyber-Breeze Residency",
    locality: "gurgaon_sector_45",
    lat: 28.4905,
    lng: 77.0855,
    rent: 42000,
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 1350,
    metroDistanceKm: 1.1,
    safetyRating: 3.9,
    amenities: ["Power Backup", "Swimming Pool", "High-speed Internet", "Club House", "Gym"],
    lifestyleTags: ["nightlife", "hybrid_work"],
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
    description: "Modern 2 BHK apartment suited for corporate employees. Located just 7 mins from Cyber City, featuring smart home features and a lap pool."
  },
  {
    id: "prop_noida_01",
    title: "Emerald Woods Society",
    locality: "noida_sector_50",
    lat: 28.5740,
    lng: 77.3750,
    rent: 24000,
    bedrooms: 3,
    bathrooms: 2,
    areaSqFt: 1550,
    metroDistanceKm: 0.6,
    safetyRating: 4.3,
    amenities: ["Gated Entry", "Park", "High-speed Internet", "Power Backup", "Metro Proximity"],
    lifestyleTags: ["family", "green_spaces", "hybrid_work"],
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80",
    description: "Quiet and breezy 3 BHK apartment in Noida's leafiest sector. Gated access, direct path to Sector 50 Metro Station, and low traffic noise."
  },
  {
    id: "prop_rajouri_01",
    title: "Grand Plaza Apartments",
    locality: "rajouri_garden",
    lat: 28.6430,
    lng: 77.1265,
    rent: 34000,
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 1100,
    metroDistanceKm: 0.2,
    safetyRating: 4.1,
    amenities: ["Elevator", "Market Proximity", "Dual Line Metro Access", "CCTV", "Intercom"],
    lifestyleTags: ["nightlife", "walkability"],
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
    description: "Comfortable 2 BHK right behind Rajouri Garden Mall. Step out directly into fine dining, shopping markets, and the Blue/Pink line metro interchange."
  },
  {
    id: "prop_saket_02",
    title: "Studio-9 Apartments",
    locality: "saket",
    lat: 28.5200,
    lng: 77.2040,
    rent: 32000,
    bedrooms: 1,
    bathrooms: 1,
    areaSqFt: 750,
    metroDistanceKm: 0.8,
    safetyRating: 4.4,
    amenities: ["Fully Furnished", "Security Guard", "Power Backup", "Balcony", "High-speed Internet"],
    lifestyleTags: ["nightlife", "walkability", "hybrid_work"],
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80",
    description: "Modern, fully furnished 1 BHK studio apartment. Perfect for young single professionals working in South Delhi or Saket district centre."
  }
];

// Helper: Haversine Formula to compute distance in km
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Commute duration in minutes estimation
function estimateCommuteDuration(distanceKm, trafficCondition = "typical") {
  // Speed model:
  // Typical peak hour speed in Delhi-NCR is ~22 km/h.
  // Typical off-peak is ~35 km/h.
  let speedKmh = 25; 
  if (trafficCondition === "peak") speedKmh = 18;
  if (trafficCondition === "light") speedKmh = 40;
  
  const rawMinutes = (distanceKm / speedKmh) * 60;
  // Buffer for signal stops, metro transfers, or parking
  const overhead = 5; 
  return Math.round(rawMinutes + overhead);
}
