-- Vanna Row Level Security (RLS) Policies - Uganda Transport System
-- Implements security policies for user-specific data access

-- Enable RLS on all tables
ALTER TABLE vanna.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE vanna.rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE vanna.traffic ENABLE ROW LEVEL SECURITY;
ALTER TABLE vanna.earnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE vanna.road_network ENABLE ROW LEVEL SECURITY;
ALTER TABLE vanna.driver_locations ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view their own profile" ON vanna.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON vanna.users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON vanna.users
    FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Drivers can view other drivers' basic info" ON vanna.users
    FOR SELECT USING (
        auth.uid() = id OR 
        (role = 'driver' AND (SELECT role FROM vanna.users WHERE id = auth.uid()) = 'driver')
    );

-- Rides table policies
CREATE POLICY "Users can view their own rides" ON vanna.rides
    FOR SELECT USING (
        auth.uid() = driver_id OR 
        auth.uid() = passenger_id OR
        (SELECT role FROM vanna.users WHERE id = auth.uid()) = 'admin'
    );

CREATE POLICY "Passengers can create rides" ON vanna.rides
    FOR INSERT WITH CHECK (
        auth.uid() = passenger_id AND
        (SELECT role FROM vanna.users WHERE id = auth.uid()) = 'passenger'
    );

CREATE POLICY "Drivers can update rides they're assigned to" ON vanna.rides
    FOR UPDATE USING (
        auth.uid() = driver_id OR
        (SELECT role FROM vanna.users WHERE id = auth.uid()) = 'admin'
    );

-- Traffic table policies
CREATE POLICY "Anyone can view traffic data" ON vanna.traffic
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can report traffic" ON vanna.traffic
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own traffic reports" ON vanna.traffic
    FOR UPDATE USING (
        auth.uid() = reported_by OR
        (SELECT role FROM vanna.users WHERE id = auth.uid()) IN ('admin', 'kcca_official')
    );

-- Earnings table policies
CREATE POLICY "Drivers can view their own earnings" ON vanna.earnings
    FOR SELECT USING (
        auth.uid() = driver_id OR
        (SELECT role FROM vanna.users WHERE id = auth.uid()) = 'admin'
    );

CREATE POLICY "System can insert earnings data" ON vanna.earnings
    FOR INSERT WITH CHECK (true); -- System-generated data

-- Road network table policies
CREATE POLICY "Anyone can view road network data" ON vanna.road_network
    FOR SELECT USING (true);

CREATE POLICY "Admins can modify road network" ON vanna.road_network
    FOR ALL USING (
        (SELECT role FROM vanna.users WHERE id = auth.uid()) IN ('admin', 'kcca_official')
    );

-- Driver locations table policies
CREATE POLICY "Drivers can view their own location" ON vanna.driver_locations
    FOR SELECT USING (
        auth.uid() = driver_id OR
        (SELECT role FROM vanna.users WHERE id = auth.uid()) = 'admin'
    );

CREATE POLICY "Drivers can update their own location" ON vanna.driver_locations
    FOR INSERT WITH CHECK (auth.uid() = driver_id);

CREATE POLICY "Drivers can update their own location" ON vanna.driver_locations
    FOR UPDATE USING (auth.uid() = driver_id);

-- Create a function to check if user is authenticated
CREATE OR REPLACE FUNCTION vanna.is_authenticated()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN auth.uid() IS NOT NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to get user role
CREATE OR REPLACE FUNCTION vanna.get_user_role(user_id UUID DEFAULT auth.uid())
RETURNS TEXT AS $$
BEGIN
    RETURN (SELECT role FROM vanna.users WHERE id = user_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

