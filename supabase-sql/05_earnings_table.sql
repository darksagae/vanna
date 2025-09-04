-- Vanna Earnings Table - Uganda Transport System
-- Handles driver earnings, forecasts, and financial analytics

CREATE TABLE vanna.earnings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Driver reference
    driver_id UUID NOT NULL REFERENCES vanna.users(id) ON DELETE CASCADE,
    
    -- Earnings period
    date DATE NOT NULL,
    period_type TEXT NOT NULL CHECK (period_type IN ('daily', 'weekly', 'monthly')),
    
    -- Financial data (UGX)
    gross_earnings INTEGER NOT NULL DEFAULT 0, -- Total earnings before deductions (cents)
    net_earnings INTEGER NOT NULL DEFAULT 0, -- Earnings after deductions (cents)
    commission_amount INTEGER DEFAULT 0, -- Platform commission (cents)
    fuel_costs INTEGER DEFAULT 0, -- Fuel costs (cents)
    maintenance_costs INTEGER DEFAULT 0, -- Vehicle maintenance (cents)
    
    -- Ride statistics
    total_rides INTEGER DEFAULT 0,
    completed_rides INTEGER DEFAULT 0,
    cancelled_rides INTEGER DEFAULT 0,
    total_distance_km NUMERIC(10,2) DEFAULT 0,
    total_ride_time_hours NUMERIC(8,2) DEFAULT 0,
    
    -- Performance metrics
    average_rating NUMERIC(3,2) DEFAULT 0.0,
    peak_hours_earnings INTEGER DEFAULT 0, -- Earnings during peak hours (cents)
    off_peak_earnings INTEGER DEFAULT 0, -- Earnings during off-peak hours (cents)
    
    -- Forecasting data
    predicted_earnings INTEGER, -- ML-predicted earnings for next period (cents)
    forecast_confidence NUMERIC(3,2), -- Confidence in prediction (0-1)
    forecast_factors JSONB, -- Factors used in prediction
    
    -- Uganda-specific fields
    district TEXT, -- District where most rides occurred
    weather_impact NUMERIC(3,2) DEFAULT 0, -- Impact of weather on earnings (0-1)
    fuel_price_ugx INTEGER, -- Fuel price per liter in UGX (cents)
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Unique constraint
    UNIQUE(driver_id, date, period_type)
);

-- Create indexes for performance
CREATE INDEX idx_earnings_driver_id ON vanna.earnings(driver_id);
CREATE INDEX idx_earnings_date ON vanna.earnings(date DESC);
CREATE INDEX idx_earnings_period_type ON vanna.earnings(period_type);
CREATE INDEX idx_earnings_net_earnings ON vanna.earnings(net_earnings DESC);
CREATE INDEX idx_earnings_driver_date ON vanna.earnings(driver_id, date DESC);

-- Create updated_at trigger
CREATE TRIGGER update_earnings_updated_at 
    BEFORE UPDATE ON vanna.earnings 
    FOR EACH ROW EXECUTE FUNCTION vanna.update_updated_at_column();

