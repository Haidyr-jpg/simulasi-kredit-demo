import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase environment variables');
    console.log('Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env file');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
    console.log('🔍 Testing database connection...');
    
    try {
        // Test basic connection
        const { error } = await supabase
            .from('products')
            .select('count')
            .limit(1);
            
        if (error) {
            if (error.message?.includes('relation "products" does not exist')) {
                console.error('❌ Products table does not exist!');
                console.log('Please run the migration: ./scripts/run-migration.sh');
                return;
            }
            console.error('❌ Database connection error:', error);
            return;
        }
        
        console.log('✅ Database connection successful');
        console.log('✅ Products table exists');
        
        // Test authentication
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) {
            console.log('⚠️  Authentication error (expected if not signed in):', authError.message);
        } else if (user) {
            console.log('✅ User authenticated:', user.email);
        } else {
            console.log('ℹ️  No user currently signed in');
        }
        
    } catch (error) {
        console.error('❌ Unexpected error:', error);
    }
}

testConnection();
