-- Create custom_formulas table
CREATE TABLE IF NOT EXISTS custom_formulas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  installment_type TEXT NOT NULL CHECK (installment_type IN ('FLAT', 'EFFECTIVE', 'BALLOON', 'SEASONAL')),
  loan_parameter_id INTEGER REFERENCES loan_parameters(id) ON DELETE CASCADE,
  formulas JSONB NOT NULL,
  variables JSONB DEFAULT '{}',
  validation_rules JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_custom_formulas_loan_parameter_id ON custom_formulas(loan_parameter_id);
CREATE INDEX idx_custom_formulas_installment_type ON custom_formulas(installment_type);
CREATE INDEX idx_custom_formulas_active ON custom_formulas(is_active) WHERE is_active = true;

-- Add RLS policies
ALTER TABLE custom_formulas ENABLE ROW LEVEL SECURITY;

-- Allow read access to all authenticated users
CREATE POLICY "Allow read access to custom formulas" ON custom_formulas
  FOR SELECT USING (auth.role() = 'authenticated');

-- Allow full access to service role
CREATE POLICY "Allow full access to service role" ON custom_formulas
  FOR ALL USING (auth.role() = 'service_role');

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_custom_formulas_updated_at 
  BEFORE UPDATE ON custom_formulas 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add comments for documentation
COMMENT ON TABLE custom_formulas IS 'Custom formula configurations for different installment calculations';
COMMENT ON COLUMN custom_formulas.name IS 'Display name for the custom formula';
COMMENT ON COLUMN custom_formulas.description IS 'Optional description of what the formula does';
COMMENT ON COLUMN custom_formulas.installment_type IS 'Type of installment calculation this formula applies to';
COMMENT ON COLUMN custom_formulas.loan_parameter_id IS 'Reference to the loan parameters this formula is associated with';
COMMENT ON COLUMN custom_formulas.formulas IS 'JSON object containing the mathematical formulas';
COMMENT ON COLUMN custom_formulas.variables IS 'JSON object containing custom variables and their default values';
COMMENT ON COLUMN custom_formulas.validation_rules IS 'JSON object containing validation rules for the formula';
COMMENT ON COLUMN custom_formulas.is_active IS 'Whether this formula is active and can be used';
