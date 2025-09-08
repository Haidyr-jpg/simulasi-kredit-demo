import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export interface SimulationConfig {
    id?: number;
    config_key: string;
    config_value: string | number | boolean | Array<unknown> | Record<string, unknown>;
    config_type: 'number' | 'string' | 'boolean' | 'array' | 'object';
    description?: string;
    loan_parameter_id?: number | null;
    is_active?: boolean;
    created_at?: string;
    updated_at?: string;
}

// Default configuration structure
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

// GET - Fetch all simulation configurations or a specific one by key
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');
        const config_key = searchParams.get('config_key');
        const loan_parameter_id = searchParams.get('loan_parameter_id');

        const supabase = await createClient();

        let query = supabase.from('simulation_configs').select('*');

        if (id) {
            query = query.eq('id', id);
            const { data, error } = await query.single();
            if (error) {
                return NextResponse.json({ error: error.message }, { status: 400 });
            }
            return NextResponse.json({ data, success: true });
        } else if (config_key) {
            query = query.eq('config_key', config_key);

            // If loan_parameter_id is provided, filter by it, otherwise get master configs (NULL)
            if (loan_parameter_id && loan_parameter_id !== 'null') {
                const paramId = parseInt(loan_parameter_id);
                if (isNaN(paramId)) {
                    return NextResponse.json({ error: 'Invalid loan_parameter_id format' }, { status: 400 });
                }
                query = query.eq('loan_parameter_id', paramId);
            } else {
                query = query.is('loan_parameter_id', null);
            }

            const { data, error } = await query.single();
            if (error) {
                return NextResponse.json({ error: error.message }, { status: 400 });
            }
            return NextResponse.json({ data, success: true });
        } else if (loan_parameter_id && loan_parameter_id !== 'null') {
            const paramId = parseInt(loan_parameter_id);
            if (isNaN(paramId)) {
                return NextResponse.json({ error: 'Invalid loan_parameter_id format' }, { status: 400 });
            }
            query = query.eq('loan_parameter_id', paramId);
        } else {
            // If no specific filters, get all including both master and parameter-specific configs
            // But if loan_parameter_id=null is explicitly requested, filter for master configs only
            const explicitNull = searchParams.has('loan_parameter_id') && searchParams.get('loan_parameter_id') === 'null';
            if (explicitNull) {
                query = query.is('loan_parameter_id', null);
            }
        }

        const { data, error } = await query.order('config_key');

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }

        return NextResponse.json({ data, success: true });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}

// POST - Create or initialize simulation configurations
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        // If initializing with defaults
        if (body.initialize === true) {
            const supabase = await createClient();

            const results = [];
            for (const config of DEFAULT_CONFIGS) {
                const { data, error } = await supabase
                    .from('simulation_configs')
                    .upsert([config], { onConflict: 'config_key', ignoreDuplicates: false })
                    .select()
                    .single();

                if (error) {
                    console.error(`Error initializing ${config.config_key}:`, error);
                } else {
                    results.push(data);
                }
            }

            return NextResponse.json({
                data: results,
                success: true,
                message: 'Simulation configurations initialized'
            }, { status: 201 });
        }

        // Regular creation
        const configData: Omit<SimulationConfig, 'id' | 'created_at' | 'updated_at'> = body;

        // Validate required fields
        const requiredFields = ['config_key', 'config_value', 'config_type'];
        for (const field of requiredFields) {
            if (!(field in configData) || configData[field as keyof typeof configData] === null || configData[field as keyof typeof configData] === undefined) {
                return NextResponse.json({ error: `${field} is required` }, { status: 400 });
            }
        }

        // Validate config_type
        const validTypes = ['number', 'string', 'boolean', 'array', 'object'];
        if (!validTypes.includes(configData.config_type)) {
            return NextResponse.json({ error: `config_type must be one of: ${validTypes.join(', ')}` }, { status: 400 });
        }

        const supabase = await createClient();

        const { data, error } = await supabase
            .from('simulation_configs')
            .insert([configData])
            .select()
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }

        return NextResponse.json({ data, success: true }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}

// PUT - Update an existing simulation configuration
export async function PUT(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');
        const config_key = searchParams.get('config_key');

        if (!id && !config_key) {
            return NextResponse.json({ error: 'ID or config_key is required for update' }, { status: 400 });
        }

        const body: Partial<Omit<SimulationConfig, 'id' | 'created_at' | 'updated_at'>> = await req.json();

        // Validate config_type if provided
        if (body.config_type) {
            const validTypes = ['number', 'string', 'boolean', 'array', 'object'];
            if (!validTypes.includes(body.config_type)) {
                return NextResponse.json({ error: `config_type must be one of: ${validTypes.join(', ')}` }, { status: 400 });
            }
        }

        const supabase = await createClient();

        let query = supabase
            .from('simulation_configs')
            .update(body);

        if (id) {
            query = query.eq('id', id);
        } else {
            query = query.eq('config_key', config_key);
        }

        const { data, error } = await query
            .select()
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }

        if (!data) {
            return NextResponse.json({ error: 'Simulation configuration not found' }, { status: 404 });
        }

        return NextResponse.json({ data, success: true });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}

// DELETE - Delete a simulation configuration
export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');
        const config_key = searchParams.get('config_key');

        if (!id && !config_key) {
            return NextResponse.json({ error: 'ID or config_key is required for deletion' }, { status: 400 });
        }

        const supabase = await createClient();

        let query = supabase
            .from('simulation_configs')
            .delete();

        if (id) {
            query = query.eq('id', id);
        } else {
            query = query.eq('config_key', config_key);
        }

        const { data, error } = await query
            .select()
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }

        if (!data) {
            return NextResponse.json({ error: 'Simulation configuration not found' }, { status: 404 });
        }

        return NextResponse.json({
            data,
            success: true,
            message: 'Simulation configuration deleted successfully'
        });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}
