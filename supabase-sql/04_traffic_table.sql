-- Vanna Traffic Table - Uganda Transport System
-- Handles real-time traffic data and road conditions

CREATE TABLE vanna.traffic (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Location data
    road_segment GEOMETRY(LINESTRING, 4326) NOT NULL, -- Road segment as line
    road_name TEXT,
    road_type TEXT CHECK (road_type IN ('highway', 'main_road', 'secondary_road', 'local_road', 'unpaved_road')),
    
    -- Traffic conditions
    congestion_level NUMERIC(3,2) NOT NULL CHECK (congestion_level >= 0 AND congestion_level <= 1), -- 0 = clear, 1 = blocked
    traffic_speed_kmh INTEGER, -- Average speed in km/h
    delay_minutes INTEGER DEFAULT 0, -- Additional delay in minutes
    
    -- Traffic source and reliability
    source TEXT NOT NULL CHECK (source IN ('user_report', 'sensor', 'kcca', 'automatic_detection')),
    reported_by UUID REFERENCES vanna.users(id) ON DELETE SET NULL, -- User who reported
    confidence_score NUMERIC(3,2) DEFAULT 1.0 CHECK (confidence_score >= 0 AND confidence_score <= 1),
    
    -- Traffic details
    message TEXT, -- Human-readable description
    incident_type TEXT CHECK (incident_type IN ('accident', 'construction', 'police_check', 'weather', 'general_congestion', 'road_closed')),
    severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    
    -- Uganda-specific fields
    district TEXT,
    subcounty TEXT,
    landmark TEXT, -- Nearby landmark for reference
    
    -- Timing
    detected_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ, -- When this traffic data expires
    last_updated TIMESTAMPTZ DEFAULT NOW(),
    
    -- Additional metadata
    metadata JSONB, -- Store additional traffic information
    affected_vehicle_types TEXT[], -- Which vehicle types are affected
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_traffic_road_segment ON vanna.traffic USING GIST(road_segment);
CREATE INDEX idx_traffic_congestion ON vanna.traffic(congestion_level DESC);
CREATE INDEX idx_traffic_detected_at ON vanna.traffic(detected_at DESC);
CREATE INDEX idx_traffic_expires_at ON vanna.traffic(expires_at);
CREATE INDEX idx_traffic_source ON vanna.traffic(source);
CREATE INDEX idx_traffic_district ON vanna.traffic(district);

-- Create updated_at trigger
CREATE TRIGGER update_traffic_updated_at 
    BEFORE UPDATE ON vanna.traffic 
    FOR EACH ROW EXECUTE FUNCTION vanna.update_updated_at_column();

