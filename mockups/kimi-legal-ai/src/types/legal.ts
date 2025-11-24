// Core types for KIMI Legal AI System
export interface AudioProcessingJob {
  id: string;
  filename: string;
  size: number;
  status: 'uploading' | 'processing' | 'transcribing' | 'analyzing' | 'completed' | 'error';
  progress: number;
  createdAt: Date;
  completedAt?: Date;
  results?: LegalAnalysisResults;
  error?: string;
  localPath?: string; // Path to local file for Mac M4 processing
  audioUrl?: string; // URL to audio file for playback
}

export interface LegalAnalysisResults {
  // Transcription Results
  transcriptions: TranscriptionResult[];
  consensusTranscript: string;
  confidence: number;
  
  // Entity Extraction
  entities: LegalEntity[];
  
  // Speaker Analysis
  speakers: SpeakerSegment[];
  
  // Advanced Analysis
  contradictions: Contradiction[];
  emotions: EmotionAnalysis[];
  vocalStress: VocalStressAnalysis[];
  
  // Legal Research
  relevantLaws: LegalReference[];
  caselaw: CaseLawReference[];
  classification: LegalClassification;
  
  // Generated Output
  report: string;
  uiComponent?: string;
}

export interface TranscriptionResult {
  source: 'mlx-whisper' | 'gemini' | 'assemblyai';
  text: string;
  confidence: number;
  segments: TranscriptionSegment[];
  processingTime: number;
}

export interface TranscriptionSegment {
  start: number;
  end: number;
  text: string;
  confidence: number;
}

export interface LegalEntity {
  text: string;
  label: string;
  start: number;
  end: number;
  confidence: number;
  category: 'person' | 'organization' | 'location' | 'legal_term' | 'date' | 'money' | 'law' | 'case';
}

export interface SpeakerSegment {
  speaker: string;
  start: number;
  end: number;
  text: string;
  confidence: number;
}

export interface Contradiction {
  statement1: string;
  statement2: string;
  confidence: number;
  timestamp1: number;
  timestamp2: number;
  severity: 'low' | 'medium' | 'high';
}

export interface EmotionAnalysis {
  timestamp: number;
  emotions: {
    anger: number;
    fear: number;
    joy: number;
    sadness: number;
    surprise: number;
    disgust: number;
    neutral: number;
  };
  dominant: string;
}

export interface VocalStressAnalysis {
  timestamp: number;
  stressLevel: number;
  indicators: string[];
  confidence: number;
}

export interface LegalReference {
  id: string;
  title: string;
  content: string;
  relevance: number;
  source: string;
  url?: string;
}

export interface CaseLawReference {
  id: string;
  title: string;
  summary: string;
  relevance: number;
  court: string;
  date: string;
  url?: string;
}

export interface LegalClassification {
  category: string;
  subcategory: string;
  confidence: number;
  reasoning: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  estimatedComplexity: 'simple' | 'medium' | 'complex';
}

// Workflow States
export type WorkflowStage = 
  | 'upload'
  | 'preprocessing'
  | 'transcription'
  | 'consensus'
  | 'entity_extraction'
  | 'speaker_diarization'
  | 'advanced_analysis'
  | 'legal_research'
  | 'classification'
  | 'report_generation'
  | 'completed'
  | 'error';

export interface WorkflowProgress {
  stage: WorkflowStage;
  progress: number;
  message: string;
  timestamp: Date;
}

// Configuration for Mac M4 Optimization
export interface M4OptimizationConfig {
  useMLXWhisper: boolean;
  localProcessingFirst: boolean;
  maxConcurrentJobs: number;
  memoryLimit: string;
  enableGPUAcceleration: boolean;
  temperatureThrottling: boolean;
}