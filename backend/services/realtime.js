// Real-time Service for Vanna Backend - WebSocket and Live Updates
const { Server } = require('socket.io');
const { db } = require('./supabase');
const traffic = require('./traffic');

class RealtimeService {
  constructor() {
    this.io = null;
    this.connectedClients = new Map();
    this.subscriptions = new Map();
  }

  // Initialize WebSocket server
  initialize(server) {
    this.io = new Server(server, {
      cors: {
        origin: ['http://localhost:3000', 'http://localhost:8080', 'http://localhost:19006'],
        methods: ['GET', 'POST'],
        credentials: true
      }
    });

    this.setupEventHandlers();
    this.startPeriodicUpdates();
    
    console.log('🔌 Real-time WebSocket service initialized');
  }

  // Setup WebSocket event handlers
  setupEventHandlers() {
    this.io.on('connection', (socket) => {
      console.log(`📱 Client connected: ${socket.id}`);

      // Handle client authentication
      socket.on('authenticate', (data) => {
        this.handleAuthentication(socket, data);
      });

      // Handle ride tracking subscription
      socket.on('subscribe_ride', (rideId) => {
        this.subscribeToRide(socket, rideId);
      });

      // Handle traffic subscription
      socket.on('subscribe_traffic', (filters) => {
        this.subscribeToTraffic(socket, filters);
      });

      // Handle driver location updates
      socket.on('update_location', (locationData) => {
        this.handleLocationUpdate(socket, locationData);
      });

      // Handle traffic incident reports
      socket.on('report_traffic', (incidentData) => {
        this.handleTrafficReport(socket, incidentData);
      });

      // Handle route recalculation requests
      socket.on('recalculate_route', (routeData) => {
        this.handleRouteRecalculation(socket, routeData);
      });

      // Handle client disconnection
      socket.on('disconnect', () => {
        this.handleDisconnection(socket);
      });
    });
  }

  // Handle client authentication
  handleAuthentication(socket, data) {
    try {
      const { userId, userType, district } = data;
      
      this.connectedClients.set(socket.id, {
        userId,
        userType,
        district,
        connectedAt: new Date(),
        subscriptions: new Set()
      });

      socket.emit('authenticated', {
        success: true,
        message: 'Successfully authenticated',
        userId,
        userType
      });

      console.log(`✅ Client authenticated: ${userId} (${userType})`);
    } catch (error) {
      socket.emit('error', {
        message: 'Authentication failed',
        error: error.message
      });
    }
  }

  // Subscribe to ride updates
  subscribeToRide(socket, rideId) {
    try {
      const client = this.connectedClients.get(socket.id);
      if (!client) {
        socket.emit('error', { message: 'Not authenticated' });
        return;
      }

      client.subscriptions.add(`ride:${rideId}`);
      socket.join(`ride:${rideId}`);

      socket.emit('subscribed', {
        type: 'ride',
        rideId,
        message: 'Subscribed to ride updates'
      });

      console.log(`📋 Client ${client.userId} subscribed to ride ${rideId}`);
    } catch (error) {
      socket.emit('error', {
        message: 'Failed to subscribe to ride',
        error: error.message
      });
    }
  }

  // Subscribe to traffic updates
  subscribeToTraffic(socket, filters) {
    try {
      const client = this.connectedClients.get(socket.id);
      if (!client) {
        socket.emit('error', { message: 'Not authenticated' });
        return;
      }

      const subscriptionKey = `traffic:${JSON.stringify(filters)}`;
      client.subscriptions.add(subscriptionKey);
      socket.join(subscriptionKey);

      socket.emit('subscribed', {
        type: 'traffic',
        filters,
        message: 'Subscribed to traffic updates'
      });

      console.log(`🚦 Client ${client.userId} subscribed to traffic updates`);
    } catch (error) {
      socket.emit('error', {
        message: 'Failed to subscribe to traffic',
        error: error.message
      });
    }
  }

  // Handle location updates from drivers
  async handleLocationUpdate(socket, locationData) {
    try {
      const client = this.connectedClients.get(socket.id);
      if (!client || client.userType !== 'driver') {
        socket.emit('error', { message: 'Unauthorized' });
        return;
      }

      // Update driver location in database
      await db.updateDriverLocation(client.userId, locationData);

      // Broadcast location to relevant subscribers
      this.broadcastDriverLocation(client.userId, locationData);

      socket.emit('location_updated', {
        success: true,
        message: 'Location updated successfully'
      });

    } catch (error) {
      socket.emit('error', {
        message: 'Failed to update location',
        error: error.message
      });
    }
  }

