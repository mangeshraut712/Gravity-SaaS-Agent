import dotenv from 'dotenv';
import * as Sentry from '@sentry/node';

dotenv.config();

const DEFAULT_TRACES_SAMPLE_RATE = 0.1;

export function getTracesSampleRate(
    value: string | undefined = process.env.SENTRY_TRACES_SAMPLE_RATE,
): number {
    if (value === undefined || value.trim() === '') {
        return DEFAULT_TRACES_SAMPLE_RATE;
    }

    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) {
        return DEFAULT_TRACES_SAMPLE_RATE;
    }

    return parsed;
}

export function initGatewaySentry(): boolean {
    if (process.env.VITEST || process.env.NODE_ENV === 'test') {
        return false;
    }

    const dsn = process.env.SENTRY_DSN?.trim();
    if (!dsn || Sentry.isInitialized()) {
        return false;
    }

    Sentry.init({
        dsn,
        environment: process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || 'development',
        tracesSampleRate: getTracesSampleRate(),
    });

    return true;
}

initGatewaySentry();
