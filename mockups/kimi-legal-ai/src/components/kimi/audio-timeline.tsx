'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import type {
  TranscriptionSegment,
  SpeakerSegment,
  EmotionAnalysis,
  Contradiction
} from '@/types/legal';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  AlertTriangle,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AudioTimelineProps {
  audioUrl: string;
  segments: TranscriptionSegment[];
  speakers?: SpeakerSegment[];
  emotions?: EmotionAnalysis[];
  contradictions?: Contradiction[];
  onSegmentClick?: (segment: TranscriptionSegment) => void;
}

export function AudioTimeline({
  audioUrl,
  segments,
  speakers = [],
  emotions = [],
  contradictions = [],
  onSegmentClick
}: AudioTimelineProps) {
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeSegment, setActiveSegment] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [volume, setVolume] = useState(0.7);

  // Initialize WaveSurfer
  useEffect(() => {
    let wavesurfer: any = null;

    const initWaveSurfer = async () => {
      if (!waveformRef.current) return;

      try {
        // Dynamically import WaveSurfer
        const WaveSurfer = (await import('wavesurfer.js')).default;

        wavesurfer = WaveSurfer.create({
          container: waveformRef.current,
          waveColor: '#64748b',
          progressColor: '#3b82f6',
          cursorColor: '#60a5fa',
          barWidth: 2,
          barGap: 1,
          barRadius: 2,
          height: 100,
          normalize: true,
          backend: 'WebAudio',
          interact: true,
        });

        // Load audio
        await wavesurfer.load(audioUrl);

        // Event listeners
        wavesurfer.on('ready', () => {
          setDuration(wavesurfer.getDuration());
          setIsLoading(false);
        });

        wavesurfer.on('play', () => setIsPlaying(true));
        wavesurfer.on('pause', () => setIsPlaying(false));

        wavesurfer.on('audioprocess', (time: number) => {
          setCurrentTime(time);
          updateActiveSegment(time);
        });

        wavesurfer.on('seek', (progress: number) => {
          const time = progress * wavesurfer.getDuration();
          setCurrentTime(time);
          updateActiveSegment(time);
        });

        wavesurferRef.current = wavesurfer;
      } catch (error) {
        console.error('Error initializing WaveSurfer:', error);
        setIsLoading(false);
      }
    };

    initWaveSurfer();

    return () => {
      if (wavesurfer) {
        wavesurfer.destroy();
      }
    };
  }, [audioUrl]);

  // Update active segment based on current time
  const updateActiveSegment = useCallback((time: number) => {
    const index = segments.findIndex(
      seg => time >= seg.start && time <= seg.end
    );
    setActiveSegment(index !== -1 ? index : null);
  }, [segments]);

  // Update volume
  useEffect(() => {
    if (wavesurferRef.current) {
      wavesurferRef.current.setVolume(volume);
    }
  }, [volume]);

  const togglePlayPause = () => {
    if (wavesurferRef.current) {
      wavesurferRef.current.playPause();
    }
  };

  const skipBackward = () => {
    if (wavesurferRef.current) {
      const newTime = Math.max(0, currentTime - 10);
      wavesurferRef.current.seekTo(newTime / duration);
    }
  };

  const skipForward = () => {
    if (wavesurferRef.current) {
      const newTime = Math.min(duration, currentTime + 10);
      wavesurferRef.current.seekTo(newTime / duration);
    }
  };

  const seekToSegment = (segment: TranscriptionSegment) => {
    if (wavesurferRef.current && duration > 0) {
      wavesurferRef.current.seekTo(segment.start / duration);
      wavesurferRef.current.play();
      onSegmentClick?.(segment);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getSegmentColor = (segment: TranscriptionSegment, index: number): string => {
    // Check if segment has contradictions
    const hasContradiction = contradictions.some(
      c => Math.abs(c.timestamp1 - segment.start) < 5 ||
           Math.abs(c.timestamp2 - segment.start) < 5
    );

    if (hasContradiction) return 'bg-red-500/30 border-red-500/50';
    if (index === activeSegment) return 'bg-blue-500/50 border-blue-500';
    return 'bg-slate-700/50 border-slate-600';
  };

  const getSegmentEmotion = (segment: TranscriptionSegment) => {
    const emotion = emotions.find(
      e => e.timestamp >= segment.start && e.timestamp <= segment.end
    );
    return emotion?.dominant || 'neutral';
  };

  const getConfidenceColor = (confidence: number): string => {
    if (confidence >= 0.9) return 'bg-green-500';
    if (confidence >= 0.7) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6">
      {/* Waveform Display */}
      <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
        <div className="mb-4">
          <h4 className="text-lg font-semibold mb-2 flex items-center">
            <Volume2 className="w-5 h-5 mr-2 text-blue-400" />
            Ljudtidslinje
          </h4>
          <p className="text-sm text-slate-400">
            Klicka på vågformen eller segment för att navigera
          </p>
        </div>

        {/* Waveform Container */}
        <div className="relative">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-800/50 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          )}
          <div ref={waveformRef} className="w-full rounded-lg overflow-hidden" />
        </div>

        {/* Controls */}
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                size="sm"
                variant="outline"
                onClick={skipBackward}
                disabled={isLoading}
                className="border-slate-600"
              >
                <SkipBack className="w-4 h-4" />
              </Button>

              <Button
                size="lg"
                onClick={togglePlayPause}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5 ml-0.5" />
                )}
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={skipForward}
                disabled={isLoading}
                className="border-slate-600"
              >
                <SkipForward className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-sm font-mono text-slate-300">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>

              <div className="flex items-center space-x-2">
                <Volume2 className="w-4 h-4 text-slate-400" />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-20 h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline Markers */}
      <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
        <h5 className="text-md font-semibold mb-4 flex items-center">
          <User className="w-4 h-4 mr-2 text-purple-400" />
          Segment och händelser
        </h5>

        {/* Segments List */}
        <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
          {segments.map((segment, index) => {
            const speaker = speakers.find(
              s => s.start <= segment.start && s.end >= segment.end
            );
            const emotion = getSegmentEmotion(segment);
            const hasContradiction = contradictions.some(
              c => Math.abs(c.timestamp1 - segment.start) < 5 ||
                   Math.abs(c.timestamp2 - segment.start) < 5
            );

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.02 }}
                className={`
                  ${getSegmentColor(segment, index)}
                  border-2 rounded-lg p-3 cursor-pointer
                  transition-all duration-200 hover:shadow-lg
                  ${index === activeSegment ? 'ring-2 ring-blue-400 shadow-blue-500/50' : ''}
                `}
                onClick={() => seekToSegment(segment)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono text-slate-400">
                      {formatTime(segment.start)} - {formatTime(segment.end)}
                    </span>
                    {speaker && (
                      <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded">
                        {speaker.speaker}
                      </span>
                    )}
                    {hasContradiction && (
                      <AlertTriangle className="w-3 h-3 text-red-400" />
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {/* Confidence Indicator */}
                    <div
                      className={`w-2 h-2 rounded-full ${getConfidenceColor(segment.confidence)}`}
                      title={`Konfidensgrad: ${Math.round(segment.confidence * 100)}%`}
                    />

                    {/* Emotion Badge */}
                    <span className="text-xs text-slate-400 capitalize">
                      {translateEmotion(emotion)}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-slate-200 line-clamp-2">
                  {segment.text}
                </p>

                {index === activeSegment && (
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    className="mt-2 h-1 bg-blue-500 rounded-full"
                  />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded"></div>
            <span className="text-slate-400">Aktivt segment</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span className="text-slate-400">Motsägelse</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-slate-400">Hög konfidensgrad (&gt;90%)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span className="text-slate-400">Medel konfidensgrad (70-90%)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper function
function translateEmotion(emotion: string): string {
  const translations: Record<string, string> = {
    anger: 'ilska',
    fear: 'rädsla',
    joy: 'glädje',
    sadness: 'sorg',
    surprise: 'överraskning',
    disgust: 'avsky',
    neutral: 'neutral'
  };
  return translations[emotion] || emotion;
}