  // Handle traffic incident reports
  async handleTrafficReport(socket, incidentData) {
    try {
      const client = this.connectedClients.get(socket.id);
      if (!client) {
        socket.emit('error', { message: 'Not authenticated' });
        return;
      }

      // Add reporter information
      incidentData.reportedBy = client.userId;
      incidentData.district = client.district;

      // Report to traffic service
      const result = await traffic.reportTrafficIncident(incidentData);

      // Broadcast to traffic subscribers
      this.broadcastTrafficIncident(result);

      socket.emit('traffic_reported', {
        success: true,
        incidentId: result.id,
        message: 'Traffic incident reported successfully'
      });

    } catch (error) {
      socket.emit('error', {
        message: 'Failed to report traffic incident',
        error: error.message
      });
    }
  }

  // Handle route recalculation requests
  async handleRouteRecalculation(socket, routeData) {
    try {
      const client = this.connectedClients.get(socket.id);
      if (!client) {
        socket.emit('error', { message: 'Not authenticated' });
        return;
      }

      // Recalculate route with current traffic data
      const updatedRoute = await traffic.getTrafficAwareRoute(
        routeData.origin,
        routeData.destination,
        { district: client.district }
      );

      socket.emit('route_recalculated', {
        success: true,
        route: updatedRoute,
        message: 'Route recalculated with latest traffic data'
      });

    } catch (error) {
      socket.emit('error', {
        message: 'Failed to recalculate route',
        error: error.message
      });
    }
  }

  // Handle client disconnection
  handleDisconnection(socket) {
    const client = this.connectedClients.get(socket.id);
    if (client) {
      console.log(`📱 Client disconnected: ${client.userId}`);
      this.connectedClients.delete(socket.id);
    }
  }

  // Broadcast driver location updates
  broadcastDriverLocation(driverId, locationData) {
    this.io.emit('driver_location_update', {
      driverId,
      location: locationData,
      timestamp: new Date().toISOString()
    });
  }

  // Broadcast traffic incidents
  broadcastTrafficIncident(incident) {
    this.io.emit('traffic_incident', {
      incident,
      timestamp: new Date().toISOString()
    });
  }

  // Broadcast ride status updates
  broadcastRideUpdate(rideId, update) {
    this.io.to(`ride:${rideId}`).emit('ride_update', {
      rideId,
      update,
      timestamp: new Date().toISOString()
    });
  }

  // Broadcast traffic updates to subscribers
  broadcastTrafficUpdate(district, trafficData) {
    this.io.to(`traffic:${JSON.stringify({ district })}`).emit('traffic_update', {
      district,
      trafficData,
      timestamp: new Date().toISOString()
    });
  }

  // Start periodic updates
  startPeriodicUpdates() {
    // Update traffic data every 5 minutes
    setInterval(async () => {
      try {
        await traffic.updateTrafficFromExternalSources();
        
        // Broadcast updates to all traffic subscribers
        const districts = ['Kampala', 'Wakiso', 'Mukono'];
        for (const district of districts) {
          const trafficData = await traffic.getTrafficData({ district });
          this.broadcastTrafficUpdate(district, trafficData);
        }
      } catch (error) {
        console.error('Error in periodic traffic update:', error);
      }
    }, 5 * 60 * 1000); // 5 minutes

    // Send heartbeat every 30 seconds
    setInterval(() => {
      this.io.emit('heartbeat', {
        timestamp: new Date().toISOString(),
        connectedClients: this.connectedClients.size
      });
    }, 30 * 1000); // 30 seconds
  }

  // Get connected clients statistics
  getStats() {
    const stats = {
      totalClients: this.connectedClients.size,
      clientsByType: {},
      clientsByDistrict: {},
      subscriptions: this.subscriptions.size
    };

    this.connectedClients.forEach(client => {
      stats.clientsByType[client.userType] = (stats.clientsByType[client.userType] || 0) + 1;
      stats.clientsByDistrict[client.district] = (stats.clientsByDistrict[client.district] || 0) + 1;
    });

    return stats;
  }

  // Send notification to specific user
  sendNotification(userId, notification) {
    this.connectedClients.forEach((client, socketId) => {
      if (client.userId === userId) {
        this.io.to(socketId).emit('notification', {
          ...notification,
          timestamp: new Date().toISOString()
        });
      }
    });
  }

  // Send emergency alert
  sendEmergencyAlert(district, alert) {
    this.connectedClients.forEach((client, socketId) => {
      if (client.district === district) {
        this.io.to(socketId).emit('emergency_alert', {
          ...alert,
          district,
          timestamp: new Date().toISOString()
        });
      }
    });
  }
}

module.exports = new RealtimeService();

