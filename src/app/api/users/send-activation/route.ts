import { NextRequest, NextResponse } from 'next/server';
import { checkUserRole } from '@/utils/role-management';
import { createEmailService } from '@/utils/email-service';
import { createClient as createServiceClient } from '@supabase/supabase-js';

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

export async function POST(request: NextRequest) {
    try {
        // Check if current user is super admin
        const isSuperAdmin = await checkUserRole(['super_admin']);
        if (!isSuperAdmin) {
            return NextResponse.json(
                { error: 'Unauthorized: Only super admin can send activation emails' },
                { status: 403 }
            );
        }

        const { userId } = await request.json();

        if (!userId) {
            return NextResponse.json(
                { error: 'Missing required field: userId' },
                { status: 400 }
            );
        }

        // Use service role client to get user data
        const serviceSupabase = getServiceClient();

        // Get user from auth
        const { data: { user }, error: userError } = await serviceSupabase.auth.admin.getUserById(userId);

        if (userError || !user) {
            return NextResponse.json(
                { error: 'User not found' },
                { status: 404 }
            );
        }

        // Get user profile
        const { data: profile } = await serviceSupabase
            .from('user_profiles')
            .select('first_name, last_name')
            .eq('user_id', userId)
            .single();

        // Generate new activation link
        const { data: confirmData, error: confirmError } = await serviceSupabase.auth.admin.generateLink({
            type: 'signup',
            email: user.email!,
            password: Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8), // Temporary password
        });

        if (confirmError) {
            return NextResponse.json(
                { error: `Error generating activation link: ${confirmError.message}` },
                { status: 500 }
            );
        }

        // Send activation email
        try {
            const emailService = createEmailService();
            const name = profile ? `${profile.first_name} ${profile.last_name}`.trim() : '';

            await emailService.sendActivationEmail(
                user.email!,
                name,
                confirmData.properties.action_link
            );

            return NextResponse.json({
                success: true,
                message: 'Activation email sent successfully'
            });
        } catch (emailError) {
            console.error('Error sending activation email:', emailError);
            return NextResponse.json(
                { error: 'User created but failed to send activation email. Please try sending the email manually.' },
                { status: 207 } // Partial success
            );
        }
    } catch (error) {
        console.error('Error in send activation email API:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
