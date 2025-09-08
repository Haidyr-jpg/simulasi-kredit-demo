#!/bin/bash

# Run database migration for products table
echo "Running database migration for products table..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "Error: .env file not found. Please create one with your Supabase credentials."
    exit 1
fi

# Source environment variables
source .env

# Check if required environment variables are set
if [ -z "$NEXT_PUBLIC_SUPABASE_URL" ] || [ -z "$NEXT_PUBLIC_SUPABASE_ANON_KEY" ]; then
    echo "Error: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set in .env file"
    exit 1
fi

# Run the migration SQL
echo "Creating products table..."
psql "$NEXT_PUBLIC_SUPABASE_URL" -f sql/14_create_products_table.sql

if [ $? -eq 0 ]; then
    echo "✅ Products table migration completed successfully!"
else
    echo "❌ Migration failed. Please check your database connection and try again."
    exit 1
fi
