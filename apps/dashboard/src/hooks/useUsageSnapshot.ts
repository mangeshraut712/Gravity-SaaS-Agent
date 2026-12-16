"use client";

import React from 'react';
import { getUsageSnapshotForCurrentUser, type UsageSnapshot } from '@/lib/usage';

export function useUsageSnapshot() {
  const [usage, setUsage] = React.useState<UsageSnapshot | null>();
  const [attempt, setAttempt] = React.useState(0);
  React.useEffect(() => {
    let active = true;
    void getUsageSnapshotForCurrentUser().catch(() => null).then(result => {
      if (active) setUsage(result);
    });
    return () => { active = false; };
  }, [attempt]);
  const retry = () => {
    setUsage(undefined);
    setAttempt(value => value + 1);
  };
  return { usage, retry };
}
