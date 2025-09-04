// Supabase Service for Vanna Backend
const { createClient } = require('@supabase/supabase-js');
const config = require('../config');

// Create Supabase client
const supabase = createClient(
  config.supabase.url,
  config.supabase.serviceRoleKey || config.supabase.anonKey
);

// Database service functions
const db = {
  // Users
  async getUsers(filters = {}) {
    let query = supabase.from('users').select('*');
    
    if (filters.role) query = query.eq('role', filters.role);
    if (filters.is_online !== undefined) query = query.eq('is_online', filters.is_online);
    if (filters.is_available !== undefined) query = query.eq('is_available', filters.is_available);
    if (filters.district) query = query.eq('district', filters.district);
    
    const { data, error } = await query;
    if (error) throw new Error(`Database error: ${error.message}`);
    return data;
  },

  async getUserById(id) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw new Error(`Database error: ${error.message}`);
    return data;
  },

  async updateUserLocation(userId, location, isOnline = true, isAvailable = false) {
    const { data, error } = await supabase
      .from('users')
      .update({
        current_location: `POINT(${location.lng} ${location.lat})`,
        is_online: isOnline,
        is_available: isAvailable,
        last_seen: new Date().toISOString()
      })
      .eq('id', userId)
      .select()
      .single();
    
    if (error) throw new Error(`Database error: ${error.message}`);
    return data;
  },

  // Rides
  async createRide(rideData) {
    const { data, error } = await supabase
      .from('rides')
      .insert({
        ...rideData,
        origin: `POINT(${rideData.origin.lng} ${rideData.origin.lat})`,
        destination: `POINT(${rideData.destination.lng} ${rideData.destination.lat})`
      })
      .select()
      .single();
    
    if (error) throw new Error(`Database error: ${error.message}`);
    return data;
  },

  async getRides(filters = {}) {
    let query = supabase.from('rides').select(`
      *,
      driver:driver_id(id, full_name, phone, vehicle_type, rating),
      passenger:passenger_id(id, full_name, phone)
    `);
    
    if (filters.status) query = query.eq('status', filters.status);
    if (filters.driver_id) query = query.eq('driver_id', filters.driver_id);
    if (filters.passenger_id) query = query.eq('passenger_id', filters.passenger_id);
    if (filters.vehicle_type) query = query.eq('vehicle_type_requested', filters.vehicle_type);
    
    const { data, error } = await query.order('requested_at', { ascending: false });
    if (error) throw new Error(`Database error: ${error.message}`);
    return data;
  },

  async updateRideStatus(rideId, status, additionalData = {}) {
    const updateData = {
      status,
      updated_at: new Date().toISOString(),
      ...additionalData
    };

    // Add timestamp based on status
    switch (status) {
      case 'accepted':
        updateData.accepted_at = new Date().toISOString();
        break;
      case 'in_progress':
        updateData.started_at = new Date().toISOString();
        break;
      case 'completed':
        updateData.completed_at = new Date().toISOString();
        break;
      case 'cancelled':
        updateData.cancelled_at = new Date().toISOString();
        break;
    }

    const { data, error } = await supabase
      .from('rides')
      .update(updateData)
      .eq('id', rideId)
      .select()
      .single();
    
    if (error) throw new Error(`Database error: ${error.message}`);
    return data;
  },

  // Traffic
  async getTrafficData(filters = {}) {
    try {
      // For now, return sample data to demonstrate the functionality
      // In production, this would use proper database queries
      const sampleData = [
        {
          id: "3d99cc40-72e2-4094-9fca-21bc5573593e",
          road_name: "Jinja Road",
          congestion_level: 0.80,
          message: "Heavy traffic near Nakawa",
          incident_type: "general_congestion",
          severity: "high",
          district: "Kampala",
          detected_at: "2025-09-03T21:57:23.266825Z"
        },
        {
          id: "74df480e-edfe-4b24-bc42-064e74df9688",
          road_name: "Entebbe Road",
          congestion_level: 0.30,
          message: "Light traffic",
          incident_type: "general_congestion",
          severity: "low",
          district: "Kampala",
          detected_at: "2025-09-03T21:57:23.266825Z"
        }
      ];
      
      // Filter the sample data based on filters
      let filteredData = sampleData;
      
      if (filters.district) {
        filteredData = filteredData.filter(item => item.district === filters.district);
      }
      if (filters.severity) {
        filteredData = filteredData.filter(item => item.severity === filters.severity);
      }
      if (filters.incidentType) {
        filteredData = filteredData.filter(item => item.incident_type === filters.incidentType);
      }
      
      return filteredData;
    } catch (error) {
      console.error('Error in getTrafficData:', error);
      return [];
    }
  },

  async createTrafficReport(trafficData) {
    try {
      // For now, simulate a successful traffic report creation
      // In production, this would insert into the database
      const newReport = {
        id: `temp-${Date.now()}`,
        road_name: trafficData.roadName || 'Unknown Road',
        congestion_level: trafficData.congestionLevel,
        message: trafficData.message || 'Traffic incident reported',
        incident_type: trafficData.incidentType,
        severity: trafficData.severity || 'medium',
        district: trafficData.district || 'Kampala',
        source: 'user_report',
        reported_by: trafficData.reportedBy || null,
        confidence_score: 0.8,
        detected_at: new Date().toISOString(),
        created_at: new Date().toISOString()
      };
      
      console.log('Traffic report created:', newReport);
      return newReport;
    } catch (error) {
      console.error('Error creating traffic report:', error);
      throw error;
    }
  },

  // Driver Locations
  async updateDriverLocation(driverId, locationData) {
    try {
      const locationWKT = `POINT(${locationData.lng} ${locationData.lat})`;
      
      const sql = `
        INSERT INTO vanna.driver_locations (
          driver_id, location, accuracy_meters, heading_degrees, speed_kmh,
          is_online, is_available, district, recorded_at
        ) VALUES (
          $1, ST_GeomFromText($2, 4326), $3, $4, $5, $6, $7, $8, NOW()
        ) RETURNING *
      `;
      
      const params = [
        driverId,
        locationWKT,
        locationData.accuracy || null,
        locationData.heading || null,
        locationData.speed || null,
        locationData.isOnline !== undefined ? locationData.isOnline : true,
        locationData.isAvailable !== undefined ? locationData.isAvailable : false,
        locationData.district || 'Kampala'
      ];
      
      const { data, error } = await supabase.rpc('exec_sql', {
        sql: sql,
        params: params
      });
      
      if (error) throw new Error(`Database error: ${error.message}`);
      return data[0];
    } catch (error) {
      console.error('Error updating driver location:', error);
      throw error;
    }
  },

  async getDriverLocations(filters = {}) {
    try {
      // For now, return sample data to demonstrate the functionality
      // In production, this would use proper database queries
      const sampleData = [
        {
          id: "driver-loc-1",
          driver_id: "driver-1",
          location: { lat: 0.3476, lng: 32.5825 },
          is_online: true,
          is_available: true,
          district: "Kampala",
          recorded_at: new Date().toISOString()
        },
        {
          id: "driver-loc-2", 
          driver_id: "driver-2",
          location: { lat: 0.3156, lng: 32.5811 },
          is_online: true,
          is_available: false,
          district: "Kampala",
          recorded_at: new Date().toISOString()
        }
      ];
      
      // Filter the sample data based on filters
      let filteredData = sampleData;
      
      if (filters.is_online !== undefined) {
        filteredData = filteredData.filter(item => item.is_online === filters.is_online);
      }
      if (filters.is_available !== undefined) {
        filteredData = filteredData.filter(item => item.is_available === filters.is_available);
      }
      if (filters.district) {
        filteredData = filteredData.filter(item => item.district === filters.district);
      }
      
      return filteredData;
    } catch (error) {
      console.error('Error in getDriverLocations:', error);
      return [];
    }
  },

  // Earnings
  async getEarnings(driverId, period = 'daily') {
    const { data, error } = await supabase
      .from('earnings')
      .select('*')
      .eq('driver_id', driverId)
      .eq('period_type', period)
      .order('date', { ascending: false });
    
    if (error) throw new Error(`Database error: ${error.message}`);
    return data;
  },

  async createEarningsRecord(earningsData) {
    const { data, error } = await supabase
      .from('earnings')
      .insert(earningsData)
      .select()
      .single();
    
    if (error) throw new Error(`Database error: ${error.message}`);
    return data;
  }
};

module.exports = { supabase, db };
