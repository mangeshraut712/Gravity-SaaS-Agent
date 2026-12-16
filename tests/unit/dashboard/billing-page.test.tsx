// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { getPlanLimits } from '@/lib/billingPlans';
import BillingPage from '../../../apps/dashboard/src/app/(app)/billing/page';

const snapshot = vi.hoisted(() => vi.fn());
vi.mock('@/lib/usage', () => ({ getUsageSnapshotForCurrentUser: snapshot }));
vi.mock('@/hooks', () => ({ useAuth: () => ({ user: {id: 'one', email: 'owner@example.org'} }) }));
afterEach(() => { cleanup(); vi.unstubAllEnvs(); snapshot.mockReset(); });

it('keeps checkout unavailable until usage succeeds and retries a failed lookup', async () => {
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://app.example/');
    vi.stubEnv('NEXT_PUBLIC_POLAR_BUSINESS_PRODUCT_ID', 'business-plan');
    snapshot.mockResolvedValueOnce(null).mockResolvedValueOnce({
        tier: 'pro', limits: getPlanLimits('pro'), agentsCount: 2, messagesThisMonth: 23,
    });
    render(<BillingPage />);
    expect(screen.queryByText('Active Plan')).toBeNull();
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.queryByRole('link')).toBeNull();
    fireEvent.click(screen.getByText('Retry'));
    expect(await screen.findByText('2 / 5')).toBeTruthy();
    expect(screen.getAllByText('Current Plan')).toHaveLength(1);
    const link = screen.getByRole('link', { name: 'Upgrade to Business' }) as HTMLAnchorElement;
    const checkout = new URL(link.href);
    expect(checkout.searchParams.get('product_id')).toBe('business-plan');
    expect(checkout.searchParams.get('customer_email')).toBe('owner@example.org');
    expect(checkout.searchParams.get('success_url')).toBe('https://app.example/billing?status=success');
});

it('catches network errors and never advertises a free subscription on failure', async () => {
    snapshot.mockRejectedValueOnce(new Error('offline'));
    render(<BillingPage />);
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.queryByText('Active Plan')).toBeNull();
});
