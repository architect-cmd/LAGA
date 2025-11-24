'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useLegalStore } from '@/store/legal-store';
import { formatDistanceToNow } from 'date-fns';
import { sv } from 'date-fns/locale';
import { 
  FileAudio, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  Eye, 
  Trash2,
  Play 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

export function JobsQueue() {
  const { 
    jobs, 
    activeJob, 
    setActiveJob, 
    removeJob, 
    clearCompleted 
  } = useLegalStore();

  if (jobs.length === 0) {
    return (
      <div className="text-center py-8">
        <FileAudio className="w-12 h-12 text-slate-500 mx-auto mb-3" />
        <p className="text-slate-400">Inga ärenden ännu</p>
        <p className="text-sm text-slate-500 mt-1">
          Ladda upp en ljudfil för att börja
        </p>
      </div>
    );
  }

  const completedJobs = jobs.filter(job => job.status === 'completed');
  const activeJobs = jobs.filter(job => job.status !== 'completed' && job.status !== 'error');
  const errorJobs = jobs.filter(job => job.status === 'error');

  return (
    <div className="space-y-4">
      {/* Active Jobs */}
      {activeJobs.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-300 mb-2">Pågående</h3>
          <div className="space-y-2">
            <AnimatePresence>
              {activeJobs.map((job) => (
                <JobCard 
                  key={job.id} 
                  job={job} 
                  isActive={job.id === activeJob}
                  onSelect={() => setActiveJob(job.id)}
                  onRemove={() => removeJob(job.id)}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Completed Jobs */}
      {completedJobs.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-slate-300">Slutförda</h3>
            <Button
              size="sm"
              variant="ghost"
              onClick={clearCompleted}
              className="text-xs text-slate-500 hover:text-slate-300"
            >
              Rensa alla
            </Button>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            <AnimatePresence>
              {completedJobs.map((job) => (
                <JobCard 
                  key={job.id} 
                  job={job} 
                  isActive={job.id === activeJob}
                  onSelect={() => setActiveJob(job.id)}
                  onRemove={() => removeJob(job.id)}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Error Jobs */}
      {errorJobs.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-red-400 mb-2">Fel</h3>
          <div className="space-y-2">
            <AnimatePresence>
              {errorJobs.map((job) => (
                <JobCard 
                  key={job.id} 
                  job={job} 
                  isActive={job.id === activeJob}
                  onSelect={() => setActiveJob(job.id)}
                  onRemove={() => removeJob(job.id)}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}

interface JobCardProps {
  job: any; // AudioProcessingJob from store
  isActive: boolean;
  onSelect: () => void;
  onRemove: () => void;
}

function JobCard({ job, isActive, onSelect, onRemove }: JobCardProps) {
  const getStatusIcon = () => {
    switch (job.status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      case 'uploading':
      case 'processing':
      case 'transcribing':
      case 'analyzing':
        return <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />;
      default:
        return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusText = () => {
    switch (job.status) {
      case 'uploading':
        return 'Laddar upp...';
      case 'processing':
        return 'Bearbetar...';
      case 'transcribing':
        return 'Transkriberar...';
      case 'analyzing':
        return 'Analyserar...';
      case 'completed':
        return 'Slutförd';
      case 'error':
        return 'Fel';
      default:
        return job.status;
    }
  };

  const getStatusColor = () => {
    switch (job.status) {
      case 'completed':
        return 'border-green-500/30 bg-green-500/5';
      case 'error':
        return 'border-red-500/30 bg-red-500/5';
      default:
        return isActive ? 'border-blue-500/30 bg-blue-500/5' : 'border-slate-600 bg-slate-800/30';
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`
        border rounded-lg p-3 cursor-pointer transition-all duration-200
        ${getStatusColor()}
        ${isActive ? 'ring-1 ring-blue-500/30' : ''}
        hover:border-slate-500
      `}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-2 flex-1 min-w-0">
          <FileAudio className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-slate-200 truncate">
              {job.filename}
            </p>
            <div className="flex items-center space-x-2 mt-1">
              {getStatusIcon()}
              <span className="text-xs text-slate-400">
                {getStatusText()}
              </span>
            </div>
            
            {/* Progress bar for active jobs */}
            {(job.status === 'processing' || job.status === 'transcribing' || job.status === 'analyzing') && (
              <div className="mt-2">
                <Progress value={job.progress || 0} className="h-1" />
                <p className="text-xs text-slate-500 mt-1">
                  {Math.round(job.progress || 0)}%
                </p>
              </div>
            )}

            {/* Completion info */}
            {job.completedAt && (
              <p className="text-xs text-slate-500 mt-1">
                Slutförd {formatDistanceToNow(job.completedAt, { 
                  addSuffix: true, 
                  locale: sv 
                })}
              </p>
            )}

            {/* Error message */}
            {job.error && (
              <p className="text-xs text-red-400 mt-1 truncate">
                {job.error}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-1 ml-2">
          {job.status === 'completed' && (
            <Button
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              className="h-6 w-6 p-0 text-slate-400 hover:text-slate-200"
            >
              <Eye className="w-3 h-3" />
            </Button>
          )}
          
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="h-6 w-6 p-0 text-slate-500 hover:text-red-400"
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}