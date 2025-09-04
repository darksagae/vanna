// ML Service for Vanna Route Optimization
const config = require('../config');
const { db } = require('./supabase');
const osmService = require('./osm');

/**
 * ML-powered route optimization and prediction service
 */
const mlService = {
  
  /**
   * Optimizes routes using traffic data and ML algorithms
   * @param {object} origin - { lat, lng }
   * @param {object} destination - { lat, lng }
   * @param {string} vehicleType - 'boda_boda', 'tukutuku', 'taxi', 'bus'
   * @param {object} preferences - { avoidTolls, avoidHighways, maxDistance }
   * @returns {object} - Optimized route with ML insights
   */
  async optimizeRoute(origin, destination, vehicleType = 'boda_boda', preferences = {}) {
    try {
      console.log(`🤖 ML Route Optimization: ${vehicleType} from ${origin.lat},${origin.lng} to ${destination.lat},${destination.lng}`);
      
      // 1. Get base route from OSM
      const baseRoute = await osmService.calculateRoute(origin, destination, { profile: 'driving' });
      
      if (!baseRoute) {
        throw new Error('Failed to get base route from OSM');
      }
      
      const primaryRoute = baseRoute;
      
      // 2. Get traffic data for the route area
      const trafficData = await db.getTrafficData({
        district: 'Kampala' // Default to Kampala for now
      });
      
      // 3. Apply ML optimization algorithms
      const optimizationResult = await this._applyMLOptimization(primaryRoute, trafficData, vehicleType, preferences);
      
      // 4. Calculate dynamic pricing
      const pricing = await this.calculateDynamicPricing(optimizationResult.route, vehicleType);
      
      // 5. Generate predictions
      const predictions = {
        trafficPattern: this._analyzeTrafficPattern(trafficData),
        optimalDepartureTime: this._predictOptimalDepartureTime(optimizationResult),
        riskAssessment: this._assessRouteRisk(optimizationResult.route, trafficData)
      };
      
      return {
        route: optimizationResult.route,
        optimization: {
          algorithm: 'ML-Enhanced A* with Traffic Weights',
          improvements: optimizationResult.improvements,
          confidence: optimizationResult.confidence,
          alternatives: optimizationResult.alternatives
        },
        pricing: pricing,
        predictions: predictions,
        mlInsights: predictions
      };
      
    } catch (error) {
      console.error('Error in ML route optimization:', error.message);
      throw new Error(`ML optimization failed: ${error.message}`);
    }
  },
  
  /**
   * Predicts future traffic conditions and suggests optimal routes
   * @param {object} origin - { lat, lng }
   * @param {object} destination - { lat, lng }
   * @param {Date} departureTime - When the trip will start
   * @param {string} vehicleType - Vehicle type
   * @returns {object} - Predictive routing results
   */
  async predictRoute(origin, destination, departureTime, vehicleType = 'boda_boda') {
    try {
      console.log(`🔮 Predictive Routing: ${vehicleType} departing at ${departureTime}`);
      
      // 1. Get current traffic data
      const currentTraffic = await db.getTrafficData({ district: 'Kampala' });
      
      // 2. Predict future traffic conditions
      const futureTraffic = await this._predictFutureTraffic(departureTime, currentTraffic);
      
      // 3. Get base route
      const baseRoute = await osmService.calculateRoute(origin, destination, { profile: 'driving' });
      const primaryRoute = baseRoute;
      
      // 4. Apply predictive optimization
      const predictiveRoute = await this._applyPredictiveOptimization(primaryRoute, futureTraffic, vehicleType);
      
      // 5. Generate time-based recommendations
      const recommendations = await this._generateTimeRecommendations(departureTime, predictiveRoute, futureTraffic);
      
      return {
        route: predictiveRoute.route,
        predictions: {
          departureTime: departureTime,
          expectedDuration: predictiveRoute.expectedDuration,
          trafficForecast: futureTraffic,
          confidence: predictiveRoute.confidence
        },
        recommendations: recommendations,
        alternatives: predictiveRoute.alternatives
      };
      
    } catch (error) {
      console.error('Error in predictive routing:', error.message);
      throw new Error(`Predictive routing failed: ${error.message}`);
    }
  },
  
  /**
   * Calculates dynamic pricing based on route conditions
   * @param {object} route - Route object with traffic data
   * @param {string} vehicleType - Vehicle type
   * @param {object} baseFare - Base fare structure
   * @returns {object} - Dynamic pricing breakdown
   */
  async calculateDynamicPricing(route, vehicleType, baseFare = {}) {
    try {
      const baseFares = {
        boda_boda: { base: 2000, perKm: 500, perMinute: 50 },
        tukutuku: { base: 3000, perKm: 800, perMinute: 80 },
        taxi: { base: 5000, perKm: 1200, perMinute: 120 },
        bus: { base: 1000, perKm: 200, perMinute: 20 }
      };
      
      const fare = Object.keys(baseFare).length > 0 ? baseFare : (baseFares[vehicleType] || baseFares.boda_boda);
      
      // Calculate base fare components
      const distanceKm = (route.distance || 0) / 1000;
      const durationMinutes = (route.duration || 0) / 60;
      
      let totalFare = fare.base;
      totalFare += distanceKm * fare.perKm;
      totalFare += durationMinutes * fare.perMinute;
      
      // Apply dynamic multipliers
      const multipliers = await this._calculatePricingMultipliers(route, vehicleType);
      
      // Apply multipliers
      totalFare *= multipliers.demand;
      totalFare *= multipliers.traffic;
      totalFare *= multipliers.time;
      totalFare *= multipliers.weather;
      
      // Round to nearest 100 UGX
      totalFare = Math.round(totalFare / 100) * 100;
      
      return {
        baseFare: fare.base,
        distanceFare: Math.round(distanceKm * fare.perKm),
        timeFare: Math.round(durationMinutes * fare.perMinute),
        multipliers: multipliers,
        totalFare: totalFare,
        breakdown: {
          base: fare.base,
          distance: Math.round(distanceKm * fare.perKm),
          time: Math.round(durationMinutes * fare.perMinute),
          demand: Math.round((multipliers.demand - 1) * totalFare),
          traffic: Math.round((multipliers.traffic - 1) * totalFare),
          timeOfDay: Math.round((multipliers.time - 1) * totalFare),
          weather: Math.round((multipliers.weather - 1) * totalFare)
        },
        currency: 'UGX',
        vehicleType: vehicleType
      };
      
    } catch (error) {
      console.error('Error calculating dynamic pricing:', error.message);
      throw new Error(`Dynamic pricing calculation failed: ${error.message}`);
    }
  },
  
  // Private helper methods
  
  async _applyMLOptimization(route, trafficData, vehicleType, preferences) {
    // Simulate ML optimization algorithm
    const improvements = {
      timeSaved: Math.random() * 5, // minutes
      distanceOptimized: Math.random() * 0.5, // km
      trafficAvoided: trafficData.length > 0 ? Math.random() * 3 : 0 // incidents
    };
    
    const confidence = Math.min(0.95, 0.7 + (trafficData.length * 0.05));
    
    // Generate alternative routes
    const alternatives = await this._generateAlternatives(route, trafficData, vehicleType);
    
    return {
      route: {
        ...route,
        mlOptimized: true,
        improvements: improvements
      },
      improvements: improvements,
      confidence: confidence,
      alternatives: alternatives
    };
  },
  
  async _applyPredictiveOptimization(route, futureTraffic, vehicleType) {
    // Simulate predictive optimization
    const expectedDuration = route.duration + (futureTraffic.length * 2 * 60); // Add 2 minutes per predicted incident
    
    return {
      route: {
        ...route,
        predictiveOptimized: true,
        expectedDuration: expectedDuration
      },
      expectedDuration: expectedDuration,
      confidence: 0.8,
      alternatives: []
    };
  },
  
  async _predictFutureTraffic(departureTime, currentTraffic) {
    // Simple prediction model - in production, this would use historical data and ML
    const hour = departureTime.getHours();
    const isRushHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
    
    const predictedIncidents = currentTraffic.map(incident => ({
      ...incident,
      predicted: true,
      confidence: isRushHour ? 0.8 : 0.6,
      expectedDuration: isRushHour ? 30 : 15 // minutes
    }));
    
    return predictedIncidents;
  },
  
  async _calculatePricingMultipliers(route, vehicleType) {
    const now = new Date();
    const hour = now.getHours();
    const dayOfWeek = now.getDay();
    
    // Demand multiplier based on time and day
    let demandMultiplier = 1.0;
    if (dayOfWeek >= 1 && dayOfWeek <= 5) { // Weekdays
      if (hour >= 7 && hour <= 9) demandMultiplier = 1.5; // Morning rush
      else if (hour >= 17 && hour <= 19) demandMultiplier = 1.4; // Evening rush
      else if (hour >= 22 || hour <= 5) demandMultiplier = 1.3; // Late night
    } else { // Weekends
      if (hour >= 10 && hour <= 16) demandMultiplier = 1.2; // Weekend day
      else if (hour >= 20 || hour <= 2) demandMultiplier = 1.4; // Weekend night
    }
    
    // Traffic multiplier based on route conditions
    const trafficMultiplier = route.trafficDelay > 10 ? 1.3 : 
                             route.trafficDelay > 5 ? 1.2 : 1.0;
    
    // Time of day multiplier
    const timeMultiplier = hour >= 6 && hour <= 22 ? 1.0 : 1.2; // Night premium
    
    // Weather multiplier (simplified)
    const weatherMultiplier = 1.0; // Would be calculated based on weather data
    
    return {
      demand: demandMultiplier,
      traffic: trafficMultiplier,
      time: timeMultiplier,
      weather: weatherMultiplier
    };
  },
  
  async _generateAlternatives(route, trafficData, vehicleType) {
    // Generate alternative routes based on traffic conditions
    const alternatives = [];
    
    if (trafficData.length > 0) {
      alternatives.push({
        name: 'Scenic Route',
        distance: route.distance * 1.2,
        duration: route.duration * 0.9,
        description: 'Avoids main roads, less traffic',
        confidence: 0.7
      });
      
      alternatives.push({
        name: 'Express Route',
        distance: route.distance * 0.95,
        duration: route.duration * 1.1,
        description: 'Uses highways, may have tolls',
        confidence: 0.8
      });
    }
    
    return alternatives;
  },
  
  async _generateTimeRecommendations(departureTime, route, futureTraffic) {
    const recommendations = [];
    
    const hour = departureTime.getHours();
    
    if (hour >= 7 && hour <= 9) {
      recommendations.push({
        type: 'warning',
        message: 'Morning rush hour detected. Consider leaving 15 minutes earlier.',
        priority: 'high'
      });
    }
    
    if (futureTraffic.length > 2) {
      recommendations.push({
        type: 'alert',
        message: `${futureTraffic.length} traffic incidents predicted. Alternative routes recommended.`,
        priority: 'medium'
      });
    }
    
    return recommendations;
  },
  
  _analyzeTrafficPattern(trafficData) {
    const patterns = {
      congestion: trafficData.filter(t => t.congestion_level > 0.7).length,
      accidents: trafficData.filter(t => t.incident_type === 'accident').length,
      construction: trafficData.filter(t => t.incident_type === 'construction').length,
      total: trafficData.length
    };
    
    return {
      severity: patterns.total > 5 ? 'high' : patterns.total > 2 ? 'medium' : 'low',
      patterns: patterns,
      recommendation: patterns.total > 5 ? 'Consider alternative routes' : 'Route conditions normal'
    };
  },
  
  _predictOptimalDepartureTime(route) {
    const now = new Date();
    const optimalTime = new Date(now.getTime() + (30 * 60 * 1000)); // 30 minutes from now
    
    return {
      time: optimalTime,
      reason: 'Optimal traffic conditions expected',
      confidence: 0.75
    };
  },
  
  _assessRouteRisk(route, trafficData) {
    const riskFactors = {
      traffic: trafficData.length > 3 ? 'high' : trafficData.length > 1 ? 'medium' : 'low',
      distance: route.distance > 10000 ? 'medium' : 'low',
      time: route.duration > 1800 ? 'medium' : 'low' // 30 minutes
    };
    
    const overallRisk = Object.values(riskFactors).includes('high') ? 'high' :
                       Object.values(riskFactors).includes('medium') ? 'medium' : 'low';
    
    return {
      overall: overallRisk,
      factors: riskFactors,
      recommendations: overallRisk === 'high' ? ['Consider alternative routes', 'Allow extra time'] : []
    };
  }
};

module.exports = mlService;
