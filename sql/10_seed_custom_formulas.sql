-- Default Formulas Seeder for Supabase
-- This script creates default custom formulas for all installment types
-- Run this after creating loan_parameters and custom_formulas tables

-- Add unique constraint to prevent duplicate formulas per loan parameter and installment type
-- This must be created before the function that uses ON CONFLICT
CREATE UNIQUE INDEX IF NOT EXISTS idx_custom_formulas_unique_per_param_type 
ON custom_formulas(loan_parameter_id, installment_type);

-- First, let's create a temporary function to insert formulas for all loan parameters
CREATE OR REPLACE FUNCTION seed_custom_formulas()
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
    loan_param RECORD;
    formula_config JSONB;
    variables_config JSONB;
    validation_config JSONB;
BEGIN
    -- Loop through all master loan parameters (agent_id is null)
    FOR loan_param IN 
        SELECT id, product_type 
        FROM loan_parameters 
        WHERE agent_id IS NULL 
        ORDER BY product_type
    LOOP
        RAISE NOTICE 'Processing loan parameter: % (ID: %)', loan_param.product_type, loan_param.id;

        -- 1. FLAT RATE FORMULA
        formula_config := jsonb_build_object(
            'monthly_installment', '(total_loan_amount + (total_loan_amount * flat_rate * (tenor / 12))) / tenor',
            'total_payment', 'total_loan_amount + (total_loan_amount * flat_rate * (tenor / 12))',
            'interest_calculation', 'total_loan_amount * flat_rate * (tenor / 12)',
            'principal_calculation', 'total_loan_amount / tenor',
            'fee_calculation', 'admin_fee + fiducia_fee + (insurance_fee * insurance_multiplier)',
            'monthly_principal', 'total_loan_amount / tenor',
            'monthly_interest', '(total_loan_amount * flat_rate * (tenor / 12)) / tenor',
            'remaining_principal', 'max(0, remaining_principal_prev - (total_loan_amount / tenor))'
        );

        variables_config := jsonb_build_object();

        validation_config := jsonb_build_object(
            'min_value', 1000000,
            'max_value', 10000000000,
            'required_variables', jsonb_build_array(
                'principal', 'vehicle_price', 'down_payment', 'tenor',
                'flat_rate', 'admin_fee', 'fiducia_fee', 'insurance_fee',
                'insurance_multiplier', 'total_loan_amount'
            ),
            'max_tenor', 84,
            'min_tenor', 6
        );

        INSERT INTO custom_formulas (
            name, 
            description, 
            installment_type, 
            loan_parameter_id, 
            formulas, 
            variables, 
            validation_rules, 
            is_active
        ) VALUES (
            'Standard Flat Rate Formula - ' || UPPER(loan_param.product_type),
            'Standard flat rate calculation with fixed monthly installments. Interest is calculated on the full principal amount for the entire tenor.',
            'FLAT',
            loan_param.id,
            formula_config,
            variables_config,
            validation_config,
            true
        ) ON CONFLICT (loan_parameter_id, installment_type) DO UPDATE SET
            name = EXCLUDED.name,
            description = EXCLUDED.description,
            formulas = EXCLUDED.formulas,
            variables = EXCLUDED.variables,
            validation_rules = EXCLUDED.validation_rules,
            is_active = EXCLUDED.is_active,
            updated_at = NOW();

        -- 2. EFFECTIVE RATE FORMULA
        formula_config := jsonb_build_object(
            'monthly_installment', '(total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + (eff_rate / 12), -tenor))',
            'total_payment', '((total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + (eff_rate / 12), -tenor))) * tenor',
            'interest_calculation', 'remaining_principal_prev * (eff_rate / 12)',
            'principal_calculation', '((total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + (eff_rate / 12), -tenor))) - (remaining_principal_prev * (eff_rate / 12))',
            'fee_calculation', 'admin_fee + fiducia_fee + (insurance_fee * insurance_multiplier)',
            'monthly_principal', '((total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + (eff_rate / 12), -tenor))) - (remaining_principal_prev * (eff_rate / 12))',
            'monthly_interest', 'remaining_principal_prev * (eff_rate / 12)',
            'remaining_principal', 'max(0, remaining_principal_prev - (((total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + (eff_rate / 12), -tenor))) - (remaining_principal_prev * (eff_rate / 12))))'
        );

        validation_config := jsonb_build_object(
            'min_value', 1000000,
            'max_value', 10000000000,
            'required_variables', jsonb_build_array(
                'principal', 'vehicle_price', 'down_payment', 'tenor',
                'eff_rate', 'admin_fee', 'fiducia_fee', 'insurance_fee',
                'insurance_multiplier', 'total_loan_amount', 'remaining_principal_prev'
            ),
            'max_tenor', 84,
            'min_tenor', 6
        );

        INSERT INTO custom_formulas (
            name, 
            description, 
            installment_type, 
            loan_parameter_id, 
            formulas, 
            variables, 
            validation_rules, 
            is_active
        ) VALUES (
            'Standard Effective Rate Formula - ' || UPPER(loan_param.product_type),
            'Standard effective rate calculation using amortization schedule. Interest is calculated on the remaining principal balance.',
            'EFFECTIVE',
            loan_param.id,
            formula_config,
            variables_config,
            validation_config,
            true
        ) ON CONFLICT (loan_parameter_id, installment_type) DO UPDATE SET
            name = EXCLUDED.name,
            description = EXCLUDED.description,
            formulas = EXCLUDED.formulas,
            variables = EXCLUDED.variables,
            validation_rules = EXCLUDED.validation_rules,
            is_active = EXCLUDED.is_active,
            updated_at = NOW();

        -- 3. BALLOON PAYMENT FORMULA
        formula_config := jsonb_build_object(
            'monthly_installment', '((total_loan_amount - (total_loan_amount * balloon_percentage)) + ((total_loan_amount - (total_loan_amount * balloon_percentage)) * flat_rate * (tenor / 12))) / tenor',
            'total_payment', '(total_loan_amount - (total_loan_amount * balloon_percentage)) + ((total_loan_amount - (total_loan_amount * balloon_percentage)) * flat_rate * (tenor / 12)) + (total_loan_amount * balloon_percentage)',
            'interest_calculation', '((total_loan_amount - (total_loan_amount * balloon_percentage)) * flat_rate * (tenor / 12)) / tenor',
            'principal_calculation', '(total_loan_amount - (total_loan_amount * balloon_percentage)) / tenor',
            'fee_calculation', 'admin_fee + fiducia_fee + (insurance_fee * insurance_multiplier)',
            'monthly_principal', '(total_loan_amount - (total_loan_amount * balloon_percentage)) / tenor',
            'monthly_interest', '((total_loan_amount - (total_loan_amount * balloon_percentage)) * flat_rate * (tenor / 12)) / tenor',
            'remaining_principal', 'month == tenor ? 0 : max(0, remaining_principal_prev - ((total_loan_amount - (total_loan_amount * balloon_percentage)) / tenor))'
        );

        variables_config := jsonb_build_object(
            'balloon_percentage', 0.3
        );

        validation_config := jsonb_build_object(
            'min_value', 1000000,
            'max_value', 10000000000,
            'required_variables', jsonb_build_array(
                'principal', 'vehicle_price', 'down_payment', 'tenor',
                'flat_rate', 'admin_fee', 'fiducia_fee', 'insurance_fee',
                'insurance_multiplier', 'total_loan_amount', 'balloon_percentage'
            ),
            'max_tenor', 60,
            'min_tenor', 12
        );

        INSERT INTO custom_formulas (
            name, 
            description, 
            installment_type, 
            loan_parameter_id, 
            formulas, 
            variables, 
            validation_rules, 
            is_active
        ) VALUES (
            'Standard Balloon Payment Formula - ' || UPPER(loan_param.product_type),
            'Balloon payment calculation with a large final payment. A percentage of the principal is deferred to the final payment.',
            'BALLOON',
            loan_param.id,
            formula_config,
            variables_config,
            validation_config,
            true
        ) ON CONFLICT (loan_parameter_id, installment_type) DO UPDATE SET
            name = EXCLUDED.name,
            description = EXCLUDED.description,
            formulas = EXCLUDED.formulas,
            variables = EXCLUDED.variables,
            validation_rules = EXCLUDED.validation_rules,
            is_active = EXCLUDED.is_active,
            updated_at = NOW();

        -- 4. SEASONAL PAYMENT FORMULA
        formula_config := jsonb_build_object(
            'monthly_installment', '(total_loan_amount + (total_loan_amount * flat_rate * (tenor / 12))) / tenor',
            'total_payment', 'total_loan_amount + (total_loan_amount * flat_rate * (tenor / 12))',
            'interest_calculation', '(total_loan_amount * flat_rate * (tenor / 12)) / tenor',
            'principal_calculation', 'total_loan_amount / tenor',
            'fee_calculation', 'admin_fee + fiducia_fee + (insurance_fee * insurance_multiplier)',
            'monthly_principal', 'total_loan_amount / tenor',
            'monthly_interest', '(total_loan_amount * flat_rate * (tenor / 12)) / tenor',
            'remaining_principal', 'max(0, remaining_principal_prev - (total_loan_amount / tenor))'
        );

        variables_config := jsonb_build_object(
            'low_adjustment', 0.8,
            'high_adjustment', 1.3,
            'normal_adjustment', 1.0
        );

        validation_config := jsonb_build_object(
            'min_value', 1000000,
            'max_value', 10000000000,
            'required_variables', jsonb_build_array(
                'principal', 'vehicle_price', 'down_payment', 'tenor',
                'flat_rate', 'admin_fee', 'fiducia_fee', 'insurance_fee',
                'insurance_multiplier', 'total_loan_amount'
            ),
            'max_tenor', 84,
            'min_tenor', 12
        );

        INSERT INTO custom_formulas (
            name, 
            description, 
            installment_type, 
            loan_parameter_id, 
            formulas, 
            variables, 
            validation_rules, 
            is_active
        ) VALUES (
            'Standard Seasonal Payment Formula - ' || UPPER(loan_param.product_type),
            'Seasonal payment calculation with varying monthly payments based on high and low seasons. Useful for seasonal businesses.',
            'SEASONAL',
            loan_param.id,
            formula_config,
            variables_config,
            validation_config,
            true
        ) ON CONFLICT (loan_parameter_id, installment_type) DO UPDATE SET
            name = EXCLUDED.name,
            description = EXCLUDED.description,
            formulas = EXCLUDED.formulas,
            variables = EXCLUDED.variables,
            validation_rules = EXCLUDED.validation_rules,
            is_active = EXCLUDED.is_active,
            updated_at = NOW();

        RAISE NOTICE 'Created 4 custom formulas for: %', loan_param.product_type;
    END LOOP;

    RAISE NOTICE 'Custom formulas seeding completed successfully!';
