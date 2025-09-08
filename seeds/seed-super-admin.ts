import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function seedSuperAdmin() {
  try {
    // Cari user by email
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
    if (listError) throw listError;

    let user = users.find(u => u.email === 'admin@example.com');

    // Kalau belum ada → bikin baru
    if (!user) {
      const { data, error: authError } = await supabase.auth.admin.createUser({
        email: 'admin@example.com',
        password: 'admin123456',
        email_confirm: true,
      });

      if (authError) throw authError;
      user = data.user!;
      console.log('✅ Super admin user created:', user.email);
    } else {
      console.log('ℹ️ User already exists, using existing user:', user.email);
    }

    // Update / insert role
    const { error: roleError } = await supabase
      .from('user_roles')
      .upsert({
        user_id: user.id,
        role: 'super_admin',
      }, { onConflict: 'user_id' });

    if (roleError) throw roleError;

    // Update / insert profile
    const { error: profileError } = await supabase
      .from('user_profiles')
      .upsert({
        user_id: user.id,
        first_name: 'Super',
        last_name: 'Admin',
      }, { onConflict: 'user_id' });

    if (profileError) throw profileError;

    console.log('🎉 Super admin setup completed successfully!');
    console.log('Email: admin@example.com');
    console.log('Password: admin123456');
  } catch (error) {
    console.error('❌ Error seeding super admin:', error);
  }
}

seedSuperAdmin();
