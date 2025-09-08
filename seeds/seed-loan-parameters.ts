#!/usr/bin/env tsx

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

// Load environment variables
config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface LoanParameter {
    product_type: string;
    flat_rate: number;
    eff_rate: number;
    admin_fee: number;
    fiducia_fee: number;
    insurance_fee: number;
    provision_rate: number;
}

const defaultLoanParameters: LoanParameter[] = [
    {
        product_type: 'new-vehicle',
        flat_rate: 0.065,    // 6.5%
        eff_rate: 0.12,      // 12%
        admin_fee: 500000,    // 500K IDR
        fiducia_fee: 350000,  // 350K IDR
        insurance_fee: 2500000, // 2.5M IDR
        provision_rate: 0.015   // 1.5%
    },
    {
        product_type: 'used-vehicle',
        flat_rate: 0.075,    // 7.5% (higher for used vehicles)
        eff_rate: 0.14,      // 14%
        admin_fee: 600000,    // 600K IDR
        fiducia_fee: 400000,  // 400K IDR
        insurance_fee: 3000000, // 3M IDR (higher due to risk)
        provision_rate: 0.02    // 2%
    },
    {
        product_type: 'new-motorcycle',
        flat_rate: 0.055,    // 5.5% (lower for motorcycles)
        eff_rate: 0.10,      // 10%
        admin_fee: 300000,    // 300K IDR
        fiducia_fee: 250000,  // 250K IDR
        insurance_fee: 800000, // 800K IDR
        provision_rate: 0.01    // 1%
    },
    {
        product_type: 'multi-finance',
        flat_rate: 0.08,     // 8% (higher for multi-finance)
        eff_rate: 0.15,      // 15%
        admin_fee: 750000,    // 750K IDR
        fiducia_fee: 500000,  // 500K IDR
        insurance_fee: 3500000, // 3.5M IDR
        provision_rate: 0.025   // 2.5%
    },
    {
        product_type: 'fleet',
        flat_rate: 0.06,     // 6% (competitive rate for fleet)
        eff_rate: 0.11,      // 11%
        admin_fee: 1000000,   // 1M IDR (higher admin for fleet)
        fiducia_fee: 750000,  // 750K IDR
        insurance_fee: 5000000, // 5M IDR (higher coverage for fleet)
        provision_rate: 0.018   // 1.8%
    }
];

function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

function formatPercentage(rate: number): string {
    return `${(rate * 100).toFixed(1)}%`;
}

async function seedLoanParameters(): Promise<void> {
    try {
        console.log('🌱 Starting loan parameters seeding...');

        for (const loanParam of defaultLoanParameters) {
            console.log(`\n📋 Processing loan parameter: ${loanParam.product_type}`);

            // Check if loan parameter already exists
            const { data: existingParam, error: checkError } = await supabase
                .from('loan_parameters')
                .select('id, product_type')
                .eq('product_type', loanParam.product_type)
                .limit(1);

            if (checkError) {
                console.error(`❌ Error checking existing loan parameter ${loanParam.product_type}:`, checkError);
                continue;
            }

            if (existingParam && existingParam.length > 0) {
                console.log(`✅ Loan parameter "${loanParam.product_type}" already exists. Updating...`);

                // Update existing parameter
                const { error: updateError } = await supabase
                    .from('loan_parameters')
                    .update(loanParam)
                    .eq('product_type', loanParam.product_type);

                if (updateError) {
                    console.error(`❌ Error updating loan parameter ${loanParam.product_type}:`, updateError);
                    continue;
                }

                console.log(`✅ Loan parameter "${loanParam.product_type}" updated successfully!`);
            } else {
                // Create new parameter
                const { error: createError } = await supabase
                    .from('loan_parameters')
                    .insert([loanParam]);

                if (createError) {
                    console.error(`❌ Error creating loan parameter ${loanParam.product_type}:`, createError);
                    continue;
                }

                console.log(`✅ Loan parameter "${loanParam.product_type}" created successfully!`);
            }

            // Display parameter details
            console.log(`   💰 Flat Rate: ${formatPercentage(loanParam.flat_rate)}`);
            console.log(`   📈 Effective Rate: ${formatPercentage(loanParam.eff_rate)}`);
            console.log(`   🏛️  Admin Fee: ${formatCurrency(loanParam.admin_fee)}`);
            console.log(`   📋 Fiducia Fee: ${formatCurrency(loanParam.fiducia_fee)}`);
            console.log(`   🛡️  Insurance Fee: ${formatCurrency(loanParam.insurance_fee)}`);
            console.log(`   📊 Provision Rate: ${formatPercentage(loanParam.provision_rate)}`);
        }

        console.log('\n🎉 Loan parameters seeding completed!');

        // Display all loan parameters
        const { data: allParams, error: listError } = await supabase
            .from('loan_parameters')
            .select('product_type, flat_rate, eff_rate, admin_fee, created_at')
            .order('product_type', { ascending: true });

        if (listError) {
            console.error('❌ Error fetching loan parameters list:', listError);
            return;
        }

        console.log('\n📊 Current Loan Parameters:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        allParams?.forEach((param, index) => {
            console.log(`${index + 1}. ${param.product_type.toUpperCase()}`);
            console.log(`   💰 Flat Rate: ${formatPercentage(param.flat_rate)}`);
            console.log(`   📈 Effective Rate: ${formatPercentage(param.eff_rate)}`);
            console.log(`   🏛️  Admin Fee: ${formatCurrency(param.admin_fee)}`);
            console.log(`   📅 Created: ${new Date(param.created_at).toLocaleDateString()}`);
            console.log('');
        });

    } catch (error) {
        console.error('❌ Unexpected error during loan parameters seeding:', error);
        process.exit(1);
    }
}

// Run seeder if called directly
if (require.main === module) {
    seedLoanParameters();
}

export { seedLoanParameters };
