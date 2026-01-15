-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Stations Table
CREATE TABLE stations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    manager VARCHAR(50),
    phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Rooms Table
CREATE TABLE rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID REFERENCES stations(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    length FLOAT NOT NULL DEFAULT 10.0,
    width FLOAT NOT NULL DEFAULT 8.0,
    capacity INTEGER DEFAULT 0,
    usage_type VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Cabinets Table
CREATE TABLE cabinets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    u_height INTEGER NOT NULL DEFAULT 42,
    position_x FLOAT NOT NULL DEFAULT 0,
    position_y FLOAT NOT NULL DEFAULT 0,
    manufacturer VARCHAR(100),
    model VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Devices Table
CREATE TABLE devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cabinet_id UUID REFERENCES cabinets(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL, -- firewall, server, switch, router
    u_start INTEGER NOT NULL,
    u_end INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'normal', -- normal, warning, error
    manufacturer VARCHAR(100),
    model VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Alarms Table
CREATE TABLE alarms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
    level VARCHAR(20) NOT NULL, -- critical, major, minor, info
    message TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'active', -- active, resolved
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS Policies
ALTER TABLE stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE cabinets ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE alarms ENABLE ROW LEVEL SECURITY;

-- Grant permissions to anon (public) and authenticated users for demo purposes
GRANT ALL ON stations TO anon, authenticated, service_role;
GRANT ALL ON rooms TO anon, authenticated, service_role;
GRANT ALL ON cabinets TO anon, authenticated, service_role;
GRANT ALL ON devices TO anon, authenticated, service_role;
GRANT ALL ON alarms TO anon, authenticated, service_role;

-- Policies for Stations
CREATE POLICY "Allow public select stations" ON stations FOR SELECT USING (true);
CREATE POLICY "Allow public insert stations" ON stations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update stations" ON stations FOR UPDATE USING (true);
CREATE POLICY "Allow public delete stations" ON stations FOR DELETE USING (true);

-- Policies for Rooms
CREATE POLICY "Allow public select rooms" ON rooms FOR SELECT USING (true);
CREATE POLICY "Allow public insert rooms" ON rooms FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update rooms" ON rooms FOR UPDATE USING (true);
CREATE POLICY "Allow public delete rooms" ON rooms FOR DELETE USING (true);

-- Policies for Cabinets
CREATE POLICY "Allow public select cabinets" ON cabinets FOR SELECT USING (true);
CREATE POLICY "Allow public insert cabinets" ON cabinets FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update cabinets" ON cabinets FOR UPDATE USING (true);
CREATE POLICY "Allow public delete cabinets" ON cabinets FOR DELETE USING (true);

-- Policies for Devices
CREATE POLICY "Allow public select devices" ON devices FOR SELECT USING (true);
CREATE POLICY "Allow public insert devices" ON devices FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update devices" ON devices FOR UPDATE USING (true);
CREATE POLICY "Allow public delete devices" ON devices FOR DELETE USING (true);

-- Policies for Alarms
CREATE POLICY "Allow public select alarms" ON alarms FOR SELECT USING (true);
CREATE POLICY "Allow public insert alarms" ON alarms FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update alarms" ON alarms FOR UPDATE USING (true);
CREATE POLICY "Allow public delete alarms" ON alarms FOR DELETE USING (true);

-- Insert Default Data (Test Data)
INSERT INTO stations (code, name, manager, phone) VALUES 
('ST-001', '北京亦庄新能源场站', '张工', '13800138000');

-- Insert Room (Assuming we get the ID from above, but for SQL script we can use CTE or just subquery)
WITH station AS (SELECT id FROM stations WHERE code = 'ST-001' LIMIT 1)
INSERT INTO rooms (station_id, code, name, length, width, capacity) 
SELECT id, 'RM-001', '主控机房', 12.0, 8.0, 20 FROM station;

-- Insert Cabinets
WITH room AS (SELECT id FROM rooms WHERE code = 'RM-001' LIMIT 1)
INSERT INTO cabinets (room_id, code, name, u_height, position_x, position_y) 
SELECT id, 'CB-001', 'A01机柜', 42, 2.0, 2.0 FROM room
UNION ALL
SELECT id, 'CB-002', 'A02机柜', 42, 2.0, 3.0 FROM room
UNION ALL
SELECT id, 'CB-003', 'A03机柜', 42, 2.0, 4.0 FROM room;

-- Insert Devices
WITH cabinet AS (SELECT id FROM cabinets WHERE code = 'CB-001' LIMIT 1)
INSERT INTO devices (cabinet_id, code, name, type, u_start, u_end, status)
SELECT id, 'DV-001', '核心交换机', 'switch', 40, 42, 'normal' FROM cabinet
UNION ALL
SELECT id, 'DV-002', '业务服务器01', 'server', 30, 32, 'warning' FROM cabinet;
