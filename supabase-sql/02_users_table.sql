-- Vanna Users Table - Uganda Transport System
-- Handles drivers, passengers, and admins with local considerations

CREATE TABLE vanna.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE,
    phone TEXT UNIQUE NOT NULL, -- Primary contact method in Uganda
    role TEXT NOT NULL CHECK (role IN ('driver', 'passenger', 'admin', 'kcca_official')),
    
    -- Driver-specific fields
    driver_license TEXT,
    vehicle_type TEXT CHECK (vehicle_type IN ('boda_boda', 'tukutuku', 'taxi', 'bus')),
    vehicle_registration TEXT,
    rating NUMERIC(3,2) DEFAULT 0.0 CHECK (rating >= 0 AND rating <= 5),
    total_rides INTEGER DEFAULT 0,
    is_online BOOLEAN DEFAULT false,
    is_available BOOLEAN DEFAULT false,
    
    -- Location tracking
    current_location GEOMETRY(POINT, 4326), -- WGS84 for Uganda
    last_seen TIMESTAMPTZ DEFAULT NOW(),
    
    -- Uganda-specific fields
    preferred_language TEXT DEFAULT 'en' CHECK (preferred_language IN ('en', 'lg', 'sw')), -- English, Luganda, Swahili
    district TEXT, -- Uganda district
    subcounty TEXT,
    
    -- Profile information
    full_name TEXT NOT NULL,
    profile_picture_url TEXT,
    date_of_birth DATE,
    
    -- Financial information (UGX)
    wallet_balance INTEGER DEFAULT 0, -- Balance in UGX (cents)
    total_earnings INTEGER DEFAULT 0, -- Total earnings in UGX (cents)
    
    -- Verification status
    is_verified BOOLEAN DEFAULT false,
    verification_documents JSONB, -- Store document URLs
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_users_phone ON vanna.users(phone);
CREATE INDEX idx_users_role ON vanna.users(role);
CREATE INDEX idx_users_location ON vanna.users USING GIST(current_location);
CREATE INDEX idx_users_online ON vanna.users(is_online, is_available);
CREATE INDEX idx_users_rating ON vanna.users(rating DESC);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION vanna.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON vanna.users 
    FOR EACH ROW EXECUTE FUNCTION vanna.update_updated_at_column();

