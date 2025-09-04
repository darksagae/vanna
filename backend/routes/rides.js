// Rides API endpoints for Vanna Backend
const express = require('express');
const router = express.Router();
const { db } = require('../services/supabase');
const osm = require('../services/osm');

// Create a new ride request
router.post('/request', async (req, res) => {
  try {
    const {
      passengerId,
      origin,
      destination,
      vehicleType = 'boda_boda',
      paymentMethod = 'cash',
      mobileMoneyProvider
    } = req.body;

    // Validate input
    if (!passengerId || !origin || !destination) {
      return res.status(400).json({
        success: false,
        error: 'Passenger ID, origin, and destination are required'
      });
    }

    // Calculate route and fare
    const route = await osm.calculateRoute(origin, destination);
    const fare = osm.calculateFare(route.distance, route.duration, vehicleType);

    // Create ride in database
    const rideData = {
      passenger_id: passengerId,
      origin: origin,
      destination: destination,
      origin_address: origin.address || 'Unknown',
      destination_address: destination.address || 'Unknown',
      route_polyline: JSON.stringify(route.geometry),
      route_distance_meters: route.distance,
      estimated_duration_minutes: route.summary.totalDuration,
      base_fare: fare.baseFare,
      distance_fare: fare.distanceFare,
      time_fare: fare.timeFare,
      total_fare: fare.totalFare,
      vehicle_type_requested: vehicleType,
      payment_method: paymentMethod,
      mobile_money_provider: mobileMoneyProvider,
      status: 'requested'
    };

    const ride = await db.createRide(rideData);

    // Find nearby available drivers
    const nearbyDrivers = await osm.findNearbyDrivers(origin, 5000, vehicleType);

    res.json({
      success: true,
      data: {
        ride: ride,
        fare: fare,
        nearbyDrivers: nearbyDrivers,
        estimatedArrival: '5-10 minutes'
      }
    });

  } catch (error) {
    console.error('Create ride error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get ride by ID
router.get('/:rideId', async (req, res) => {
  try {
    const { rideId } = req.params;

    const rides = await db.getRides({ id: rideId });
    
    if (rides.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Ride not found'
      });
    }

    res.json({
      success: true,
      data: rides[0]
    });

  } catch (error) {
    console.error('Get ride error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get rides for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, limit = 20, offset = 0 } = req.query;

    const filters = {};
    if (status) filters.status = status;

    const rides = await db.getRides(filters);
    
    // Filter by user (this should be done in the database query in a real implementation)
    const userRides = rides.filter(ride => 
      ride.driver_id === userId || ride.passenger_id === userId
    );

    res.json({
      success: true,
      data: {
        rides: userRides.slice(offset, offset + parseInt(limit)),
        total: userRides.length,
        hasMore: userRides.length > offset + parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get user rides error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Update ride status
router.patch('/:rideId/status', async (req, res) => {
  try {
    const { rideId } = req.params;
    const { status, driverId, additionalData = {} } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        error: 'Status is required'
      });
    }

    const validStatuses = ['requested', 'accepted', 'driver_arriving', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status'
      });
    }

    const updateData = { ...additionalData };
    if (driverId && status === 'accepted') {
      updateData.driver_id = driverId;
    }

    const ride = await db.updateRideStatus(rideId, status, updateData);

    res.json({
      success: true,
      data: ride
    });

  } catch (error) {
    console.error('Update ride status error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Accept ride (driver)
router.post('/:rideId/accept', async (req, res) => {
  try {
    const { rideId } = req.params;
    const { driverId } = req.body;

    if (!driverId) {
      return res.status(400).json({
        success: false,
        error: 'Driver ID is required'
      });
    }

    const ride = await db.updateRideStatus(rideId, 'accepted', { driver_id: driverId });

    res.json({
      success: true,
      data: ride
    });

  } catch (error) {
    console.error('Accept ride error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Start ride
router.post('/:rideId/start', async (req, res) => {
  try {
    const { rideId } = req.params;

    const ride = await db.updateRideStatus(rideId, 'in_progress');

    res.json({
      success: true,
      data: ride
    });

  } catch (error) {
    console.error('Start ride error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Complete ride
router.post('/:rideId/complete', async (req, res) => {
  try {
    const { rideId } = req.params;
    const { driverRating, passengerRating, driverFeedback, passengerFeedback } = req.body;

    const updateData = {};
    if (driverRating) updateData.driver_rating = driverRating;
    if (passengerRating) updateData.passenger_rating = passengerRating;
    if (driverFeedback) updateData.driver_feedback = driverFeedback;
    if (passengerFeedback) updateData.passenger_feedback = passengerFeedback;

    const ride = await db.updateRideStatus(rideId, 'completed', updateData);

    res.json({
      success: true,
      data: ride
    });

  } catch (error) {
    console.error('Complete ride error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Cancel ride
router.post('/:rideId/cancel', async (req, res) => {
  try {
    const { rideId } = req.params;
    const { reason } = req.body;

    const updateData = {};
    if (reason) updateData.cancellation_reason = reason;

    const ride = await db.updateRideStatus(rideId, 'cancelled', updateData);

    res.json({
      success: true,
      data: ride
    });

  } catch (error) {
    console.error('Cancel ride error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get available rides for drivers
router.get('/available', async (req, res) => {
  try {
    const { vehicleType, district, limit = 20 } = req.query;

    const filters = { status: 'requested' };
    if (vehicleType) filters.vehicle_type = vehicleType;

    const rides = await db.getRides(filters);

    res.json({
      success: true,
      data: {
        rides: rides.slice(0, parseInt(limit)),
        count: rides.length
      }
    });

  } catch (error) {
    console.error('Get available rides error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get ride statistics
router.get('/stats/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { period = '30d' } = req.query;

    // This would typically calculate statistics from the database
    // For now, returning mock data
    const stats = {
      totalRides: 45,
      completedRides: 42,
      cancelledRides: 3,
      averageRating: 4.6,
      totalEarnings: 125000, // UGX
      averageFare: 2800, // UGX
      period: period
    };

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Get ride stats error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;

