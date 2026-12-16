"use client";



import Link from 'next/link';
import React from 'react';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '@/hooks';
import { getUsageSnapshotForCurrentUser, type UsageSnapshot } from '@/lib/usage';

export default function DashboardPage() {
  const { user } = useAuth();
  const displayName = user?.email?.split('@')[0] || 'Explorer';

  return <Workspace key={user?.id} displayName={displayName} />;
}

function Workspace({ displayName }: { displayName: string }) {
  const [usage, setUsage] = React.useState<UsageSnapshot | null>();
  const [attempt, setAttempt] = React.useState(0);
  React.useEffect(() => {
    let active = true;
    void getUsageSnapshotForCurrentUser().catch(() => null).then(result => {
      if (active) setUsage(result);
    });
    return () => { active = false; };
  }, [attempt]);
  return (
    <div className="p-6 lg:p-10 space-y-10 selection:bg-violet-500/30">
      {/* Welcome + Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="animate-slide-up">
          <h1 className="text-3xl font-bold text-black tracking-tight">
            Welcome back, <span className="text-gradient-rainbow capitalize">{displayName}</span>
          </h1>
          <p className="text-black/60 mt-2 text-lg">
            Manage your agents and track monthly usage.
          </p>
        </div>

        <div className="flex items-center gap-3 animate-slide-up stagger-1">
          <Link href="/templates" className="btn-secondary px-5! py-3! flex items-center gap-2 text-sm">
            <Search className="h-4 w-4" />
            Find Templates
          </Link>
          <Link href="/agents/new" className="btn-primary px-5! py-3! flex items-center gap-2 text-sm shadow-lg shadow-violet-500/20">
            <Plus className="h-4 w-4" />
            Create New Agent
          </Link>
        </div>
      </div>

      {usage === undefined ? (
        <p role="status">Loading workspace…</p>
      ) : usage === null ? (
        <div role="alert">
          Usage is unavailable.{' '}
          <button className="underline" onClick={() => {
            setUsage(undefined);
            setAttempt(value => value + 1);
          }}>Retry</button>
        </div>
      ) : (
        <>
          <section aria-label="Plan usage" className="grid gap-5 md:grid-cols-2">
            {[
              { label: 'Agents', used: usage.agentsCount, max: usage.limits.maxAgents, href: '/agents' },
              { label: 'Messages this month', used: usage.messagesThisMonth, max: usage.limits.maxMessagesPerMonth, href: '/analytics' },
            ].map(({ label, used, max, href }) => (
              <Link key={label} href={href} className="rounded-3xl border bg-white p-6 hover:border-violet-500">
                <h2 className="font-medium text-gray-600">{label}</h2>
                <p className="my-3 text-3xl font-bold">{used.toLocaleString('en-US')} / {max.toLocaleString('en-US')}</p>
                <progress className="w-full accent-violet-600" aria-label={label} value={used} max={max} />
              </Link>
            ))}
          </section>
          <section className="space-y-3 rounded-3xl bg-violet-50 p-6">
            <h2 className="text-xl font-bold">{usage.agentsCount ? 'Your workspace' : 'Set up your first agent'}</h2>
            {usage.agentsCount === 0 && (
              <p>Choose a template, give the agent a name, then send a test message.</p>
            )}
            <div className="flex flex-wrap gap-5 font-medium text-violet-800 underline">
              <Link href={usage.agentsCount ? '/agents' : '/demo'}>{usage.agentsCount ? 'Manage agents' : 'Try a sample conversation'}</Link>
              <Link href="/billing">View {usage.tier} plan</Link>
              <Link href="/conversations">Conversations</Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
