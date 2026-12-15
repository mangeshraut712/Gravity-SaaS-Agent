import { beforeEach, describe, expect, it, vi } from 'vitest';

const { createBrowserClient, createClient } = vi.hoisted(() => ({
    createBrowserClient: vi.fn(() => ({ kind: 'browser' })),
    createClient: vi.fn(() => ({ kind: 'local-storage' })),
}));

vi.mock('@supabase/ssr', () => ({
    createBrowserClient,
}));

vi.mock('@supabase/supabase-js', () => ({
    createClient,
}));

describe('browser session storage', () => {
    beforeEach(() => {
        vi.resetModules();
        createBrowserClient.mockClear();
        createClient.mockClear();
    });

    it('persists the browser session in cookies the server auth gate can read', async () => {
        const { supabaseClient } = await import('../../../apps/dashboard/src/lib/supabaseClient.js');

        expect(createBrowserClient).toHaveBeenCalledTimes(1);
        expect(createBrowserClient.mock.calls[0]).toHaveLength(2);
        const [url, key] = createBrowserClient.mock.calls[0] as [string, string];
        expect(url).toEqual(expect.any(String));
        expect(key).toEqual(expect.any(String));
        expect(key).not.toBe(process.env.SUPABASE_SERVICE_ROLE_KEY);
        expect(createClient).not.toHaveBeenCalled();
        expect(supabaseClient).toEqual({ kind: 'browser' });
    });
});
