-- Vanna Sample Data - Uganda Transport System
-- Insert sample data for testing and development

-- Sample users (drivers, passengers, admins)
INSERT INTO vanna.users (id, email, phone, role, full_name, vehicle_type, rating, district, preferred_language, current_location) VALUES
-- Drivers
('550e8400-e29b-41d4-a716-446655440001', 'john.driver@example.com', '+256700123456', 'driver', 'John Mukasa', 'boda_boda', 4.5, 'Kampala', 'en', ST_SetSRID(ST_MakePoint(0.3476, 32.5825), 4326)),
('550e8400-e29b-41d4-a716-446655440002', 'mary.driver@example.com', '+256700123457', 'driver', 'Mary Nakato', 'tukutuku', 4.2, 'Kampala', 'lg', ST_SetSRID(ST_MakePoint(0.3156, 32.5811), 4326)),
('550e8400-e29b-41d4-a716-446655440003', 'peter.driver@example.com', '+256700123458', 'driver', 'Peter Okello', 'boda_boda', 4.8, 'Wakiso', 'en', ST_SetSRID(ST_MakePoint(0.4044, 32.4590), 4326)),

-- Passengers
('550e8400-e29b-41d4-a716-446655440004', 'sarah.passenger@example.com', '+256700123459', 'passenger', 'Sarah Namukasa', NULL, 0.0, 'Kampala', 'en', ST_SetSRID(ST_MakePoint(0.3476, 32.5825), 4326)),
('550e8400-e29b-41d4-a716-446655440005', 'david.passenger@example.com', '+256700123460', 'passenger', 'David Ssemwogerere', NULL, 0.0, 'Kampala', 'lg', ST_SetSRID(ST_MakePoint(0.3156, 32.5811), 4326)),

-- Admin
('550e8400-e29b-41d4-a716-446655440006', 'admin@vanna.ug', '+256700123461', 'admin', 'Vanna Admin', NULL, 0.0, 'Kampala', 'en', ST_SetSRID(ST_MakePoint(0.3476, 32.5825), 4326));

-- Sample road network data (Kampala roads)
INSERT INTO vanna.road_network (road_id, road_name, road_type, geometry, district, speed_limit_kmh, surface_type, boda_boda_allowed, tukutuku_allowed) VALUES
('KLA001', 'Jinja Road', 'main_road', ST_SetSRID(ST_MakeLine(ST_MakePoint(0.3476, 32.5825), ST_MakePoint(0.3477, 32.5826)), 4326), 'Kampala', 50, 'asphalt', true, true),
('KLA002', 'Entebbe Road', 'highway', ST_SetSRID(ST_MakeLine(ST_MakePoint(0.3156, 32.5811), ST_MakePoint(0.3157, 32.5812)), 4326), 'Kampala', 80, 'asphalt', true, true),
('KLA003', 'Kampala Road', 'main_road', ST_SetSRID(ST_MakeLine(ST_MakePoint(0.3476, 32.5825), ST_MakePoint(0.3156, 32.5811)), 4326), 'Kampala', 40, 'asphalt', true, true);

-- Sample traffic data
INSERT INTO vanna.traffic (road_segment, road_name, congestion_level, source, message, district, incident_type, severity) VALUES
(ST_SetSRID(ST_MakeLine(ST_MakePoint(0.3476, 32.5825), ST_MakePoint(0.3477, 32.5826)), 4326), 'Jinja Road', 0.8, 'user_report', 'Heavy traffic near Nakawa', 'Kampala', 'general_congestion', 'high'),
(ST_SetSRID(ST_MakeLine(ST_MakePoint(0.3156, 32.5811), ST_MakePoint(0.3157, 32.5812)), 4326), 'Entebbe Road', 0.3, 'automatic_detection', 'Light traffic', 'Kampala', 'general_congestion', 'low');

-- Sample rides
INSERT INTO vanna.rides (driver_id, passenger_id, origin, destination, origin_address, destination_address, base_fare, total_fare, status, vehicle_type_requested, payment_method) VALUES
('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440004', 
 ST_SetSRID(ST_MakePoint(0.3476, 32.5825), 4326), ST_SetSRID(ST_MakePoint(0.3156, 32.5811), 4326),
 'Nakawa', 'Kampala City Center', 5000, 5000, 'completed', 'boda_boda', 'cash'),
('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440005',
 ST_SetSRID(ST_MakePoint(0.3156, 32.5811), 4326), ST_SetSRID(ST_MakePoint(0.3476, 32.5825), 4326),
 'Kampala City Center', 'Nakawa', 3000, 3000, 'in_progress', 'tukutuku', 'mobile_money');

-- Sample earnings
INSERT INTO vanna.earnings (driver_id, date, period_type, gross_earnings, net_earnings, total_rides, completed_rides, district) VALUES
('550e8400-e29b-41d4-a716-446655440001', CURRENT_DATE, 'daily', 50000, 45000, 10, 8, 'Kampala'),
('550e8400-e29b-41d4-a716-446655440002', CURRENT_DATE, 'daily', 35000, 31500, 7, 6, 'Kampala'),
('550e8400-e29b-41d4-a716-446655440003', CURRENT_DATE, 'daily', 60000, 54000, 12, 11, 'Wakiso');

-- Sample driver locations
INSERT INTO vanna.driver_locations (driver_id, location, is_online, is_available, district, battery_level) VALUES
('550e8400-e29b-41d4-a716-446655440001', ST_SetSRID(ST_MakePoint(0.3476, 32.5825), 4326), true, true, 'Kampala', 85),
('550e8400-e29b-41d4-a716-446655440002', ST_SetSRID(ST_MakePoint(0.3156, 32.5811), 4326), true, false, 'Kampala', 92),
('550e8400-e29b-41d4-a716-446655440003', ST_SetSRID(ST_MakePoint(0.4044, 32.4590), 4326), true, true, 'Wakiso', 78);

