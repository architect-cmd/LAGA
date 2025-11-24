import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { 
  AudioProcessingJob, 
  LegalAnalysisResults, 
  WorkflowProgress, 
  M4OptimizationConfig 
} from '@/types/legal';

interface LegalStore {
  // Current Jobs
  jobs: AudioProcessingJob[];
  activeJob: string | null;
  
  // Workflow Progress
  workflowProgress: WorkflowProgress[];
  
  // Configuration
  m4Config: M4OptimizationConfig;
  
  // Actions
  createJob: (filename: string, size: number) => string;
  updateJob: (id: string, updates: Partial<AudioProcessingJob>) => void;
  setActiveJob: (id: string | null) => void;
  addWorkflowProgress: (jobId: string, progress: WorkflowProgress) => void;
  completeJob: (id: string, results: LegalAnalysisResults) => void;
  errorJob: (id: string, error: string) => void;
  removeJob: (id: string) => void;
  clearCompleted: () => void;
  updateM4Config: (config: Partial<M4OptimizationConfig>) => void;
}

export const useLegalStore = create<LegalStore>()(
  devtools(
    (set, get) => ({
      jobs: [],
      activeJob: null,
      workflowProgress: [],
      
      m4Config: {
        useMLXWhisper: true,
        localProcessingFirst: true,
        maxConcurrentJobs: 2,
        memoryLimit: '8GB',
        enableGPUAcceleration: true,
        temperatureThrottling: true,
      },

      createJob: (filename: string, size: number) => {
        const id = `kimi-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const job: AudioProcessingJob = {
          id,
          filename,
          size,
          status: 'uploading',
          progress: 0,
          createdAt: new Date(),
        };
        
        set((state) => ({
          jobs: [...state.jobs, job],
          activeJob: id,
        }));
        
        return id;
      },

      updateJob: (id: string, updates: Partial<AudioProcessingJob>) => {
        set((state) => ({
          jobs: state.jobs.map((job) =>
            job.id === id ? { ...job, ...updates } : job
          ),
        }));
      },

      setActiveJob: (id: string | null) => {
        set({ activeJob: id });
      },

      addWorkflowProgress: (jobId: string, progress: WorkflowProgress) => {
        set((state) => ({
          workflowProgress: [...state.workflowProgress, { ...progress, jobId }] as any,
        }));
      },

      completeJob: (id: string, results: LegalAnalysisResults) => {
        set((state) => ({
          jobs: state.jobs.map((job) =>
            job.id === id
              ? {
                  ...job,
                  status: 'completed' as const,
                  progress: 100,
                  completedAt: new Date(),
                  results,
                }
              : job
          ),
        }));
      },

      errorJob: (id: string, error: string) => {
        set((state) => ({
          jobs: state.jobs.map((job) =>
            job.id === id
              ? {
                  ...job,
                  status: 'error' as const,
                  error,
                }
              : job
          ),
        }));
      },

      removeJob: (id: string) => {
        set((state) => ({
          jobs: state.jobs.filter((job) => job.id !== id),
          activeJob: state.activeJob === id ? null : state.activeJob,
        }));
      },

      clearCompleted: () => {
        set((state) => ({
          jobs: state.jobs.filter((job) => job.status !== 'completed'),
        }));
      },

      updateM4Config: (config: Partial<M4OptimizationConfig>) => {
        set((state) => ({
          m4Config: { ...state.m4Config, ...config },
        }));
      },
    }),
    {
      name: 'kimi-legal-store',
    }
  )
);