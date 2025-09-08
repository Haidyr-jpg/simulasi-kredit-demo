import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function GET() {
    try {
        const supabase = await createClient();

        const { data: partners, error } = await supabase
            .from('partners')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data: partners });
    } catch (error) {
        console.error('Error fetching partners:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const body = await request.json();

        const { name, domain, allowed_origins = [], embed_settings = {}, implementation_code = null } = body;

        if (!name || !domain) {
            return NextResponse.json({ error: 'Name and domain are required' }, { status: 400 });
        }

        const { data: partner, error } = await supabase
            .from('partners')
            .insert([{
                name,
                domain,
                allowed_origins,
                embed_settings,
                implementation_code
            }])
            .select()
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data: partner });
    } catch (error) {
        console.error('Error creating partner:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function PUT(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Partner ID is required' }, { status: 400 });
        }

        const body = await request.json();
        const { name, domain, allowed_origins, embed_settings, is_active, implementation_code } = body;

        const { data: partner, error } = await supabase
            .from('partners')
            .update({
                name,
                domain,
                allowed_origins,
                embed_settings,
                is_active,
                implementation_code,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data: partner });
    } catch (error) {
        console.error('Error updating partner:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Partner ID is required' }, { status: 400 });
        }

        const { error } = await supabase
            .from('partners')
            .delete()
            .eq('id', id);

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ message: 'Partner deleted successfully' });
    } catch (error) {
        console.error('Error deleting partner:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
