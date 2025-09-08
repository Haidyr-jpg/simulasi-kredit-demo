-- Comprehensive Admin Policies for Supabase RLS
-- This script creates policies that allow admin users full access to all tables

-- First, let's create a helper function to check if current user is super_admin
-- This function avoids infinite recursion by using a direct auth check
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
    -- Check if the current user has super_admin role
    -- This query is safe from recursion as it doesn't trigger other policies
    RETURN EXISTS (
        SELECT 1 
        FROM user_roles 
        WHERE user_id = auth.uid() 
        AND role = 'super_admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;

-- ====================
-- USER_PROFILES POLICIES
-- ====================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;
DROP POLICY IF EXISTS "Super admin can view all user profiles" ON user_profiles;
DROP POLICY IF EXISTS "Super admin can manage user profiles" ON user_profiles;

-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Policy for users to manage their own profile
CREATE POLICY "Users can manage own profile" ON user_profiles
    FOR ALL USING (auth.uid() = user_id);

-- Policy for super admin to have full access to all profiles
CREATE POLICY "Super admin full access to all profiles" ON user_profiles
    FOR ALL USING (public.is_super_admin());

-- ====================
-- USER_ROLES POLICIES
-- ====================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own role" ON user_roles;
DROP POLICY IF EXISTS "Users can update own role" ON user_roles;
DROP POLICY IF EXISTS "Allow role insertion" ON user_roles;
DROP POLICY IF EXISTS "Super admin can view all user roles" ON user_roles;
DROP POLICY IF EXISTS "Super admin can manage user roles" ON user_roles;

-- Enable RLS
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- Policy for users to view their own role
CREATE POLICY "Users can view own role" ON user_roles
    FOR SELECT USING (auth.uid() = user_id);

-- Policy for super admin to have full access to all user roles
CREATE POLICY "Super admin full access to all roles" ON user_roles
    FOR ALL USING (public.is_super_admin());

-- Policy to allow role insertion (needed for new user registration)
CREATE POLICY "Allow role insertion" ON user_roles
    FOR INSERT WITH CHECK (
        auth.uid() = user_id OR public.is_super_admin()
    );

-- ====================
-- LOAN_PARAMETERS POLICIES
-- ====================

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view loan parameters" ON loan_parameters;
DROP POLICY IF EXISTS "Super admin can manage loan parameters" ON loan_parameters;
DROP POLICY IF EXISTS "Agents can view own parameters" ON loan_parameters;

-- Enable RLS
ALTER TABLE loan_parameters ENABLE ROW LEVEL SECURITY;

-- Policy for agents to view their own parameters or master parameters (agent_id is null)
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

-- Policy for super admin to have full access to all loan parameters
CREATE POLICY "Super admin full access to loan parameters" ON loan_parameters
    FOR ALL USING (public.is_super_admin());

-- ====================
-- SIMULATION_CONFIGS POLICIES
-- ====================

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view simulation configs" ON simulation_configs;
DROP POLICY IF EXISTS "Super admin can manage simulation configs" ON simulation_configs;

-- Enable RLS
ALTER TABLE simulation_configs ENABLE ROW LEVEL SECURITY;

-- Policy for general read access (needed for simulations)
CREATE POLICY "Users can view simulation configs" ON simulation_configs
    FOR SELECT USING (true);

-- Policy for super admin to have full access
CREATE POLICY "Super admin full access to simulation configs" ON simulation_configs
    FOR ALL USING (public.is_super_admin());

-- ====================
-- PARTNERS POLICIES
-- ====================

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view partners" ON partners;
DROP POLICY IF EXISTS "Super admin can manage partners" ON partners;

-- Enable RLS
ALTER TABLE partners ENABLE ROW LEVEL SECURITY;

-- Policy for read access to partners (needed for API validation)
CREATE POLICY "Read access to partners" ON partners
    FOR SELECT USING (true);

-- Policy for super admin to have full access
CREATE POLICY "Super admin full access to partners" ON partners
    FOR ALL USING (public.is_super_admin());

-- ====================
-- CREATE INITIAL SUPER ADMIN FUNCTION
-- ====================

-- Function to create initial super admin (run this once manually)
CREATE OR REPLACE FUNCTION public.create_initial_super_admin(
    admin_email TEXT,
    admin_password TEXT,
    admin_first_name TEXT DEFAULT 'Super',
    admin_last_name TEXT DEFAULT 'Admin'
)
RETURNS TEXT AS $$
DECLARE
    new_user_id UUID;
    result_message TEXT;
BEGIN
    -- This function should be run with service role key
    -- It bypasses RLS to create the first super admin
    
    -- Insert into auth.users (this would typically be done via Supabase Auth API)
    -- For now, return instructions
    result_message := 'Please create user with email: ' || admin_email || ' using Supabase Auth, then run the following SQL:';
    result_message := result_message || E'\n\n';
    result_message := result_message || 'INSERT INTO user_profiles (user_id, first_name, last_name) VALUES ';
    result_message := result_message || '((SELECT id FROM auth.users WHERE email = ''' || admin_email || '''), ''' || admin_first_name || ''', ''' || admin_last_name || ''');';
    result_message := result_message || E'\n';
    result_message := result_message || 'INSERT INTO user_roles (user_id, role) VALUES ';
    result_message := result_message || '((SELECT id FROM auth.users WHERE email = ''' || admin_email || '''), ''super_admin'');';
    
    RETURN result_message;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ====================
-- USEFUL ADMIN FUNCTIONS
-- ====================

-- Function to promote user to super admin (only existing super admins can use this)
CREATE OR REPLACE FUNCTION public.promote_to_super_admin(target_user_email TEXT)
RETURNS TEXT AS $$
DECLARE
    target_user_id UUID;
    result_message TEXT;
BEGIN
    -- Check if current user is super admin
    IF NOT public.is_super_admin() THEN
        RAISE EXCEPTION 'Unauthorized: Only super admins can promote users';
    END IF;
    
    -- Get target user ID
    SELECT id INTO target_user_id 
    FROM auth.users 
    WHERE email = target_user_email;
    
    IF target_user_id IS NULL THEN
        RAISE EXCEPTION 'User not found with email: %', target_user_email;
    END IF;
    
    -- Update or insert role
    INSERT INTO user_roles (user_id, role) 
    VALUES (target_user_id, 'super_admin')
    ON CONFLICT (user_id) 
    DO UPDATE SET role = 'super_admin', updated_at = NOW();
    
    result_message := 'Successfully promoted user ' || target_user_email || ' to super_admin';
    RETURN result_message;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.promote_to_super_admin(TEXT) TO authenticated;

-- ====================
-- MANUAL SUPER ADMIN CREATION (RUN ONCE)
-- ====================

-- IMPORTANT: After creating your first user through Supabase Auth UI, 
-- run these queries manually with the service role to create your first super admin:

-- Replace 'your-admin-email@example.com' with your actual admin email
/*
-- Step 1: Create user profile (replace USER_ID with actual user ID from auth.users)
INSERT INTO user_profiles (user_id, first_name, last_name) 
VALUES ('YOUR_USER_ID_HERE', 'Super', 'Admin');

-- Step 2: Assign super_admin role (replace USER_ID with actual user ID from auth.users)
INSERT INTO user_roles (user_id, role) 
VALUES ('YOUR_USER_ID_HERE', 'super_admin');
*/

-- ====================
-- VALIDATION QUERIES
-- ====================

-- After running this script, you can test with these queries:

-- Test 1: Check if is_super_admin function works
-- SELECT public.is_super_admin();

-- Test 2: Check user roles
-- SELECT * FROM user_roles;

-- Test 3: Check user profiles
-- SELECT * FROM user_profiles;

-- Test 4: Check loan parameters access
-- SELECT * FROM loan_parameters;
