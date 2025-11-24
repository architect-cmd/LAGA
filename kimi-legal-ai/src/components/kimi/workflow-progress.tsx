'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLegalStore } from '@/store/legal-store';
import type { WorkflowStage } from '@/types/legal';
import { 
  FileAudio, 
  Mic, 
  Users, 
  Brain, 
  Search, 
  Scale, 
  FileText, 
  CheckCircle,
  AlertTriangle,
  Clock
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface WorkflowProgressProps {
  jobId: string;
}

const workflowStages: Array<{
  stage: WorkflowStage;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  estimatedDuration: string;
}> = [
  {
    stage: 'upload',
    title: 'Uppladdning',
    description: 'Filuppladdning och validering',
    icon: FileAudio,
    color: 'blue',
    estimatedDuration: '10s'
  },
  {
    stage: 'preprocessing', 
    title: 'Ljudbearbetning',
    description: 'Förberedelse för transkription',
    icon: FileAudio,
    color: 'cyan',
    estimatedDuration: '30s'
  },
  {
    stage: 'transcription',
    title: 'Multi-Transkription',
    description: 'MLX-Whisper, Gemini, AssemblyAI',
    icon: Mic,
    color: 'purple',
    estimatedDuration: '90s'
  },
  {
    stage: 'consensus',
    title: 'Konsensusbyggande',
    description: 'Kombinerar transkriptioner för bästa resultat',
    icon: Users,
    color: 'green',
    estimatedDuration: '20s'
  },
  {
    stage: 'entity_extraction',
    title: 'Entitetsextraktion',
    description: 'Svenska juridiska enheter och begrepp',
    icon: Brain,
    color: 'yellow',
    estimatedDuration: '15s'
  },
  {
    stage: 'speaker_diarization',
    title: 'Talaridentifiering',
    description: 'Identifierar och separerar talare',
    icon: Users,
    color: 'indigo',
    estimatedDuration: '25s'
  },
  {
    stage: 'advanced_analysis',
    title: 'Avancerad analys',
    description: 'Motsägelser, emotioner, stress',
    icon: Brain,
    color: 'pink',
    estimatedDuration: '40s'
  },
  {
    stage: 'legal_research',
    title: 'Juridisk forskning',
    description: 'Relevan lagstiftning och praxis',
    icon: Search,
    color: 'orange',
    estimatedDuration: '60s'
  },
  {
    stage: 'classification',
    title: 'Ärendeklassificering',
    description: 'Kategoriserar och bedömer komplexitet',
    icon: Scale,
    color: 'red',
    estimatedDuration: '30s'
  },
  {
    stage: 'report_generation',
    title: 'Rapportgenerering',
    description: 'Skapar omfattande juridisk analys',
    icon: FileText,
    color: 'emerald',
    estimatedDuration: '20s'
  },
  {
    stage: 'completed',
    title: 'Slutförd',
    description: 'Juridisk analys klar',
    icon: CheckCircle,
    color: 'green',
    estimatedDuration: ''
  }
];

export function WorkflowProgress({ jobId }: WorkflowProgressProps) {
  const { jobs } = useLegalStore();
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [overallProgress, setOverallProgress] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [estimatedTimeRemaining, setEstimatedTimeRemaining] = useState(0);

  const job = jobs.find(j => j.id === jobId);
  
  useEffect(() => {
    // Simulate workflow progress
    if (!job || job.status === 'completed' || job.status === 'error') {
      return;
    }

    const interval = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
      
      // Simulate stage progression
      const progressPerStage = 100 / (workflowStages.length - 1);
      const newOverallProgress = Math.min(100, overallProgress + 0.5);
      const newStageIndex = Math.floor(newOverallProgress / progressPerStage);
      const newStageProgress = ((newOverallProgress % progressPerStage) / progressPerStage) * 100;

      setOverallProgress(newOverallProgress);
      setCurrentStageIndex(newStageIndex);
      setStageProgress(newStageProgress);
      
      // Estimate time remaining
      const totalEstimatedTime = 300; // 5 minutes
      const timeRemaining = Math.max(0, totalEstimatedTime - timeElapsed);
      setEstimatedTimeRemaining(timeRemaining);

    }, 1000);

    return () => clearInterval(interval);
  }, [job, overallProgress, timeElapsed]);

  if (!job) {
    return (
      <div className="text-center p-8">
        <AlertTriangle className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
        <p className="text-slate-400">Jobb kunde inte hittas</p>
      </div>
    );
  }

  const currentStage = workflowStages[currentStageIndex];
  const completedStages = workflowStages.slice(0, currentStageIndex);
  const upcomingStages = workflowStages.slice(currentStageIndex + 1);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header with overall progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-700/30 rounded-xl p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold">KIMI Workflow Progress</h3>
          <div className="flex items-center space-x-4 text-sm text-slate-400">
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>{formatTime(timeElapsed)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <span>ETA: {formatTime(estimatedTimeRemaining)}</span>
            </div>
          </div>
        </div>
        
        <Progress value={overallProgress} className="h-3 mb-2" />
        <p className="text-sm text-slate-400">{Math.round(overallProgress)}% slutfört</p>
      </motion.div>

      {/* Current stage */}
      <motion.div
        key={currentStage.stage}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-xl p-6"
      >
        <div className="flex items-center space-x-4 mb-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
            className={`w-12 h-12 bg-${currentStage.color}-500/20 rounded-full flex items-center justify-center`}
          >
            <currentStage.icon className={`w-6 h-6 text-${currentStage.color}-400`} />
          </motion.div>
          <div>
            <h4 className="text-lg font-semibold">{currentStage.title}</h4>
            <p className="text-slate-400">{currentStage.description}</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-sm text-slate-500">Pågår...</p>
            {currentStage.estimatedDuration && (
              <p className="text-xs text-slate-600">~{currentStage.estimatedDuration}</p>
            )}
          </div>
        </div>
        
        <Progress value={stageProgress} className="h-2" />
        <p className="text-xs text-slate-500 mt-2">{Math.round(stageProgress)}% av detta steg</p>
      </motion.div>

      {/* Stage timeline */}
      <div className="bg-slate-800/30 rounded-xl p-6">
        <h4 className="text-lg font-semibold mb-4">Workflow Timeline</h4>
        <div className="space-y-3">
          {/* Completed stages */}
          <AnimatePresence>
            {completedStages.map((stage, index) => (
              <motion.div
                key={stage.stage}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center space-x-3 text-sm"
              >
                <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                </div>
                <span className="text-green-300 font-medium">{stage.title}</span>
                <span className="text-green-400/60">• Slutförd</span>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Current stage */}
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
            className="flex items-center space-x-3 text-sm"
          >
            <div className={`w-8 h-8 bg-${currentStage.color}-500/20 rounded-full flex items-center justify-center`}>
              <currentStage.icon className={`w-4 h-4 text-${currentStage.color}-400`} />
            </div>
            <span className="text-white font-medium">{currentStage.title}</span>
            <span className="text-blue-400">• Pågår...</span>
          </motion.div>

          {/* Upcoming stages */}
          {upcomingStages.slice(0, 3).map((stage, index) => (
            <motion.div
              key={stage.stage}
              initial={{ opacity: 0.3 }}
              animate={{ opacity: 0.3 }}
              className="flex items-center space-x-3 text-sm"
            >
              <div className="w-8 h-8 bg-slate-600/20 rounded-full flex items-center justify-center">
                <stage.icon className="w-4 h-4 text-slate-500" />
              </div>
              <span className="text-slate-400">{stage.title}</span>
              <span className="text-slate-600">• Väntar</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Mac M4 performance indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-gradient-to-r from-orange-500/10 to-yellow-500/10 border border-orange-500/30 rounded-xl p-4"
      >
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-orange-300">Mac M4 Optimerad Processing</span>
          </div>
          <div className="flex items-center space-x-4 text-slate-400">
            <span>CPU: 45%</span>
            <span>GPU: 30%</span>
            <span>Temp: 42°C</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}