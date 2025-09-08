import { createClient } from '@/utils/supabase/client';

interface Parameter {
    id: string;
    name: string;
    label: string;
    type: 'input' | 'variable' | 'formula' | 'datasource';
    format: 'currency' | 'percentage' | 'integer' | 'decimal';
    value: string | number;
    formula?: string;
    description?: string;
    order: number;
    required?: boolean;
    dataSource?: {
        type: 'api' | 'database' | 'file' | 'calculation';
        url?: string;
        method?: 'GET' | 'POST' | 'PUT';
        headers?: { [key: string]: string };
        body?: string;
        query?: string;
        mapping?: { [key: string]: string };
        calculation?: string;
        refreshInterval?: number;
        cacheDuration?: number;
    };
}

export interface Product {
    id: string;
    name: string;
    description?: string;
    parameters: Parameter[];
    is_active: boolean;
    created_by?: string;
    created_at: string;
    updated_at: string;
}

export class ProductService {
    private supabase = createClient();

    async getProducts(): Promise<Product[]> {
        const { data: { user }, error: userError } = await this.supabase.auth.getUser();
        if (userError || !user) {
            throw new Error('Unauthorized');
        }

        const { data: products, error } = await this.supabase
            .from('products')
            .select('*')
            .eq('created_by', user.id)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching products:', error);
            throw new Error('Failed to fetch products');
        }

        return products || [];
    }

    async getProduct(id: string): Promise<Product> {
        const { data: { user }, error: userError } = await this.supabase.auth.getUser();
        if (userError) {
            console.error('Authentication error:', userError);
            throw new Error(`Authentication failed: ${userError.message}`);
        }
        if (!user) {
            throw new Error('User not authenticated. Please sign in.');
        }

        const { data: product, error } = await this.supabase
            .from('products')
            .select('*')
            .eq('id', id)
            .eq('created_by', user.id)
            .single();

        if (error) {
            console.error('Error fetching product:', {
                error,
                errorCode: error.code,
                errorMessage: error.message,
                errorDetails: error.details,
                productId: id,
                userId: user?.id
            });
            
            if (error.code === 'PGRST116') {
                throw new Error('Product not found');
            }
            
            // Check if it's a table not found error
            if (error.message?.includes('relation "products" does not exist')) {
                throw new Error('Database table not found. Please run the migration first.');
            }
            
            throw new Error(`Failed to fetch product: ${error.message || 'Unknown error'}`);
        }

        return product;
    }

    async createProduct(productData: Omit<Product, 'id' | 'created_at' | 'updated_at' | 'created_by'>): Promise<Product> {
        const { data: { user }, error: userError } = await this.supabase.auth.getUser();
        if (userError || !user) {
            throw new Error('Unauthorized');
        }

        const { data: product, error } = await this.supabase
            .from('products')
            .insert({
                ...productData,
                created_by: user.id
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating product:', error);
            throw new Error('Failed to create product');
        }

        return product;
    }

    async updateProduct(id: string, productData: Partial<Product>): Promise<Product> {
        const { data: { user }, error: userError } = await this.supabase.auth.getUser();
        if (userError || !user) {
            throw new Error('Unauthorized');
        }

        const { data: product, error } = await this.supabase
            .from('products')
            .update({
                ...productData,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .eq('created_by', user.id)
            .select()
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                throw new Error('Product not found');
            }
            console.error('Error updating product:', error);
            throw new Error('Failed to update product');
        }

        return product;
    }

    async deleteProduct(id: string): Promise<void> {
        const { data: { user }, error: userError } = await this.supabase.auth.getUser();
        if (userError || !user) {
            throw new Error('Unauthorized');
        }

        const { error } = await this.supabase
            .from('products')
            .delete()
            .eq('id', id)
            .eq('created_by', user.id);

        if (error) {
            console.error('Error deleting product:', error);
            throw new Error('Failed to delete product');
        }
    }
}

export const productService = new ProductService();
