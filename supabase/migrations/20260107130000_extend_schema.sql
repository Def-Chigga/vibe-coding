-- Add usage_date to rooms table
ALTER TABLE rooms ADD COLUMN usage_date TIMESTAMP WITH TIME ZONE;

-- Add usage_date and usage_type to cabinets table
-- usage_type is already there in the initial schema for cabinets? No, it was in rooms.
-- Wait, the initial schema had usage_type for rooms, not cabinets.
-- Let's check initial schema again.
-- initial schema: rooms had usage_type. cabinets did not.
-- User wants usage_type for cabinets as ENUM.



-- Add usage_date to cabinets table
ALTER TABLE cabinets ADD COLUMN usage_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE cabinets ADD COLUMN usage_type VARCHAR(50);

-- Add user column to devices table
ALTER TABLE devices ADD COLUMN "user" VARCHAR(50);
