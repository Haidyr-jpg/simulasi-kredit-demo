#!/usr/bin/env tsx

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

// Load environment variables
config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface CustomFormulaConfig {
    name: string;
    description: string;
    installment_type: 'FLAT' | 'EFFECTIVE' | 'BALLOON' | 'SEASONAL';
    loan_parameter_id: number | null; // null means it applies to all loan parameters
    formulas: {
        monthly_installment: string;
        total_payment: string;
        interest_calculation?: string;
        principal_calculation?: string;
        fee_calculation?: string;
        monthly_principal?: string;
        monthly_interest?: string;
        remaining_principal?: string;
    };
    variables: Record<string, number>;
    validation_rules: {
        min_value?: number;
        max_value?: number;
        required_variables: string[];
        max_tenor?: number;
        min_tenor?: number;
    };
    is_active: boolean;
}

const defaultFormulas: Omit<CustomFormulaConfig, 'loan_parameter_id'>[] = [
    {
        name: 'Standard Flat Rate Formula',
        description: 'Standard flat rate calculation with fixed monthly installments. Interest is calculated on the full principal amount for the entire tenor.',
        installment_type: 'FLAT',
        formulas: {
            monthly_installment: '(total_loan_amount + (total_loan_amount * flat_rate * (tenor / 12))) / tenor',
            total_payment: 'total_loan_amount + (total_loan_amount * flat_rate * (tenor / 12))',
            interest_calculation: 'total_loan_amount * flat_rate * (tenor / 12)',
            principal_calculation: 'total_loan_amount / tenor',
            fee_calculation: 'admin_fee + fiducia_fee + (insurance_fee * insurance_multiplier)',
            monthly_principal: 'total_loan_amount / tenor',
            monthly_interest: '(total_loan_amount * flat_rate * (tenor / 12)) / tenor',
            remaining_principal: 'max(0, remaining_principal_prev - (total_loan_amount / tenor))'
        },
        variables: {},
        validation_rules: {
            min_value: 1000000,
            max_value: 10000000000,
            required_variables: [
                'principal', 'vehicle_price', 'down_payment', 'tenor',
                'flat_rate', 'admin_fee', 'fiducia_fee', 'insurance_fee',
                'insurance_multiplier', 'total_loan_amount'
            ],
            max_tenor: 84,
            min_tenor: 6
        },
        is_active: true
    },
    {
        name: 'Standard Effective Rate Formula',
        description: 'Standard effective rate calculation using amortization schedule. Interest is calculated on the remaining principal balance.',
        installment_type: 'EFFECTIVE',
        formulas: {
            monthly_installment: '(total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + (eff_rate / 12), -tenor))',
            total_payment: '((total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + (eff_rate / 12), -tenor))) * tenor',
            interest_calculation: 'remaining_principal_prev * (eff_rate / 12)',
            principal_calculation: '((total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + (eff_rate / 12), -tenor))) - (remaining_principal_prev * (eff_rate / 12))',
            fee_calculation: 'admin_fee + fiducia_fee + (insurance_fee * insurance_multiplier)',
            monthly_principal: '((total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + (eff_rate / 12), -tenor))) - (remaining_principal_prev * (eff_rate / 12))',
            monthly_interest: 'remaining_principal_prev * (eff_rate / 12)',
            remaining_principal: 'max(0, remaining_principal_prev - (((total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + (eff_rate / 12), -tenor))) - (remaining_principal_prev * (eff_rate / 12))))'
        },
        variables: {},
        validation_rules: {
            min_value: 1000000,
            max_value: 10000000000,
            required_variables: [
                'principal', 'vehicle_price', 'down_payment', 'tenor',
                'eff_rate', 'admin_fee', 'fiducia_fee', 'insurance_fee',
                'insurance_multiplier', 'total_loan_amount', 'remaining_principal_prev'
            ],
            max_tenor: 84,
            min_tenor: 6
        },
        is_active: true
    },
    {
        name: 'Standard Balloon Payment Formula',
        description: 'Balloon payment calculation with a large final payment. A percentage of the principal is deferred to the final payment.',
        installment_type: 'BALLOON',
        formulas: {
            monthly_installment: '((total_loan_amount - (total_loan_amount * balloon_percentage)) + ((total_loan_amount - (total_loan_amount * balloon_percentage)) * flat_rate * (tenor / 12))) / tenor',
            total_payment: '(total_loan_amount - (total_loan_amount * balloon_percentage)) + ((total_loan_amount - (total_loan_amount * balloon_percentage)) * flat_rate * (tenor / 12)) + (total_loan_amount * balloon_percentage)',
            interest_calculation: '((total_loan_amount - (total_loan_amount * balloon_percentage)) * flat_rate * (tenor / 12)) / tenor',
            principal_calculation: '(total_loan_amount - (total_loan_amount * balloon_percentage)) / tenor',
            fee_calculation: 'admin_fee + fiducia_fee + (insurance_fee * insurance_multiplier)',
            monthly_principal: '(total_loan_amount - (total_loan_amount * balloon_percentage)) / tenor',
            monthly_interest: '((total_loan_amount - (total_loan_amount * balloon_percentage)) * flat_rate * (tenor / 12)) / tenor',
            remaining_principal: 'month == tenor ? 0 : max(0, remaining_principal_prev - ((total_loan_amount - (total_loan_amount * balloon_percentage)) / tenor))'
        },
        variables: {
            balloon_percentage: 0.3 // 30% balloon payment
        },
        validation_rules: {
            min_value: 1000000,
            max_value: 10000000000,
            required_variables: [
                'principal', 'vehicle_price', 'down_payment', 'tenor',
                'flat_rate', 'admin_fee', 'fiducia_fee', 'insurance_fee',
                'insurance_multiplier', 'total_loan_amount', 'balloon_percentage'
            ],
            max_tenor: 60,
            min_tenor: 12
        },
        is_active: true
    },
    {
        name: 'Standard Seasonal Payment Formula',
        description: 'Seasonal payment calculation with varying monthly payments based on high and low seasons. Useful for seasonal businesses.',
        installment_type: 'SEASONAL',
        formulas: {
            monthly_installment: '(total_loan_amount + (total_loan_amount * flat_rate * (tenor / 12))) / tenor',
            total_payment: 'total_loan_amount + (total_loan_amount * flat_rate * (tenor / 12))',
            interest_calculation: '(total_loan_amount * flat_rate * (tenor / 12)) / tenor',
            principal_calculation: 'total_loan_amount / tenor',
            fee_calculation: 'admin_fee + fiducia_fee + (insurance_fee * insurance_multiplier)',
            monthly_principal: 'total_loan_amount / tenor',
            monthly_interest: '(total_loan_amount * flat_rate * (tenor / 12)) / tenor',
            remaining_principal: 'max(0, remaining_principal_prev - (total_loan_amount / tenor))'
        },
        variables: {
            low_adjustment: 0.8,    // 80% of normal payment in low season
            high_adjustment: 1.3,   // 130% of normal payment in high season
            normal_adjustment: 1.0  // 100% of normal payment in normal season
        },
        validation_rules: {
            min_value: 1000000,
            max_value: 10000000000,
            required_variables: [
                'principal', 'vehicle_price', 'down_payment', 'tenor',
                'flat_rate', 'admin_fee', 'fiducia_fee', 'insurance_fee',
                'insurance_multiplier', 'total_loan_amount'
            ],
            max_tenor: 84,
            min_tenor: 12
        },
        is_active: true
    }
];

