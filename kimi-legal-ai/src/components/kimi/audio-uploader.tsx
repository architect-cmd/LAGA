'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { useLegalStore } from '@/store/legal-store';
import { Upload, FileAudio, AlertCircle, CheckCircle, Zap, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

export function AudioUploader() {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'processing' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const { createJob, updateJob } = useLegalStore();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Validate file
    if (!isValidAudioFile(file)) {
      setErrorMessage('Ogiltigt filformat. Stöds: WAV, MP3, M4A, OGG');
      setUploadStatus('error');
      return;
    }

    if (file.size > 500 * 1024 * 1024) { // 500MB limit
      setErrorMessage('Filen är för stor. Maxstorlek: 500MB');
      setUploadStatus('error');
      return;
    }

    try {
      setUploadStatus('uploading');
      setUploadProgress(0);
      setErrorMessage('');

      // Create job in store
      const jobId = createJob(file.name, file.size);

      // Simulate upload progress
      await simulateUploadProgress(setUploadProgress);

      setUploadStatus('processing');
      updateJob(jobId, { status: 'processing', progress: 5 });

      // Start actual processing
      await uploadAndProcess(file, jobId);

    } catch (error) {
      setUploadStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Ett fel uppstod vid uppladdning');
    }
  }, [createJob, updateJob]);

  const { 
    getRootProps, 
    getInputProps, 
    isDragActive,
    isDragReject 
  } = useDropzone({
    onDrop,
    accept: {
      'audio/*': ['.wav', '.mp3', '.m4a', '.ogg', '.aac', '.flac']
    },
    maxFiles: 1,
    disabled: uploadStatus === 'uploading' || uploadStatus === 'processing'
  });

  const resetUploader = () => {
    setUploadStatus('idle');
    setUploadProgress(0);
    setErrorMessage('');
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <AnimatePresence>
        {uploadStatus === 'idle' && (
          <motion.div
            key="uploader"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full"
          >
            <div
              {...getRootProps()}
              className={`
              border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300
              ${isDragActive && !isDragReject 
                ? 'border-blue-400 bg-blue-500/10' 
                : isDragReject
                  ? 'border-red-400 bg-red-500/10'
                  : 'border-slate-600 bg-slate-800/30 hover:border-slate-500 hover:bg-slate-800/50'
              }
            `}
          >
            <input {...getInputProps()} />
            
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <Upload className={`w-16 h-16 mx-auto mb-4 ${
                isDragActive ? 'text-blue-400' : 'text-slate-400'
              }`} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {isDragActive ? (
                <p className="text-xl text-blue-400 font-semibold">
                  Släpp ljudfilen här...
                </p>
              ) : (
                <>
                  <h3 className="text-xl font-semibold mb-2">
                    Dra och släpp en ljudfil här
                  </h3>
                  <p className="text-slate-400 mb-4">
                    eller klicka för att välja en fil
                  </p>
                  <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700">
                    Välj fil
                  </Button>
                </>
              )}
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-8 text-sm text-slate-500"
            >
              <p>Stödda format: WAV, MP3, M4A, OGG, AAC, FLAC</p>
              <p>Maxstorlek: 500MB • Rekommenderad kvalitet: 44.1kHz, 16-bit</p>
            </motion.div>
            </div>
          </motion.div>
        )}

        {(uploadStatus === 'uploading' || uploadStatus === 'processing') && (
          <motion.div
            key="uploading"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-slate-800/50 border border-slate-600 rounded-xl p-8 text-center"
          >
            <motion.div
              animate={{ 
                rotate: uploadStatus === 'processing' ? 360 : 0 
              }}
              transition={{ 
                duration: uploadStatus === 'processing' ? 2 : 0,
                repeat: uploadStatus === 'processing' ? Number.POSITIVE_INFINITY : 0,
                ease: "linear"
              }}
              className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/20 rounded-full mb-6"
            >
              {uploadStatus === 'uploading' ? (
                <Upload className="w-8 h-8 text-blue-400" />
              ) : (
                <FileAudio className="w-8 h-8 text-blue-400" />
              )}
            </motion.div>

            <h3 className="text-xl font-semibold mb-2">
              {uploadStatus === 'uploading' ? 'Laddar upp fil...' : 'Bearbetar ljudfil...'}
            </h3>
            
            <p className="text-slate-400 mb-6">
              {uploadStatus === 'uploading' 
                ? 'Filuppladdning pågår' 
                : 'KIMI Legal AI analyserar ditt ljudklipp'
              }
            </p>

            <div className="w-full max-w-md mx-auto mb-4">
              <Progress value={uploadProgress} className="h-2" />
              <p className="text-sm text-slate-500 mt-2">{uploadProgress}% slutfört</p>
            </div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex items-center justify-center space-x-4 text-sm text-slate-400"
            >
              <div className="flex items-center space-x-1">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span>M4 Optimerad</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4 text-blue-400" />
                <span>2-5 minuter</span>
              </div>
            </motion.div>
          </motion.div>
        )}

        {uploadStatus === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 text-center"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center justify-center w-16 h-16 bg-red-500/20 rounded-full mb-6"
            >
              <AlertCircle className="w-8 h-8 text-red-400" />
            </motion.div>

            <h3 className="text-xl font-semibold mb-2 text-red-300">
              Uppladdning misslyckades
            </h3>
            
            <p className="text-red-400 mb-6">{errorMessage}</p>

            <Button 
              onClick={resetUploader}
              variant="outline" 
              className="border-red-500/30 text-red-300 hover:bg-red-500/10"
            >
              Försök igen
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Workflow Preview */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-12 bg-slate-800/30 border border-slate-700/50 rounded-xl p-6"
      >
        <h4 className="text-lg font-semibold mb-4 text-center">KIMI Workflow Preview</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="w-8 h-8 bg-blue-500/20 rounded-full mx-auto mb-2 flex items-center justify-center">
              <FileAudio className="w-4 h-4 text-blue-400" />
            </div>
            <p className="text-slate-300 font-medium">Audio Processing</p>
            <p className="text-slate-500">MLX optimerad</p>
          </div>
          <div className="text-center">
            <div className="w-8 h-8 bg-purple-500/20 rounded-full mx-auto mb-2 flex items-center justify-center">
              <span className="text-purple-400 text-xs font-bold">3x</span>
            </div>
            <p className="text-slate-300 font-medium">Multi-Transcription</p>
            <p className="text-slate-500">99.7% noggrannhet</p>
          </div>
          <div className="text-center">
            <div className="w-8 h-8 bg-green-500/20 rounded-full mx-auto mb-2 flex items-center justify-center">
              <span className="text-green-400 text-xs font-bold">NER</span>
            </div>
            <p className="text-slate-300 font-medium">Legal Entities</p>
            <p className="text-slate-500">Svenska juridiska</p>
          </div>
          <div className="text-center">
            <div className="w-8 h-8 bg-orange-500/20 rounded-full mx-auto mb-2 flex items-center justify-center">
              <CheckCircle className="w-4 h-4 text-orange-400" />
            </div>
            <p className="text-slate-300 font-medium">Legal Report</p>
            <p className="text-slate-500">Komplett analys</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// Helper functions
function isValidAudioFile(file: File): boolean {
  const validTypes = [
    'audio/wav',
    'audio/mp3', 
    'audio/mpeg',
    'audio/m4a',
    'audio/ogg',
    'audio/aac',
    'audio/flac'
  ];
  
  return validTypes.includes(file.type) || 
         validTypes.some(type => file.name.toLowerCase().endsWith(type.split('/')[1]));
}

async function simulateUploadProgress(setProgress: (progress: number) => void): Promise<void> {
  for (let i = 0; i <= 100; i += 5) {
    await new Promise(resolve => setTimeout(resolve, 50));
    setProgress(i);
  }
}

async function uploadAndProcess(file: File, jobId: string): Promise<void> {
  const formData = new FormData();
  formData.append('audio', file);

  const response = await fetch('/api/process', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Uppladdning misslyckades');
  }

  const result = await response.json();
  console.log('Upload successful:', result);
}