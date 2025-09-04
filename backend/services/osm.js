// OpenStreetMap Service for Vanna Backend
const axios = require('axios');
const config = require('../config');

class OSMService {
  constructor() {
    this.osrmBaseUrl = config.osm.osrmBaseUrl;
    this.nominatimBaseUrl = config.osm.nominatimBaseUrl;
    this.userAgent = config.osm.userAgent;
  }

  // Geocoding: Convert address to coordinates
  async geocodeAddress(address, country = 'Uganda') {
    try {
      const response = await axios.get(`${this.nominatimBaseUrl}/search`, {
        params: {
          q: `${address}, ${country}`,
          format: 'json',
          limit: 1,
          addressdetails: 1,
          countrycodes: 'ug'
        },
        headers: {
          'User-Agent': this.userAgent
        },
        timeout: 10000
      });

      if (response.data && response.data.length > 0) {
        const result = response.data[0];
        return {
          lat: parseFloat(result.lat),
          lng: parseFloat(result.lon),
          address: result.display_name,
          district: this.extractDistrict(result.address),
          confidence: parseFloat(result.importance) || 0.5
        };
      }
      
      throw new Error('Address not found');
    } catch (error) {
      console.error('Geocoding error:', error.message);
      throw new Error(`Failed to geocode address: ${error.message}`);
    }
  }

  // Reverse Geocoding: Convert coordinates to address
  async reverseGeocode(lat, lng) {
    try {
      const response = await axios.get(`${this.nominatimBaseUrl}/reverse`, {
        params: {
          lat: lat,
          lon: lng,
          format: 'json',
          addressdetails: 1,
          zoom: 18
        },
        headers: {
          'User-Agent': this.userAgent
        },
        timeout: 10000
      });

      if (response.data && response.data.address) {
        const address = response.data.address;
        return {
          lat: parseFloat(lat),
          lng: parseFloat(lng),
          address: response.data.display_name,
          district: address.city || address.town || address.village || 'Unknown',
          subcounty: address.suburb || address.neighbourhood || 'Unknown',
          road: address.road || 'Unknown Road'
        };
      }
      
      throw new Error('Location not found');
    } catch (error) {
      console.error('Reverse geocoding error:', error.message);
      throw new Error(`Failed to reverse geocode: ${error.message}`);
    }
  }

  // Route Calculation using OSRM
  async calculateRoute(origin, destination, options = {}) {
    try {
      const coordinates = `${origin.lng},${origin.lat};${destination.lng},${destination.lat}`;
      const response = await axios.get(`${this.osrmBaseUrl}/route/v1/driving/${coordinates}`, {
        params: {
          overview: 'full',
          geometries: 'geojson',
          steps: 'true',
          annotations: 'true',
          alternatives: options.alternatives || false,
          continue_straight: options.continueStraight !== false
        },
        timeout: 15000
      });

      if (response.data && response.data.routes && response.data.routes.length > 0) {
        const route = response.data.routes[0];
        return {
          distance: route.distance, // meters
          duration: route.duration, // seconds
          geometry: route.geometry,
          steps: route.legs[0].steps,
          summary: {
            totalDistance: Math.round(route.distance / 1000 * 100) / 100, // km
            totalDuration: Math.round(route.duration / 60), // minutes
            averageSpeed: Math.round((route.distance / route.duration) * 3.6) // km/h
          }
        };
      }
      
      throw new Error('No route found');
    } catch (error) {
      console.error('Route calculation error:', error.message);
      throw new Error(`Failed to calculate route: ${error.message}`);
    }
  }