END;
$$;

-- Execute the seeding function
SELECT seed_custom_formulas();

-- Drop the temporary function
DROP FUNCTION seed_custom_formulas();

-- Display summary of created formulas
DO $$
DECLARE
    formula_count INTEGER;
    loan_param_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO formula_count FROM custom_formulas;
    SELECT COUNT(*) INTO loan_param_count FROM loan_parameters WHERE agent_id IS NULL;
    
    RAISE NOTICE '';
    RAISE NOTICE '====================================================';
    RAISE NOTICE 'CUSTOM FORMULAS SEEDING SUMMARY';
    RAISE NOTICE '====================================================';
    RAISE NOTICE 'Total loan parameters: %', loan_param_count;
    RAISE NOTICE 'Total custom formulas created: %', formula_count;
    RAISE NOTICE 'Expected formulas: % (4 types × % parameters)', loan_param_count * 4, loan_param_count;
    RAISE NOTICE '';
    RAISE NOTICE 'Formula types created:';
    RAISE NOTICE '  • FLAT - Standard flat rate calculation';
    RAISE NOTICE '  • EFFECTIVE - Amortization schedule calculation';
    RAISE NOTICE '  • BALLOON - Balloon payment calculation';
    RAISE NOTICE '  • SEASONAL - Seasonal payment calculation';
    RAISE NOTICE '';
    RAISE NOTICE 'Usage: Include formula_id in simulation API requests';
    RAISE NOTICE '====================================================';
END;
$$;

-- Show all created formulas
SELECT 
    cf.id,
    cf.name,
    cf.installment_type,
    lp.product_type,
    cf.is_active,
    cf.created_at
FROM custom_formulas cf
JOIN loan_parameters lp ON cf.loan_parameter_id = lp.id
WHERE lp.agent_id IS NULL
ORDER BY cf.installment_type, lp.product_type;
