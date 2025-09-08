# Database Migration Instructions

## Issue
The runtime error `Error fetching product: {}` occurs because the `products` table doesn't exist in your Supabase database.

## Solution
You need to run the database migration to create the `products` table.

## Steps to Fix

### 1. Access Supabase Dashboard
1. Go to your Supabase project dashboard
2. Navigate to the **SQL Editor** section

### 2. Run the Migration SQL
Copy and paste the following SQL into the SQL Editor and click **Run**:

```sql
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
```

### 3. Verify the Migration
After running the SQL, you should see:
- ✅ Table `products` created successfully
- ✅ Indexes created
- ✅ Row Level Security enabled
- ✅ Policies created
- ✅ Trigger function created

### 4. Test the Application
1. Refresh your application
2. Try to access a product page
3. The error should be resolved

## Alternative: Use Supabase CLI (if available)

If you have Supabase CLI installed, you can run:

```bash
supabase db push
```

## Troubleshooting

### If you get permission errors:
- Make sure you're logged in as a Supabase admin
- Check that your user has the necessary permissions

### If the table already exists:
- The `CREATE TABLE IF NOT EXISTS` will skip creation
- You can safely run the migration multiple times

### If you get policy errors:
- Make sure RLS is enabled
- Check that the auth.users table exists

## What This Migration Creates

1. **Products Table**: Stores loan product configurations
2. **Indexes**: For better query performance
3. **Row Level Security**: Ensures users can only access their own products
4. **Policies**: Define access rules for CRUD operations
5. **Triggers**: Automatically update timestamps

## After Migration

Once the migration is complete:
- ✅ Save button will persist data to database
- ✅ Products will be loaded from database
- ✅ User authentication will work properly
- ✅ Data will be secure and isolated per user
