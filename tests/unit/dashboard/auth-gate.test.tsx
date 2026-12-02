/**
 * @vitest-environment jsdom
 */
import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { gate, adminGetUser, serverGetUser } = vi.hoisted(() => {
    const gate = {
        adminMode: 'user' as 'user' | 'throw',
        serverMode: 'anonymous' as 'anonymous' | 'user' | 'throw',
    };
    const adminGetUser = vi.fn(async () => {
        if (gate.adminMode === 'throw') {
            throw new Error('admin offline');
        }
        return { data: { user: { email: 'mangesh@gravity.ai' } }, error: null };
    });
    const serverGetUser = vi.fn(async () => {
        if (gate.serverMode === 'throw') {
            throw new Error('request client offline');
        }
        if (gate.serverMode === 'anonymous') {
            return { data: { user: null }, error: null };
        }
        return { data: { user: { email: 'ada@gravity.ai' } }, error: null };
    });
    return { gate, adminGetUser, serverGetUser };
});

vi.mock('next/link', () => ({
    default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) =>
        React.createElement('a', { href, ...props }, children),
}));

vi.mock('next/navigation', () => ({
    redirect: (url: string) => {
        throw new Error(`REDIRECT:${url}`);
    },
    usePathname: () => '/dashboard',
    useRouter: () => ({ push: vi.fn(), back: vi.fn(), replace: vi.fn() }),
}));

vi.mock('next/headers', () => ({
    cookies: async () => ({
        getAll: () => [],
        set: () => undefined,
    }),
}));

vi.mock('@supabase/ssr', () => ({
    createBrowserClient: () => ({ auth: {} }),
    createServerClient: () => ({
        auth: { getUser: serverGetUser },
    }),
}));

vi.mock('../../../apps/dashboard/src/lib/supabaseAdmin.js', () => ({
    getSupabaseAdminClient: () => ({
        auth: { getUser: adminGetUser },
    }),
}));

import DashboardLayout from '../../../apps/dashboard/src/app/(app)/layout.js';

async function openGate() {
    try {
        const layout = await DashboardLayout({
            children: React.createElement('p', null, 'secret'),
        });
        render(layout);
        return null;
    } catch (error) {
        return error;
    }
}

describe('dashboard auth gate', () => {
    beforeEach(() => {
        cleanup();
        gate.adminMode = 'user';
        gate.serverMode = 'anonymous';
        adminGetUser.mockClear();
        serverGetUser.mockClear();
    });

    it('redirects an anonymous request and does not call getUser on the admin client', async () => {
        const error = await openGate();

        expect(screen.queryByText('mangesh@gravity.ai'), 'admin client email must not pass the gate').toBeNull();
        expect(screen.queryByText('secret')).toBeNull();
        expect(error).toMatchObject({ message: 'REDIRECT:/login' });
        expect(adminGetUser).not.toHaveBeenCalled();
        expect(serverGetUser).toHaveBeenCalledTimes(1);
    });

    it('fails closed when the request client cannot read a user', async () => {
        gate.adminMode = 'throw';
        gate.serverMode = 'throw';

        const error = await openGate();

        expect(screen.queryByText('mangesh@gravity.ai'), 'a client failure must not sign in a fallback user').toBeNull();
        expect(error).toMatchObject({ message: 'REDIRECT:/login' });
        expect(adminGetUser).not.toHaveBeenCalled();
    });

    it('renders the shell for the user on the request-scoped client', async () => {
        gate.serverMode = 'user';

        const error = await openGate();

        expect(error).toBeNull();
        expect(screen.getByText('ada@gravity.ai')).toBeTruthy();
        expect(screen.getByText('secret')).toBeTruthy();
        expect(screen.queryByText('mangesh@gravity.ai')).toBeNull();
        expect(adminGetUser).not.toHaveBeenCalled();
        expect(serverGetUser).toHaveBeenCalledTimes(1);
    });
});
