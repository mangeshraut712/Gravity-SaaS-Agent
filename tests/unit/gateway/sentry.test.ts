import { describe, expect, it } from 'vitest';
import * as Sentry from '@sentry/node';
import { getTracesSampleRate, initGatewaySentry } from '../../../apps/gateway/src/instrument.js';

describe('gateway sentry config', () => {
    it('defaults traces sampling to 0.1 and rejects invalid rates', () => {
        expect(getTracesSampleRate(undefined)).toBe(0.1);
        expect(getTracesSampleRate('')).toBe(0.1);
        expect(getTracesSampleRate('0.2')).toBe(0.2);
        expect(getTracesSampleRate('-1')).toBe(0.1);
        expect(getTracesSampleRate('abc')).toBe(0.1);
    });

    it('does not initialize Sentry without a DSN or during tests', () => {
        const previousDsn = process.env.SENTRY_DSN;
        delete process.env.SENTRY_DSN;

        expect(initGatewaySentry()).toBe(false);
        expect(Sentry.isInitialized()).toBe(false);

        if (previousDsn === undefined) {
            delete process.env.SENTRY_DSN;
        } else {
            process.env.SENTRY_DSN = previousDsn;
        }
    });
});
