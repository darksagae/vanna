// External Integrations Service for Vanna
// Handles notifications, weather, and other external services

const axios = require('axios');
const config = require('../config');

/**
 * External Integrations Service
 * Manages integrations with external APIs and services
 */
const externalIntegrations = {
  
  /**
   * Sends SMS notification via external service
   * @param {string} phoneNumber - Phone number (Uganda format)
   * @param {string} message - SMS message
   * @param {string} type - Notification type (ride_update, fare_alert, etc.)
   * @returns {object} - Send result
   */
  async sendSMS(phoneNumber, message, type = 'general') {
    try {
      console.log(`📱 Sending SMS to ${phoneNumber}: ${message}`);

      // Format phone number for Uganda
      const formattedNumber = this._formatUgandaPhoneNumber(phoneNumber);
      
      // Mock SMS service (replace with actual SMS provider like Africa's Talking, Twilio, etc.)
      const smsData = {
        to: formattedNumber,
        message: message,
        type: type,
        timestamp: new Date().toISOString()
      };

      // In a real implementation, you would call an SMS provider API here
      // Example with Africa's Talking:
      /*
      const response = await axios.post('https://api.africastalking.com/version1/messaging', {
        username: config.sms.username,
        to: formattedNumber,
        message: message
      }, {
        headers: {
          'apiKey': config.sms.apiKey,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });
      */

      // Mock successful response
      return {
        success: true,
        messageId: `sms_${Date.now()}`,
        status: 'sent',
        cost: 50, // UGX
        data: smsData
      };

    } catch (error) {
      console.error('Error sending SMS:', error.message);
      return {
        success: false,
        error: error.message,
        status: 'failed'
      };
    }
  },

  /**
   * Sends push notification
   * @param {string} deviceToken - Device token
   * @param {object} notification - Notification payload
   * @returns {object} - Send result
   */
  async sendPushNotification(deviceToken, notification) {
    try {
      console.log(`🔔 Sending push notification to ${deviceToken}`);

      const payload = {
        to: deviceToken,
        notification: {
          title: notification.title,
          body: notification.body,
          icon: notification.icon || 'ic_notification',
          sound: notification.sound || 'default',
          data: notification.data || {}
        },
        priority: notification.priority || 'high'
      };

      // Mock push notification service (replace with FCM, APNs, etc.)
      return {
        success: true,
        messageId: `push_${Date.now()}`,
        status: 'sent',
        data: payload
      };

    } catch (error) {
      console.error('Error sending push notification:', error.message);
      return {
        success: false,
        error: error.message,
        status: 'failed'
      };
    }
  },

  /**
   * Gets weather information for a location
   * @param {object} location - { lat, lng }
   * @returns {object} - Weather data
   */
  async getWeatherData(location) {
    try {
      console.log(`🌤️ Getting weather for ${location.lat}, ${location.lng}`);

      // Mock weather service (replace with OpenWeatherMap, WeatherAPI, etc.)
      // Example with OpenWeatherMap:
      /*
      const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather`, {
        params: {
          lat: location.lat,
          lon: location.lng,
          appid: config.weather.apiKey,
          units: 'metric'
        }
      });
      */

      // Mock weather data
      const weatherConditions = ['sunny', 'cloudy', 'rainy', 'stormy', 'foggy'];
      const randomCondition = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];

      return {
        success: true,
        data: {
          condition: randomCondition,
          temperature: Math.floor(Math.random() * 15) + 20, // 20-35°C
          humidity: Math.floor(Math.random() * 40) + 40, // 40-80%
          windSpeed: Math.floor(Math.random() * 20) + 5, // 5-25 km/h
          visibility: Math.floor(Math.random() * 5) + 5, // 5-10 km
          timestamp: new Date().toISOString()
        }
      };

    } catch (error) {
      console.error('Error getting weather data:', error.message);
      return {
        success: false,
        error: error.message,
        data: {
          condition: 'unknown',
          temperature: 25,
          humidity: 60,
          windSpeed: 10,
          visibility: 8
        }
      };
    }
  },

  /**
   * Gets traffic data from external sources
   * @param {object} location - { lat, lng }
   * @param {number} radius - Search radius in km
   * @returns {object} - Traffic data
   */
  async getExternalTrafficData(location, radius = 5) {
    try {
      console.log(`🚦 Getting external traffic data for ${location.lat}, ${location.lng}`);

      // Mock external traffic service (replace with Google Traffic, HERE, etc.)
      const trafficIncidents = [
        {
          id: `ext_${Date.now()}`,
          type: 'congestion',
          severity: 'medium',
          location: location,
          description: 'Heavy traffic on main road',
          confidence: 0.8,
          source: 'external_api',
          timestamp: new Date().toISOString()
        }
      ];

      return {
        success: true,
        data: trafficIncidents,
        source: 'external_traffic_api',
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error('Error getting external traffic data:', error.message);
      return {
        success: false,
        error: error.message,
        data: []
      };
    }
  },

  /**
   * Sends email notification
   * @param {string} email - Email address
   * @param {string} subject - Email subject
   * @param {string} content - Email content
   * @param {string} type - Email type
   * @returns {object} - Send result
   */
  async sendEmail(email, subject, content, type = 'general') {
    try {
      console.log(`📧 Sending email to ${email}: ${subject}`);

      // Mock email service (replace with SendGrid, Mailgun, etc.)
      const emailData = {
        to: email,
        subject: subject,
        content: content,
        type: type,
        timestamp: new Date().toISOString()
      };

      return {
        success: true,
        messageId: `email_${Date.now()}`,
        status: 'sent',
        data: emailData
      };

    } catch (error) {
      console.error('Error sending email:', error.message);
      return {
        success: false,
        error: error.message,
        status: 'failed'
      };
    }
  },

  /**
   * Processes mobile money payment
   * @param {object} paymentData - Payment information
   * @returns {object} - Payment result
   */
  async processMobileMoneyPayment(paymentData) {
    try {
      console.log(`💰 Processing mobile money payment: ${paymentData.amount} UGX`);

      const { phoneNumber, amount, reference, provider = 'MTN' } = paymentData;

      // Format phone number
      const formattedNumber = this._formatUgandaPhoneNumber(phoneNumber);

      // Mock mobile money service (replace with actual provider API)
      // Example with MTN MoMo API:
      /*
      const response = await axios.post('https://sandbox.momodeveloper.mtn.com/collection/v1_0/requesttopay', {
        amount: amount,
        currency: 'UGX',
        externalId: reference,
        payer: {
          partyIdType: 'MSISDN',
          partyId: formattedNumber
        },
        payerMessage: 'Vanna ride payment',
        payeeNote: 'Thank you for using Vanna'
      }, {
        headers: {
          'Authorization': `Bearer ${config.mobileMoney.accessToken}`,
          'X-Target-Environment': 'sandbox',
          'Content-Type': 'application/json'
        }
      });
      */

      // Mock successful payment
      return {
        success: true,
        transactionId: `mm_${Date.now()}`,
        status: 'completed',
        amount: amount,
        currency: 'UGX',
        provider: provider,
        reference: reference,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error('Error processing mobile money payment:', error.message);
      return {
        success: false,
        error: error.message,
        status: 'failed'
      };
    }
  },

  /**
   * Gets fuel prices for Uganda
   * @param {string} location - Location name
   * @returns {object} - Fuel price data
   */
  async getFuelPrices(location = 'Kampala') {
    try {
      console.log(`⛽ Getting fuel prices for ${location}`);

      // Mock fuel price service (replace with actual fuel price API)
      const fuelPrices = {
        petrol: Math.floor(Math.random() * 500) + 4000, // 4000-4500 UGX
        diesel: Math.floor(Math.random() * 500) + 3800, // 3800-4300 UGX
        kerosene: Math.floor(Math.random() * 300) + 3000, // 3000-3300 UGX
        location: location,
        timestamp: new Date().toISOString()
      };

      return {
        success: true,
        data: fuelPrices
      };

    } catch (error) {
      console.error('Error getting fuel prices:', error.message);
      return {
        success: false,
        error: error.message,
        data: {
          petrol: 4250,
          diesel: 4050,
          kerosene: 3150,
          location: location
        }
      };
    }
  },

  /**
   * Sends WhatsApp message
   * @param {string} phoneNumber - Phone number
   * @param {string} message - Message content
   * @returns {object} - Send result
   */
  async sendWhatsAppMessage(phoneNumber, message) {
    try {
      console.log(`💬 Sending WhatsApp message to ${phoneNumber}`);

      const formattedNumber = this._formatUgandaPhoneNumber(phoneNumber);

      // Mock WhatsApp service (replace with WhatsApp Business API)
      return {
        success: true,
        messageId: `wa_${Date.now()}`,
        status: 'sent',
        platform: 'whatsapp',
        data: {
          to: formattedNumber,
          message: message,
          timestamp: new Date().toISOString()
        }
      };

    } catch (error) {
      console.error('Error sending WhatsApp message:', error.message);
      return {
        success: false,
        error: error.message,
        status: 'failed'
      };
    }
  },

  // --- Internal Helper Methods ---

  /**
   * Formats phone number for Uganda
   * @param {string} phoneNumber - Raw phone number
   * @returns {string} - Formatted phone number
   */
  _formatUgandaPhoneNumber(phoneNumber) {
    // Remove all non-digit characters
    let cleaned = phoneNumber.replace(/\D/g, '');
    
    // Handle different formats
    if (cleaned.startsWith('256')) {
      return cleaned;
    } else if (cleaned.startsWith('0')) {
      return '256' + cleaned.substring(1);
    } else if (cleaned.length === 9) {
      return '256' + cleaned;
    }
    
    return cleaned;
  },

  /**
   * Validates phone number format
   * @param {string} phoneNumber - Phone number to validate
   * @returns {boolean} - Whether phone number is valid
   */
  _isValidUgandaPhoneNumber(phoneNumber) {
    const formatted = this._formatUgandaPhoneNumber(phoneNumber);
    return /^256[0-9]{9}$/.test(formatted);
  },

  /**
   * Gets service status for all external integrations
   * @returns {object} - Status of all services
   */
  async getServiceStatus() {
    const services = {
      sms: { status: 'operational', latency: Math.floor(Math.random() * 100) + 50 },
      push: { status: 'operational', latency: Math.floor(Math.random() * 200) + 100 },
      weather: { status: 'operational', latency: Math.floor(Math.random() * 500) + 200 },
      traffic: { status: 'operational', latency: Math.floor(Math.random() * 300) + 150 },
      email: { status: 'operational', latency: Math.floor(Math.random() * 400) + 200 },
      mobileMoney: { status: 'operational', latency: Math.floor(Math.random() * 1000) + 500 },
      fuelPrices: { status: 'operational', latency: Math.floor(Math.random() * 600) + 300 },
      whatsapp: { status: 'operational', latency: Math.floor(Math.random() * 800) + 400 }
    };

    return {
      timestamp: new Date().toISOString(),
      services: services,
      overallStatus: 'operational'
    };
  }
};

module.exports = externalIntegrations;

