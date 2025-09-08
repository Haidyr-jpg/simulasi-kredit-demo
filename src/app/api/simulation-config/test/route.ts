import { NextRequest, NextResponse } from 'next/server';
import { loadSimulationConfigForLoanParameter } from '@/utils/simulation-config';
import { createClient } from '@/utils/supabase/server';

// GET - Test simulation configuration loading for loan parameters
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const loan_parameter_id = searchParams.get('loan_parameter_id');

        const supabase = await createClient();

        // Get all loan parameters for testing
        const { data: loanParams, error: loanParamsError } = await supabase
            .from('loan_parameters')
            .select('*')
            .order('id');

        if (loanParamsError) {
            return NextResponse.json({ error: loanParamsError.message }, { status: 400 });
        }

        const results = [];

        if (loan_parameter_id) {
            // Test specific loan parameter
            const paramId = parseInt(loan_parameter_id);
            const config = await loadSimulationConfigForLoanParameter(paramId);

            const loanParam = loanParams?.find(p => p.id === paramId);

            results.push({
                loan_parameter_id: paramId,
                loan_parameter: loanParam,
                config: config,
                config_source: 'parameter-specific or master fallback'
            });
        } else {
            // Test master configuration
            const masterConfig = await loadSimulationConfigForLoanParameter(null);

            results.push({
                loan_parameter_id: null,
                loan_parameter: null,
                config: masterConfig,
                config_source: 'master'
            });

            // Test all loan parameters
            if (loanParams) {
                for (const loanParam of loanParams) {
                    const config = await loadSimulationConfigForLoanParameter(loanParam.id);
                    results.push({
                        loan_parameter_id: loanParam.id,
                        loan_parameter: loanParam,
                        config: config,
                        config_source: 'parameter-specific or master fallback'
                    });
                }
            }
        }

        return NextResponse.json({
            success: true,
            message: 'Configuration loading test completed',
            results: results,
            total_loan_parameters: loanParams?.length || 0
        });

    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}
