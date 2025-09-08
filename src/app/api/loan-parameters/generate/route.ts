import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/utils/supabase/service';
import { getCurrentUserRole } from '@/utils/role-management';

// POST - Generate loan parameters for a specific agent by copying master parameters
export async function POST(req: NextRequest) {
    try {
        const { agent_id } = await req.json();

        if (!agent_id) {
            return NextResponse.json({ error: 'Agent ID is required' }, { status: 400 });
        }

        // Validate UUID format
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(agent_id)) {
            return NextResponse.json({ error: 'Invalid agent_id format (must be UUID)' }, { status: 400 });
        }

        // Check if current user is super admin
        const userRole = await getCurrentUserRole();
        if (userRole !== 'super_admin') {
            return NextResponse.json({ error: 'Unauthorized: Only super admin can generate loan parameters' }, { status: 403 });
        }

        // Use service client for admin operations to bypass RLS
        const supabase = createServiceClient();

        // Check if agent exists
        const { data: agent, error: agentError } = await supabase
            .from('user_profiles')
            .select('id, first_name, last_name')
            .eq('id', agent_id)
            .single();

        if (agentError || !agent) {
            return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
        }

        // Check if agent already has loan parameters
        const { data: existingParams, error: existingError } = await supabase
            .from('loan_parameters')
            .select('id, product_type')
            .eq('agent_id', agent_id);

        if (existingError) {
            return NextResponse.json({ error: 'Failed to check existing parameters' }, { status: 500 });
        }

        if (existingParams && existingParams.length > 0) {
            return NextResponse.json({
                error: 'Agent already has loan parameters assigned',
                existing_parameters: existingParams
            }, { status: 409 });
        }

        // Get all master loan parameters (agent_id = null)
        const { data: masterParams, error: masterError } = await supabase
            .from('loan_parameters')
            .select('product_type, flat_rate, eff_rate, admin_fee, fiducia_fee, insurance_fee, provision_rate')
            .is('agent_id', null);

        if (masterError) {
            return NextResponse.json({ error: 'Failed to fetch master loan parameters' }, { status: 500 });
        }

        if (!masterParams || masterParams.length === 0) {
            return NextResponse.json({
                error: 'No master loan parameters found. Please create master parameters first.'
            }, { status: 404 });
        }

        // Create agent-specific parameters by copying master parameters
        const agentParams = masterParams.map(param => ({
            ...param,
            agent_id: agent_id
        }));

        const { data: createdParams, error: createError } = await supabase
            .from('loan_parameters')
            .insert(agentParams)
            .select();

        if (createError) {
            return NextResponse.json({ error: createError.message }, { status: 400 });
        }

        return NextResponse.json({
            data: createdParams,
            success: true,
            message: `Successfully generated ${createdParams.length} loan parameters for agent ${agent.first_name} ${agent.last_name}`
        }, { status: 201 });

    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}
