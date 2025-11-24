export default function TestPage() {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">TwistedStacks Legal AI</h1>
        <p className="text-xl">System is running correctly!</p>
        <div className="mt-8 space-y-2">
          <p>✅ Frontend: Next.js 15.3.3</p>
          <p>✅ Backend: Python FastAPI</p>
          <p>✅ No localStorage SSR errors</p>
        </div>
      </div>
    </div>
  );
}