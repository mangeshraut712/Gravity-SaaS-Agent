"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { getPlanLimits, type SubscriptionTier } from "@/lib/billingPlans";

const examples = [
  ["Where is my order?", "Order #1042 left Pune this morning. Expected delivery is Friday."],
  ["Can I return an item?", "Returns are free within 30 days. Keep the packaging and your receipt."],
  ["Can I talk to a person?", "I would pass this chat to the support team. No ticket is created in this demo."],
] as const;

export default function Demo() {
  const [tier, setTier] = useState<SubscriptionTier>("free");
  const initial = { count: 0, handoffs: 0, turns: [] as number[] };
  const [{ count, handoffs, turns }, setSession] = useState(initial);
  const limit = getPlanLimits(tier).maxMessagesPerMonth;
  const usage = useRef<HTMLParagraphElement>(null);
  const pendingQuestion = useRef<HTMLButtonElement | null>(null);
  const chat = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    // Replies are inserted above the questions, pushing keyboard focus down.
    const active = document.activeElement;
    const previous = pendingQuestion.current;
    pendingQuestion.current = null;
    // Only recover a question that lost focus while becoming disabled.
    const focused = active === document.body && previous?.disabled ? previous : active;
    if (count && focused instanceof HTMLButtonElement && chat.current?.contains(focused)) {
      // At the limit every question becomes disabled and loses keyboard focus.
      if (focused.disabled) {
        usage.current?.focus({ preventScroll: true });
        usage.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
        return;
      }
      focused.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [count]);

  function ask(index: number, question: HTMLButtonElement) {
    pendingQuestion.current = document.activeElement === question ? question : null;
    setSession(previous => previous.count >= limit ? previous : {
      count: previous.count + 1,
      handoffs: previous.handoffs + Number(index === 2),
      turns: [...previous.turns.slice(-2), index],
    });
  }
  return (
    <main className="min-h-screen bg-gray-50 px-5 py-12 text-gray-950">
      <div className="mx-auto max-w-4xl space-y-8">
        <Link href="/" className="font-bold">← Gravity</Link>
        <header className="space-y-2">
          <p className="font-semibold text-violet-700">Sample workspace · Cedar Shop</p>
          <h1 className="text-4xl font-bold">Try a support agent</h1>
          <p>Choose a question to see a scripted reply. This session uses sample data and resets on reload.</p>
        </header>
        <div className="grid gap-6 md:grid-cols-3">
          <section ref={chat} className="space-y-4 rounded-3xl border bg-white p-6 md:col-span-2">
            <h2 className="text-xl font-semibold">Customer chat</h2>
            <div role="log" aria-label="Conversation" className="space-y-3">
              {turns.map((index, i) => (
                <div key={count - turns.length + i} className="space-y-2">
                  <p className="ml-auto w-fit rounded-xl bg-violet-700 p-3 text-white">{examples[index][0]}</p>
                  <p className="rounded-xl bg-gray-100 p-3">{examples[index][1]}</p>
                </div>
              ))}
            </div>
            {count > 3 && <p>Showing the last three questions.</p>}
            {examples.map(([question], i) => (
              <button className="block rounded-xl border px-4 py-2 text-left hover:bg-violet-50 disabled:opacity-50" key={question}
                disabled={count >= limit} onClick={event => ask(i, event.currentTarget)}>{question}</button>
            ))}
          </section>
          <aside className="space-y-4 rounded-3xl border bg-white p-6">
            <h2 className="text-xl font-semibold">Sample usage</h2>
            <label className="block">Compare plans
              <select className="mt-2 block w-full rounded-lg border p-2" value={tier} onChange={event => setTier(event.target.value as SubscriptionTier)}>
                <option value="free">Free</option><option value="pro">Pro</option><option value="business">Business</option>
              </select>
            </label>
            <p ref={usage} tabIndex={-1} role="status">{count} / {limit.toLocaleString("en-US")} monthly messages{count >= limit && " · Limit reached"}</p>
            <progress className="w-full accent-violet-700" aria-label="Monthly messages" value={count} max={limit} />
            <p>Handoff requests: {handoffs}</p>
            <button className="underline" onClick={() => { setSession(initial); setTier("free"); }}>Reset demo</button>
            <Link className="block rounded-xl bg-black p-3 text-center text-white" href="/signup">Create your workspace</Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
