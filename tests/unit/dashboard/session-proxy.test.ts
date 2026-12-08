import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const session = vi.hoisted(() => ({
    user: null as { email: string } | null,
    refresh: false,
}));

vi.mock('@supabase/ssr', () => ({
    createServerClient: (_url: string, _key: string, options: {
        cookies: {
            setAll: (cookies: { name: string; value: string; options: { path: string; httpOnly: boolean } }[]) => void;
        };
    }) => ({
        auth: {
            getUser: async () => {
                if (session.refresh) {
                    options.cookies.setAll([
                        { name: 'sb-refresh', value: 'rotated', options: { path: '/', httpOnly: true } },
                    ]);
                }
                return { data: { user: session.user }, error: null };
            },
        },
    }),
}));

import { proxy } from '../../../apps/dashboard/src/proxy.js';

const ORIGINAL_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ORIGINAL_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

describe('session proxy', () => {
    afterEach(() => {
        session.user = null;
        session.refresh = false;
        if (ORIGINAL_URL === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
        else process.env.NEXT_PUBLIC_SUPABASE_URL = ORIGINAL_URL;
        if (ORIGINAL_KEY === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = ORIGINAL_KEY;
    });

    it('writes a rotated refresh cookie onto the response and the forwarded request', async () => {
        process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://localhost:54321';
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';
        session.user = { email: 'ada@gravity.ai' };
        session.refresh = true;

        const request = new NextRequest('http://localhost/dashboard', {
            headers: { cookie: 'sb-refresh=stale' },
        });
        const response = await proxy(request);

        expect(response.cookies.get('sb-refresh')?.value).toBe('rotated');
        expect(request.cookies.get('sb-refresh')?.value).toBe('rotated');
        expect(response.headers.get('location')).toBeNull();
    });

    it('does not redirect an anonymous visitor away from a public page', async () => {
        process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://localhost:54321';
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';

        const response = await proxy(new NextRequest('http://localhost/'));

        expect(response.status).toBe(200);
        expect(response.headers.get('location')).toBeNull();
    });
});
