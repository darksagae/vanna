-- Vanna Rides Table - Uganda Transport System
-- Handles ride requests, tracking, and completion with local context

CREATE TABLE vanna.rides (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- User references
    driver_id UUID REFERENCES vanna.users(id) ON DELETE SET NULL,
    passenger_id UUID REFERENCES vanna.users(id) ON DELETE CASCADE,
    
    -- Location data (Uganda coordinates)
    origin GEOMETRY(POINT, 4326) NOT NULL, -- WGS84 for Uganda
    destination GEOMETRY(POINT, 4326) NOT NULL,
    origin_address TEXT,
    destination_address TEXT,
    
    -- Route information
    route_polyline TEXT, -- Encoded polyline for route
    route_distance_meters INTEGER, -- Distance in meters
    estimated_duration_minutes INTEGER, -- Estimated travel time
    
    -- Fare information (UGX)
    base_fare INTEGER NOT NULL, -- Base fare in UGX (cents)
    distance_fare INTEGER DEFAULT 0, -- Distance-based fare in UGX (cents)
    time_fare INTEGER DEFAULT 0, -- Time-based fare in UGX (cents)
    surge_multiplier NUMERIC(3,2) DEFAULT 1.0, -- Surge pricing multiplier
    total_fare INTEGER NOT NULL, -- Total fare in UGX (cents)
    
    -- Ride status and timing
    status TEXT NOT NULL DEFAULT 'requested' CHECK (
        status IN ('requested', 'accepted', 'driver_arriving', 'in_progress', 'completed', 'cancelled', 'disputed')
    ),
    requested_at TIMESTAMPTZ DEFAULT NOW(),
    accepted_at TIMESTAMPTZ,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    
    -- Uganda-specific fields
    vehicle_type_requested TEXT CHECK (vehicle_type_requested IN ('boda_boda', 'tukutuku', 'taxi', 'bus')),
    payment_method TEXT DEFAULT 'cash' CHECK (payment_method IN ('cash', 'mobile_money', 'card')),
    mobile_money_provider TEXT CHECK (mobile_money_provider IN ('mtn', 'airtel', 'africell')),
    
    -- Route metadata
    route_metadata JSONB, -- Store additional route information
    traffic_conditions JSONB, -- Traffic data during ride
    weather_conditions TEXT, -- Weather during ride
    
    -- Rating and feedback
    driver_rating INTEGER CHECK (driver_rating >= 1 AND driver_rating <= 5),
    passenger_rating INTEGER CHECK (passenger_rating >= 1 AND passenger_rating <= 5),
    driver_feedback TEXT,
    passenger_feedback TEXT,
    
    -- Safety and verification
    safety_score NUMERIC(3,2) DEFAULT 5.0, -- Safety rating for the ride
    emergency_contacts_notified BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_rides_driver_id ON vanna.rides(driver_id);
CREATE INDEX idx_rides_passenger_id ON vanna.rides(passenger_id);
CREATE INDEX idx_rides_status ON vanna.rides(status);
CREATE INDEX idx_rides_origin ON vanna.rides USING GIST(origin);
CREATE INDEX idx_rides_destination ON vanna.rides USING GIST(destination);
CREATE INDEX idx_rides_requested_at ON vanna.rides(requested_at DESC);
CREATE INDEX idx_rides_vehicle_type ON vanna.rides(vehicle_type_requested);

-- Create updated_at trigger
CREATE TRIGGER update_rides_updated_at 
    BEFORE UPDATE ON vanna.rides 
    FOR EACH ROW EXECUTE FUNCTION vanna.update_updated_at_column();

