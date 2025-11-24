import dynamic from 'next/dynamic';

// Disable SSR for the entire app
const KimiDashboard = dynamic(() => import('@/components/kimi/dashboard').then(mod => ({ default: mod.KimiDashboard })), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-slate-400">Startar KIMI Legal AI...</p>
      </div>
    </div>
  )
});

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900">
      <KimiDashboard />
    </div>
  );
}
