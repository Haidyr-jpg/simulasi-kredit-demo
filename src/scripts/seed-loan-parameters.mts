import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function seedLoanParameters() {
  const data = [
    {
      product_type: 'new-vehicle',
      flat_rate: 6.5,
      eff_rate: 12.0,
      admin_fee: 500000,
      fiducia_fee: 350000,
      insurance_fee: 2500000,
      provision_rate: 1.5
    },
    // Add more products/types if needed
  ];

  for (const row of data) {
    const { error } = await supabase.from('loan_parameters').upsert([row], { onConflict: 'product_type' });
    if (error) {
      console.error('Error inserting row:', error);
    } else {
      console.log('Inserted/updated:', row.product_type);
    }
  }
}

seedLoanParameters().then(() => {
  console.log('Seeding complete.');
  process.exit(0);
});
