import { AI_MODELS, runAI } from '../config/aiModels';

// Helper for simple nodes
const createNode = (id, label, description, model, executeFn) => ({
  id,
  label,
  description,
  model,
  execute: executeFn
});

export const NODES = {
  NodeA: createNode('NodeA', 'Node A: Rå ljud / video', 'Ingestion of raw media.', null, async (input) => ({ file: 'demo.wav', duration: 300 })),
  
  NodeA1: createNode('NodeA1', 'Node A1: Chunk Audio', 'Split audio into 5min chunks.', AI_MODELS.FAST, async (input) => ({ chunks: 5 })),
  
  NodeA2: createNode('NodeA2', 'Node A2: Analyze Chunks', 'Analyze SNR, RMS, etc.', AI_MODELS.FAST, async (input) => ({ snr: 25, noise_level: 'low' })),
  
  NodeAS: createNode('NodeAS', 'Node AS: Audio Separation', 'Separate speakers.', AI_MODELS.STANDARD, async () => ({ tracks: ['speaker1.wav', 'speaker2.wav'] })),
  
  NodeB: createNode('NodeB', 'Node B: Dynamic Pre-proc', 'Apply ffmpeg filters.', AI_MODELS.FAST, async () => ({ status: 'cleaned' })),
  
  NodeC: createNode('NodeC', 'Node C: Quality OK?', 'Check if SNR > threshold.', AI_MODELS.FAST, async () => ({ approved: true })),
  
  NodeD: createNode('NodeD', 'Node D: Transcription (Main)', 'Primary transcription.', AI_MODELS.STANDARD, async () => runAI(AI_MODELS.STANDARD, 'Transcribe main')),
  
  NodeD2: createNode('NodeD2', 'Node D2: Transcription (Sec)', 'Secondary transcription.', AI_MODELS.STANDARD, async () => runAI(AI_MODELS.STANDARD, 'Transcribe secondary')),
  
  NodeD3: createNode('NodeD3', 'Node D3: Transcription (Ter)', 'Tertiary transcription.', AI_MODELS.STANDARD, async () => runAI(AI_MODELS.STANDARD, 'Transcribe tertiary')),
  
  NodeH: createNode('NodeH', 'Node H: Consensus Agent', 'Synthesize transcriptions.', AI_MODELS.COMPLEX, async () => runAI(AI_MODELS.COMPLEX, 'Synthesize')),
  
  NodeE: createNode('NodeE', 'Node E: Transcription OK?', 'Check confidence.', AI_MODELS.FAST, async () => ({ approved: true, confidence: 0.98 })),
  
  NodeNER: createNode('NodeNER', 'Node NER: Entity Extraction', 'Extract names, places.', AI_MODELS.STANDARD, async () => runAI(AI_MODELS.STANDARD, 'Extract entities')),
  
  NodeD1: createNode('NodeD1', 'Node D1: Diarization', 'Identify speakers.', AI_MODELS.STANDARD, async () => runAI(AI_MODELS.STANDARD, 'Diarize')),
  
  NodeCD1: createNode('NodeCD1', 'Node CD1: Contradiction', 'Find contradictions.', AI_MODELS.COMPLEX, async () => runAI(AI_MODELS.COMPLEX, 'Find contradictions')),
  
  NodeVLD1: createNode('NodeVLD1', 'Node VLD1: Vocal Lie Detector', 'Analyze voice stress.', AI_MODELS.COMPLEX, async () => runAI(AI_MODELS.COMPLEX, 'Analyze vocal stress')),
  
  NodeETA1: createNode('NodeETA1', 'Node ETA1: Emotional Tone', 'Analyze emotion.', AI_MODELS.STANDARD, async () => runAI(AI_MODELS.STANDARD, 'Analyze emotion')),
  
  NodeF: createNode('NodeF', 'Node F: Lag-Lookup', 'RAG search for laws.', AI_MODELS.STANDARD, async () => runAI(AI_MODELS.STANDARD, 'Search laws')),
  
  NodeG: createNode('NodeG', 'Node G: Browse Agent', 'Search for praxis.', AI_MODELS.COMPLEX, async () => runAI(AI_MODELS.COMPLEX, 'Search web')),
  
  NodeJ: createNode('NodeJ', 'Node J: Eval Agent', 'Final legal evaluation.', AI_MODELS.COMPLEX, async () => runAI(AI_MODELS.COMPLEX, 'Final Evaluation')),
  
  NodeL: createNode('NodeL', 'Node L: Architect Agent', 'Optimize workflow.', AI_MODELS.COMPLEX, async () => runAI(AI_MODELS.COMPLEX, 'Optimize')),
  
  NodeQ: createNode('NodeQ', 'Node Q: UI Generator', 'Generate UI code.', AI_MODELS.COMPLEX, async () => runAI(AI_MODELS.COMPLEX, 'Generate UI')),
};
