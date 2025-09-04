// Vanna Backend Configuration
require('dotenv').config();

const config = {
  // Server Configuration
  port: process.env.PORT || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Supabase Configuration
  supabase: {
    url: process.env.SUPABASE_URL || 'https://sspisdkllyekflulefcn.supabase.co',
    anonKey: process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNzcGlzZGtsbHlla2ZsdWxlZmNuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5MzQ5MDgsImV4cCI6MjA3MjUxMDkwOH0.XRjrB3N6S6mFP6r3nOrnM66DQNilfYI2yng3VaPNoPI',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY
  },
  
  // OSM Configuration
  osm: {
    osrmBaseUrl: process.env.OSRM_BASE_URL || 'http://router.project-osrm.org',
    nominatimBaseUrl: process.env.NOMINATIM_BASE_URL || 'https://nominatim.openstreetmap.org',
    userAgent: 'Vanna Route Optimization System (contact@vanna.ug)'
  },
  
  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
  },
  
  // CORS Configuration
  cors: {
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : ['http://localhost:3000', 'http://localhost:19006', 'http://localhost:8080'],
    credentials: true
  },
  
  // Uganda Specific Configuration
  uganda: {
    defaultCenter: [0.3476, 32.5825], // Kampala coordinates
    defaultZoom: 13,
    districts: [
      'Kampala', 'Wakiso', 'Mukono', 'Jinja', 'Masaka', 'Mbarara', 
      'Gulu', 'Lira', 'Arua', 'Mbale', 'Soroti', 'Kasese'
    ],
    vehicleTypes: ['boda_boda', 'tukutuku', 'taxi', 'bus'],
    paymentMethods: ['cash', 'mobile_money', 'card'],
    mobileMoneyProviders: ['mtn', 'airtel', 'africell']
  }
};

module.exports = config;
