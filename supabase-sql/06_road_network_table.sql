-- Vanna Road Network Table - Uganda Transport System
-- Handles road network data for route optimization

CREATE TABLE vanna.road_network (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Road identification
    road_id TEXT UNIQUE NOT NULL, -- Unique road identifier
    road_name TEXT,
    road_type TEXT NOT NULL CHECK (road_type IN ('highway', 'main_road', 'secondary_road', 'local_road', 'unpaved_road', 'footpath')),
    
    -- Geometry data
    geometry GEOMETRY(LINESTRING, 4326) NOT NULL, -- Road geometry
    length_meters NUMERIC(10,2), -- Road length in meters
    
    -- Road properties
    speed_limit_kmh INTEGER, -- Speed limit in km/h
    is_one_way BOOLEAN DEFAULT false,
    is_toll_road BOOLEAN DEFAULT false,
    surface_type TEXT CHECK (surface_type IN ('paved', 'unpaved', 'gravel', 'dirt', 'concrete', 'asphalt')),
    
    -- Uganda-specific fields
    district TEXT NOT NULL,
    subcounty TEXT,
    parish TEXT,
    village TEXT,
    
    -- Traffic and usage data
    average_traffic_volume INTEGER DEFAULT 0, -- Average daily traffic
    peak_hour_traffic INTEGER DEFAULT 0, -- Peak hour traffic volume
    congestion_factor NUMERIC(3,2) DEFAULT 0.5, -- Base congestion factor (0-1)
    
    -- Safety and conditions
    safety_rating NUMERIC(3,2) DEFAULT 5.0, -- Safety rating (1-5)
    lighting_available BOOLEAN DEFAULT false,
    is_well_maintained BOOLEAN DEFAULT true,
    
    -- Accessibility
    boda_boda_allowed BOOLEAN DEFAULT true,
    tukutuku_allowed BOOLEAN DEFAULT true,
    taxi_allowed BOOLEAN DEFAULT true,
    bus_allowed BOOLEAN DEFAULT true,
    
    -- Landmarks and points of interest
    nearby_landmarks TEXT[], -- Array of nearby landmarks
    points_of_interest JSONB, -- JSON of POIs with coordinates
    
    -- Metadata
    data_source TEXT DEFAULT 'osm', -- Source of road data (osm, kcca, manual)
    last_updated TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB, -- Additional road metadata
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_road_network_geometry ON vanna.road_network USING GIST(geometry);
CREATE INDEX idx_road_network_road_id ON vanna.road_network(road_id);
CREATE INDEX idx_road_network_road_type ON vanna.road_network(road_type);
CREATE INDEX idx_road_network_district ON vanna.road_network(district);
CREATE INDEX idx_road_network_surface_type ON vanna.road_network(surface_type);
CREATE INDEX idx_road_network_vehicle_access ON vanna.road_network(boda_boda_allowed, tukutuku_allowed, taxi_allowed, bus_allowed);

-- Create updated_at trigger
CREATE TRIGGER update_road_network_updated_at 
    BEFORE UPDATE ON vanna.road_network 
    FOR EACH ROW EXECUTE FUNCTION vanna.update_updated_at_column();

