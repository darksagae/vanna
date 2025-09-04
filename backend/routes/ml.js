// ML Routes for Vanna Route Optimization
const express = require('express');
const mlService = require('../services/ml');
const router = express.Router();

/**
 * @route POST /api/ml/optimize-route
 * @description ML-powered route optimization using traffic data
 * @access Public
 * @body {object} origin - { lat, lng }
 * @body {object} destination - { lat, lng }
 * @body {string} [vehicleType='boda_boda'] - Vehicle type
 * @body {object} [preferences] - Route preferences
 */
router.post('/optimize-route', async (req, res, next) => {
  try {
    const { origin, destination, vehicleType, preferences } = req.body;
    
    if (!origin || !destination) {
      return res.status(400).json({ 
        success: false, 
        message: 'Origin and destination are required.' 
      });
    }
    
    const optimizedRoute = await mlService.optimizeRoute(
      origin, 
      destination, 
      vehicleType || 'boda_boda', 
      preferences || {}
    );
    
    res.json({ 
      success: true, 
      data: optimizedRoute,
      message: 'Route optimized using ML algorithms'
    });
    
  } catch (error) {
    console.error('Error in /api/ml/optimize-route:', error.message);
    next(error);
  }
});

/**
 * @route POST /api/ml/predict-route
 * @description Predictive routing to avoid future traffic jams
 * @access Public
 * @body {object} origin - { lat, lng }
 * @body {object} destination - { lat, lng }
 * @body {string} departureTime - ISO string of departure time
 * @body {string} [vehicleType='boda_boda'] - Vehicle type
 */
router.post('/predict-route', async (req, res, next) => {
  try {
    const { origin, destination, departureTime, vehicleType } = req.body;
    
    if (!origin || !destination || !departureTime) {
      return res.status(400).json({ 
        success: false, 
        message: 'Origin, destination, and departure time are required.' 
      });
    }
    
    const departureDate = new Date(departureTime);
    if (isNaN(departureDate.getTime())) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid departure time format.' 
      });
    }
    
    const predictedRoute = await mlService.predictRoute(
      origin, 
      destination, 
      departureDate, 
      vehicleType || 'boda_boda'
    );
    
    res.json({ 
      success: true, 
      data: predictedRoute,
      message: 'Route predicted using ML algorithms'
    });
    
  } catch (error) {
    console.error('Error in /api/ml/predict-route:', error.message);
    next(error);
  }
});

/**
 * @route POST /api/ml/dynamic-pricing
 * @description Calculate dynamic pricing based on route conditions
 * @access Public
 * @body {object} route - Route object with traffic data
 * @body {string} vehicleType - Vehicle type
 * @body {object} [baseFare] - Base fare structure
 */
router.post('/dynamic-pricing', async (req, res, next) => {
  try {
    const { route, vehicleType, baseFare } = req.body;
    
    if (!route || !vehicleType) {
      return res.status(400).json({ 
        success: false, 
        message: 'Route and vehicle type are required.' 
      });
    }
    
    const pricing = await mlService.calculateDynamicPricing(
      route, 
      vehicleType, 
      baseFare
    );
    
    res.json({ 
      success: true, 
      data: pricing,
      message: 'Dynamic pricing calculated successfully'
    });
    
  } catch (error) {
    console.error('Error in /api/ml/dynamic-pricing:', error.message);
    next(error);
  }
});

/**
 * @route GET /api/ml/insights
 * @description Get ML insights and analytics
 * @access Public
 * @query {string} [district='Kampala'] - District to analyze
 * @query {string} [period='24h'] - Time period for analysis
 */
