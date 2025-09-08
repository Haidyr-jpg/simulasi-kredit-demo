import { createClient } from './supabase/server';

export type UserRole = 'super_admin' | 'agent';

export interface UserWithRole {
    id: string;
    email: string;
    role: UserRole;
    first_name?: string;
    last_name?: string;
    phone?: string;
    created_at: string;
    last_sign_in_at?: string;
}

export interface CreateUserData {
    email: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
    role: UserRole;
}

export interface UpdateUserData {
    first_name?: string;
    last_name?: string;
    phone?: string;
    role?: UserRole;
}

export interface UserWithEmail extends UserWithRole {
    email: string;
    email_confirmed_at?: string;
    last_sign_in_at?: string;
}

export async function getCurrentUserRole(): Promise<UserRole | null> {
    const supabase = await createClient();

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) {
        console.error('Error getting user:', userError);
        return null;
    }

    if (!user) {
        console.log('No authenticated user found');
        return null;
    }

    console.log('Fetching role for user:', user.id);

    const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

    if (roleError) {
        console.error('Error fetching user role:', roleError);
        return null;
    }

    console.log('Role data:', roleData);
    return roleData?.role as UserRole || null;
}

export async function checkUserRole(allowedRoles: UserRole[]): Promise<boolean> {
    const currentRole = await getCurrentUserRole();
    return currentRole ? allowedRoles.includes(currentRole) : false;
}

export async function getAllUsers(): Promise<UserWithRole[]> {
    const supabase = await createClient();

    // Check if current user is super admin
    const isSuperAdmin = await checkUserRole(['super_admin']);
    if (!isSuperAdmin) {
        throw new Error('Unauthorized: Only super admin can view all users');
    }

    const { data: users, error } = await supabase
        .from('user_roles')
        .select(`
            user_id,
            role,
            created_at,
            user_profiles (
                first_name,
                last_name,
                phone
            )
        `);

    if (error) {
        throw new Error(`Error fetching users: ${error.message}`);
    }

    // Get user emails from auth.users using service role (this would need to be done server-side)
    // For now, we'll return the data we have
    return users.map(user => {
        const profile = Array.isArray(user.user_profiles) ? user.user_profiles[0] : user.user_profiles;
        return {
            id: user.user_id,
            email: '', // This would need to be fetched from auth.users
            role: user.role as UserRole,
            first_name: profile?.first_name,
            last_name: profile?.last_name,
            phone: profile?.phone,
            created_at: user.created_at,
        };
    });
}

export async function updateUserRole(userId: string, newRole: UserRole): Promise<void> {
    const supabase = await createClient();

    // Check if current user is super admin
    const isSuperAdmin = await checkUserRole(['super_admin']);
    if (!isSuperAdmin) {
        throw new Error('Unauthorized: Only super admin can update user roles');
    }

    const { error } = await supabase
        .from('user_roles')
        .update({ role: newRole })
        .eq('user_id', userId);

    if (error) {
        throw new Error(`Error updating user role: ${error.message}`);
    }
}

export async function createUser(
    // userData: CreateUserData
): Promise<{ user: UserWithEmail; activationUrl: string }> {
    // const supabase = await createClient();

    // Check if current user is super admin
    const isSuperAdmin = await checkUserRole(['super_admin']);
    if (!isSuperAdmin) {
        throw new Error('Unauthorized: Only super admin can create users');
    }

    // This would need to be called from API route with service role
    throw new Error('This function should only be called from API routes with service role');
}

export async function updateUser(userId: string, userData: UpdateUserData): Promise<void> {
    const supabase = await createClient();

    // Check if current user is super admin
    const isSuperAdmin = await checkUserRole(['super_admin']);
    if (!isSuperAdmin) {
        throw new Error('Unauthorized: Only super admin can update users');
    }

    // Update user profile
    if (userData.first_name !== undefined || userData.last_name !== undefined || userData.phone !== undefined) {
        const { error: profileError } = await supabase
            .from('user_profiles')
            .update({
                ...(userData.first_name !== undefined && { first_name: userData.first_name }),
                ...(userData.last_name !== undefined && { last_name: userData.last_name }),
                ...(userData.phone !== undefined && { phone: userData.phone }),
            })
            .eq('user_id', userId);

        if (profileError) {
            throw new Error(`Error updating user profile: ${profileError.message}`);
        }
    }

    // Update user role
    if (userData.role !== undefined) {
        const { error: roleError } = await supabase
            .from('user_roles')
            .update({ role: userData.role })
            .eq('user_id', userId);

        if (roleError) {
            throw new Error(`Error updating user role: ${roleError.message}`);
        }
    }
}

export async function deleteUser(
    // userId: string
): Promise<void> {
    // const supabase = await createClient();

    // Check if current user is super admin
    const isSuperAdmin = await checkUserRole(['super_admin']);
    if (!isSuperAdmin) {
        throw new Error('Unauthorized: Only super admin can delete users');
    }

    // This would need to be called from API route with service role
    throw new Error('This function should only be called from API routes with service role');
}
