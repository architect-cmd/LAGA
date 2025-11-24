'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { TranscriptionSegment, SpeakerSegment } from '@/types/legal';
import {
  Edit3,
  Check,
  X,
  Download,
  Copy,
  Undo,
  Redo,
  Save,
  Clock,
  User,
  TrendingUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EditableTranscriptionProps {
  segments: TranscriptionSegment[];
  speakers?: SpeakerSegment[];
  onSegmentUpdate?: (index: number, newText: string) => void;
  onPlayFromTimestamp?: (timestamp: number) => void;
  autoSaveEnabled?: boolean;
}

interface EditHistory {
  segmentIndex: number;
  oldText: string;
  newText: string;
  timestamp: Date;
}

export function EditableTranscription({
  segments: initialSegments,
  speakers = [],
  onSegmentUpdate,
  onPlayFromTimestamp,
  autoSaveEnabled = true
}: EditableTranscriptionProps) {
  const [segments, setSegments] = useState<TranscriptionSegment[]>(initialSegments);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editText, setEditText] = useState('');
  const [history, setHistory] = useState<EditHistory[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');

  // Update segments when prop changes
  useEffect(() => {
    setSegments(initialSegments);
  }, [initialSegments]);

  // Auto-save functionality
  useEffect(() => {
    if (!autoSaveEnabled || !hasUnsavedChanges) return;

    const timer = setTimeout(() => {
      saveChanges();
    }, 2000); // Auto-save after 2 seconds of inactivity

    return () => clearTimeout(timer);
  }, [segments, hasUnsavedChanges, autoSaveEnabled]);

  const startEditing = (index: number) => {
    setEditingIndex(index);
    setEditText(segments[index].text);
  };

  const cancelEditing = () => {
    setEditingIndex(null);
    setEditText('');
  };

  const saveEdit = useCallback((index: number, newText: string) => {
    const oldText = segments[index].text;

    if (oldText === newText) {
      cancelEditing();
      return;
    }

    // Add to history
    const newHistoryEntry: EditHistory = {
      segmentIndex: index,
      oldText,
      newText,
      timestamp: new Date()
    };

    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newHistoryEntry);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);

    // Update segment
    const updatedSegments = [...segments];
    updatedSegments[index] = {
      ...updatedSegments[index],
      text: newText
    };
    setSegments(updatedSegments);
    setHasUnsavedChanges(true);
    setSaveStatus('unsaved');

    // Call callback
    onSegmentUpdate?.(index, newText);

    cancelEditing();
  }, [segments, history, historyIndex, onSegmentUpdate]);

  const undo = useCallback(() => {
    if (historyIndex < 0) return;

    const entry = history[historyIndex];
    const updatedSegments = [...segments];
    updatedSegments[entry.segmentIndex] = {
      ...updatedSegments[entry.segmentIndex],
      text: entry.oldText
    };
    setSegments(updatedSegments);
    setHistoryIndex(historyIndex - 1);
    setHasUnsavedChanges(true);
    setSaveStatus('unsaved');
  }, [history, historyIndex, segments]);

  const redo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;

    const entry = history[historyIndex + 1];
    const updatedSegments = [...segments];
    updatedSegments[entry.segmentIndex] = {
      ...updatedSegments[entry.segmentIndex],
      text: entry.newText
    };
    setSegments(updatedSegments);
    setHistoryIndex(historyIndex + 1);
    setHasUnsavedChanges(true);
    setSaveStatus('unsaved');
  }, [history, historyIndex, segments]);

  const saveChanges = useCallback(() => {
    setSaveStatus('saving');
    // Simulate save operation
    setTimeout(() => {
      setSaveStatus('saved');
      setHasUnsavedChanges(false);
    }, 500);
  }, []);

  const exportTranscription = useCallback((format: 'txt' | 'srt' | 'vtt') => {
    let content = '';

    switch (format) {
      case 'txt':
        content = segments.map(seg => seg.text).join('\n\n');
        break;
      case 'srt':
        content = segments.map((seg, idx) => {
          const start = formatSrtTime(seg.start);
          const end = formatSrtTime(seg.end);
          return `${idx + 1}\n${start} --> ${end}\n${seg.text}\n`;
        }).join('\n');
        break;
      case 'vtt':
        content = 'WEBVTT\n\n' + segments.map((seg, idx) => {
          const start = formatVttTime(seg.start);
          const end = formatVttTime(seg.end);
          return `${idx + 1}\n${start} --> ${end}\n${seg.text}\n`;
        }).join('\n');
        break;
    }

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcription.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  }, [segments]);

  const copyToClipboard = useCallback(() => {
    const text = segments.map(seg => seg.text).join('\n\n');
    navigator.clipboard.writeText(text);
  }, [segments]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatSrtTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')},${ms.toString().padStart(3, '0')}`;
  };

  const formatVttTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
  };

  const getConfidenceColor = (confidence: number): string => {
    if (confidence >= 0.9) return 'text-green-400';
    if (confidence >= 0.7) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-6">
      {/* Header with Controls */}
      <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-4">
            <h4 className="text-lg font-semibold flex items-center">
              <Edit3 className="w-5 h-5 mr-2 text-blue-400" />
              Redigerbar transkription
            </h4>

            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                variant="outline"
                onClick={undo}
                disabled={historyIndex < 0}
                className="border-slate-600"
              >
                <Undo className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={redo}
                disabled={historyIndex >= history.length - 1}
                className="border-slate-600"
              >
                <Redo className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex items-center space-x-2">
              {saveStatus === 'saved' && !hasUnsavedChanges && (
                <span className="text-xs text-green-400 flex items-center">
                  <Check className="w-3 h-3 mr-1" />
                  Sparad
                </span>
              )}
              {saveStatus === 'saving' && (
                <span className="text-xs text-blue-400 flex items-center">
                  <Save className="w-3 h-3 mr-1 animate-pulse" />
                  Sparar...
                </span>
              )}
              {hasUnsavedChanges && saveStatus !== 'saving' && (
                <span className="text-xs text-yellow-400 flex items-center">
                  <X className="w-3 h-3 mr-1" />
                  Osparade ändringar
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={copyToClipboard}
              className="border-slate-600"
            >
              <Copy className="w-4 h-4 mr-1" />
              Kopiera
            </Button>

            <div className="relative group">
              <Button
                size="sm"
                className="bg-green-600 hover:bg-green-700"
              >
                <Download className="w-4 h-4 mr-1" />
                Exportera
              </Button>
              <div className="absolute right-0 top-full mt-2 bg-slate-800 border border-slate-600 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                <div className="py-1">
                  <button
                    onClick={() => exportTranscription('txt')}
                    className="block w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-slate-700"
                  >
                    Text (.txt)
                  </button>
                  <button
                    onClick={() => exportTranscription('srt')}
                    className="block w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-slate-700"
                  >
                    SubRip (.srt)
                  </button>
                  <button
                    onClick={() => exportTranscription('vtt')}
                    className="block w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-slate-700"
                  >
                    WebVTT (.vtt)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Segments List */}
      <div className="space-y-3">
        <AnimatePresence>
          {segments.map((segment, index) => {
            const speaker = speakers.find(
              s => s.start <= segment.start && s.end >= segment.end
            );
            const isEditing = editingIndex === index;

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.02 }}
                className={`
                  bg-slate-800/50 border-2 rounded-xl p-4
                  transition-all duration-200
                  ${isEditing ? 'border-blue-500 shadow-lg shadow-blue-500/20' : 'border-slate-700'}
                `}
              >
                {/* Segment Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => onPlayFromTimestamp?.(segment.start)}
                      className="flex items-center space-x-1 text-sm text-slate-400 hover:text-blue-400 transition-colors"
                    >
                      <Clock className="w-4 h-4" />
                      <span className="font-mono">
                        {formatTime(segment.start)} - {formatTime(segment.end)}
                      </span>
                    </button>

                    {speaker && (
                      <div className="flex items-center space-x-1 text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded">
                        <User className="w-3 h-3" />
                        <span>{speaker.speaker}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-1 text-xs">
                      <TrendingUp className={`w-3 h-3 ${getConfidenceColor(segment.confidence)}`} />
                      <span className={getConfidenceColor(segment.confidence)}>
                        {Math.round(segment.confidence * 100)}%
                      </span>
                    </div>

                    {!isEditing && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => startEditing(index)}
                        className="text-slate-400 hover:text-blue-400"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>

                {/* Segment Content */}
                {isEditing ? (
                  <div className="space-y-3">
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      rows={3}
                      autoFocus
                    />
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={cancelEditing}
                        className="border-slate-600"
                      >
                        <X className="w-4 h-4 mr-1" />
                        Avbryt
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => saveEdit(index, editText)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Check className="w-4 h-4 mr-1" />
                        Spara
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-200 leading-relaxed">
                    {segment.text}
                  </p>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Edit History */}
      {history.length > 0 && (
        <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-4">
          <h5 className="text-sm font-semibold mb-3 text-slate-300">
            Ändringshistorik ({history.length})
          </h5>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {history.slice(-5).reverse().map((entry, index) => (
              <div key={index} className="text-xs text-slate-400 flex items-center justify-between">
                <span>
                  Segment {entry.segmentIndex + 1} redigerades
                </span>
                <span>{entry.timestamp.toLocaleTimeString('sv-SE')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
        <p className="text-sm text-blue-300">
          <strong>Tips:</strong> Klicka på en timestamp för att spela upp ljudet från den punkten.
          Redigeringar sparas automatiskt efter 2 sekunder.
        </p>
      </div>
    </div>
  );
}