  // Find nearby drivers
  async findNearbyDrivers(location, radius = 5000, vehicleType = null) {
    try {
      // This would typically use your database to find drivers within radius
      // For now, we'll return a mock response
      const nearbyDrivers = [
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          name: 'John Mukasa',
          vehicleType: 'boda_boda',
          rating: 4.5,
          distance: 1200, // meters
          estimatedArrival: 5 // minutes
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          name: 'Mary Nakato',
          vehicleType: 'tukutuku',
          rating: 4.2,
          distance: 800,
          estimatedArrival: 3
        }
      ];

      return nearbyDrivers.filter(driver => 
        !vehicleType || driver.vehicleType === vehicleType
      );
    } catch (error) {
      console.error('Find nearby drivers error:', error.message);
      throw new Error(`Failed to find nearby drivers: ${error.message}`);
    }
  }

  // Calculate fare based on distance and time
  calculateFare(distance, duration, vehicleType = 'boda_boda', surgeMultiplier = 1.0) {
    const baseFares = {
      boda_boda: {
        base: 2000, // UGX
        perKm: 800,
        perMinute: 100
      },
      tukutuku: {
        base: 3000,
        perKm: 1000,
        perMinute: 150
      },
      taxi: {
        base: 5000,
        perKm: 1500,
        perMinute: 200
      },
      bus: {
        base: 1000,
        perKm: 300,
        perMinute: 50
      }
    };

    const fare = baseFares[vehicleType] || baseFares.boda_boda;
    const distanceKm = distance / 1000;
    const durationMinutes = duration / 60;

    const totalFare = Math.round(
      (fare.base + (distanceKm * fare.perKm) + (durationMinutes * fare.perMinute)) * surgeMultiplier
    );

    return {
      baseFare: fare.base,
      distanceFare: Math.round(distanceKm * fare.perKm),
      timeFare: Math.round(durationMinutes * fare.perMinute),
      totalFare: totalFare,
      breakdown: {
        distance: `${distanceKm.toFixed(2)} km`,
        duration: `${Math.round(durationMinutes)} min`,
        vehicleType: vehicleType,
        surgeMultiplier: surgeMultiplier
      }
    };
  }

  // Extract district from Nominatim address
  extractDistrict(address) {
    if (!address) return 'Unknown';
    
    const district = address.city || address.town || address.village || 
                    address.county || address.state || 'Unknown';
    
    // Map common variations to standard district names
    const districtMap = {
      'kampala': 'Kampala',
      'wakiso': 'Wakiso',
      'mukono': 'Mukono',
      'jinja': 'Jinja',
      'masaka': 'Masaka',
      'mbarara': 'Mbarara'
    };
    
    return districtMap[district.toLowerCase()] || district;
  }

  // Validate coordinates are within Uganda
  isWithinUganda(lat, lng) {
    // Uganda bounding box
    const minLat = -1.5;
    const maxLat = 4.5;
    const minLng = 29.5;
    const maxLng = 35.0;
    
    return lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;
  }

  // Get traffic-aware route (combines OSM with your traffic data)
  async getTrafficAwareRoute(origin, destination, trafficData = []) {
    try {
      // First, get the basic route
      const route = await this.calculateRoute(origin, destination);
      
      // If no traffic data, return basic route
      if (!trafficData || trafficData.length === 0) {
        return route;
      }

      // Calculate traffic impact
      let totalDelay = 0;
      let congestedSegments = 0;

      // This is a simplified traffic impact calculation
      // In a real implementation, you'd analyze route segments against traffic data
      trafficData.forEach(traffic => {
        if (traffic.congestion_level > 0.7) {
          totalDelay += traffic.delay_minutes || 5;
          congestedSegments++;
        }
      });

      // Adjust route based on traffic
      const adjustedRoute = {
        ...route,
        summary: {
          ...route.summary,
          totalDuration: route.summary.totalDuration + totalDelay,
          trafficDelay: totalDelay,
          congestedSegments: congestedSegments
        }
      };

      return adjustedRoute;
    } catch (error) {
      console.error('Traffic-aware route error:', error.message);
      throw new Error(`Failed to calculate traffic-aware route: ${error.message}`);
    }
  }
}

module.exports = new OSMService();

