# Vanna Route Optimization System - Database Setup

This directory contains the complete database schema for the Vanna Route Optimization System, designed specifically for Uganda's transport ecosystem.

## 🚀 Quick Start

Run these SQL files in order in your Supabase SQL Editor:

1. `01_enable_extensions.sql` - Enable PostGIS and required extensions
2. `02_users_table.sql` - Create users table (drivers, passengers, admins)
3. `03_rides_table.sql` - Create rides table for ride tracking
4. `04_traffic_table.sql` - Create traffic data table
5. `05_earnings_table.sql` - Create earnings and forecasting table
6. `06_road_network_table.sql` - Create road network data table
7. `07_driver_locations_table.sql` - Create real-time location tracking
8. `08_row_level_security.sql` - Set up security policies
9. `09_sample_data.sql` - Insert sample data for testing

## 📊 Database Schema Overview

### Core Tables

- **`users`** - Drivers, passengers, admins with Uganda-specific fields
- **`rides`** - Ride requests, tracking, and completion data
- **`traffic`** - Real-time traffic data and road conditions
- **`earnings`** - Driver earnings and ML-powered forecasts
- **`road_network`** - Road network data for route optimization
- **`driver_locations`** - Real-time GPS tracking

### Key Features

- ✅ **PostGIS Integration** - Geospatial data for Uganda coordinates
- ✅ **UGX Currency** - All financial data in Ugandan Shillings
- ✅ **Local Context** - Districts, subcounties, local languages
- ✅ **Vehicle Types** - Boda-boda, tukutuku, taxi, bus support
- ✅ **Real-time** - WebSocket subscriptions for live updates
- ✅ **Security** - Row Level Security (RLS) policies
- ✅ **ML Ready** - Structured data for machine learning

## 🗺️ Uganda-Specific Features

### Geographic Data
- **WGS84 Coordinates** - Standard GPS coordinates for Uganda
- **District/Subcounty** - Local administrative divisions
- **Landmarks** - Local points of reference

### Transport Modes
- **Boda-boda** - Motorcycle taxis
- **Tukutuku** - Three-wheelers
- **Taxi** - Regular taxis
- **Bus** - Public buses

### Financial System
- **UGX Currency** - All amounts in Ugandan Shillings (cents)
- **Mobile Money** - MTN, Airtel, Africell support
- **Cash Payments** - Traditional payment method

### Languages
- **English** - Primary language
- **Luganda** - Local language
- **Swahili** - Regional language

## 🔒 Security Features

- **Row Level Security** - User-specific data access
- **Role-based Access** - Different permissions for drivers, passengers, admins
- **Data Encryption** - Sensitive data protection
- **Audit Trails** - Track all data changes

## 📱 Real-time Features

- **Live Tracking** - Real-time driver locations
- **Traffic Updates** - Instant traffic condition updates
- **Ride Status** - Live ride progress updates
- **Earnings Tracking** - Real-time income updates

## 🧠 ML/AI Ready

- **Structured Data** - Clean data for machine learning
- **Forecasting** - Earnings prediction capabilities
- **Route Optimization** - Traffic-aware routing
- **Fare Prediction** - Dynamic pricing algorithms

## 🚀 Next Steps

After running these SQL files:

1. **Test the APIs** - Use Supabase's auto-generated REST APIs
2. **Set up Real-time** - Configure WebSocket subscriptions
3. **Build Custom APIs** - Create Node.js/Express endpoints
4. **Deploy Edge Functions** - Set up serverless ML processing
5. **Create Frontend** - Build Expo mobile app

## 📞 Support

For questions about the database schema or setup, refer to the Vanna documentation or contact the development team.

