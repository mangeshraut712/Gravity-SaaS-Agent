import * as Sentry from '@sentry/nextjs';
import { getPublicSentryDsn, getTracesSampleRate } from './lib/sentry';

const dsn = getPublicSentryDsn();

if (dsn) {
    Sentry.init({
        dsn,
        environment: process.env.NODE_ENV,
        tracesSampleRate: getTracesSampleRate(
            process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE ?? process.env.SENTRY_TRACES_SAMPLE_RATE,
        ),
    });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
