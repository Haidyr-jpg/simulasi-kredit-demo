-- Update user_roles policies
-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Super admin can view all user roles" ON user_roles;
DROP POLICY IF EXISTS "Users can view own role" ON user_roles;
DROP POLICY IF EXISTS "Super admin can manage user roles" ON user_roles;

-- Policy to allow users to view their own role (this should come first)
CREATE POLICY "Users can view own role" ON user_roles
    FOR SELECT USING (auth.uid() = user_id);

-- Policy to allow super_admin to see all user roles
CREATE POLICY "Super admin can view all user roles" ON user_roles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_roles ur 
            WHERE ur.user_id = auth.uid() 
            AND ur.role = 'super_admin'
        )
    );

-- Policy to allow super_admin to insert/update/delete user roles
CREATE POLICY "Super admin can manage user roles" ON user_roles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_roles ur 
            WHERE ur.user_id = auth.uid() 
            AND ur.role = 'super_admin'
        )
    );
