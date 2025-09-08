import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export interface GenerateConfigRequest {
    loan_parameter_id: number;
    overwrite?: boolean; // Whether to overwrite existing configs
}

// Default configuration structure that will be copied for each loan parameter
const DEFAULT_CONFIGS = [
    {
        config_key: 'tenors',
        config_value: [12, 24, 36, 48],
        config_type: 'array' as const,
        description: 'Available loan tenors in months'
    },
    {
        config_key: 'balloonPercentage',
        config_value: 0.3,
        config_type: 'number' as const,
        description: 'Balloon payment percentage (30%)'
    },
    {
        config_key: 'insuranceTypeFeeMultiplier',
        config_value: {
            "All Risk": 1,
            "Kombinasi": 1,
            "TLO": 0.5
        },
        config_type: 'object' as const,
        description: 'Insurance type fee multipliers'
    },
    {
        config_key: 'seasonalLowMonths',
        config_value: 3,
        config_type: 'number' as const,
        description: 'Number of low payment months in seasonal loan'
    },
    {
        config_key: 'seasonalHighMonths',
        config_value: 9,
        config_type: 'number' as const,
        description: 'Number of high payment months in seasonal loan'
    },
    {
        config_key: 'seasonalLowAdjustment',
        config_value: 0.75,
        config_type: 'number' as const,
        description: 'Low payment adjustment factor (25% lower)'
    },
    {
        config_key: 'seasonalHighAdjustment',
        config_value: 1.25,
        config_type: 'number' as const,
        description: 'High payment adjustment factor (25% higher)'
    }
];

// POST - Generate simulation configurations for a loan parameter
export async function POST(req: NextRequest) {
    try {
        const body: GenerateConfigRequest = await req.json();

        if (!body.loan_parameter_id) {
            return NextResponse.json({ error: 'loan_parameter_id is required' }, { status: 400 });
        }

        const supabase = await createClient();

        // First, verify that the loan parameter exists
        const { data: loanParam, error: loanParamError } = await supabase
            .from('loan_parameters')
            .select('*')
            .eq('id', body.loan_parameter_id)
            .single();

        if (loanParamError || !loanParam) {
            return NextResponse.json({ error: 'Loan parameter not found' }, { status: 404 });
        }

        // Check if configurations already exist for this loan parameter
        const { data: existingConfigs, error: existingError } = await supabase
            .from('simulation_configs')
            .select('config_key')
            .eq('loan_parameter_id', body.loan_parameter_id);

        if (existingError) {
            return NextResponse.json({ error: existingError.message }, { status: 400 });
        }

        if (existingConfigs && existingConfigs.length > 0 && !body.overwrite) {
            return NextResponse.json({
                error: 'Simulation configurations already exist for this loan parameter. Use overwrite=true to replace them.',
                existing_configs: existingConfigs.map(c => c.config_key)
            }, { status: 409 });
        }

        // If overwrite is true, delete existing configurations
        if (body.overwrite && existingConfigs && existingConfigs.length > 0) {
            const { error: deleteError } = await supabase
                .from('simulation_configs')
                .delete()
                .eq('loan_parameter_id', body.loan_parameter_id);

            if (deleteError) {
                return NextResponse.json({ error: deleteError.message }, { status: 400 });
            }
        }

        // Generate configurations based on the loan parameter's product type
        const configsToInsert = DEFAULT_CONFIGS.map(config => ({
            ...config,
            loan_parameter_id: body.loan_parameter_id,
            description: `${config.description} (for ${loanParam.product_type})`,
            is_active: true
        }));

        // Insert the configurations
        const results = [];
        for (const config of configsToInsert) {
            const { data, error } = await supabase
                .from('simulation_configs')
                .insert([config])
                .select()
                .single();

            if (error) {
                console.error(`Error creating config ${config.config_key}:`, error);
                return NextResponse.json({
                    error: `Failed to create configuration: ${config.config_key}`,
                    details: error.message
                }, { status: 400 });
            } else {
                results.push(data);
            }
        }

        return NextResponse.json({
            data: results,
            success: true,
            message: `Generated ${results.length} simulation configurations for loan parameter: ${loanParam.product_type}`,
            loan_parameter: loanParam
        }, { status: 201 });

    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}
