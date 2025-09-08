-- Add loan_parameter_id column to simulation_configs table
-- This allows each loan parameter to have its own simulation configuration
-- When loan_parameter_id is NULL, it represents the master/default configuration

ALTER TABLE simulation_configs 
ADD COLUMN loan_parameter_id INTEGER REFERENCES loan_parameters(id) ON DELETE CASCADE;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_simulation_configs_loan_parameter_id ON simulation_configs(loan_parameter_id);

-- Update the unique constraint to include loan_parameter_id
-- This allows the same config_key to exist for different loan parameters
ALTER TABLE simulation_configs DROP CONSTRAINT IF EXISTS simulation_configs_config_key_key;
ALTER TABLE simulation_configs ADD CONSTRAINT unique_config_key_per_loan_parameter 
    UNIQUE (config_key, loan_parameter_id);

-- Add comment for the new column
COMMENT ON COLUMN simulation_configs.loan_parameter_id IS 'Reference to loan_parameters table. NULL means this is a master/default configuration';

-- Create a view for easier querying of configurations with loan parameter details
CREATE OR REPLACE VIEW simulation_configs_with_loan_params AS
SELECT 
    sc.*,
    lp.product_type,
    lp.flat_rate,
    lp.eff_rate
FROM simulation_configs sc
LEFT JOIN loan_parameters lp ON sc.loan_parameter_id = lp.id;

COMMENT ON VIEW simulation_configs_with_loan_params IS 'View that joins simulation configs with loan parameter details for easier querying';