async function getLoanParameterIds(): Promise<{ id: number; product_type: string }[]> {
    const { data: loanParams, error } = await supabase
        .from('loan_parameters')
        .select('id, product_type')
        .is('agent_id', null) // Only get master loan parameters
        .order('product_type');

    if (error) {
        throw new Error(`Failed to fetch loan parameters: ${error.message}`);
    }

    return loanParams || [];
}

async function seedCustomFormulas(): Promise<void> {
    try {
        console.log('🧮 Starting custom formulas seeding...');

        // Get all loan parameter IDs
        const loanParams = await getLoanParameterIds();

        if (loanParams.length === 0) {
            console.log('⚠️  No loan parameters found. Please run loan parameters seeder first.');
            return;
        }

        console.log(`📋 Found ${loanParams.length} loan parameters:`);
        loanParams.forEach(param => {
            console.log(`   - ${param.product_type} (ID: ${param.id})`);
        });

        let totalCreated = 0;
        let totalUpdated = 0;

        for (const formula of defaultFormulas) {
            console.log(`\n🧮 Processing formula: ${formula.name} (${formula.installment_type})`);

            // Create formula for each loan parameter
            for (const loanParam of loanParams) {
                const formulaConfig: CustomFormulaConfig = {
                    ...formula,
                    loan_parameter_id: loanParam.id,
                    name: `${formula.name} - ${loanParam.product_type.toUpperCase()}`
                };

                // Check if formula already exists
                const { data: existingFormula, error: checkError } = await supabase
                    .from('custom_formulas')
                    .select('id, name')
                    .eq('installment_type', formulaConfig.installment_type)
                    .eq('loan_parameter_id', formulaConfig.loan_parameter_id)
                    .limit(1);

                if (checkError) {
                    console.error(`❌ Error checking existing formula for ${loanParam.product_type}:`, checkError);
                    continue;
                }

                if (existingFormula && existingFormula.length > 0) {
                    console.log(`✅ Formula for "${loanParam.product_type}" already exists. Updating...`);

                    // Update existing formula
                    const { error: updateError } = await supabase
                        .from('custom_formulas')
                        .update({
                            name: formulaConfig.name,
                            description: formulaConfig.description,
                            formulas: formulaConfig.formulas,
                            variables: formulaConfig.variables,
                            validation_rules: formulaConfig.validation_rules,
                            is_active: formulaConfig.is_active
                        })
                        .eq('id', existingFormula[0].id);

                    if (updateError) {
                        console.error(`❌ Error updating formula for ${loanParam.product_type}:`, updateError);
                        continue;
                    }

                    console.log(`✅ Formula for "${loanParam.product_type}" updated successfully!`);
                    totalUpdated++;
                } else {
                    // Create new formula
                    const { error: createError } = await supabase
                        .from('custom_formulas')
                        .insert([formulaConfig]);

                    if (createError) {
                        console.error(`❌ Error creating formula for ${loanParam.product_type}:`, createError);
                        continue;
                    }

                    console.log(`✅ Formula for "${loanParam.product_type}" created successfully!`);
                    totalCreated++;
                }
            }

            // Display formula details
            console.log(`   📝 Description: ${formula.description}`);
            console.log(`   📊 Type: ${formula.installment_type}`);
            console.log(`   🔧 Variables: ${Object.keys(formula.variables).length > 0 ? Object.keys(formula.variables).join(', ') : 'None'}`);
            console.log(`   ✅ Active: ${formula.is_active ? 'Yes' : 'No'}`);
        }

        console.log('\n🎉 Custom formulas seeding completed!');
        console.log(`📊 Summary: ${totalCreated} created, ${totalUpdated} updated`);

        // Display all custom formulas
        const { data: allFormulas, error: listError } = await supabase
            .from('custom_formulas')
            .select(`
                id,
                name,
                installment_type,
                is_active,
                loan_parameters!inner(product_type),
                created_at
            `)
            .order('installment_type', { ascending: true })
            .order('loan_parameters.product_type', { ascending: true });

        if (listError) {
            console.error('❌ Error fetching custom formulas list:', listError);
            return;
        }

        console.log('\n📊 Current Formulas:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        let currentType = '';
        allFormulas?.forEach((formula, index) => {
            if (formula.installment_type !== currentType) {
                currentType = formula.installment_type;
                console.log(`\n🏷️  ${currentType} FORMULAS:`);
            }

            console.log(`   ${index + 1}. ${formula.name}`);
            const formulaWithParams = formula as unknown as { loan_parameters: { product_type: string } };
            console.log(`      🏭 Product: ${formulaWithParams.loan_parameters.product_type.toUpperCase()}`);
            console.log(`      ✅ Active: ${formula.is_active ? 'Yes' : 'No'}`);
            console.log(`      📅 Created: ${new Date(formula.created_at).toLocaleDateString()}`);
        });

        console.log('\n💡 Usage Tips:');
        console.log('   • Use formula_id parameter in simulation API to use custom formulas');
        console.log('   • Each formula is tied to a specific loan parameter and installment type');
        console.log('   • Custom variables can be adjusted per formula in the database');
        console.log('   • Formulas support mathematical expressions and built-in functions');

    } catch (error) {
        console.error('❌ Unexpected error during custom formulas seeding:', error);
        process.exit(1);
    }
}

// Run seeder if called directly
if (require.main === module) {
    seedCustomFormulas();
}

export { seedCustomFormulas };
