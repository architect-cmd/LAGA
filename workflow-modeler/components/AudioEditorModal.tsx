import React, { useEffect, useRef, useState } from 'react';
import { DocumentTextIcon, PauseIcon, PlayIcon, XMarkIcon } from './icons';

interface AudioEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  audioUrl?: string; // In a real app, this would be the audio source
  transcription?: { start: number; end: number; text: string }[];
}

// Mock transcription data if none provided
const MOCK_TRANSCRIPTION = [
  { start: 0, end: 2.5, text: "Hej och välkomna till detta möte." },
  { start: 2.5, end: 5.0, text: "Idag ska vi diskutera kvartalsrapporten." },
  { start: 5.0, end: 8.2, text: "Som ni ser har vi haft en stark tillväxt." },
  { start: 8.2, end: 12.0, text: "Men det finns några utmaningar vi måste adressera." },
];

const AudioEditorModal: React.FC<AudioEditorModalProps> = ({ isOpen, onClose, audioUrl, transcription = MOCK_TRANSCRIPTION }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [chunks, setChunks] = useState(transcription);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Reset state when opening
      setIsPlaying(false);
      setCurrentTime(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleChunkClick = (start: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = start;
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleTextChange = (index: number, newText: string) => {
    const newChunks = [...chunks];
    newChunks[index].text = newText;
    setChunks(newChunks);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg shadow-2xl w-full max-w-4xl border border-slate-600 flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-900/50 rounded-t-lg">
          <h2 className="text-xl font-bold text-cyan-400 flex items-center gap-2">
            <span className="w-6 h-6"><DocumentTextIcon /></span>
            Audio Transcription Editor
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <span className="w-6 h-6"><XMarkIcon /></span>
          </button>
        </div>

        {/* Audio Player */}
        <div className="p-4 bg-slate-900 border-b border-slate-700 flex flex-col gap-2 sticky top-0 z-10">
          <audio
            ref={audioRef}
            src={audioUrl || "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"} // Placeholder audio
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => setIsPlaying(false)}
            className="hidden"
          />

          <div className="flex items-center gap-4">
            <button
              onClick={togglePlay}
              className="w-12 h-12 rounded-full bg-cyan-600 hover:bg-cyan-500 flex items-center justify-center text-white transition-colors shadow-lg"
            >
              {isPlaying ? <span className="w-6 h-6"><PauseIcon /></span> : <span className="w-6 h-6 ml-1"><PlayIcon /></span>}
            </button>

            <div className="flex-grow">
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>{formatTime(currentTime)}</span>
                <span>{audioRef.current ? formatTime(audioRef.current.duration) : "00:00"}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2 relative cursor-pointer" onClick={(e) => {
                if (audioRef.current) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const pct = x / rect.width;
                  audioRef.current.currentTime = pct * audioRef.current.duration;
                }
              }}>
                <div
                  className="bg-cyan-500 h-2 rounded-full absolute top-0 left-0 transition-all duration-100"
                  style={{ width: `${audioRef.current ? (currentTime / audioRef.current.duration) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Transcription Chunks */}
        <div className="flex-grow overflow-y-auto p-4 space-y-2 bg-slate-800">
          {chunks.map((chunk, index) => {
            const isActive = currentTime >= chunk.start && currentTime < chunk.end;
            return (
              <div
                key={index}
                className={`p-3 rounded-md border transition-all duration-200 flex gap-4 ${
                  isActive
                    ? 'bg-cyan-900/30 border-cyan-500/50 shadow-md transform scale-[1.01]'
                    : 'bg-slate-700/30 border-slate-700 hover:bg-slate-700/50'
                }`}
              >
                <div
                  className="flex-shrink-0 w-16 text-xs font-mono text-slate-400 pt-1 cursor-pointer hover:text-cyan-400"
                  onClick={() => handleChunkClick(chunk.start)}
                >
                  {formatTime(chunk.start)}
                </div>

                <textarea
                  className={`flex-grow bg-transparent border-none resize-none focus:ring-0 p-0 text-sm leading-relaxed ${
                    isActive ? 'text-white font-medium' : 'text-slate-300'
                  }`}
                  value={chunk.text}
                  onChange={(e) => handleTextChange(index, e.target.value)}
                  rows={Math.max(1, Math.ceil(chunk.text.length / 80))}
                />

                <button
                  onClick={() => handleChunkClick(chunk.start)}
                  className={`flex-shrink-0 self-start p-1 rounded-full hover:bg-slate-600 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`}
                >
                  <span className="w-4 h-4"><PlayIcon /></span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700 bg-slate-900/50 rounded-b-lg flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Cancel
          </button>
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium bg-cyan-600 hover:bg-cyan-500 text-white rounded-md shadow-lg transition-colors">
            Save Transcription
          </button>
        </div>

      </div>
    </div>
  );
};

// Helper to format seconds to MM:SS.ms
const formatTime = (seconds: number) => {
  if (!seconds && seconds !== 0) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 10);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms}`;
};

export default AudioEditorModal;
