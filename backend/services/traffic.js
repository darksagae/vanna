// Traffic Service for Vanna Backend - Advanced Traffic Integration
const { db } = require('./supabase');
const osm = require('./osm');

class TrafficService {
  constructor() {
    this.trafficCache = new Map();
    this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
    this.congestionThresholds = {
      low: 0.3,
      medium: 0.6,
      high: 0.8,
      critical: 0.9
    };
  }

  // Get real-time traffic data from database
  async getTrafficData(filters = {}) {
    try {
      const cacheKey = JSON.stringify(filters);
      const cached = this.trafficCache.get(cacheKey);
      
      if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
        return cached.data;
      }

      const trafficData = await db.getTrafficData(filters);
      
      // Cache the result
      this.trafficCache.set(cacheKey, {
        data: trafficData,
        timestamp: Date.now()
      });

      return trafficData;
    } catch (error) {
      console.error('Error fetching traffic data:', error);
      return [];
    }
  }

  // Analyze traffic impact on route segments
  analyzeTrafficImpact(routeGeometry, trafficData) {
    const impact = {
      totalDelay: 0,
      congestedSegments: 0,
      averageCongestion: 0,
      trafficAlerts: [],
      alternativeRoutes: []
    };

    if (!trafficData || trafficData.length === 0) {
      return impact;
    }

    // Calculate congestion along route
    let totalCongestion = 0;
    let segmentCount = 0;

    trafficData.forEach(traffic => {
      if (this.isTrafficNearRoute(routeGeometry, traffic)) {
        const congestion = traffic.congestion_level || 0;
        totalCongestion += congestion;
        segmentCount++;

        // Calculate delay based on congestion level
        const delay = this.calculateDelay(congestion, traffic.delay_minutes);
        impact.totalDelay += delay;

        if (congestion > this.congestionThresholds.medium) {
          impact.congestedSegments++;
          impact.trafficAlerts.push({
            type: this.getCongestionType(congestion),
            message: traffic.message || 'Traffic congestion detected',
            location: traffic.road_name || 'Unknown road',
            severity: this.getSeverity(congestion),
            delay: delay,
            alternative: this.suggestAlternative(traffic)
          });
        }
      }
    });

    if (segmentCount > 0) {
      impact.averageCongestion = totalCongestion / segmentCount;
    }

    return impact;
  }

  // Check if traffic incident is near the route
  isTrafficNearRoute(routeGeometry, traffic) {
    // Simplified proximity check - in production, use proper geometric calculations
    const routeCoords = routeGeometry.coordinates || [];
    if (routeCoords.length === 0) return false;

    // For now, assume traffic affects the route if it's in the same general area
    // In production, use PostGIS ST_DWithin or similar spatial functions
    return true; // Simplified for demo
  }

  // Calculate delay based on congestion level
  calculateDelay(congestionLevel, reportedDelay = 0) {
    if (reportedDelay > 0) {
      return reportedDelay;
    }

    // Estimate delay based on congestion level
    const baseDelay = 2; // 2 minutes base delay
    const congestionMultiplier = congestionLevel * 10; // Up to 10 minutes additional
    
    return Math.round(baseDelay + congestionMultiplier);
  }

  // Get congestion type based on level
  getCongestionType(congestionLevel) {
    if (congestionLevel >= this.congestionThresholds.critical) {
      return 'critical';
    } else if (congestionLevel >= this.congestionThresholds.high) {
      return 'heavy';
    } else if (congestionLevel >= this.congestionThresholds.medium) {
      return 'moderate';
    } else {
      return 'light';
    }
  }

  // Get severity level
  getSeverity(congestionLevel) {
    if (congestionLevel >= this.congestionThresholds.critical) {
      return 'critical';
    } else if (congestionLevel >= this.congestionThresholds.high) {
      return 'high';
    } else if (congestionLevel >= this.congestionThresholds.medium) {
      return 'medium';
    } else {
      return 'low';
    }
  }

  // Suggest alternative route
  suggestAlternative(traffic) {
    const alternatives = {
      'accident': 'Use parallel roads or detour routes',
      'construction': 'Follow construction detour signs',
      'police_check': 'Expect delays, no alternative available',
      'weather': 'Drive carefully, consider postponing trip',
      'general_congestion': 'Try alternative routes or wait for traffic to clear'
    };

    return alternatives[traffic.incident_type] || 'Consider alternative routes';
  }

  // Get traffic-aware route with alternatives
  async getTrafficAwareRoute(origin, destination, options = {}) {
    try {
      // Get base route from OSM
      const baseRoute = await osm.calculateRoute(origin, destination, options);
      
      // Get traffic data for the area
      const trafficData = await this.getTrafficData({
        district: options.district || 'Kampala'
      });

      // Analyze traffic impact
      const trafficImpact = this.analyzeTrafficImpact(baseRoute.geometry, trafficData);

      // Calculate alternative routes if heavy traffic
      let alternatives = [];
      if (trafficImpact.congestedSegments > 0) {
        alternatives = await this.calculateAlternatives(origin, destination, trafficData);
      }

      // Adjust route based on traffic
      const adjustedRoute = {
        ...baseRoute,
        summary: {
          ...baseRoute.summary,
          totalDuration: baseRoute.summary.totalDuration + trafficImpact.totalDelay,
          trafficDelay: trafficImpact.totalDelay,
          congestedSegments: trafficImpact.congestedSegments,
          averageCongestion: trafficImpact.averageCongestion
        },
        traffic: {
          hasTraffic: trafficData.length > 0,
          impact: trafficImpact,
          alerts: trafficImpact.trafficAlerts,
          alternatives: alternatives
        }
      };

      return adjustedRoute;
    } catch (error) {
      console.error('Error calculating traffic-aware route:', error);
      throw error;
    }
  }

  // Calculate alternative routes to avoid traffic
  async calculateAlternatives(origin, destination, trafficData) {
    const alternatives = [];
    
    try {
      // Get route with alternatives enabled
      const routeWithAlternatives = await osm.calculateRoute(origin, destination, {
        alternatives: true
      });

      // For each alternative, check traffic impact
      for (let i = 0; i < Math.min(3, routeWithAlternatives.routes?.length || 1); i++) {
        const altRoute = routeWithAlternatives.routes[i];
        const trafficImpact = this.analyzeTrafficImpact(altRoute.geometry, trafficData);
        
        alternatives.push({
          route: altRoute,
          trafficImpact: trafficImpact,
          recommendation: this.getRouteRecommendation(trafficImpact)
        });
      }
    } catch (error) {
      console.error('Error calculating alternatives:', error);
    }

    return alternatives;
  }

  // Get route recommendation based on traffic impact
  getRouteRecommendation(trafficImpact) {
    if (trafficImpact.totalDelay === 0) {
      return 'recommended';
    } else if (trafficImpact.totalDelay < 5) {
      return 'good';
    } else if (trafficImpact.totalDelay < 10) {
      return 'moderate';
    } else {
      return 'avoid';
    }
  }

  // Report traffic incident
  async reportTrafficIncident(incidentData) {
    try {
      const trafficReport = {
        road_segment: incidentData.roadSegment,
        road_name: incidentData.roadName,
        congestion_level: incidentData.congestionLevel,
        source: 'user_report',
        reported_by: incidentData.reportedBy,
        message: incidentData.message,
        incident_type: incidentData.incidentType,
        severity: incidentData.severity,
        district: incidentData.district,
        confidence_score: 0.8 // User reports have high confidence
      };

      const result = await db.createTrafficReport(trafficReport);
      
      // Clear cache to ensure fresh data
      this.trafficCache.clear();
      
      return result;
    } catch (error) {
      console.error('Error reporting traffic incident:', error);
      throw error;
    }
  }

  // Get traffic predictions for route
  async getTrafficPredictions(routeGeometry, timeOfDay = 'current') {
    try {
      // This would integrate with ML models in production
      // For now, return mock predictions based on historical patterns
      
      const predictions = {
        current: {
          congestion: 0.3,
          delay: 2,
          confidence: 0.8
        },
        '1hour': {
          congestion: 0.5,
          delay: 5,
          confidence: 0.6
        },
        '2hour': {
          congestion: 0.4,
          delay: 3,
          confidence: 0.5
        }
      };

      return predictions[timeOfDay] || predictions.current;
    } catch (error) {
      console.error('Error getting traffic predictions:', error);
      return { congestion: 0.3, delay: 2, confidence: 0.5 };
    }
  }

  // Update traffic data from external sources
  async updateTrafficFromExternalSources() {
    try {
      // This would integrate with KCCA, Google Traffic, or other sources
      // For now, simulate periodic updates
      
      const externalTrafficData = [
        {
          road_segment: [{ lat: 0.3476, lng: 32.5825 }, { lat: 0.3477, lng: 32.5826 }],
          road_name: 'Kampala Road',
          congestion_level: 0.7,
          source: 'kcca',
          incident_type: 'general_congestion',
          severity: 'high',
          district: 'Kampala',
          message: 'Heavy traffic on Kampala Road due to peak hours'
        }
      ];

      for (const traffic of externalTrafficData) {
        await db.createTrafficReport(traffic);
      }

      // Clear cache
      this.trafficCache.clear();
      
      console.log('Updated traffic data from external sources');
    } catch (error) {
      console.error('Error updating traffic from external sources:', error);
    }
  }

  // Get traffic statistics for analytics
  async getTrafficStatistics(district = 'Kampala', period = '24h') {
    try {
      const trafficData = await this.getTrafficData({ district });
      
      const stats = {
        totalIncidents: trafficData.length,
        averageCongestion: 0,
        peakHours: [],
        incidentTypes: {},
        severityDistribution: {},
        district: district,
        period: period
      };

      if (trafficData.length > 0) {
        let totalCongestion = 0;
        
        trafficData.forEach(incident => {
          totalCongestion += incident.congestion_level || 0;
          
          // Count incident types
          const type = incident.incident_type || 'unknown';
          stats.incidentTypes[type] = (stats.incidentTypes[type] || 0) + 1;
          
          // Count severity levels
          const severity = incident.severity || 'unknown';
          stats.severityDistribution[severity] = (stats.severityDistribution[severity] || 0) + 1;
        });

        stats.averageCongestion = totalCongestion / trafficData.length;
      }

      return stats;
    } catch (error) {
      console.error('Error getting traffic statistics:', error);
      return null;
    }
  }
}

module.exports = new TrafficService();

