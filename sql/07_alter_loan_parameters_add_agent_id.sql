-- Add agent_id column to loan_parameters table
-- This allows each agent to have their own loan parameters
-- When agent_id is NULL, it represents master/default loan parameters

ALTER TABLE loan_parameters 
ADD COLUMN agent_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_loan_parameters_agent_id ON loan_parameters(agent_id);

-- Update the unique constraint to include agent_id
-- This allows the same product_type to exist for different agents
ALTER TABLE loan_parameters DROP CONSTRAINT IF EXISTS loan_parameters_product_type_key;
ALTER TABLE loan_parameters ADD CONSTRAINT unique_product_type_per_agent 
    UNIQUE (product_type, agent_id);

-- Add comment for the new column
COMMENT ON COLUMN loan_parameters.agent_id IS 'Reference to user_profiles table. NULL means this is a master/default loan parameter';

-- Create a view for easier querying of loan parameters with agent details
CREATE OR REPLACE VIEW loan_parameters_with_agent AS
SELECT 
    lp.*,
    up.first_name as agent_first_name,
    up.last_name as agent_last_name,
    CONCAT(up.first_name, ' ', up.last_name) as agent_full_name,
    au.email as agent_email
FROM loan_parameters lp
LEFT JOIN user_profiles up ON lp.agent_id = up.id
LEFT JOIN auth.users au ON up.user_id = au.id;

COMMENT ON VIEW loan_parameters_with_agent IS 'View that joins loan parameters with agent details for easier querying';
