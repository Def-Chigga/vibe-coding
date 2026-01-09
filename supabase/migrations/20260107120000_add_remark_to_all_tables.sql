-- Add remark column to stations table
ALTER TABLE stations ADD COLUMN remark TEXT;

-- Add remark column to rooms table
ALTER TABLE rooms ADD COLUMN remark TEXT;

-- Add remark column to cabinets table
ALTER TABLE cabinets ADD COLUMN remark TEXT;

-- Add remark column to devices table
ALTER TABLE devices ADD COLUMN remark TEXT;

-- Add remark column to alarms table
ALTER TABLE alarms ADD COLUMN remark TEXT;
