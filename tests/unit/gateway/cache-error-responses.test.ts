import { describe, expect, it, vi } from 'vitest';
import CacheManager, { CacheHelpers } from '../../../apps/gateway/src/services/cache.js';
import { mockResponse } from '../../helpers/http.js';

describe('cacheMiddleware only caches successful responses', () => {
    it('does not replay an error body as a cache hit', async () => {
        const middleware = CacheManager.cacheMiddleware({ ttl: 30 });
        const req = { method: 'GET', originalUrl: '/agents-error', query: {} };

        const failing = mockResponse();
        await middleware(req as never, failing as never, vi.fn());
        failing.status(500).json({ error: 'db down' });

        // Let the (fire-and-forget) cache write settle before the next request
        await new Promise((resolve) => setTimeout(resolve, 0));

        const next = vi.fn();
        const second = mockResponse();
        await middleware(req as never, second as never, next);

        expect(second.headers['X-Cache']).not.toBe('HIT');
        expect(next).toHaveBeenCalledOnce();
    });

    it('still caches a 200 response', async () => {
        const middleware = CacheManager.cacheMiddleware({ ttl: 30 });
        const req = { method: 'GET', originalUrl: '/agents-ok', query: {} };

        const first = mockResponse();
        await middleware(req as never, first as never, vi.fn());
        first.json({ success: true, data: [1] });
        await new Promise((resolve) => setTimeout(resolve, 0));

        const second = mockResponse();
        await middleware(req as never, second as never, vi.fn());
        expect(second.headers['X-Cache']).toBe('HIT');
    });
});

describe('CacheHelpers.cacheApiResponse only caches successful responses', () => {
    it('does not replay a 404 body without a success flag', async () => {
        const req = { method: 'GET', originalUrl: '/api-helper-404', query: {} };

        const failing = mockResponse();
        await new Promise<void>((resolve) => CacheHelpers.cacheApiResponse(req as never, failing as never, resolve));
        failing.status(404).json({ error: 'not found' });
        await new Promise((resolve) => setTimeout(resolve, 0));

        const second = mockResponse();
        const next = vi.fn();
        CacheHelpers.cacheApiResponse(req as never, second as never, next);
        await vi.waitFor(() => expect(next).toHaveBeenCalledOnce());
        expect(second.headers['X-Cache']).not.toBe('HIT');
    });
});
