-- Create loan_parameters table for managing loan product configurations
CREATE TABLE IF NOT EXISTS loan_parameters (
    id SERIAL PRIMARY KEY,
    product_type VARCHAR(50) NOT NULL UNIQUE,
    flat_rate DECIMAL(5,4) NOT NULL,
    eff_rate DECIMAL(5,4) NOT NULL,
    admin_fee BIGINT NOT NULL,
    fiducia_fee BIGINT NOT NULL,
    insurance_fee BIGINT NOT NULL,
    provision_rate DECIMAL(5,4) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_loan_parameters_product_type ON loan_parameters(product_type);
CREATE INDEX IF NOT EXISTS idx_loan_parameters_flat_rate ON loan_parameters(flat_rate);
CREATE INDEX IF NOT EXISTS idx_loan_parameters_eff_rate ON loan_parameters(eff_rate);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_loan_parameters_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
CREATE TRIGGER trigger_loan_parameters_updated_at
    BEFORE UPDATE ON loan_parameters
    FOR EACH ROW
    EXECUTE FUNCTION update_loan_parameters_updated_at();

-- Add comments for documentation
COMMENT ON TABLE loan_parameters IS 'Configuration parameters for different loan products';
COMMENT ON COLUMN loan_parameters.product_type IS 'Type of loan product (new-vehicle, used-vehicle, new-motorcycle, multi-finance, fleet)';
COMMENT ON COLUMN loan_parameters.flat_rate IS 'Flat interest rate as decimal (e.g., 0.065 for 6.5%)';
COMMENT ON COLUMN loan_parameters.eff_rate IS 'Effective interest rate as decimal (e.g., 0.12 for 12%)';
COMMENT ON COLUMN loan_parameters.admin_fee IS 'Administrative fee in IDR';
COMMENT ON COLUMN loan_parameters.fiducia_fee IS 'Fiduciary fee in IDR';
COMMENT ON COLUMN loan_parameters.insurance_fee IS 'Insurance fee in IDR';
COMMENT ON COLUMN loan_parameters.provision_rate IS 'Provision rate as decimal (e.g., 0.015 for 1.5%)';

-- Add constraints for data validation
ALTER TABLE loan_parameters ADD CONSTRAINT chk_flat_rate_positive CHECK (flat_rate > 0);
ALTER TABLE loan_parameters ADD CONSTRAINT chk_eff_rate_positive CHECK (eff_rate > 0);
ALTER TABLE loan_parameters ADD CONSTRAINT chk_admin_fee_positive CHECK (admin_fee > 0);
ALTER TABLE loan_parameters ADD CONSTRAINT chk_fiducia_fee_positive CHECK (fiducia_fee > 0);
ALTER TABLE loan_parameters ADD CONSTRAINT chk_insurance_fee_positive CHECK (insurance_fee > 0);
ALTER TABLE loan_parameters ADD CONSTRAINT chk_provision_rate_positive CHECK (provision_rate > 0);

-- Add constraint for valid product types
ALTER TABLE loan_parameters ADD CONSTRAINT chk_product_type_valid 
    CHECK (product_type IN ('new-vehicle', 'used-vehicle', 'new-motorcycle', 'multi-finance', 'fleet'));
