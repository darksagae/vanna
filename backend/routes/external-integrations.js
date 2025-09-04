// External Integrations API endpoints for Vanna Backend
const express = require('express');
const router = express.Router();
const externalIntegrations = require('../services/external-integrations');

/**
 * @route POST /api/external/sms
 * @desc Send SMS notification
 * @access Public (add auth later)
 */
router.post('/sms', async (req, res, next) => {
  try {
    const { phoneNumber, message, type } = req.body;

    if (!phoneNumber || !message) {
      return res.status(400).json({ 
        success: false, 
        error: 'Phone number and message are required' 
      });
    }

    const result = await externalIntegrations.sendSMS(phoneNumber, message, type);
    
    res.json({ 
      success: result.success, 
      data: result, 
      message: result.success ? 'SMS sent successfully' : 'Failed to send SMS' 
    });
  } catch (error) {
    console.error('Error in /api/external/sms:', error);
    next(error);
  }
});

/**
 * @route POST /api/external/push
 * @desc Send push notification
 * @access Public (add auth later)
 */
router.post('/push', async (req, res, next) => {
  try {
    const { deviceToken, notification } = req.body;

    if (!deviceToken || !notification) {
      return res.status(400).json({ 
        success: false, 
        error: 'Device token and notification are required' 
      });
    }

    const result = await externalIntegrations.sendPushNotification(deviceToken, notification);
    
    res.json({ 
      success: result.success, 
      data: result, 
      message: result.success ? 'Push notification sent successfully' : 'Failed to send push notification' 
    });
  } catch (error) {
    console.error('Error in /api/external/push:', error);
    next(error);
  }
});

/**
 * @route GET /api/external/weather
 * @desc Get weather information
 * @access Public (add auth later)
 */
router.get('/weather', async (req, res, next) => {
  try {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ 
        success: false, 
        error: 'Latitude and longitude are required' 
      });
    }

    const result = await externalIntegrations.getWeatherData({ lat: parseFloat(lat), lng: parseFloat(lng) });
    
    res.json({ 
      success: result.success, 
      data: result.data, 
      message: result.success ? 'Weather data retrieved successfully' : 'Failed to get weather data' 
    });
  } catch (error) {
    console.error('Error in /api/external/weather:', error);
    next(error);
  }
});

/**
 * @route GET /api/external/traffic
 * @desc Get external traffic data
 * @access Public (add auth later)
 */
router.get('/traffic', async (req, res, next) => {
  try {
    const { lat, lng, radius = 5 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ 
        success: false, 
        error: 'Latitude and longitude are required' 
      });
    }

    const result = await externalIntegrations.getExternalTrafficData(
      { lat: parseFloat(lat), lng: parseFloat(lng) }, 
      parseFloat(radius)
    );
    
    res.json({ 
      success: result.success, 
      data: result.data, 
      message: result.success ? 'External traffic data retrieved successfully' : 'Failed to get traffic data' 
    });
  } catch (error) {
    console.error('Error in /api/external/traffic:', error);
    next(error);
  }
});

/**
 * @route POST /api/external/email
 * @desc Send email notification
 * @access Public (add auth later)
 */
router.post('/email', async (req, res, next) => {
  try {
    const { email, subject, content, type } = req.body;

    if (!email || !subject || !content) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email, subject, and content are required' 
      });
    }

    const result = await externalIntegrations.sendEmail(email, subject, content, type);
    
    res.json({ 
      success: result.success, 
      data: result, 
      message: result.success ? 'Email sent successfully' : 'Failed to send email' 
    });
  } catch (error) {
    console.error('Error in /api/external/email:', error);
    next(error);
  }
});

/**
 * @route POST /api/external/mobile-money
 * @desc Process mobile money payment
 * @access Public (add auth later)
 */
router.post('/mobile-money', async (req, res, next) => {
  try {
    const { phoneNumber, amount, reference, provider } = req.body;

    if (!phoneNumber || !amount || !reference) {
      return res.status(400).json({ 
        success: false, 
        error: 'Phone number, amount, and reference are required' 
      });
    }

    const result = await externalIntegrations.processMobileMoneyPayment({
      phoneNumber,
      amount,
      reference,
      provider
    });
    
    res.json({ 
      success: result.success, 
      data: result, 
      message: result.success ? 'Mobile money payment processed successfully' : 'Failed to process payment' 
    });
  } catch (error) {
    console.error('Error in /api/external/mobile-money:', error);
    next(error);
  }
});

/**
 * @route GET /api/external/fuel-prices
 * @desc Get fuel prices
 * @access Public (add auth later)
 */
router.get('/fuel-prices', async (req, res, next) => {
  try {
    const { location = 'Kampala' } = req.query;

    const result = await externalIntegrations.getFuelPrices(location);
    
    res.json({ 
      success: result.success, 
      data: result.data, 
      message: result.success ? 'Fuel prices retrieved successfully' : 'Failed to get fuel prices' 
    });
  } catch (error) {
    console.error('Error in /api/external/fuel-prices:', error);
    next(error);
  }
});

/**
 * @route POST /api/external/whatsapp
 * @desc Send WhatsApp message
 * @access Public (add auth later)
 */
router.post('/whatsapp', async (req, res, next) => {
  try {
    const { phoneNumber, message } = req.body;

    if (!phoneNumber || !message) {
      return res.status(400).json({ 
        success: false, 
        error: 'Phone number and message are required' 
      });
    }

    const result = await externalIntegrations.sendWhatsAppMessage(phoneNumber, message);
    
    res.json({ 
      success: result.success, 
      data: result, 
      message: result.success ? 'WhatsApp message sent successfully' : 'Failed to send WhatsApp message' 
    });
  } catch (error) {
    console.error('Error in /api/external/whatsapp:', error);
    next(error);
  }
});

/**
 * @route GET /api/external/status
 * @desc Get service status for all external integrations
 * @access Public (add auth later)
 */
router.get('/status', async (req, res, next) => {
  try {
    const status = await externalIntegrations.getServiceStatus();
    
    res.json({ 
      success: true, 
      data: status, 
      message: 'Service status retrieved successfully' 
    });
  } catch (error) {
    console.error('Error in /api/external/status:', error);
    next(error);
  }
});

module.exports = router;

