import { NextResponse } from 'next/server';
import { readFileSync } from 'fs';
import { join } from 'path';

export async function GET() {
    try {
        const widgetPath = join(process.cwd(), 'public', 'embed', 'widget.js');
        const widgetContent = readFileSync(widgetPath, 'utf8');

        // The widget.js file now uses dynamic detection, so no need to replace env vars

        return new NextResponse(widgetContent, {
            headers: {
                'Content-Type': 'application/javascript',
                'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
                'Access-Control-Allow-Origin': '*',
            },
        });
    } catch (error) {
        console.error('Error serving widget:', error);
        return NextResponse.json({ error: 'Widget not found' }, { status: 404 });
    }
}
