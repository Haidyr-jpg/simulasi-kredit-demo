-- Quick Fix for Admin Access Issues
-- Run these commands in your Supabase SQL editor

-- 1. First, create the helper function
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM user_roles 
        WHERE user_id = auth.uid() 
        AND role = 'super_admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;

-- 2. Fix user_profiles policies
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;
DROP POLICY IF EXISTS "Super admin full access to all profiles" ON user_profiles;

CREATE POLICY "Users can manage own profile" ON user_profiles
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Super admin full access to all profiles" ON user_profiles
    FOR ALL USING (public.is_super_admin());

-- 3. Fix loan_parameters policies  
ALTER TABLE loan_parameters ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Agents can view relevant parameters" ON loan_parameters;
DROP POLICY IF EXISTS "Super admin full access to loan parameters" ON loan_parameters;

CREATE POLICY "Agents can view relevant parameters" ON loan_parameters
    FOR SELECT USING (
        agent_id IS NULL OR 
        agent_id IN (
            SELECT up.id 
            FROM user_profiles up 
            WHERE up.user_id = auth.uid()
        ) OR
        public.is_super_admin()
    );

CREATE POLICY "Super admin full access to loan parameters" ON loan_parameters
    FOR ALL USING (public.is_super_admin());

-- 4. Quick way to make yourself super admin (replace with your user ID)
-- First, find your user ID:
-- SELECT id, email FROM auth.users WHERE email = 'your-email@example.com';

-- Then insert your role (replace YOUR_USER_ID_HERE):
-- INSERT INTO user_roles (user_id, role) VALUES ('YOUR_USER_ID_HERE', 'super_admin') 
-- ON CONFLICT (user_id) DO UPDATE SET role = 'super_admin';
