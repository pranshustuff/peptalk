'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function WaitingRoom() {
  const router = useRouter();

  useEffect(() => {
    // Poll the server to see if the user has been admitted by refreshing the page.
    const interval = setInterval(() => {
      router.refresh();
    }, 3000); // Refresh every 3 seconds

    return () => clearInterval(interval);
  }, [router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 p-4 text-white">
      <div className="container mx-auto flex w-full max-w-md flex-col items-center justify-center gap-6 text-center">
        <h1 className="text-4xl font-bold">Waiting for Host's Approval</h1>
        <p className="text-lg text-gray-300">You have been added to the waitlist. The host has been notified.</p>
        <p className="text-sm text-gray-400">Please wait to be admitted.</p>
      </div>
    </main>
  );
}