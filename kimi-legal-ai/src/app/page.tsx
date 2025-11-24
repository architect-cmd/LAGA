'use client';

import dynamic from 'next/dynamic';

const KimiDashboard = dynamic(() => import('@/components/kimi/dashboard'), {
  ssr: false,
  loading: () => <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">Loading...</div>
});

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900">
      <KimiDashboard />
    </div>
  );
}
