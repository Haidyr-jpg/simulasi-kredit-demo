#!/usr/bin/env tsx

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

// Load environment variables
config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Partner {
    name: string;
    domain: string;
    allowed_origins: string[];
    embed_settings: {
        theme: string;
        primaryColor: string;
        title: string;
        showLogo: boolean;
    };
    is_active?: boolean;
}

const defaultPartners: Partner[] = [
    {
        name: 'Test Partner',
        domain: 'localhost',
        allowed_origins: ['localhost', 'localhost:3000', '127.0.0.1'],
        embed_settings: {
            theme: 'light',
            primaryColor: '#1976d2',
            title: 'Credit Simulation',
            showLogo: true
        },
        is_active: true
    },
    {
        name: 'Development Partner',
        domain: 'dev.example.com',
        allowed_origins: ['dev.example.com', '*.dev.example.com'],
        embed_settings: {
            theme: 'light',
            primaryColor: '#2196f3',
            title: 'Development Credit Widget',
            showLogo: true
        },
        is_active: true
    }
];

async function seedPartners(): Promise<void> {
    try {
        console.log('🌱 Starting partners seeding...');

        for (const partner of defaultPartners) {
            console.log(`\n📋 Processing partner: ${partner.name}`);

            // Check if partner already exists
            const { data: existingPartner, error: checkError } = await supabase
                .from('partners')
                .select('id, name, api_key')
                .eq('name', partner.name)
                .limit(1);

            if (checkError) {
                console.error(`❌ Error checking existing partner ${partner.name}:`, checkError);
                continue;
            }

            if (existingPartner && existingPartner.length > 0) {
                console.log(`✅ Partner "${partner.name}" already exists with API key: ${existingPartner[0].api_key}`);
                continue;
            }

            // Create new partner
            const { data: newPartner, error: createError } = await supabase
                .from('partners')
                .insert([partner])
                .select()
                .single();

            if (createError) {
                console.error(`❌ Error creating partner ${partner.name}:`, createError);
                continue;
            }

            console.log(`✅ Partner "${partner.name}" created successfully!`);
            console.log(`🔑 API Key: ${newPartner.api_key}`);
        }

        console.log('\n🎉 Partners seeding completed!');

        // Display all partners
        const { data: allPartners, error: listError } = await supabase
            .from('partners')
            .select('name, domain, api_key, is_active')
            .order('created_at', { ascending: true });

        if (listError) {
            console.error('❌ Error fetching partners list:', listError);
            return;
        }

        console.log('\n📊 Current Partners:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        allPartners?.forEach((partner, index) => {
            console.log(`${index + 1}. ${partner.name}`);
            console.log(`   Domain: ${partner.domain}`);
            console.log(`   API Key: ${partner.api_key}`);
            console.log(`   Status: ${partner.is_active ? '🟢 Active' : '🔴 Inactive'}`);
            console.log('');
        });

    } catch (error) {
        console.error('❌ Unexpected error during seeding:', error);
        process.exit(1);
    }
}

// Run seeder if called directly
if (require.main === module) {
    seedPartners();
}

export { seedPartners };
