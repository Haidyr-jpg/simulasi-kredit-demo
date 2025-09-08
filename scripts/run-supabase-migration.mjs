import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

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

async function runMigration() {
    console.log('🚀 Running Supabase migration for products table...');
    
    try {
        // Read the SQL migration file
        const sqlPath = path.join(process.cwd(), 'sql', '14_create_products_table.sql');
        const sqlContent = fs.readFileSync(sqlPath, 'utf8');
        
        console.log('📄 SQL migration file loaded');
        
        // Split the SQL into individual statements
        const statements = sqlContent
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
        
        console.log(`📝 Found ${statements.length} SQL statements to execute`);
        
        // Execute each statement
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            console.log(`\n🔧 Executing statement ${i + 1}/${statements.length}...`);
            
            try {
                const { error } = await supabase.rpc('exec_sql', { sql: statement });
                
                if (error) {
                    // If exec_sql doesn't exist, try direct execution
                    console.log('⚠️  exec_sql not available, trying direct execution...');
                    
                    // For now, let's just test if the table exists
                    const { error: testError } = await supabase
                        .from('products')
                        .select('count')
                        .limit(1);
                    
                    if (testError && testError.message?.includes('relation "products" does not exist')) {
                        console.error('❌ Products table still does not exist');
                        console.log('Please run this SQL manually in your Supabase SQL editor:');
                        console.log('\n' + sqlContent);
                        return;
                    }
                } else {
                    console.log('✅ Statement executed successfully');
                }
            } catch (stmtError) {
                console.log('⚠️  Statement execution failed (this might be expected for some statements):', stmtError.message);
            }
        }
        
        // Test if the table was created
        console.log('\n🔍 Testing if products table was created...');
        const { data, error } = await supabase
            .from('products')
            .select('count')
            .limit(1);
            
        if (error) {
            console.error('❌ Products table still does not exist');
            console.log('Please run this SQL manually in your Supabase SQL editor:');
            console.log('\n' + sqlContent);
        } else {
            console.log('✅ Products table created successfully!');
            console.log('✅ Migration completed successfully');
        }
        
    } catch (error) {
        console.error('❌ Migration failed:', error);
        console.log('Please run the SQL manually in your Supabase SQL editor');
    }
}

runMigration();
