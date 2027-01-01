import * as Sentry from '@sentry/nextjs';
import { getServerSentryDsn, getTracesSampleRate } from './lib/sentry';

const dsn = getServerSentryDsn();

if (dsn) {
    Sentry.init({
        dsn,
        environment: process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV,
        tracesSampleRate: getTracesSampleRate(process.env.SENTRY_TRACES_SAMPLE_RATE),
    });
}
