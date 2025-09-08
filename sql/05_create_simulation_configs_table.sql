-- Create simulation_configs table for managing dynamic simulation configuration
CREATE TABLE IF NOT EXISTS simulation_configs (
    id SERIAL PRIMARY KEY,
    config_key VARCHAR(255) UNIQUE NOT NULL,
    config_value JSONB NOT NULL,
    config_type VARCHAR(50) NOT NULL CHECK (config_type IN ('string', 'number', 'boolean', 'array', 'object')),
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index on config_key for faster lookups
CREATE INDEX IF NOT EXISTS idx_simulation_configs_config_key ON simulation_configs(config_key);

-- Create index on is_active for filtering active configs
CREATE INDEX IF NOT EXISTS idx_simulation_configs_is_active ON simulation_configs(is_active);

-- Create trigger to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to simulation_configs table
DROP TRIGGER IF EXISTS update_simulation_configs_updated_at ON simulation_configs;
CREATE TRIGGER update_simulation_configs_updated_at
    BEFORE UPDATE ON simulation_configs
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Add comments to document the table
COMMENT ON TABLE simulation_configs IS 'Stores dynamic configuration values for the credit simulation system';
COMMENT ON COLUMN simulation_configs.config_key IS 'Unique identifier for the configuration setting';
COMMENT ON COLUMN simulation_configs.config_value IS 'JSON value that can store strings, numbers, booleans, arrays, or objects';
COMMENT ON COLUMN simulation_configs.config_type IS 'Type of the configuration value for validation purposes';
COMMENT ON COLUMN simulation_configs.description IS 'Human-readable description of what this configuration controls';
COMMENT ON COLUMN simulation_configs.is_active IS 'Whether this configuration is currently active and should be used';