router.get('/insights', async (req, res, next) => {
  try {
    const { district = 'Kampala', period = '24h' } = req.query;
    
    // Get traffic data for analysis
    const { db } = require('../services/supabase');
    const trafficData = await db.getTrafficData({ district });
    
    // Generate ML insights
    const insights = {
      trafficPattern: mlService._analyzeTrafficPattern(trafficData),
      predictions: {
        peakHours: ['07:00-09:00', '17:00-19:00'],
        averageCongestion: trafficData.reduce((sum, t) => sum + (t.congestion_level || 0), 0) / Math.max(trafficData.length, 1),
        incidentTrends: {
          accidents: trafficData.filter(t => t.incident_type === 'accident').length,
          construction: trafficData.filter(t => t.incident_type === 'construction').length,
          congestion: trafficData.filter(t => t.incident_type === 'general_congestion').length
        }
      },
      recommendations: {
        optimalDepartureTimes: ['06:30-07:00', '09:30-10:00', '14:00-15:00'],
        avoidTimes: ['07:30-08:30', '17:30-18:30'],
        alternativeRoutes: ['Scenic routes via secondary roads', 'Express routes via highways']
      },
      district: district,
      period: period,
      dataPoints: trafficData.length
    };
    
    res.json({ 
      success: true, 
      data: insights,
      message: 'ML insights generated successfully'
    });
    
  } catch (error) {
    console.error('Error in /api/ml/insights:', error.message);
    next(error);
  }
});

/**
 * @route POST /api/ml/route-comparison
 * @description Compare multiple routes using ML analysis
 * @access Public
 * @body {object} origin - { lat, lng }
 * @body {object} destination - { lat, lng }
 * @body {array} vehicleTypes - Array of vehicle types to compare
 * @body {object} [preferences] - Route preferences
 */
router.post('/route-comparison', async (req, res, next) => {
  try {
    const { origin, destination, vehicleTypes = ['boda_boda', 'tukutuku'], preferences } = req.body;
    
    if (!origin || !destination) {
      return res.status(400).json({ 
        success: false, 
        message: 'Origin and destination are required.' 
      });
    }
    
    const comparisons = [];
    
    // Compare routes for each vehicle type
    for (const vehicleType of vehicleTypes) {
      try {
        const optimizedRoute = await mlService.optimizeRoute(
          origin, 
          destination, 
          vehicleType, 
          preferences || {}
        );
        
        const pricing = await mlService.calculateDynamicPricing(
          optimizedRoute.route, 
          vehicleType
        );
        
        comparisons.push({
          vehicleType: vehicleType,
          route: optimizedRoute.route,
          pricing: pricing,
          mlInsights: optimizedRoute.mlInsights,
          score: this._calculateRouteScore(optimizedRoute, pricing)
        });
      } catch (error) {
        console.error(`Error comparing route for ${vehicleType}:`, error.message);
        comparisons.push({
          vehicleType: vehicleType,
          error: error.message
        });
      }
    }
    
    // Sort by score (best first)
    comparisons.sort((a, b) => (b.score || 0) - (a.score || 0));
    
    res.json({ 
      success: true, 
      data: {
        comparisons: comparisons,
        bestOption: comparisons[0],
        summary: {
          totalOptions: comparisons.length,
          averagePrice: comparisons.reduce((sum, c) => sum + (c.pricing?.totalFare || 0), 0) / comparisons.length,
          averageDuration: comparisons.reduce((sum, c) => sum + (c.route?.duration || 0), 0) / comparisons.length
        }
      },
      message: 'Route comparison completed using ML analysis'
    });
    
  } catch (error) {
    console.error('Error in /api/ml/route-comparison:', error.message);
    next(error);
  }
});

// Helper function to calculate route score
function _calculateRouteScore(route, pricing) {
  const durationScore = Math.max(0, 100 - (route.route.duration / 60)); // Penalty for longer duration
  const priceScore = Math.max(0, 100 - (pricing.totalFare / 1000)); // Penalty for higher price
  const trafficScore = route.mlInsights?.trafficPattern?.severity === 'low' ? 100 : 
                      route.mlInsights?.trafficPattern?.severity === 'medium' ? 70 : 40;
  
  return Math.round((durationScore + priceScore + trafficScore) / 3);
}

module.exports = router;
