-- Add implementation_code field to partners table for storing custom third-party API code
ALTER TABLE partners 
ADD COLUMN IF NOT EXISTS implementation_code TEXT DEFAULT NULL;

-- Add comment for the new field
COMMENT ON COLUMN partners.implementation_code IS 'Custom implementation code/template for third-party API integration';
