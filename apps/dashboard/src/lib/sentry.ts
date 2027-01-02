const DEFAULT_TRACES_SAMPLE_RATE = 0.1;

export function normalizeDsn(value: string | undefined): string | undefined {
    const dsn = value?.trim();
    return dsn ? dsn : undefined;
}

export function getPublicSentryDsn(): string | undefined {
    return normalizeDsn(process.env.NEXT_PUBLIC_SENTRY_DSN);
}

export function getServerSentryDsn(): string | undefined {
    return normalizeDsn(process.env.SENTRY_DSN) ?? getPublicSentryDsn();
}

export function getSentryEnvironment(
    ...values: Array<string | undefined>
): string | undefined {
    for (const value of values) {
        const environment = value?.trim();
        if (environment) {
            return environment;
        }
    }

    return undefined;
}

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
