'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLegalStore } from '@/store/legal-store';
import { LocalFilePicker } from '@/components/kimi/local-file-picker';
import { WorkflowProgress } from '@/components/kimi/workflow-progress';
import { ResultsViewer } from '@/components/kimi/results-viewer';
import { M4StatusIndicator } from '@/components/kimi/m4-status';
import { JobsQueue } from '@/components/kimi/jobs-queue';
import { Cpu, Gavel, Mic, Zap, Brain, FileAudio, Scale, Settings, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { mockAnalysisResult, mockAudioUrl } from '@/lib/mock-data';

export function KimiDashboard() {
  const {
    jobs,
    activeJob,
    m4Config,
    setActiveJob,
    updateM4Config,
    addJob,
    updateJob
  } = useLegalStore();

  const [currentView, setCurrentView] = useState<'upload' | 'processing' | 'results' | 'settings'>('upload');

  const activeJobData = jobs.find(job => job.id === activeJob);

  const loadDemoData = () => {
    // Create a demo job with mock data
    const demoJobId = `demo-${Date.now()}`;
    addJob({
      id: demoJobId,
      filename: 'Demo - Alibiförhör.m4a',
      size: 1024000, // 1MB demo file
      status: 'completed',
      progress: 100,
      audioUrl: mockAudioUrl,
      results: mockAnalysisResult,
      createdAt: new Date(),
      completedAt: new Date(),
    });
    setActiveJob(demoJobId);
    setCurrentView('results');
  };

  useEffect(() => {
    // Auto-switch views based on active job status
    if (activeJobData) {
      if (activeJobData.status === 'completed') {
        setCurrentView('results');
      } else if (['processing', 'transcribing', 'analyzing'].includes(activeJobData.status)) {
        setCurrentView('processing');
      }
    } else if (jobs.length === 0) {
      setCurrentView('upload');
    }
  }, [activeJobData]);

  return (
    <div className="min-h-screen text-white">
      {/* Header */}
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="border-b border-slate-700 bg-slate-900/90 backdrop-blur-sm"
      >
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2 }}
                className="flex items-center space-x-3"
              >
                <div className="relative">
                  <Scale className="w-10 h-10 text-blue-400" />
                  <Zap className="w-4 h-4 text-yellow-400 absolute -top-1 -right-1" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    KIMI Legal AI
                  </h1>
                  <p className="text-sm text-slate-400">Optimerad för Mac Silicon M4</p>
                </div>
              </motion.div>
            </div>

            <div className="flex items-center space-x-4">
              <M4StatusIndicator />
              <Button
                variant={currentView === 'settings' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCurrentView('settings')}
                className="text-slate-300 border-slate-600 hover:bg-slate-700"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-12 gap-6">
          
          {/* Sidebar - Jobs Queue */}
          <motion.div 
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="col-span-3"
          >
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <FileAudio className="w-5 h-5 mr-2 text-blue-400" />
                Aktiva Ärenden
              </h2>
              <JobsQueue />
            </div>
          </motion.div>

          {/* Main Panel */}
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="col-span-9"
          >
            <AnimatePresence mode="wait">
              {currentView === 'upload' && (
                <motion.div
                  key="upload"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8"
                >
                  <div className="text-center mb-8">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.5 }}
                      className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/20 rounded-full mb-4"
                    >
                      <Mic className="w-8 h-8 text-blue-400" />
                    </motion.div>
                    <h2 className="text-2xl font-bold mb-2">Välj lokal ljudfil för juridisk analys</h2>
                    <p className="text-slate-400">
                      KIMI bearbetar långa ljudfiler lokalt med Mac M4 för optimal prestanda
                    </p>
                  </div>
                  <LocalFilePicker />

                  {/* Demo Button */}
                  <div className="mt-8 pt-8 border-t border-slate-700">
                    <div className="text-center">
                      <p className="text-sm text-slate-400 mb-4">
                        Vill du testa alla funktioner först?
                      </p>
                      <Button
                        onClick={loadDemoData}
                        size="lg"
                        className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg shadow-purple-500/30"
                      >
                        <Sparkles className="w-5 h-5 mr-2" />
                        Visa Demo-resultat
                      </Button>
                      <p className="text-xs text-slate-500 mt-3">
                        Laddar ett komplett exempel med motstridigheter, känslor och juridiska referenser
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentView === 'processing' && activeJobData && (
                <motion.div
                  key="processing"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8"
                >
                  <div className="text-center mb-8">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                      className="inline-flex items-center justify-center w-16 h-16 bg-purple-500/20 rounded-full mb-4"
                    >
                      <Brain className="w-8 h-8 text-purple-400" />
                    </motion.div>
                    <h2 className="text-2xl font-bold mb-2">Juridisk AI-analys pågår</h2>
                    <p className="text-slate-400">
                      Bearbetar {activeJobData.filename} med avancerade AI-modeller
                    </p>
                  </div>
                  <WorkflowProgress jobId={activeJobData.id} />
                </motion.div>
              )}

              {currentView === 'results' && activeJobData?.results && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8"
                >
                  <div className="text-center mb-8">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2 }}
                      className="inline-flex items-center justify-center w-16 h-16 bg-green-500/20 rounded-full mb-4"
                    >
                      <Gavel className="w-8 h-8 text-green-400" />
                    </motion.div>
                    <h2 className="text-2xl font-bold mb-2">Juridisk analys slutförd</h2>
                    <p className="text-slate-400">
                      Analys av {activeJobData.filename} är klar
                    </p>
                  </div>
                  <ResultsViewer results={activeJobData.results} audioUrl={activeJobData.audioUrl} />
                </motion.div>
              )}

              {currentView === 'settings' && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8"
                >
                  <div className="text-center mb-8">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2 }}
                      className="inline-flex items-center justify-center w-16 h-16 bg-orange-500/20 rounded-full mb-4"
                    >
                      <Cpu className="w-8 h-8 text-orange-400" />
                    </motion.div>
                    <h2 className="text-2xl font-bold mb-2">Mac M4 Optimering</h2>
                    <p className="text-slate-400">
                      Konfigurera KIMI för optimal prestanda på din Mac
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Lokala AI-modeller</h3>
                      <div className="space-y-2">
                        <label className="flex items-center space-x-2">
                          <input 
                            type="checkbox" 
                            checked={m4Config.useMLXWhisper}
                            onChange={(e) => updateM4Config({ useMLXWhisper: e.target.checked })}
                            className="rounded"
                          />
                          <span>Använd MLX-Whisper (M4 optimerad)</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input 
                            type="checkbox" 
                            checked={m4Config.localProcessingFirst}
                            onChange={(e) => updateM4Config({ localProcessingFirst: e.target.checked })}
                            className="rounded"
                          />
                          <span>Prioritera lokal bearbetning</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input 
                            type="checkbox" 
                            checked={m4Config.enableGPUAcceleration}
                            onChange={(e) => updateM4Config({ enableGPUAcceleration: e.target.checked })}
                            className="rounded"
                          />
                          <span>GPU-acceleration (Metal)</span>
                        </label>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Prestanda</h3>
                      <div className="space-y-2">
                        <label className="block">
                          <span className="text-sm text-slate-400">Max parallella jobb</span>
                          <input 
                            type="number" 
                            min="1" 
                            max="4"
                            value={m4Config.maxConcurrentJobs}
                            onChange={(e) => updateM4Config({ maxConcurrentJobs: Number.parseInt(e.target.value) })}
                            className="w-full mt-1 px-3 py-2 bg-slate-700 rounded border border-slate-600"
                          />
                        </label>
                        <label className="flex items-center space-x-2">
                          <input 
                            type="checkbox" 
                            checked={m4Config.temperatureThrottling}
                            onChange={(e) => updateM4Config({ temperatureThrottling: e.target.checked })}
                            className="rounded"
                          />
                          <span>Temperaturövervakning</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <motion.footer 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="border-t border-slate-700 bg-slate-900/90 backdrop-blur-sm mt-12"
      >
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between text-sm text-slate-400">
            <p>© 2024 TwistedStacks KIMI Legal AI - Optimerad för Mac Silicon M4</p>
            <div className="flex items-center space-x-4">
              <span>99.7% noggrannhet</span>
              <span>•</span>
              <span>Svenska juridiska AI</span>
              <span>•</span>
              <span>Lokal bearbetning</span>
            </div>
          </div>
        </div>
      </motion.footer>
    </div>
  );
}