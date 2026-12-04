/**
 * @vitest-environment jsdom
 */
import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const calls = vi.hoisted(() => ({
    insert: vi.fn(),
    update: vi.fn(),
    eq: vi.fn(),
}));

const fixture = vi.hoisted(() => ({
    knowledge_base: [
        { title: 'Hours' },
        { type: 'text', content: 'We open at 9am.' },
        { type: 'text', content: 'We close at 5pm.' },
        { type: 'note' },
        { type: 'text', content: 42 },
    ] as unknown,
}));

const router = vi.hoisted(() => ({
    push: vi.fn(),
    back: vi.fn(),
    replace: vi.fn(),
}));

vi.mock('next/link', () => ({
    default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) =>
        React.createElement('a', { href, ...props }, children),
}));

vi.mock('next/navigation', () => ({
    useRouter: () => router,
    useSearchParams: () => new URLSearchParams('id=agent-1'),
}));

vi.mock('../../../apps/dashboard/src/hooks/useAuth.js', () => ({
    useAuth: () => ({
        user: { id: 'user-1', email: 'dev@gravity.ai' },
        session: null,
        loading: false,
        signOut: async () => undefined,
    }),
}));

vi.mock('../../../apps/dashboard/src/lib/supabaseClient.js', () => {
    const existingAgent = {
        id: 'agent-1',
        user_id: 'user-1',
        name: 'Support Bot',
        template_type: 'customer_service',
        personality: 'professional',
        custom_instructions: 'Be brief',
        get knowledge_base() {
            return fixture.knowledge_base;
        },
        channels: { web: true, whatsapp: true, api: false },
        status: 'paused',
        monetization_enabled: false,
        price_per_month: null,
        free_trial_days: 7,
    };

    function builder() {
        const api = {
            select: () => api,
            insert: (payload: unknown) => {
                calls.insert(payload);
                return api;
            },
            update: (payload: unknown) => {
                calls.update(payload);
                return api;
            },
            delete: () => api,
            eq: (column: string, value: string) => {
                calls.eq(column, value);
                return api;
            },
            order: () => api,
            limit: () => api,
            maybeSingle: () => Promise.resolve({ data: existingAgent, error: null }),
            then: (
                resolve: (value: { data: null; error: null }) => unknown,
                reject?: (reason: unknown) => unknown,
            ) => Promise.resolve({ data: null, error: null }).then(resolve, reject),
        };
        return api;
    }

    return {
        supabaseClient: {
            from: () => builder(),
        },
    };
});

import NewAgentPage from '../../../apps/dashboard/src/app/(app)/agents/new/page.js';

