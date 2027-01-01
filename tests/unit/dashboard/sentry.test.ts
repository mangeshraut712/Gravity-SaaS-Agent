import { describe, expect, it } from 'vitest';
import {
    getPublicSentryDsn,
    getServerSentryDsn,
    getSentryEnvironment,
    getTracesSampleRate,
    normalizeDsn,
} from '../../../apps/dashboard/src/lib/sentry.js';

describe('dashboard sentry config', () => {
    it('treats missing and blank DSNs as disabled', () => {
        expect(normalizeDsn(undefined)).toBeUndefined();
        expect(normalizeDsn('')).toBeUndefined();
        expect(normalizeDsn('   ')).toBeUndefined();
        expect(normalizeDsn(' https://example.ingest.sentry.io/1 ')).toBe('https://example.ingest.sentry.io/1');
    });

    it('reads public and server DSNs from the environment', () => {
        const previousPublic = process.env.NEXT_PUBLIC_SENTRY_DSN;
        const previousServer = process.env.SENTRY_DSN;

        delete process.env.NEXT_PUBLIC_SENTRY_DSN;
        delete process.env.SENTRY_DSN;
        expect(getPublicSentryDsn()).toBeUndefined();
        expect(getServerSentryDsn()).toBeUndefined();

        process.env.NEXT_PUBLIC_SENTRY_DSN = 'https://public.example/1';
        expect(getPublicSentryDsn()).toBe('https://public.example/1');
        expect(getServerSentryDsn()).toBe('https://public.example/1');

        process.env.SENTRY_DSN = 'https://server.example/1';
        expect(getServerSentryDsn()).toBe('https://server.example/1');

        if (previousPublic === undefined) {
            delete process.env.NEXT_PUBLIC_SENTRY_DSN;
        } else {
            process.env.NEXT_PUBLIC_SENTRY_DSN = previousPublic;
        }
        if (previousServer === undefined) {
            delete process.env.SENTRY_DSN;
        } else {
            process.env.SENTRY_DSN = previousServer;
        }
    });

    it('prefers the public Sentry environment for browser events', () => {
        expect(getSentryEnvironment('staging', 'production', 'development')).toBe('staging');
        expect(getSentryEnvironment('  ', 'staging', 'production')).toBe('staging');
        expect(getSentryEnvironment(undefined, undefined, 'production')).toBe('production');
    });

    it('defaults traces sampling to 0.1 and rejects invalid rates', () => {
        expect(getTracesSampleRate(undefined)).toBe(0.1);
        expect(getTracesSampleRate('')).toBe(0.1);
        expect(getTracesSampleRate('0.25')).toBe(0.25);
        expect(getTracesSampleRate('2')).toBe(0.1);
        expect(getTracesSampleRate('nope')).toBe(0.1);
    });
});
