-- Vanna Driver Locations Table - Uganda Transport System
-- Handles real-time driver location tracking

CREATE TABLE vanna.driver_locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Driver reference
    driver_id UUID NOT NULL REFERENCES vanna.users(id) ON DELETE CASCADE,
    
    -- Location data
    location GEOMETRY(POINT, 4326) NOT NULL, -- Current GPS location
    accuracy_meters INTEGER, -- GPS accuracy in meters
    heading_degrees INTEGER, -- Direction of movement (0-360)
    speed_kmh NUMERIC(5,2), -- Current speed in km/h
    
    -- Status information
    is_online BOOLEAN NOT NULL DEFAULT true,
    is_available BOOLEAN NOT NULL DEFAULT false,
    is_in_ride BOOLEAN NOT NULL DEFAULT false,
    current_ride_id UUID REFERENCES vanna.rides(id) ON DELETE SET NULL,
    
    -- Location context
    district TEXT,
    subcounty TEXT,
    nearest_landmark TEXT,
    road_name TEXT,
    
    -- Battery and device info
    battery_level INTEGER, -- Battery percentage (0-100)
    device_type TEXT CHECK (device_type IN ('android', 'ios', 'web')),
    app_version TEXT,
    
    -- Timestamps
    recorded_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_driver_locations_driver_id ON vanna.driver_locations(driver_id);
CREATE INDEX idx_driver_locations_location ON vanna.driver_locations USING GIST(location);
CREATE INDEX idx_driver_locations_online ON vanna.driver_locations(is_online, is_available);
CREATE INDEX idx_driver_locations_recorded_at ON vanna.driver_locations(recorded_at DESC);
CREATE INDEX idx_driver_locations_ride_id ON vanna.driver_locations(current_ride_id);

-- Create a function to clean up old location data (keep only last 24 hours)
CREATE OR REPLACE FUNCTION vanna.cleanup_old_locations()
RETURNS void AS $$
BEGIN
    DELETE FROM vanna.driver_locations 
    WHERE recorded_at < NOW() - INTERVAL '24 hours';
END;
$$ LANGUAGE plpgsql;

-- Create a function to get latest location for each driver
CREATE OR REPLACE FUNCTION vanna.get_latest_driver_locations()
RETURNS TABLE (
    driver_id UUID,
    location GEOMETRY(POINT, 4326),
    is_online BOOLEAN,
    is_available BOOLEAN,
    recorded_at TIMESTAMPTZ
) AS $$
BEGIN
    RETURN QUERY
    SELECT DISTINCT ON (dl.driver_id)
        dl.driver_id,
        dl.location,
        dl.is_online,
        dl.is_available,
        dl.recorded_at
    FROM vanna.driver_locations dl
    WHERE dl.recorded_at > NOW() - INTERVAL '1 hour'
    ORDER BY dl.driver_id, dl.recorded_at DESC;
END;
$$ LANGUAGE plpgsql;

