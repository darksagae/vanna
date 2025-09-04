// Uganda Locations Database for Vanna Route Optimization System
// Comprehensive data for districts, landmarks, and popular destinations

const ugandaLocations = {
  // Major Districts and Cities
  districts: {
    kampala: {
      name: "Kampala",
      coordinates: { lat: 0.3476, lng: 32.5825 },
      population: 1500000,
      type: "capital",
      landmarks: [
        { name: "Uganda Museum", coordinates: { lat: 0.3476, lng: 32.5825 }, type: "museum" },
        { name: "Kasubi Tombs", coordinates: { lat: 0.3476, lng: 32.5825 }, type: "heritage" },
        { name: "Namirembe Cathedral", coordinates: { lat: 0.3476, lng: 32.5825 }, type: "religious" },
        { name: "Gaddafi National Mosque", coordinates: { lat: 0.3476, lng: 32.5825 }, type: "religious" },
        { name: "Owino Market", coordinates: { lat: 0.3476, lng: 32.5825 }, type: "market" },
        { name: "Nakasero Market", coordinates: { lat: 0.3476, lng: 32.5825 }, type: "market" },
        { name: "Kampala City Centre", coordinates: { lat: 0.3476, lng: 32.5825 }, type: "commercial" },
        { name: "Kololo Hill", coordinates: { lat: 0.3476, lng: 32.5825 }, type: "residential" },
        { name: "Nakawa", coordinates: { lat: 0.3476, lng: 32.5825 }, type: "industrial" },
        { name: "Ntinda", coordinates: { lat: 0.3476, lng: 32.5825 }, type: "residential" }
      ]
    },
    jinja: {
      name: "Jinja",
      coordinates: { lat: 0.4244, lng: 33.2042 },
      population: 300000,
      type: "city",
      landmarks: [
        { name: "Source of the Nile", coordinates: { lat: 0.4244, lng: 33.2042 }, type: "natural" },
        { name: "Bujagali Falls", coordinates: { lat: 0.4244, lng: 33.2042 }, type: "natural" },
        { name: "Jinja Market", coordinates: { lat: 0.4244, lng: 33.2042 }, type: "market" },
        { name: "Jinja Railway Station", coordinates: { lat: 0.4244, lng: 33.2042 }, type: "transport" }
      ]
    },
    entebbe: {
      name: "Entebbe",
      coordinates: { lat: 0.0644, lng: 32.4465 },
      population: 100000,
      type: "city",
      landmarks: [
        { name: "Entebbe International Airport", coordinates: { lat: 0.0644, lng: 32.4465 }, type: "transport" },
        { name: "Entebbe Botanical Gardens", coordinates: { lat: 0.0644, lng: 32.4465 }, type: "natural" },
        { name: "Entebbe Zoo", coordinates: { lat: 0.0644, lng: 32.4465 }, type: "attraction" }
      ]
    },
    masaka: {
      name: "Masaka",
      coordinates: { lat: -0.3400, lng: 31.7300 },
      population: 200000,
      type: "city",
      landmarks: [
        { name: "Masaka Market", coordinates: { lat: -0.3400, lng: 31.7300 }, type: "market" },
        { name: "Masaka Hospital", coordinates: { lat: -0.3400, lng: 31.7300 }, type: "healthcare" }
      ]
    },
    mbarara: {
      name: "Mbarara",
      coordinates: { lat: -0.6100, lng: 30.6500 },
      population: 250000,
      type: "city",
      landmarks: [
        { name: "Mbarara University", coordinates: { lat: -0.6100, lng: 30.6500 }, type: "education" },
        { name: "Mbarara Market", coordinates: { lat: -0.6100, lng: 30.6500 }, type: "market" }
      ]
    },
    gulu: {
      name: "Gulu",
      coordinates: { lat: 2.7800, lng: 32.3000 },
      population: 150000,
      type: "city",
      landmarks: [
        { name: "Gulu University", coordinates: { lat: 2.7800, lng: 32.3000 }, type: "education" },
        { name: "Gulu Market", coordinates: { lat: 2.7800, lng: 32.3000 }, type: "market" }
      ]
    },
    mbale: {
      name: "Mbale",
      coordinates: { lat: 1.0800, lng: 34.1800 },
      population: 100000,
      type: "city",
      landmarks: [
        { name: "Mount Elgon", coordinates: { lat: 1.0800, lng: 34.1800 }, type: "natural" },
        { name: "Mbale Market", coordinates: { lat: 1.0800, lng: 34.1800 }, type: "market" }
      ]
    },
    fort_portal: {
      name: "Fort Portal",
      coordinates: { lat: 0.6700, lng: 30.2700 },
      population: 50000,
      type: "city",
      landmarks: [
        { name: "Mount Rwenzori", coordinates: { lat: 0.6700, lng: 30.2700 }, type: "natural" },
        { name: "Fort Portal Market", coordinates: { lat: 0.6700, lng: 30.2700 }, type: "market" }
      ]
    },
    arua: {
      name: "Arua",
      coordinates: { lat: 3.0300, lng: 30.9100 },
      population: 80000,
      type: "city",
      landmarks: [
        { name: "Arua Market", coordinates: { lat: 3.0300, lng: 30.9100 }, type: "market" },
        { name: "Arua Hospital", coordinates: { lat: 3.0300, lng: 30.9100 }, type: "healthcare" }
      ]
    },
    lira: {
      name: "Lira",
      coordinates: { lat: 2.2500, lng: 32.9000 },
      population: 120000,
      type: "city",
      landmarks: [
        { name: "Lira University", coordinates: { lat: 2.2500, lng: 32.9000 }, type: "education" },
        { name: "Lira Market", coordinates: { lat: 2.2500, lng: 32.9000 }, type: "market" }
      ]
    }
  },

  // Popular Routes and Highways
  routes: {
    kampala_jinja: {
      name: "Kampala-Jinja Highway",
      distance: 80, // km
      duration: 90, // minutes
      type: "highway",
      waypoints: [
        { name: "Kampala", coordinates: { lat: 0.3476, lng: 32.5825 } },
        { name: "Mukono", coordinates: { lat: 0.3500, lng: 32.7500 } },
        { name: "Jinja", coordinates: { lat: 0.4244, lng: 33.2042 } }
      ]
    },
    kampala_entebbe: {
      name: "Kampala-Entebbe Expressway",
      distance: 40, // km
      duration: 45, // minutes
      type: "expressway",
      waypoints: [
        { name: "Kampala", coordinates: { lat: 0.3476, lng: 32.5825 } },
        { name: "Entebbe", coordinates: { lat: 0.0644, lng: 32.4465 } }
      ]
    },
    kampala_masaka: {
      name: "Kampala-Masaka Road",
      distance: 120, // km
      duration: 150, // minutes
      type: "highway",
      waypoints: [
        { name: "Kampala", coordinates: { lat: 0.3476, lng: 32.5825 } },
        { name: "Masaka", coordinates: { lat: -0.3400, lng: 31.7300 } }
      ]
    }
  },

  // Popular Boda-Boda Routes
  bodaRoutes: {
    kampala_center: {
      name: "Kampala City Center Routes",
      popular: [
        { from: "Nakasero", to: "Kampala Road", distance: 2, duration: 10 },
        { from: "Kololo", to: "City Center", distance: 3, duration: 15 },
        { from: "Ntinda", to: "Kampala", distance: 8, duration: 25 },
        { from: "Nakawa", to: "City Center", distance: 5, duration: 20 }
      ]
    },
    jinja_routes: {
      name: "Jinja City Routes",
      popular: [
        { from: "Jinja Market", to: "Source of the Nile", distance: 3, duration: 12 },
        { from: "Jinja Town", to: "Bujagali Falls", distance: 15, duration: 30 }
      ]
    }
  },

  // Traffic Hotspots
  trafficHotspots: {
    kampala: [
      { name: "Kampala Road", coordinates: { lat: 0.3476, lng: 32.5825 }, severity: "high", peakHours: "07:00-09:00,17:00-19:00" },
      { name: "Jinja Road", coordinates: { lat: 0.3476, lng: 32.5825 }, severity: "high", peakHours: "07:00-09:00,17:00-19:00" },
      { name: "Entebbe Road", coordinates: { lat: 0.3476, lng: 32.5825 }, severity: "medium", peakHours: "07:00-09:00,17:00-19:00" },
      { name: "Masaka Road", coordinates: { lat: 0.3476, lng: 32.5825 }, severity: "medium", peakHours: "07:00-09:00,17:00-19:00" }
    ],
    jinja: [
      { name: "Jinja Road", coordinates: { lat: 0.4244, lng: 33.2042 }, severity: "medium", peakHours: "07:00-09:00,17:00-19:00" }
    ]
  },

  // Popular Destinations
  popularDestinations: {
    hospitals: [
      { name: "Mulago Hospital", coordinates: { lat: 0.3476, lng: 32.5825 }, district: "Kampala", type: "healthcare" },
      { name: "Jinja Hospital", coordinates: { lat: 0.4244, lng: 33.2042 }, district: "Jinja", type: "healthcare" },
      { name: "Entebbe Hospital", coordinates: { lat: 0.0644, lng: 32.4465 }, district: "Entebbe", type: "healthcare" }
    ],
    schools: [
      { name: "Makerere University", coordinates: { lat: 0.3476, lng: 32.5825 }, district: "Kampala", type: "education" },
      { name: "Kyambogo University", coordinates: { lat: 0.3476, lng: 32.5825 }, district: "Kampala", type: "education" },
      { name: "Jinja Secondary School", coordinates: { lat: 0.4244, lng: 33.2042 }, district: "Jinja", type: "education" }
    ],
    markets: [
      { name: "Owino Market", coordinates: { lat: 0.3476, lng: 32.5825 }, district: "Kampala", type: "market" },
      { name: "Nakasero Market", coordinates: { lat: 0.3476, lng: 32.5825 }, district: "Kampala", type: "market" },
      { name: "Jinja Market", coordinates: { lat: 0.4244, lng: 33.2042 }, district: "Jinja", type: "market" }
    ],
    transport: [
      { name: "Kampala Bus Park", coordinates: { lat: 0.3476, lng: 32.5825 }, district: "Kampala", type: "transport" },
      { name: "Entebbe Airport", coordinates: { lat: 0.0644, lng: 32.4465 }, district: "Entebbe", type: "transport" },
      { name: "Jinja Railway Station", coordinates: { lat: 0.4244, lng: 33.2042 }, district: "Jinja", type: "transport" }
    ]
  }
};

module.exports = ugandaLocations;

