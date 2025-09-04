// Fare Prediction API endpoints for Vanna Backend
const express = require('express');
const router = express.Router();
const farePredictionService = require('../services/fare-prediction');

/**
 * @route POST /api/fare-prediction/predict
 * @desc Predict fare using advanced ML algorithms
 * @access Public (add auth later)
 */
router.post('/predict', async (req, res, next) => {
  try {
    const { route, vehicleType, context } = req.body;

    if (!route || !vehicleType) {
      return res.status(400).json({ 
        success: false, 
        error: 'Route and vehicle type are required' 
      });
    }

    const prediction = await farePredictionService.predictFare(route, vehicleType, context);
    
    res.json({ 
      success: true, 
      data: prediction, 
      message: 'Fare predicted using advanced ML algorithms' 
    });
  } catch (error) {
    console.error('Error in /api/fare-prediction/predict:', error);
    next(error);
  }
});

/**
 * @route POST /api/fare-prediction/compare
 * @desc Compare fares for different vehicle types
 * @access Public (add auth later)
 */
router.post('/compare', async (req, res, next) => {
  try {
    const { route, context } = req.body;

    if (!route) {
      return res.status(400).json({ 
        success: false, 
        error: 'Route is required' 
      });
    }

    const comparison = await farePredictionService.compareFares(route, context);
    
    res.json({ 
      success: true, 
      data: comparison, 
      message: 'Fare comparison completed successfully' 
    });
  } catch (error) {
    console.error('Error in /api/fare-prediction/compare:', error);
    next(error);
  }
});

/**
 * @route POST /api/fare-prediction/trends
 * @desc Predict fare trends over time
 * @access Public (add auth later)
 */
router.post('/trends', async (req, res, next) => {
  try {
    const { route, vehicleType, hours = 24 } = req.body;

    if (!route || !vehicleType) {
      return res.status(400).json({ 
        success: false, 
        error: 'Route and vehicle type are required' 
      });
    }

    const trends = await farePredictionService.predictFareTrends(route, vehicleType, hours);
    
    res.json({ 
      success: true, 
      data: trends, 
      message: 'Fare trends predicted successfully' 
    });
  } catch (error) {
    console.error('Error in /api/fare-prediction/trends:', error);
    next(error);
  }
});

module.exports = router;

