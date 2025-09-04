// Route API endpoints for Vanna Backend
const express = require('express');
const router = express.Router();
const osm = require('../services/osm');
const { db } = require('../services/supabase');

// Calculate route between two points
router.post('/calculate', async (req, res) => {
  try {
    const { origin, destination, vehicleType = 'boda_boda', alternatives = false } = req.body;

    // Validate input
    if (!origin || !destination) {
      return res.status(400).json({
        success: false,
        error: 'Origin and destination are required'
      });
    }

    if (!origin.lat || !origin.lng || !destination.lat || !destination.lng) {
      return res.status(400).json({
        success: false,
        error: 'Invalid coordinates provided'
      });
    }

    // Validate coordinates are within Uganda
    if (!osm.isWithinUganda(origin.lat, origin.lng) || !osm.isWithinUganda(destination.lat, destination.lng)) {
      return res.status(400).json({
        success: false,
        error: 'Coordinates must be within Uganda'
      });
    }

    // Get traffic data for the area
    const trafficData = await db.getTrafficData({
      district: 'Kampala' // This could be dynamic based on coordinates
    });

    // Calculate traffic-aware route
    const route = await osm.getTrafficAwareRoute(origin, destination, trafficData);

    // Calculate fare
    const fare = osm.calculateFare(route.distance, route.duration, vehicleType);

    // Find nearby drivers
    const nearbyDrivers = await osm.findNearbyDrivers(origin, 5000, vehicleType);

    res.json({
      success: true,
      data: {
        route: {
          geometry: route.geometry,
          summary: route.summary,
          steps: route.steps
        },
        fare: fare,
        nearbyDrivers: nearbyDrivers,
        traffic: {
          hasTraffic: trafficData.length > 0,
          delay: route.summary.trafficDelay || 0,
          congestedSegments: route.summary.congestedSegments || 0
        }
      }
    });

  } catch (error) {
    console.error('Route calculation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Geocode address to coordinates
router.post('/geocode', async (req, res) => {
  try {
    const { address, country = 'Uganda' } = req.body;

    if (!address) {
      return res.status(400).json({
        success: false,
        error: 'Address is required'
      });
    }

    const location = await osm.geocodeAddress(address, country);

    res.json({
      success: true,
      data: location
    });

  } catch (error) {
    console.error('Geocoding error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Reverse geocode coordinates to address
router.post('/reverse-geocode', async (req, res) => {
  try {
    const { lat, lng } = req.body;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        error: 'Latitude and longitude are required'
      });
    }

    if (!osm.isWithinUganda(lat, lng)) {
      return res.status(400).json({
        success: false,
        error: 'Coordinates must be within Uganda'
      });
    }

    const location = await osm.reverseGeocode(lat, lng);

    res.json({
      success: true,
      data: location
    });

  } catch (error) {
    console.error('Reverse geocoding error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get nearby drivers
router.post('/nearby-drivers', async (req, res) => {
  try {
    const { location, radius = 5000, vehicleType } = req.body;

    if (!location || !location.lat || !location.lng) {
      return res.status(400).json({
        success: false,
        error: 'Valid location coordinates are required'
      });
    }

    const nearbyDrivers = await osm.findNearbyDrivers(location, radius, vehicleType);

    res.json({
      success: true,
      data: {
        drivers: nearbyDrivers,
        count: nearbyDrivers.length,
        searchRadius: radius
      }
    });

  } catch (error) {
    console.error('Find nearby drivers error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Calculate fare for a route
router.post('/calculate-fare', async (req, res) => {
  try {
    const { distance, duration, vehicleType = 'boda_boda', surgeMultiplier = 1.0 } = req.body;

    if (!distance || !duration) {
      return res.status(400).json({
        success: false,
        error: 'Distance and duration are required'
      });
    }

    const fare = osm.calculateFare(distance, duration, vehicleType, surgeMultiplier);

    res.json({
      success: true,
      data: fare
    });

  } catch (error) {
    console.error('Fare calculation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get route alternatives
router.post('/alternatives', async (req, res) => {
  try {
    const { origin, destination, maxAlternatives = 3 } = req.body;

    if (!origin || !destination) {
      return res.status(400).json({
        success: false,
        error: 'Origin and destination are required'
      });
    }

    const route = await osm.calculateRoute(origin, destination, { alternatives: true });

    res.json({
      success: true,
      data: {
        routes: [route], // OSRM returns alternatives in the same response
        count: 1
      }
    });

  } catch (error) {
    console.error('Route alternatives error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get popular routes in Uganda
router.get('/popular', async (req, res) => {
  try {
    // Popular routes in Uganda (could be dynamic based on actual data)
    const popularRoutes = [
      {
        name: 'Kampala to Entebbe',
        origin: { lat: 0.3476, lng: 32.5825, address: 'Kampala City Center' },
        destination: { lat: 0.3156, lng: 32.5811, address: 'Entebbe Airport' },
        distance: 42.5,
        duration: 60,
        popularity: 95
      },
      {
        name: 'Kampala to Jinja',
        origin: { lat: 0.3476, lng: 32.5825, address: 'Kampala City Center' },
        destination: { lat: 0.4244, lng: 33.2042, address: 'Jinja City' },
        distance: 81.2,
        duration: 90,
        popularity: 85
      },
      {
        name: 'Kampala to Mukono',
        origin: { lat: 0.3476, lng: 32.5825, address: 'Kampala City Center' },
        destination: { lat: 0.3533, lng: 32.7553, address: 'Mukono Town' },
        distance: 25.8,
        duration: 45,
        popularity: 75
      }
    ];

    res.json({
      success: true,
      data: {
        routes: popularRoutes,
        count: popularRoutes.length
      }
    });

  } catch (error) {
    console.error('Popular routes error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;

