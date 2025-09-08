import { checkUserRole } from '@/utils/role-management';
import { createClient as createServiceClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

// Create service role client for admin operations
function getServiceClient() {
    return createServiceClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        }
    );
}

export async function GET(req: NextRequest) {
    try {
        // Check if current user is super admin using regular client
        const isSuperAdmin = await checkUserRole(['super_admin']);
        if (!isSuperAdmin) {
            return NextResponse.json(
                { error: 'Unauthorized: Only super admin can view all users' },
                { status: 403 }
            );
        }

        // Check if specific user ID is requested
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get('id');

        // Use service role client to bypass RLS for admin operations
        const serviceSupabase = getServiceClient();

        if (userId) {
            // Fetch specific user by ID
            // Get user role
            const { data: userRole, error: roleError } = await serviceSupabase
                .from('user_roles')
                .select('user_id, role, created_at')
                .eq('user_id', userId)
                .single();

            if (roleError || !userRole) {
                return NextResponse.json(
                    { error: 'User not found' },
                    { status: 404 }
                );
            }

            // Get user profile
            const { data: userProfile, error: profileError } = await serviceSupabase
                .from('user_profiles')
                .select('id, user_id, first_name, last_name, phone')
                .eq('user_id', userId)
                .single();

            if (profileError) {
                return NextResponse.json(
                    { error: `Error fetching user profile: ${profileError.message}` },
                    { status: 500 }
                );
            }

            // Get user auth details
            const { data: authUser, error: authError } = await serviceSupabase.auth.admin.getUserById(userId);

            if (authError) {
                return NextResponse.json(
                    { error: `Error fetching auth user: ${authError.message}` },
                    { status: 500 }
                );
            }

            const user = {
                id: userRole.user_id,
                profile_id: userProfile?.id, // This is the user_profiles.id for loan parameters
                email: authUser.user?.email || '',
                role: userRole.role,
                first_name: userProfile?.first_name || '',
                last_name: userProfile?.last_name || '',
                phone: userProfile?.phone || '',
                created_at: userRole.created_at,
                email_confirmed_at: authUser.user?.email_confirmed_at,
                last_sign_in_at: authUser.user?.last_sign_in_at,
            };

            return NextResponse.json({ data: user, success: true });
        }

        // If no specific user ID, fetch all users (original functionality)
        // Get all user roles first
        const { data: userRoles, error: rolesError } = await serviceSupabase
            .from('user_roles')
            .select('user_id, role, created_at');

        if (rolesError) {
            return NextResponse.json(
                { error: `Error fetching user roles: ${rolesError.message}` },
                { status: 500 }
            );
        }

        // Get all user profiles
        const { data: userProfiles, error: profilesError } = await serviceSupabase
            .from('user_profiles')
            .select('user_id, first_name, last_name, phone');

        if (profilesError) {
            return NextResponse.json(
                { error: `Error fetching user profiles: ${profilesError.message}` },
                { status: 500 }
            );
        }

        // Get user emails from auth.users using service role
        const { data: { users: authUsers }, error: authError } = await serviceSupabase.auth.admin.listUsers();

        if (authError) {
            return NextResponse.json(
                { error: `Error fetching auth users: ${authError.message}` },
                { status: 500 }
            );
        }

        // Combine the data
        const transformedUsers = userRoles.map(userRole => {
            const profile = userProfiles.find(p => p.user_id === userRole.user_id);
            const authUser = authUsers.find(u => u.id === userRole.user_id);
            return {
                id: userRole.user_id,
                email: authUser?.email || '',
                role: userRole.role,
                first_name: profile?.first_name || '',
                last_name: profile?.last_name || '',
                phone: profile?.phone || '',
                created_at: userRole.created_at,
                email_confirmed_at: authUser?.email_confirmed_at,
                last_sign_in_at: authUser?.last_sign_in_at,
            };
        });

        return NextResponse.json({ users: transformedUsers });
    } catch (error) {
        console.error('Error in users API:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        // Check if current user is super admin
        const isSuperAdmin = await checkUserRole(['super_admin']);
        if (!isSuperAdmin) {
            return NextResponse.json(
                { error: 'Unauthorized: Only super admin can create users' },
                { status: 403 }
            );
        }

        const { email, first_name, last_name, phone, role, password } = await request.json();

        if (!email || !role) {
            return NextResponse.json(
                { error: 'Missing required fields: email and role' },
                { status: 400 }
            );
        }

        if (!password || password.length < 6) {
            return NextResponse.json(
                { error: 'Password is required and must be at least 6 characters long' },
                { status: 400 }
            );
        }

        if (!['super_admin', 'agent'].includes(role)) {
            return NextResponse.json(
                { error: 'Invalid role. Must be either "super_admin" or "agent"' },
                { status: 400 }
            );
        }

        // Use service role client to create user
        const serviceSupabase = getServiceClient();

        // Create user with provided password and email confirmation
        const { data: authData, error: authError } = await serviceSupabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true, // Auto-confirm email since admin is creating
        });

        if (authError) {
            return NextResponse.json(
                { error: `Error creating user: ${authError.message}` },
                { status: 500 }
            );
        }

        // Create user profile
        const { error: profileError } = await serviceSupabase
            .from('user_profiles')
            .insert({
                user_id: authData.user.id,
                first_name: first_name || '',
                last_name: last_name || '',
                phone: phone || '',
            });

        if (profileError) {
            // Clean up auth user if profile creation fails
            await serviceSupabase.auth.admin.deleteUser(authData.user.id);
            return NextResponse.json(
                { error: `Error creating user profile: ${profileError.message}` },
                { status: 500 }
            );
        }

        // Update user role (since trigger creates 'agent' by default)
        if (role !== 'agent') {
            const { error: roleError } = await serviceSupabase
                .from('user_roles')
                .update({ role })
                .eq('user_id', authData.user.id);

            if (roleError) {
                console.error('Error updating user role:', roleError);
                // Don't fail the request, just log the error
            }
        }

        return NextResponse.json({
            success: true,
            user: {
                id: authData.user.id,
                email: authData.user.email,
                role,
                first_name: first_name || '',
                last_name: last_name || '',
                phone: phone || '',
                created_at: authData.user.created_at,
            },
        });
    } catch (error) {
        console.error('Error in create user API:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function PUT(request: NextRequest) {
    try {
        // Check if current user is super admin using regular client
        const isSuperAdmin = await checkUserRole(['super_admin']);
        if (!isSuperAdmin) {
            return NextResponse.json(
                { error: 'Unauthorized: Only super admin can update user roles' },
                { status: 403 }
            );
        }

        const { userId, role, first_name, last_name, phone, password } = await request.json();

        if (!userId) {
            return NextResponse.json(
                { error: 'Missing required field: userId' },
                { status: 400 }
            );
        }

        if (role && !['super_admin', 'agent'].includes(role)) {
            return NextResponse.json(
                { error: 'Invalid role. Must be either "super_admin" or "agent"' },
                { status: 400 }
            );
        }

        if (password && password.length < 6) {
            return NextResponse.json(
                { error: 'Password must be at least 6 characters long' },
                { status: 400 }
            );
        }

        // Use service role client to bypass RLS for admin operations
        const serviceSupabase = getServiceClient();

        // Update password if provided
        if (password) {
            const { error: passwordError } = await serviceSupabase.auth.admin.updateUserById(
                userId,
                { password }
            );

            if (passwordError) {
                return NextResponse.json(
                    { error: `Error updating password: ${passwordError.message}` },
                    { status: 500 }
                );
            }
        }

        // Update user profile if provided
        if (first_name !== undefined || last_name !== undefined || phone !== undefined) {
            const { error: profileError } = await serviceSupabase
                .from('user_profiles')
                .update({
                    ...(first_name !== undefined && { first_name }),
                    ...(last_name !== undefined && { last_name }),
                    ...(phone !== undefined && { phone }),
                })
                .eq('user_id', userId);

            if (profileError) {
                return NextResponse.json(
                    { error: `Error updating user profile: ${profileError.message}` },
                    { status: 500 }
                );
            }
        }

        // Update user role if provided
        if (role) {
            const { error: roleError } = await serviceSupabase
                .from('user_roles')
                .update({ role })
                .eq('user_id', userId);

            if (roleError) {
                return NextResponse.json(
                    { error: `Error updating user role: ${roleError.message}` },
                    { status: 500 }
                );
            }
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error in update user API:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function DELETE(request: NextRequest) {
    try {
        // Check if current user is super admin
        const isSuperAdmin = await checkUserRole(['super_admin']);
        if (!isSuperAdmin) {
            return NextResponse.json(
                { error: 'Unauthorized: Only super admin can delete users' },
                { status: 403 }
            );
        }

        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId');

        if (!userId) {
            return NextResponse.json(
                { error: 'Missing required parameter: userId' },
                { status: 400 }
            );
        }

        // Use service role client to delete user
        const serviceSupabase = getServiceClient();

        // Delete user from auth (this will cascade to user_roles and user_profiles)
        const { error: authError } = await serviceSupabase.auth.admin.deleteUser(userId);

        if (authError) {
            return NextResponse.json(
                { error: `Error deleting user: ${authError.message}` },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error in delete user API:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}