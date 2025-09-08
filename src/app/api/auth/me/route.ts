import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function GET() {
    try {
        const supabase = await createClient();

        // Get current user from auth
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
            return NextResponse.json(
                { success: false, error: 'Not authenticated' },
                { status: 401 }
            );
        }

        // Get user profile data
        const { data: profile, error: profileError } = await supabase
            .from('user_profiles')
            .select('id, first_name, last_name, phone, created_at')
            .eq('user_id', user.id)
            .single();

        if (profileError) {
            console.error('Error fetching user profile:', profileError);
            // Return basic user data even if profile fetch fails
            return NextResponse.json({
                success: true,
                data: {
                    id: user.id,
                    profile_id: '',
                    email: user.email || '',
                    created_at: user.created_at || new Date().toISOString(),
                    email_confirmed_at: user.email_confirmed_at,
                    last_sign_in_at: user.last_sign_in_at
                }
            });
        }

        // Return complete user data
        return NextResponse.json({
            success: true,
            data: {
                id: user.id,
                profile_id: profile.id,
                email: user.email || '',
                first_name: profile.first_name,
                last_name: profile.last_name,
                phone: profile.phone,
                created_at: profile.created_at,
                email_confirmed_at: user.email_confirmed_at,
                last_sign_in_at: user.last_sign_in_at
            }
        });
    } catch (error) {
        console.error('Error in /api/auth/me:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