describe('Edit Configuration', () => {
    beforeEach(() => {
        cleanup();
        fixture.knowledge_base = [
            { title: 'Hours' },
            { type: 'text', content: 'We open at 9am.' },
            { type: 'text', content: 'We close at 5pm.' },
            { type: 'note' },
            { type: 'text', content: 42 },
        ];
        calls.insert.mockClear();
        calls.update.mockClear();
        calls.eq.mockClear();
        router.push.mockClear();
        Object.defineProperty(window, 'matchMedia', {
            writable: true,
            value: (query: string) => ({
                matches: false,
                media: query,
                addEventListener: () => undefined,
                removeEventListener: () => undefined,
                addListener: () => undefined,
                removeListener: () => undefined,
                dispatchEvent: () => false,
            }),
        });
        window.HTMLElement.prototype.hasPointerCapture = () => false;
        window.HTMLElement.prototype.setPointerCapture = () => undefined;
        window.HTMLElement.prototype.releasePointerCapture = () => undefined;
    });

    it('updates the open agent instead of inserting a duplicate', async () => {
        render(React.createElement(NewAgentPage));

        const name = await screen.findByLabelText('Agent Name');
        fireEvent.change(name, { target: { value: 'Renamed Bot' } });
        for (let step = 0; step < 4; step += 1) {
            fireEvent.click(screen.getByRole('button', { name: /next step/i }));
        }
        fireEvent.click(screen.getByRole('button', { name: /launch agent/i }));

        await waitFor(() => {
            expect({
                update: calls.update.mock.calls.length,
                insert: calls.insert.mock.calls.length,
            }).toEqual({ update: 1, insert: 0 });
        });

        const payload = calls.update.mock.calls[0][0] as { name?: string; status?: string; user_id?: string };
        expect(payload.name).toBe('Renamed Bot');
        expect(payload).not.toHaveProperty('status');
        expect(payload).not.toHaveProperty('user_id');
        expect(payload).not.toHaveProperty('knowledge_base');
        expect(calls.eq.mock.calls).toEqual(expect.arrayContaining([
            ['id', 'agent-1'],
            ['user_id', 'user-1'],
        ]));
        expect(router.push).toHaveBeenCalledWith('/agents');
    });

    it('keeps title and non-text entries when the pasted knowledge changes', async () => {
        render(React.createElement(NewAgentPage));
        await screen.findByLabelText('Agent Name');
        fireEvent.click(screen.getByRole('button', { name: /next step/i }));
        fireEvent.click(screen.getByRole('button', { name: /next step/i }));

        const knowledge = screen.getByPlaceholderText('Or paste knowledge text here...');
        expect((knowledge as HTMLTextAreaElement).value).toBe('We open at 9am.\n\nWe close at 5pm.');
        fireEvent.change(knowledge, { target: { value: 'By appointment' } });
        fireEvent.click(screen.getByRole('button', { name: /next step/i }));
        fireEvent.click(screen.getByRole('button', { name: /next step/i }));
        fireEvent.click(screen.getByRole('button', { name: /launch agent/i }));

        await waitFor(() => expect(calls.update).toHaveBeenCalledTimes(1));
        const payload = calls.update.mock.calls[0][0] as { knowledge_base?: unknown };
        expect(payload.knowledge_base).toEqual([
            { title: 'Hours' },
            { type: 'text', content: 'By appointment' },
            { type: 'note' },
            { type: 'text', content: 42 },
        ]);
        expect(calls.insert).not.toHaveBeenCalled();
    });

    it('keeps a string knowledge base on a name-only edit and when that text changes', async () => {
        fixture.knowledge_base = 'A long note';
        render(React.createElement(NewAgentPage));
        fireEvent.change(await screen.findByLabelText('Agent Name'), { target: { value: 'Renamed Bot' } });
        for (let step = 0; step < 4; step += 1) {
            fireEvent.click(screen.getByRole('button', { name: /next step/i }));
        }
        fireEvent.click(screen.getByRole('button', { name: /launch agent/i }));
        await waitFor(() => expect(calls.update).toHaveBeenCalledTimes(1));
        expect(calls.update.mock.calls[0][0]).not.toHaveProperty('knowledge_base');
        cleanup();
        calls.update.mockClear();

        render(React.createElement(NewAgentPage));
        await screen.findByLabelText('Agent Name');
        fireEvent.click(screen.getByRole('button', { name: /next step/i }));
        fireEvent.click(screen.getByRole('button', { name: /next step/i }));
        const knowledge = screen.getByPlaceholderText('Or paste knowledge text here...');
        expect((knowledge as HTMLTextAreaElement).value).toBe('A long note');
        fireEvent.change(knowledge, { target: { value: 'Updated note' } });
        fireEvent.click(screen.getByRole('button', { name: /next step/i }));
        fireEvent.click(screen.getByRole('button', { name: /next step/i }));
        fireEvent.click(screen.getByRole('button', { name: /launch agent/i }));
        await waitFor(() => expect(calls.update).toHaveBeenCalledTimes(1));
        expect((calls.update.mock.calls[0][0] as { knowledge_base?: unknown }).knowledge_base).toBe('Updated note');
    });
});
