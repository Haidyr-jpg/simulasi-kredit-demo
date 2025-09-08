import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ productId: string }> }
) {
    try {
        const supabase = await createClient();
        
        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { productId } = await params;

        // Get specific product
        const { data: product, error } = await supabase
            .from('products')
            .select('*')
            .eq('id', productId)
            .eq('created_by', user.id)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return NextResponse.json({ error: 'Product not found' }, { status: 404 });
            }
            console.error('Error fetching product:', error);
            return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
        }

        return NextResponse.json(product);
    } catch (error) {
        console.error('Error in GET /api/products/[productId]:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ productId: string }> }
) {
    try {
        const supabase = await createClient();
        
        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { productId } = await params;
        const body = await request.json();
        const { name, description, parameters, is_active } = body;

        // Validate required fields
        if (!name || !parameters) {
            return NextResponse.json({ error: 'Name and parameters are required' }, { status: 400 });
        }

        // Update product
        const { data: product, error } = await supabase
            .from('products')
            .update({
                name,
                description,
                parameters,
                is_active,
                updated_at: new Date().toISOString()
            })
            .eq('id', productId)
            .eq('created_by', user.id)
            .select()
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return NextResponse.json({ error: 'Product not found' }, { status: 404 });
            }
            console.error('Error updating product:', error);
            return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
        }

        return NextResponse.json(product);
    } catch (error) {
        console.error('Error in PUT /api/products/[productId]:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ productId: string }> }
) {
    try {
        const supabase = await createClient();
        
        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { productId } = await params;

        // Delete product
        const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', productId)
            .eq('created_by', user.id);

        if (error) {
            console.error('Error deleting product:', error);
            return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
        }

        return NextResponse.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Error in DELETE /api/products/[productId]:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
