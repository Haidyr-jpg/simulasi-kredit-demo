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

async function getUserInfo() {
    console.log('🔍 Getting user information...');
    
    try {
        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (userError) {
            console.error('❌ Authentication error:', userError.message);
            console.log('Please sign in to your application first');
            return;
        }
        
        if (!user) {
            console.log('ℹ️  No user currently signed in');
            console.log('Please sign in to your application first');
            return;
        }
        
        console.log('✅ User authenticated successfully!');
        console.log('');
        console.log('📋 User Information:');
        console.log(`   ID: ${user.id}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Created: ${user.created_at}`);
        console.log('');
        console.log('📝 SQL Insert Instructions:');
        console.log('1. Copy your user ID above');
        console.log('2. Open sql/15_insert_sample_products.sql');
        console.log('3. Replace all instances of "YOUR_USER_ID_HERE" with your actual user ID');
        console.log('4. Run the SQL in your Supabase SQL Editor');
        console.log('');
        console.log('💡 Quick SQL Update Command:');
        console.log(`   sed -i '' 's/YOUR_USER_ID_HERE/${user.id}/g' sql/15_insert_sample_products.sql`);
        
    } catch (error) {
        console.error('❌ Unexpected error:', error);
    }
}

getUserInfo();
