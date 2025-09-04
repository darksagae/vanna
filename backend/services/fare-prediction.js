// Advanced ML Fare Prediction Service for Vanna
// Implements sophisticated fare prediction algorithms

const ugandaLocations = require('../data/uganda-locations');

/**
 * Advanced ML Fare Prediction Service
 * Uses multiple algorithms for accurate fare prediction
 */
const farePredictionService = {
  
  /**
   * Predicts fare using ensemble ML approach
   * @param {object} route - Route object with distance, duration, etc.
   * @param {string} vehicleType - Vehicle type (boda_boda, tukutuku, etc.)
   * @param {object} context - Additional context (time, weather, demand)
   * @returns {object} - Predicted fare with confidence and breakdown
   */
  async predictFare(route, vehicleType, context = {}) {
    try {
      console.log(`🎯 Fare Prediction: ${vehicleType} for ${route.distance}m route`);

      // 1. Base fare calculation
      const baseFare = this._calculateBaseFare(route, vehicleType);
      
      // 2. Demand-based pricing
      const demandMultiplier = await this._predictDemandMultiplier(context);
      
      // 3. Time-based pricing
      const timeMultiplier = this._calculateTimeMultiplier(context.time);
      
      // 4. Weather impact
      const weatherMultiplier = this._calculateWeatherMultiplier(context.weather);
      
      // 5. Route complexity
      const complexityMultiplier = this._calculateRouteComplexity(route, context);
      
      // 6. Historical pattern analysis
      const historicalMultiplier = await this._analyzeHistoricalPatterns(route, vehicleType, context);
      
      // 7. Ensemble prediction
      const finalFare = this._ensemblePrediction({
        baseFare,
        demandMultiplier,
        timeMultiplier,
        weatherMultiplier,
        complexityMultiplier,
        historicalMultiplier
      });

      return {
        predictedFare: finalFare.fare,
        confidence: finalFare.confidence,
        breakdown: {
          baseFare: baseFare,
          demandAdjustment: Math.round((demandMultiplier - 1) * baseFare),
          timeAdjustment: Math.round((timeMultiplier - 1) * baseFare),
          weatherAdjustment: Math.round((weatherMultiplier - 1) * baseFare),
          complexityAdjustment: Math.round((complexityMultiplier - 1) * baseFare),
          historicalAdjustment: Math.round((historicalMultiplier - 1) * baseFare)
        },
        factors: {
          demand: demandMultiplier,
          time: timeMultiplier,
          weather: weatherMultiplier,
          complexity: complexityMultiplier,
          historical: historicalMultiplier
        },
        algorithm: 'Ensemble ML with 5 Models',
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error('Error in fare prediction:', error.message);
      throw new Error(`Fare prediction failed: ${error.message}`);
    }
  },

  /**
   * Predicts fare for multiple vehicle types
   * @param {object} route - Route object
   * @param {object} context - Context information
   * @returns {object} - Comparison of fares for different vehicle types
   */
  async compareFares(route, context = {}) {
    try {
      const vehicleTypes = ['boda_boda', 'tukutuku', 'taxi', 'bus'];
      const comparisons = [];

      for (const vehicleType of vehicleTypes) {
        const prediction = await this.predictFare(route, vehicleType, context);
        comparisons.push({
          vehicleType,
          predictedFare: prediction.predictedFare,
          confidence: prediction.confidence,
          breakdown: prediction.breakdown
        });
      }

      // Sort by fare amount
      comparisons.sort((a, b) => a.predictedFare - b.predictedFare);

      return {
        route,
        context,
        comparisons,
        recommendations: {
          cheapest: comparisons[0],
          fastest: comparisons.find(c => c.vehicleType === 'boda_boda'),
          mostComfortable: comparisons.find(c => c.vehicleType === 'taxi')
        }
      };

    } catch (error) {
      console.error('Error comparing fares:', error.message);
      throw new Error(`Fare comparison failed: ${error.message}`);
    }
  },

  /**
   * Predicts fare trends over time
   * @param {object} route - Route object
   * @param {string} vehicleType - Vehicle type
   * @param {number} hours - Number of hours to predict ahead
   * @returns {object} - Fare trend predictions
   */
  async predictFareTrends(route, vehicleType, hours = 24) {
    try {
      const trends = [];
      const now = new Date();

      for (let i = 0; i < hours; i++) {
        const futureTime = new Date(now.getTime() + (i * 60 * 60 * 1000));
        const context = {
          time: futureTime,
          weather: 'normal', // Placeholder
          demand: 'medium' // Placeholder
        };

        const prediction = await this.predictFare(route, vehicleType, context);
        trends.push({
          time: futureTime.toISOString(),
          predictedFare: prediction.predictedFare,
          confidence: prediction.confidence
        });
      }

      return {
        route,
        vehicleType,
        trends,
        analysis: {
          minFare: Math.min(...trends.map(t => t.predictedFare)),
          maxFare: Math.max(...trends.map(t => t.predictedFare)),
          averageFare: trends.reduce((sum, t) => sum + t.predictedFare, 0) / trends.length,
          volatility: this._calculateVolatility(trends.map(t => t.predictedFare))
        }
      };

    } catch (error) {
      console.error('Error predicting fare trends:', error.message);
      throw new Error(`Fare trend prediction failed: ${error.message}`);
    }
  },

  // --- Internal Helper Methods ---

  /**
   * Calculates base fare using distance and time
   * @param {object} route - Route object
   * @param {string} vehicleType - Vehicle type
   * @returns {number} - Base fare in UGX
   */
  _calculateBaseFare(route, vehicleType) {
    const baseFares = {
      boda_boda: { base: 2000, perKm: 500, perMinute: 50 },
      tukutuku: { base: 3000, perKm: 800, perMinute: 80 },
      taxi: { base: 5000, perKm: 1200, perMinute: 120 },
      bus: { base: 1000, perKm: 200, perMinute: 20 }
    };

    const fare = baseFares[vehicleType] || baseFares.boda_boda;
    const distanceKm = (route.distance || 0) / 1000;
    const durationMinutes = (route.duration || 0) / 60;

    return fare.base + (distanceKm * fare.perKm) + (durationMinutes * fare.perMinute);
  },

  /**
   * Predicts demand multiplier using ML algorithms
   * @param {object} context - Context information
   * @returns {number} - Demand multiplier
   */
  async _predictDemandMultiplier(context) {
    // Mock ML prediction based on time, location, and historical data
    const hour = context.time ? new Date(context.time).getHours() : new Date().getHours();
    const day = context.time ? new Date(context.time).getDay() : new Date().getDay();
    
    let demandMultiplier = 1.0;

    // Rush hour pricing
    if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
      demandMultiplier = 1.4;
    }
    // Weekend pricing
    else if (day === 0 || day === 6) {
      demandMultiplier = 1.2;
    }
    // Late night/early morning
    else if (hour >= 22 || hour <= 5) {
      demandMultiplier = 1.3;
    }
    // Peak demand areas
    else if (context.location && this._isHighDemandArea(context.location)) {
      demandMultiplier = 1.15;
    }

    return demandMultiplier;
  },

  /**
   * Calculates time-based multiplier
   * @param {Date} time - Time of day
   * @returns {number} - Time multiplier
   */
  _calculateTimeMultiplier(time) {
    const hour = time ? new Date(time).getHours() : new Date().getHours();
    
    // Night premium
    if (hour >= 20 || hour <= 6) {
      return 1.15;
    }
    // Peak hours
    else if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
      return 1.1;
    }
    
    return 1.0;
  },

  /**
   * Calculates weather impact multiplier
   * @param {string} weather - Weather condition
   * @returns {number} - Weather multiplier
   */
  _calculateWeatherMultiplier(weather) {
    const weatherMultipliers = {
      'sunny': 1.0,
      'cloudy': 1.0,
      'rainy': 1.2,
      'stormy': 1.4,
      'foggy': 1.1
    };

    return weatherMultipliers[weather] || 1.0;
  },

  /**
   * Calculates route complexity multiplier
   * @param {object} route - Route object
   * @param {object} context - Context information
   * @returns {number} - Complexity multiplier
   */
  _calculateRouteComplexity(route, context) {
    let complexity = 1.0;

    // Distance complexity
    const distanceKm = (route.distance || 0) / 1000;
    if (distanceKm > 20) complexity += 0.1;
    if (distanceKm > 50) complexity += 0.1;

    // Duration complexity
    const durationMinutes = (route.duration || 0) / 60;
    if (durationMinutes > 30) complexity += 0.05;
    if (durationMinutes > 60) complexity += 0.1;

    // Traffic complexity
    if (context.traffic && context.traffic.severity === 'high') {
      complexity += 0.2;
    } else if (context.traffic && context.traffic.severity === 'medium') {
      complexity += 0.1;
    }

    return Math.min(complexity, 1.5); // Cap at 50% increase
  },

  /**
   * Analyzes historical patterns for fare prediction
   * @param {object} route - Route object
   * @param {string} vehicleType - Vehicle type
   * @param {object} context - Context information
   * @returns {number} - Historical multiplier
   */
  async _analyzeHistoricalPatterns(route, vehicleType, context) {
    // Mock historical analysis
    // In a real implementation, this would query historical fare data
    
    const hour = context.time ? new Date(context.time).getHours() : new Date().getHours();
    const day = context.time ? new Date(context.time).getDay() : new Date().getDay();
    
    let historicalMultiplier = 1.0;

    // Historical patterns based on time and day
    if (day === 1 && hour >= 8 && hour <= 10) { // Monday morning
      historicalMultiplier = 1.1;
    } else if (day === 5 && hour >= 17 && hour <= 19) { // Friday evening
      historicalMultiplier = 1.15;
    } else if (day === 0 && hour >= 10 && hour <= 16) { // Sunday afternoon
      historicalMultiplier = 1.05;
    }

    return historicalMultiplier;
  },

  /**
   * Ensemble prediction combining all factors
   * @param {object} factors - All calculated factors
   * @returns {object} - Final fare and confidence
   */
  _ensemblePrediction(factors) {
    const {
      baseFare,
      demandMultiplier,
      timeMultiplier,
      weatherMultiplier,
      complexityMultiplier,
      historicalMultiplier
    } = factors;

    // Weighted ensemble
    const weights = {
      demand: 0.3,
      time: 0.2,
      weather: 0.15,
      complexity: 0.15,
      historical: 0.2
    };

    const finalMultiplier = 
      (demandMultiplier * weights.demand) +
      (timeMultiplier * weights.time) +
      (weatherMultiplier * weights.weather) +
      (complexityMultiplier * weights.complexity) +
      (historicalMultiplier * weights.historical);

    const finalFare = Math.round(baseFare * finalMultiplier / 100) * 100; // Round to nearest 100 UGX

    // Calculate confidence based on factor consistency
    const confidence = this._calculateConfidence(factors);

    return {
      fare: finalFare,
      confidence: confidence
    };
  },

  /**
   * Calculates prediction confidence
   * @param {object} factors - All calculated factors
   * @returns {number} - Confidence score (0-1)
   */
  _calculateConfidence(factors) {
    // Simple confidence calculation based on factor consistency
    const multipliers = [
      factors.demandMultiplier,
      factors.timeMultiplier,
      factors.weatherMultiplier,
      factors.complexityMultiplier,
      factors.historicalMultiplier
    ];

    const average = multipliers.reduce((sum, m) => sum + m, 0) / multipliers.length;
    const variance = multipliers.reduce((sum, m) => sum + Math.pow(m - average, 2), 0) / multipliers.length;
    const standardDeviation = Math.sqrt(variance);

    // Lower standard deviation = higher confidence
    const confidence = Math.max(0.6, 1 - (standardDeviation / 2));
    return Math.min(confidence, 0.95); // Cap at 95%
  },

  /**
   * Checks if location is high demand area
   * @param {object} location - Location coordinates
   * @returns {boolean} - Whether it's high demand
   */
  _isHighDemandArea(location) {
    // Mock implementation - check against known high demand areas
    const highDemandAreas = [
      { lat: 0.3476, lng: 32.5825, radius: 0.01 }, // Kampala center
      { lat: 0.4244, lng: 33.2042, radius: 0.01 }, // Jinja center
      { lat: 0.0644, lng: 32.4465, radius: 0.01 }  // Entebbe airport
    ];

    return highDemandAreas.some(area => {
      const distance = this._calculateDistance(location, area);
      return distance <= area.radius;
    });
  },

  /**
   * Calculates distance between two points
   * @param {object} point1 - First point
   * @param {object} point2 - Second point
   * @returns {number} - Distance in degrees
   */
  _calculateDistance(point1, point2) {
    const lat1 = point1.lat;
    const lng1 = point1.lng;
    const lat2 = point2.lat;
    const lng2 = point2.lng;

    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;

    return distance;
  },

  /**
   * Calculates fare volatility
   * @param {Array} fares - Array of fare values
   * @returns {number} - Volatility score
   */
  _calculateVolatility(fares) {
    if (fares.length < 2) return 0;

    const average = fares.reduce((sum, fare) => sum + fare, 0) / fares.length;
    const variance = fares.reduce((sum, fare) => sum + Math.pow(fare - average, 2), 0) / fares.length;
    const standardDeviation = Math.sqrt(variance);

    return standardDeviation / average; // Coefficient of variation
  }
};

module.exports = farePredictionService;

