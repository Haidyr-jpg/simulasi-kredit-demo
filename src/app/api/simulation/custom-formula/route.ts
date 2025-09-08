import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { formulaEngine, CustomFormulaConfig } from '@/utils/formula-engine';
import { loadSimulationConfig } from '@/utils/simulation-config';

// Types for API
interface FormulaExecutionInput {
    vehiclePrice: number;
    downPayment: number;
    tenor: number;
    flat_rate: number;
    eff_rate: number;
    admin_fee: number;
    fiducia_fee: number;
    insurance_fee: number;
    provision_rate: number;
    insurance_multiplier: number;
    formula_id: string;
    [key: string]: string | number;
}

// GET - Fetch all custom formulas
export async function GET() {
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from('custom_formulas')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data);
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const input = await req.json();
        if ('formula_id' in input) {
            return executeCustomFormulaSimulation(input as FormulaExecutionInput);
        } else {
            return createCustomFormula(input as Omit<CustomFormulaConfig, 'id' | 'created_at' | 'updated_at'>);
        }
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 400 });
    }
}

async function createCustomFormula(config: Omit<CustomFormulaConfig, 'id' | 'created_at' | 'updated_at'>) {
    const validationErrors = formulaEngine.validateFormulaConfig(config as CustomFormulaConfig);
    if (validationErrors.length > 0) {
        return NextResponse.json({ error: 'Formula validation failed', validation_errors: validationErrors }, { status: 400 });
    }
    const supabase = await createClient();
    const { data, error } = await supabase.from('custom_formulas').insert(config).select().single();
    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(data, { status: 201 });
}

async function executeCustomFormulaSimulation(input: FormulaExecutionInput) {
    const supabase = await createClient();
    const { data: formula, error: formulaError } = await supabase
        .from('custom_formulas')
        .select('*')
        .eq('id', input.formula_id)
        .eq('is_active', true)
        .single();
    if (formulaError || !formula) {
        return NextResponse.json({ error: 'Custom formula not found or inactive' }, { status: 404 });
    }

    // Load simulation configuration for seasonal adjustments
    const simulationConfig = await loadSimulationConfig();

    const baseContext = {
        principal: input.vehiclePrice - input.downPayment,
        vehicle_price: input.vehiclePrice,
        down_payment: input.downPayment,
        tenor: input.tenor,
        flat_rate: input.flat_rate,
        eff_rate: input.eff_rate,
        admin_fee: input.admin_fee,
        fiducia_fee: input.fiducia_fee,
        insurance_fee: input.insurance_fee,
        provision_rate: input.provision_rate,
        insurance_multiplier: input.insurance_multiplier
    };

    try {
        const result = formulaEngine.executeWithBreakdown(formula, baseContext, simulationConfig);
        return NextResponse.json({
            monthly_installment: result.monthlyInstallment,
            total_payment: result.totalPayment,
            breakdown: result.breakdown,
            formula_id: input.formula_id
        });
    } catch (error) {
        return NextResponse.json({ error: `Formula execution failed: ${(error as Error).message}` }, { status: 400 });
    }
}

// PUT - Update a custom formula
export async function PUT(req: NextRequest) {
    try {
        const input = await req.json();
        const { id, ...updateData } = input;

        if (!id) {
            return NextResponse.json({ error: 'Formula ID is required' }, { status: 400 });
        }

        // Validate the formula configuration
        const validationErrors = formulaEngine.validateFormulaConfig(updateData as CustomFormulaConfig);
        if (validationErrors.length > 0) {
            return NextResponse.json({ error: 'Formula validation failed', validation_errors: validationErrors }, { status: 400 });
        }

        const supabase = await createClient();
        const { data, error } = await supabase
            .from('custom_formulas')
            .update({ ...updateData, updated_at: new Date().toISOString() })
            .eq('id', id)
            .select()
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data);
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}

// DELETE - Delete a custom formula
export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Formula ID is required' }, { status: 400 });
        }

        const supabase = await createClient();
        const { error } = await supabase
            .from('custom_formulas')
            .delete()
            .eq('id', id);

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}
