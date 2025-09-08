-- Create products table for loan product management
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    parameters JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_products_created_by ON products(created_by);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at);

-- Enable Row Level Security (RLS)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Create policies for products table
-- Users can view their own products and active products
CREATE POLICY "Users can view their own products" ON products
    FOR SELECT USING (
        auth.uid() = created_by OR is_active = true
    );

-- Users can insert their own products
CREATE POLICY "Users can insert their own products" ON products
    FOR INSERT WITH CHECK (
        auth.uid() = created_by
    );

-- Users can update their own products
CREATE POLICY "Users can update their own products" ON products
    FOR UPDATE USING (
        auth.uid() = created_by
    );

-- Users can delete their own products
CREATE POLICY "Users can delete their own products" ON products
    FOR DELETE USING (
        auth.uid() = created_by
    );

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_products_updated_at 
    BEFORE UPDATE ON products 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
