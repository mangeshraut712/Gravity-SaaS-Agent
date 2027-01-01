import * as Sentry from '@sentry/nextjs';
import { getServerSentryDsn, getSentryEnvironment, getTracesSampleRate } from './lib/sentry';

const dsn = getServerSentryDsn();

if (dsn) {
    Sentry.init({
        dsn,
        environment: getSentryEnvironment(
            process.env.SENTRY_ENVIRONMENT,
            process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT,
            process.env.NODE_ENV,
        ),
        tracesSampleRate: getTracesSampleRate(process.env.SENTRY_TRACES_SAMPLE_RATE),
    });
}
