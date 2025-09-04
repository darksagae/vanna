// Traffic API endpoints for Vanna Backend
const express = require('express');
const router = express.Router();
const traffic = require('../services/traffic');
const realtime = require('../services/realtime');
const { db } = require('../services/supabase');

// Get traffic-aware route with congestion avoidance
router.post('/smart-route', async (req, res) => {
  try {
    const { origin, destination, vehicleType = 'boda_boda', avoidTraffic = true, district = 'Kampala' } = req.body;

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

    // Get traffic-aware route
    const route = await traffic.getTrafficAwareRoute(origin, destination, {
      vehicleType,
      district,
      avoidTraffic
    });

    res.json({
      success: true,
      data: {
        route: route,
        traffic: route.traffic,
        recommendations: generateRouteRecommendations(route.traffic.impact)
      }
    });

  } catch (error) {
    console.error('Smart route calculation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Report traffic incident
router.post('/report', async (req, res) => {
  try {
    const {
      roadSegment,
      roadName,
      congestionLevel,
      message,
      incidentType,
      severity,
      district,
      reportedBy
    } = req.body;

    // Validate input
    if (!roadSegment || !congestionLevel || !incidentType) {
      return res.status(400).json({
        success: false,
        error: 'Road segment, congestion level, and incident type are required'
      });
    }

    const incidentData = {
      roadSegment,
      roadName,
      congestionLevel: Math.min(Math.max(congestionLevel, 0), 1), // Clamp between 0 and 1
      message,
      incidentType,
      severity: severity || 'medium',
      district: district || 'Kampala',
      reportedBy
    };

    const result = await traffic.reportTrafficIncident(incidentData);

    // Broadcast to real-time subscribers
    realtime.broadcastTrafficIncident(result);

    res.json({
      success: true,
      data: result,
      message: 'Traffic incident reported successfully'
    });

  } catch (error) {
    console.error('Traffic report error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get traffic data for area
router.get('/data', async (req, res) => {
  try {
    const { district, severity, incidentType, limit = 50 } = req.query;

    const filters = {};
    if (district) filters.district = district;
    if (severity) filters.severity = severity;
    if (incidentType) filters.incidentType = incidentType;

    const trafficData = await traffic.getTrafficData(filters);
    const limitedData = trafficData.slice(0, parseInt(limit));

    res.json({
      success: true,
      data: {
        incidents: limitedData,
        total: trafficData.length,
        filters: filters
      }
    });

  } catch (error) {
    console.error('Get traffic data error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get traffic statistics
router.get('/stats', async (req, res) => {
  try {
    const { district = 'Kampala', period = '24h' } = req.query;

    const stats = await traffic.getTrafficStatistics(district, period);

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Get traffic stats error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get traffic predictions
router.post('/predictions', async (req, res) => {
  try {
    const { routeGeometry, timeOfDay = 'current' } = req.body;

    if (!routeGeometry) {
      return res.status(400).json({
        success: false,
        error: 'Route geometry is required'
      });
    }

    const predictions = await traffic.getTrafficPredictions(routeGeometry, timeOfDay);

    res.json({
      success: true,
      data: {
        predictions,
        timeOfDay,
        routeGeometry
      }
    });

  } catch (error) {
    console.error('Traffic predictions error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get alternative routes to avoid traffic
router.post('/alternatives', async (req, res) => {
  try {
    const { origin, destination, vehicleType = 'boda_boda', district = 'Kampala' } = req.body;

    if (!origin || !destination) {
      return res.status(400).json({
        success: false,
        error: 'Origin and destination are required'
      });
    }

    // Get traffic data
    const trafficData = await traffic.getTrafficData({ district });

    // Calculate alternatives
    const alternatives = await traffic.calculateAlternatives(origin, destination, trafficData);

    res.json({
      success: true,
      data: {
        alternatives,
        count: alternatives.length,
        recommendations: generateAlternativeRecommendations(alternatives)
      }
    });

  } catch (error) {
    console.error('Alternative routes error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get congestion levels for area
router.get('/congestion', async (req, res) => {
  try {
    const { district = 'Kampala', lat, lng, radius = 5000 } = req.query;

    let filters = { district };
    
    // If coordinates provided, get traffic in radius
    if (lat && lng) {
      // This would use PostGIS ST_DWithin in production
      // For now, return all traffic in district
    }

    const trafficData = await traffic.getTrafficData(filters);

    // Calculate congestion levels
    const congestionLevels = calculateCongestionLevels(trafficData);

    res.json({
      success: true,
      data: {
        congestionLevels,
        area: { district, lat, lng, radius },
        lastUpdated: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Get congestion levels error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get real-time traffic alerts
router.get('/alerts', async (req, res) => {
  try {
    const { district, severity = 'medium' } = req.query;

    const filters = { district, severity };
    const trafficData = await traffic.getTrafficData(filters);

    // Filter for active alerts
    const alerts = trafficData
      .filter(incident => incident.severity === severity || severity === 'all')
      .map(incident => ({
        id: incident.id,
        type: incident.incident_type,
        severity: incident.severity,
        message: incident.message,
        location: incident.road_name,
        congestionLevel: incident.congestion_level,
        reportedAt: incident.detected_at,
        district: incident.district
      }));

    res.json({
      success: true,
      data: {
        alerts,
        count: alerts.length,
        severity,
        district
      }
    });

  } catch (error) {
    console.error('Get traffic alerts error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Helper function to generate route recommendations
function generateRouteRecommendations(trafficImpact) {
  const recommendations = [];

  if (trafficImpact.totalDelay > 10) {
    recommendations.push({
      type: 'warning',
      message: 'Heavy traffic detected. Consider alternative routes or delay your trip.',
      priority: 'high'
    });
  } else if (trafficImpact.totalDelay > 5) {
    recommendations.push({
      type: 'info',
      message: 'Moderate traffic delays expected. Allow extra time for your journey.',
      priority: 'medium'
    });
  }

  if (trafficImpact.congestedSegments > 2) {
    recommendations.push({
      type: 'suggestion',
      message: 'Multiple congested areas on route. Alternative routes may be faster.',
      priority: 'medium'
    });
  }

  if (trafficImpact.trafficAlerts.length > 0) {
    recommendations.push({
      type: 'alert',
      message: `${trafficImpact.trafficAlerts.length} traffic incident(s) reported on route.`,
      priority: 'high',
      incidents: trafficImpact.trafficAlerts
    });
  }

  return recommendations;
}

// Helper function to generate alternative recommendations
function generateAlternativeRecommendations(alternatives) {
  const recommendations = [];

  alternatives.forEach((alt, index) => {
    const rec = traffic.getRouteRecommendation(alt.trafficImpact);
    
    recommendations.push({
      routeIndex: index,
      recommendation: rec,
      delay: alt.trafficImpact.totalDelay,
      congestion: alt.trafficImpact.averageCongestion,
      message: getAlternativeMessage(rec, alt.trafficImpact)
    });
  });

  return recommendations;
}

// Helper function to get alternative message
function getAlternativeMessage(recommendation, impact) {
  switch (recommendation) {
    case 'recommended':
      return 'This route has minimal traffic delays.';
    case 'good':
      return 'This route has light traffic with minor delays.';
    case 'moderate':
      return 'This route has moderate traffic. Consider timing.';
    case 'avoid':
      return 'This route has heavy traffic. Strongly consider alternatives.';
    default:
      return 'Traffic conditions vary on this route.';
  }
}

// Helper function to calculate congestion levels
function calculateCongestionLevels(trafficData) {
  const levels = {
    low: 0,
    medium: 0,
    high: 0,
    critical: 0
  };

  trafficData.forEach(incident => {
    const congestion = incident.congestion_level || 0;
    
    if (congestion >= 0.9) levels.critical++;
    else if (congestion >= 0.7) levels.high++;
    else if (congestion >= 0.4) levels.medium++;
    else levels.low++;
  });

  return levels;
}

module.exports = router;

