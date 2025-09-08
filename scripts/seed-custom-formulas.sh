#!/bin/bash

# Formulas Seeder Execution Script
# This script runs the TypeScript seeder for custom formulas

echo "🧮 Formulas Seeder"
echo "========================="
echo ""

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "❌ Error: .env.local file not found"
    echo "Please create .env.local with your Supabase configuration:"
    echo "NEXT_PUBLIC_SUPABASE_URL=your_supabase_url"
    echo "NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key"
    exit 1
fi

# Check if loan parameters exist
echo "🔍 Checking prerequisites..."

# Check if tsx is available
if ! command -v tsx &> /dev/null; then
    echo "⚠️  tsx not found. Installing..."
    npm install -g tsx
fi

# Run the seeder
echo "🚀 Running custom formulas seeder..."
echo ""

tsx seeds/seed-custom-formulas.ts

echo ""
echo "✅ Custom formulas seeder execution completed!"
echo ""
echo "💡 Next steps:"
echo "   • Verify formulas in Supabase dashboard"
echo "   • Test formulas using the simulation API with formula_id parameter"
echo "   • Customize formula variables as needed for your business logic"
