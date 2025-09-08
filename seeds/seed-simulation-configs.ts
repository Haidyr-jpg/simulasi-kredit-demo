import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

// Load environment variables
config({ path: '.env.local' });

console.log('Environment variables loaded:');
console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Set' : 'Not set');
console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Set' : 'Not set');

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function seedSimulationConfigs() {
    const data = [
        {
            config_key: 'tenors',
            config_value: [12, 24, 36, 48],
            config_type: 'array',
            description: 'Available loan tenors in months'
        },
        {
            config_key: 'balloonPercentage',
            config_value: 0.3,
            config_type: 'number',
            description: 'Balloon payment percentage (30%)'
        },
        {
            config_key: 'insuranceTypeFeeMultiplier',
            config_value: {
                "All Risk": 1,
                "Kombinasi": 1,
                "TLO": 0.5
            },
            config_type: 'object',
            description: 'Insurance type fee multipliers'
        },
        {
            config_key: 'seasonalLowMonths',
            config_value: [1, 2, 3],
            config_type: 'array',
            description: 'Low payment months (array of month numbers, e.g. [1,2,3] for Jan-Mar)'
        },
        {
            config_key: 'seasonalHighMonths',
            config_value: [4, 5, 6, 7, 8, 9],
            config_type: 'array',
            description: 'High payment months (array of month numbers, e.g. [4,5,6,7,8,9])'
        },
        {
            config_key: 'seasonalNormalMonths',
            config_value: [10, 11, 12],
            config_type: 'array',
            description: 'Normal payment months (array of month numbers, e.g. [10,11,12])'
        },
        {
            config_key: 'seasonalLowAdjustment',
            config_value: 0.75,
            config_type: 'number',
            description: 'Low payment adjustment factor (25% lower)'
        },
        {
            config_key: 'seasonalHighAdjustment',
            config_value: 1.25,
            config_type: 'number',
            description: 'High payment adjustment factor (25% higher)'
        },
        {
            config_key: 'seasonalNormalAdjustment',
            config_value: 1.0,
            config_type: 'number',
            description: 'Normal payment adjustment factor (no adjustment)'
        }
    ];

    console.log('Starting to seed simulation configurations...');

    for (const row of data) {
        const { error } = await supabase
            .from('simulation_configs')
            .upsert([row], {
                onConflict: 'config_key',
                ignoreDuplicates: false
            });

        if (error) {
            console.error(`Error inserting/updating ${row.config_key}:`, error);
        } else {
            console.log(`✅ Successfully inserted/updated: ${row.config_key}`);
            console.log(`   - Type: ${row.config_type}`);
            console.log(`   - Value: ${typeof row.config_value === 'object' ? JSON.stringify(row.config_value) : row.config_value}`);
            console.log(`   - Description: ${row.description}`);
            console.log('');
        }
    }
}

seedSimulationConfigs()
    .then(() => {
        console.log('🎉 Seeding complete! All simulation configurations have been inserted/updated.');
        process.exit(0);
    })
    .catch((error) => {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    });
