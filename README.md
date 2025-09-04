# 🗺️ Vanna Route Optimization System

**AI-powered route optimization for Uganda's transport ecosystem** - Optimizing routes for boda-boda, tukutuku, and other vehicles with real-time traffic data and ML-powered fare prediction.

## 🚀 Features

- **🗺️ OpenStreetMap Integration** - Free, reliable routing with OSRM
- **🇺🇬 Uganda-Optimized** - Local transport modes, UGX currency, districts
- **🚦 Real-time Traffic** - User-reported traffic data and congestion avoidance
- **💰 Smart Fare Calculation** - ML-powered pricing based on distance, time, and demand
- **📱 Mobile-Ready** - Responsive design for drivers and passengers
- **🔒 Secure** - Row Level Security, JWT authentication, data encryption

## 🏗️ Architecture

### Backend (Node.js + Supabase)
- **Express.js** server with REST APIs
- **Supabase** database with PostGIS for geospatial data
- **OSRM** for route calculation
- **Nominatim** for geocoding
- **Real-time** WebSocket subscriptions

### Frontend (HTML + Leaflet)
- **Leaflet.js** for interactive maps
- **OpenStreetMap** tiles
- **Responsive** design for mobile devices

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- Supabase account (already configured)
- Git

### 1. Clone Repository
```bash
git clone <repository-url>
cd VENNA
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Configure Environment
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your Supabase credentials
# (Already configured for your project)
```

### 4. Start Backend Server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

The backend will start on `http://localhost:3001`

### 5. Open Frontend
```bash
# Open the HTML file in your browser
open frontend/index.html
# or
xdg-open frontend/index.html
```

## 🧪 Testing the System

### 1. Test Route Calculation
1. Open `frontend/index.html` in your browser
2. Enter origin: `Kampala City Center`
3. Enter destination: `Entebbe Airport`
4. Select vehicle type: `Boda-boda`
5. Click "Calculate Route"

### 2. Test Popular Routes
Click on any popular route in the sidebar to test pre-configured routes.

### 3. Test API Endpoints
```bash
# Health check
curl http://localhost:3001/health

# Calculate route
curl -X POST http://localhost:3001/api/routes/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "origin": {"lat": 0.3476, "lng": 32.5825},
    "destination": {"lat": 0.3156, "lng": 32.5811},
    "vehicleType": "boda_boda"
  }'

# Geocode address
curl -X POST http://localhost:3001/api/routes/geocode \
  -H "Content-Type: application/json" \
  -d '{"address": "Kampala, Uganda"}'
```

## 📊 Database Schema

The system uses a `vanna` schema in Supabase with the following tables:

- **`users`** - Drivers, passengers, admins
- **`rides`** - Ride requests and tracking
- **`traffic`** - Real-time traffic data
- **`earnings`** - Driver earnings and forecasts
- **`road_network`** - Road network data
- **`driver_locations`** - Real-time GPS tracking

## 🗺️ OSM Integration

### Services Used
- **OSRM** - Route calculation and optimization
- **Nominatim** - Address geocoding and reverse geocoding
- **OpenStreetMap Tiles** - Map display

### Uganda-Specific Features
- **Local Transport Modes** - Boda-boda, tukutuku, taxi, bus
- **UGX Currency** - All fares in Ugandan Shillings
- **District Support** - Kampala, Wakiso, Mukono, etc.
- **Local Landmarks** - Hospitals, schools, government buildings

## 🔧 API Endpoints

### Routes
- `POST /api/routes/calculate` - Calculate route between two points
- `POST /api/routes/geocode` - Convert address to coordinates
- `POST /api/routes/reverse-geocode` - Convert coordinates to address
- `POST /api/routes/nearby-drivers` - Find nearby available drivers
- `POST /api/routes/calculate-fare` - Calculate fare for route
- `GET /api/routes/popular` - Get popular routes in Uganda

### Rides
- `POST /api/rides/request` - Create new ride request
- `GET /api/rides/:rideId` - Get ride details
- `PATCH /api/rides/:rideId/status` - Update ride status
- `POST /api/rides/:rideId/accept` - Driver accepts ride
- `POST /api/rides/:rideId/start` - Start ride
- `POST /api/rides/:rideId/complete` - Complete ride
- `GET /api/rides/available` - Get available rides for drivers

## 🚦 Traffic Integration

The system combines OSM routing with real-time traffic data:

1. **User Reports** - Drivers and passengers report traffic conditions
2. **Automatic Detection** - System detects delays based on ride times
3. **Route Optimization** - Avoids congested areas automatically
4. **Dynamic Pricing** - Adjusts fares based on traffic conditions

## 💰 Fare Calculation

Fares are calculated based on:
- **Base Fare** - Fixed amount per vehicle type
- **Distance** - Per kilometer rate
- **Time** - Per minute rate
- **Surge Pricing** - Multiplier during high demand
- **Traffic Impact** - Additional charges for delays

### Sample Fares (UGX)
- **Boda-boda**: 2,000 base + 800/km + 100/min
- **Tukutuku**: 3,000 base + 1,000/km + 150/min
- **Taxi**: 5,000 base + 1,500/km + 200/min
- **Bus**: 1,000 base + 300/km + 50/min

## 🔒 Security Features

- **Row Level Security** - User-specific data access
- **JWT Authentication** - Secure API access
- **Rate Limiting** - Prevent API abuse
- **Input Validation** - Sanitize all inputs
- **CORS Protection** - Control cross-origin requests

## 🚀 Next Steps

### Phase 2: Advanced Features
- [ ] **ML Models** - Fare prediction and route optimization
- [ ] **Real-time Updates** - WebSocket subscriptions
- [ ] **Mobile App** - React Native/Expo app
- [ ] **Payment Integration** - Mobile money and card payments
- [ ] **KCCA Integration** - Official traffic data

### Phase 3: Production
- [ ] **Load Balancing** - Handle 50k+ users
- [ ] **Monitoring** - Performance and error tracking
- [ ] **Analytics** - Usage and performance metrics
- [ ] **Backup Strategy** - Data protection and recovery

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For questions or support:
- **Email**: support@vanna.ug
- **Documentation**: https://docs.vanna.ug
- **Issues**: GitHub Issues

## 📄 License

MIT License - see LICENSE file for details.

---

**Built with ❤️ for Uganda's transport ecosystem** 🇺🇬

