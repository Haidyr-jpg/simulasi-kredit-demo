import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export interface LoanParameter {
    id?: number;
    product_type: string;
    flat_rate: number;
    eff_rate: number;
    admin_fee: number;
    fiducia_fee: number;
    insurance_fee: number;
    provision_rate: number;
    agent_id?: string | null; // UUID string, not number
    created_at?: string;
    updated_at?: string;
}

// GET - Fetch all loan parameters or a specific one by ID
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');
        const product_type = searchParams.get('product_type');
        const agent_id = searchParams.get('agent_id');

        const supabase = await createClient();

        let query = supabase.from('loan_parameters').select('*');

        if (id) {
            query = query.eq('id', id);
            const { data, error } = await query.single();
            if (error) {
                return NextResponse.json({ error: error.message }, { status: 400 });
            }
            return NextResponse.json({ data, success: true });
        } else if (product_type) {
            query = query.eq('product_type', product_type);

            // If agent_id is provided, filter by it, otherwise get master parameters (NULL)
            if (agent_id && agent_id !== 'null') {
                // Validate UUID format (basic check)
                const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
                if (!uuidRegex.test(agent_id)) {
                    return NextResponse.json({ error: 'Invalid agent_id format (must be UUID)' }, { status: 400 });
                }
                query = query.eq('agent_id', agent_id);
            } else {
                query = query.is('agent_id', null);
            }
        } else if (agent_id && agent_id !== 'null') {
            // Validate UUID format (basic check)
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
            if (!uuidRegex.test(agent_id)) {
                return NextResponse.json({ error: 'Invalid agent_id format (must be UUID)' }, { status: 400 });
            }
            query = query.eq('agent_id', agent_id);
        } else {
            // If no specific filters, get all including both master and agent-specific parameters
            // But if agent_id=null is explicitly requested, filter for master parameters only
            const explicitNull = searchParams.has('agent_id') && searchParams.get('agent_id') === 'null';
            if (explicitNull) {
                query = query.is('agent_id', null);
            }
        }

        const { data, error } = await query.order('product_type');

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }

        return NextResponse.json({ data, success: true });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}

// POST - Create a new loan parameter
export async function POST(req: NextRequest) {
    try {
        const body: Omit<LoanParameter, 'id' | 'created_at' | 'updated_at'> = await req.json();

        // Validate required fields
        const requiredFields = ['product_type', 'flat_rate', 'eff_rate', 'admin_fee', 'fiducia_fee', 'insurance_fee', 'provision_rate'];
        for (const field of requiredFields) {
            if (!(field in body) || body[field as keyof typeof body] === null || body[field as keyof typeof body] === undefined) {
                return NextResponse.json({ error: `${field} is required` }, { status: 400 });
            }
        }

        // Validate numeric fields
        const numericFields = ['flat_rate', 'eff_rate', 'admin_fee', 'fiducia_fee', 'insurance_fee', 'provision_rate'];
        for (const field of numericFields) {
            if (typeof body[field as keyof typeof body] !== 'number' || isNaN(body[field as keyof typeof body] as number)) {
                return NextResponse.json({ error: `${field} must be a valid number` }, { status: 400 });
            }
        }

        // Parse agent_id if provided
        // Handle agent_id processing
        const processedBody: typeof body & { agent_id?: string | null } = { ...body };
        if ('agent_id' in body) {
            const agentId = (body as Record<string, unknown>).agent_id;
            if (agentId !== undefined && agentId !== null) {
                if (typeof agentId === 'string') {
                    if (agentId.trim() === '') {
                        processedBody.agent_id = null;
                    } else {
                        // Validate UUID format
                        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
                        if (!uuidRegex.test(agentId)) {
                            return NextResponse.json({ error: 'Invalid agent_id format (must be UUID)' }, { status: 400 });
                        }
                        processedBody.agent_id = agentId;
                    }
                } else {
                    return NextResponse.json({ error: 'agent_id must be a string (UUID)' }, { status: 400 });
                }
            } else {
                processedBody.agent_id = null; // Ensure null for master parameters
            }
        }

        const supabase = await createClient();

        const { data, error } = await supabase
            .from('loan_parameters')
            .insert([processedBody])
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

// PUT - Update an existing loan parameter
export async function PUT(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'ID is required for update' }, { status: 400 });
        }

        const body: Partial<Omit<LoanParameter, 'id' | 'created_at' | 'updated_at'>> = await req.json();

        // Validate numeric fields if provided
        const numericFields = ['flat_rate', 'eff_rate', 'admin_fee', 'fiducia_fee', 'insurance_fee', 'provision_rate'];
        for (const field of numericFields) {
            if (field in body && (typeof body[field as keyof typeof body] !== 'number' || isNaN(body[field as keyof typeof body] as number))) {
                return NextResponse.json({ error: `${field} must be a valid number` }, { status: 400 });
            }
        }

        // Handle agent_id processing for updates
        const processedBody: typeof body & { agent_id?: string | null } = { ...body };
        if ('agent_id' in body) {
            const agentId = (body as Record<string, unknown>).agent_id;
            if (agentId !== undefined && agentId !== null) {
                if (typeof agentId === 'string') {
                    if (agentId.trim() === '') {
                        processedBody.agent_id = null;
                    } else {
                        // Validate UUID format
                        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
                        if (!uuidRegex.test(agentId)) {
                            return NextResponse.json({ error: 'Invalid agent_id format (must be UUID)' }, { status: 400 });
                        }
                        processedBody.agent_id = agentId;
                    }
                } else {
                    return NextResponse.json({ error: 'agent_id must be a string (UUID)' }, { status: 400 });
                }
            } else {
                processedBody.agent_id = null;
            }
        }

        const supabase = await createClient();

        const { data, error } = await supabase
            .from('loan_parameters')
            .update(processedBody)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }

        if (!data) {
            return NextResponse.json({ error: 'Loan parameter not found' }, { status: 404 });
        }

        return NextResponse.json({ data, success: true });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}

// DELETE - Delete a loan parameter
export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'ID is required for deletion' }, { status: 400 });
        }

        const supabase = await createClient();

        const { data, error } = await supabase
            .from('loan_parameters')
            .delete()
            .eq('id', id)
            .select()
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }

        if (!data) {
            return NextResponse.json({ error: 'Loan parameter not found' }, { status: 404 });
        }

        return NextResponse.json({ data, success: true, message: 'Loan parameter deleted successfully' });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}
