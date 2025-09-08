import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const apiKey = searchParams.get('api_key');

        if (!apiKey) {
            return NextResponse.json({ error: 'API key is required' }, { status: 400 });
        }

        const supabase = await createClient();

        // Get the origin from the request headers
        const origin = request.headers.get('origin') || request.headers.get('referer');

        const { data: partner, error } = await supabase
            .from('partners')
            .select('*')
            .eq('api_key', apiKey)
            .eq('is_active', true)
            .single();

        if (error || !partner) {
            return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });
        }

        // Check if the origin is allowed (optional security check)
        if (origin && partner.allowed_origins.length > 0) {
            const originDomain = new URL(origin).hostname;
            const isAllowed = partner.allowed_origins.some((allowedOrigin: string) =>
                originDomain.includes(allowedOrigin) || allowedOrigin === '*'
            );

            if (!isAllowed) {
                return NextResponse.json({ error: 'Origin not allowed' }, { status: 403 });
            }
        }

        return NextResponse.json({
            partner: {
                name: partner.name,
                domain: partner.domain,
                embed_settings: partner.embed_settings
            }
        });
    } catch (error) {
        console.error('Error validating embed access:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
