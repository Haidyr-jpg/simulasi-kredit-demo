import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function POST(req: NextRequest) {
    const { email, password } = await req.json();
    if (!email || !password) {
        return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 401 });
    }

    // Get user role to determine redirect path
    let redirectPath = '/';
    try {
        const { data: roleData, error: roleError } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', data.user.id)
            .single();

        if (!roleError && roleData) {
            if (roleData.role === 'super_admin') {
                redirectPath = '/dashboard';
            } else if (roleData.role === 'agent') {
                redirectPath = '/app';
            }
        }
    } catch (roleErr) {
        console.warn('Could not fetch user role:', roleErr);
        // Continue with default redirect path
    }

    // Set session cookies
    const response = NextResponse.json({
        message: 'Signin successful',
        data,
        redirectPath
    });
    // Copy cookies from supabase client to response
    const { access_token, refresh_token } = data.session ?? {};
    if (access_token && refresh_token) {
        response.cookies.set('sb-access-token', access_token, { path: '/' });
        response.cookies.set('sb-refresh-token', refresh_token, { path: '/' });
    }

    return response;
}
