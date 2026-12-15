import { redirect } from 'next/navigation';
import React from 'react';
import { Sidebar } from '@/components/Sidebar';
import { createSupabaseServerClient } from '@/lib/supabaseServer';

async function getSessionEmail(): Promise<string | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    return user?.email ?? null;
  } catch {
    // Missing config or an unreadable cookie store is not a session.
    return null;
  }
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const email = await getSessionEmail();

  if (!email) {
    redirect('/login');
  }

  return (
    <div className="flex min-h-screen bg-white text-black">
      {/* Sidebar - Remains persistent across all internal routes */}
      <Sidebar email={email} />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-gray-50">
        <div className="min-h-screen">
          {children}
        </div>
      </main>
    </div>
  );
}
