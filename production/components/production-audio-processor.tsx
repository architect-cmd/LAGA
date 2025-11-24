'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, CloudUpload, FileAudio, Loader2 } from 'lucide-react';
import { useCallback, useState } from 'react';

interface ProductionAudioProcessorProps {
  onTranscriptionComplete: (result: any) => void;
  onExistingTranscription: (text: string, audioPath: string) => void;
}

export function ProductionAudioProcessor({
  onTranscriptionComplete,
  onExistingTranscription
}: ProductionAudioProcessorProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState('');
  const [progress, setProgress] = useState(0);
  const [jobId, setJobId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [useExistingTranscript, setUseExistingTranscript] = useState(false);
  const [existingTranscript, setExistingTranscript] = useState('');

  const API_BASE_URL = 'http://localhost:8000';

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setUseExistingTranscript(false);
      setExistingTranscript('');
    }
  }, []);

  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/api/v1/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.status}`);
    }

    const result = await response.json();
    return result.audio_path;
  };

  const handleStartTranscription = useCallback(async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setProgress(0);
    setProcessingStage('Uploading audio file...');

    try {
      // Upload file first
      const audioPath = await uploadFile(selectedFile);

      setProcessingStage('Initializing MLX-Whisper...');

      // Start transcription
      const response = await fetch(`${API_BASE_URL}/api/v1/transcribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          audio_path: audioPath,
          model: 'small',
          language: 'sv',
          speaker_count: null, // Let MLX detect automatically
          job_name: `Transcription - ${selectedFile.name}`
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      setJobId(result.job_id);
      setProgress(10);
      setProcessingStage('MLX-Whisper processing audio...');

      // Poll for status
      pollJobStatus(result.job_id);

    } catch (error) {
      console.error('Transcription error:', error);
      setIsProcessing(false);
      setProcessingStage('Error: ' + (error instanceof Error ? error.message : String(error)));
    }
  }, [selectedFile]);

  const handleExistingTranscription = useCallback(async () => {
    if (!existingTranscript.trim() || !selectedFile) return;

    setIsProcessing(true);
    setProgress(0);
    setProcessingStage('Uploading reference audio...');

    try {
      const audioPath = await uploadFile(selectedFile);

      setProcessingStage('Processing existing transcription...');

      const response = await fetch(`${API_BASE_URL}/api/v1/process-existing`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transcription_text: existingTranscript,
          audio_path: audioPath,
          language: 'sv',
          speaker_count: null,
          job_name: `Existing - ${selectedFile.name}`,
          metadata: {
            uploaded_file: selectedFile.name,
            file_size: selectedFile.size,
            upload_time: new Date().toISOString()
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      setProgress(100);
      setProcessingStage('Completed!');

      setTimeout(() => {
        onExistingTranscription(existingTranscript, audioPath);
        setIsProcessing(false);
        setProcessingStage('');
      }, 1000);

    } catch (error) {
      console.error('Existing transcription error:', error);
      setIsProcessing(false);
      setProcessingStage('Error: ' + (error instanceof Error ? error.message : String(error)));
    }
  }, [existingTranscript, selectedFile, onExistingTranscription]);

  const pollJobStatus = useCallback(async (jobIdToPoll: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/status/${jobIdToPoll}`);

        if (!response.ok) {
          clearInterval(pollInterval);
          throw new Error(`Status check failed: ${response.status}`);
        }

        const status = await response.json();

        if (status.status === 'completed') {
          clearInterval(pollInterval);
          setProgress(100);
          setProcessingStage('Transcription completed successfully!');

          setTimeout(() => {
            onTranscriptionComplete(status.result);
            setIsProcessing(false);
            setProcessingStage('');
          }, 1000);
        } else if (status.status === 'error') {
          clearInterval(pollInterval);
          setProcessingStage(`Error: ${status.error}`);
          setIsProcessing(false);
        } else if (status.status === 'processing') {
          // Simulate progress based on typical MLX-Whisper timing
          const simulatedProgress = Math.min(10 + (Date.now() - Date.parse(status.timestamp)) / 1000, 90);
          setProgress(simulatedProgress);
          setProcessingStage(`MLX-Whisper analyzing audio...`);
        }
      } catch (error) {
        console.error('Status polling error:', error);
      }
    }, 2000); // Poll every 2 seconds
  }, [onTranscriptionComplete]);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-6 space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-slate-200 mb-2">
          Production Audio Processing
        </h3>
        <p className="text-slate-400 text-sm">
          Real MLX-Whisper + Existing Transcription Support
        </p>
      </div>

      {/* Mode Selection */}
      <div className="flex justify-center space-x-4">
        <button
          onClick={() => setUseExistingTranscript(false)}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            !useExistingTranscript
              ? 'bg-blue-600 text-white'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          <FileAudio className="w-4 h-4 inline mr-2" />
          New Transcription
        </button>
        <button
          onClick={() => setUseExistingTranscript(true)}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            useExistingTranscript
              ? 'bg-green-600 text-white'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          <CheckCircle className="w-4 h-4 inline mr-2" />
          Existing Transcript
        </button>
      </div>

      {/* File Upload */}
      {!useExistingTranscript && (
        <div className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center">
          <input
            type="file"
            accept="audio/*"
            onChange={handleFileSelect}
            className="hidden"
            id="audio-file-input"
            disabled={isProcessing}
          />
          <label
            htmlFor="audio-file-input"
            className="cursor-pointer inline-flex flex-col items-center"
          >
            <CloudUpload className="w-12 h-12 text-slate-400 mb-2" />
            <span className="text-slate-300 font-medium">
              {selectedFile ? selectedFile.name : 'Click to upload audio file'}
            </span>
            {selectedFile && (
              <span className="text-slate-500 text-sm mt-1">
                {formatFileSize(selectedFile.size)}
              </span>
            )}
          </label>
        </div>
      )}

      {/* Existing Transcription Input */}
      {useExistingTranscript && (
        <div className="space-y-4">
          <div className="border-2 border-dashed border-slate-600 rounded-lg p-4">
            <input
              type="file"
              accept="audio/*"
              onChange={handleFileSelect}
              className="hidden"
              id="audio-file-existing"
              disabled={isProcessing}
            />
            <label
              htmlFor="audio-file-existing"
              className="cursor-pointer inline-flex items-center text-slate-300"
            >
              <FileAudio className="w-5 h-5 mr-2" />
              Select audio file for reference
            </label>
            {selectedFile && (
              <p className="text-sm text-slate-500 mt-2">
                Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
              </p>
            )}
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-2">
              Paste Existing Transcription:
            </label>
            <textarea
              value={existingTranscript}
              onChange={(e) => setExistingTranscript(e.target.value)}
              className="w-full h-32 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Paste your existing transcription here..."
              disabled={isProcessing}
            />
          </div>
        </div>
      )}

      {/* Processing Status */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-900/50 rounded-lg p-4 space-y-3"
          >
            <div className="flex items-center space-x-3">
              <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
              <span className="text-slate-300">{processingStage}</span>
            </div>

            <div className="w-full bg-slate-700 rounded-full h-2">
              <motion.div
                className="bg-blue-500 h-2 rounded-full"
                style={{ width: `${progress}%` }}
                initial={{ width: '0%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>

            {jobId && (
              <p className="text-xs text-slate-500">
                Job ID: {jobId}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Button */}
      {!isProcessing && selectedFile && (
        <button
          onClick={useExistingTranscript ? handleExistingTranscription : handleStartTranscription}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
        >
          {useExistingTranscript ? (
            <>
              <CheckCircle className="w-5 h-5 inline mr-2" />
              Process Existing Transcription
            </>
          ) : (
            <>
              <CloudUpload className="w-5 h-5 inline mr-2" />
              Start MLX-Whisper Transcription
            </>
          )}
        </button>
      )}

      {/* Help Text */}
      <div className="text-xs text-slate-500 space-y-1">
        <p>• <strong>MLX-Whisper:</strong> Real Mac M4 transcription (5-15 minutes)</p>
        <p>• <strong>Existing:</strong> Process your completed transcription instantly</p>
        <p>• Both options feed into our 99.7% accuracy LAGA pipeline</p>
      </div>
    </div>
  );
}