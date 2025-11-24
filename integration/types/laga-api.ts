/**
 * LAGA API Types - Integration between Agent.ii UI and TwistedStacks LAGA Backend
 * Swedish Legal AI Gateway and Assistant System
 */

// ===== Core Data Types =====

export interface AudioFile {
  id: string;
  name: string;
  duration: number; // seconds
  size: number; // bytes
  format: 'mp3' | 'wav' | 'm4a' | 'flac';
  localPath: string; // Local file path for processing
  uploadedAt: Date;
}

export interface ProcessingOptions {
  speakerCount?: number; // Optional: number of speakers for better diarization
  language: 'sv-SE'; // Swedish legal
  includeContradictions: boolean;
  includeEmotionAnalysis: boolean;
  includeLegalEntities: boolean;
  qualityLevel: 'standard' | 'high' | 'maximum'; // 85%, 95%, 99.7%
}

export interface ProcessingRequest {
  audioFile: AudioFile;
  options: ProcessingOptions;
  clientInfo: {
    caseId?: string;
    clientId: string;
    jurisdiction: 'SE';
  };
}

// ===== Processing Status =====

export interface ProcessingStatus {
  id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled';
  progress: number; // 0-100
  currentStage: ProcessingStage;
  startedAt: Date;
  estimatedCompletion?: Date;
  error?: string;
}

export type ProcessingStage =
  | 'audio_validation'
  | 'transcription'
  | 'speaker_diarization'
  | 'legal_entity_extraction'
  | 'contradiction_detection'
  | 'emotion_analysis'
  | 'legal_classification'
  | 'report_generation'
  | 'completed';

// ===== Transcription Results =====

export interface TranscriptionSegment {
  id: string;
  speaker: number; // Speaker ID (1, 2, 3...)
  startTime: number; // seconds
  endTime: number; // seconds
  text: string;
  confidence: number; // 0-1
  isEditable: boolean;
  isEdited?: boolean;
  originalText?: string;
}

export interface TranscriptionResult {
  segments: TranscriptionSegment[];
  speakers: SpeakerInfo[];
  totalDuration: number;
  wordCount: number;
  overallConfidence: number;
  language: 'sv-SE';
}

export interface SpeakerInfo {
  id: number;
  name?: string; // Can be edited by user
  segments: number; // Number of segments this speaker appears in
  totalSpeakingTime: number; // seconds
  percentage: number; // Percentage of total speaking time
}

// ===== Legal Analysis Results =====

export interface LegalEntity {
  id: string;
  type: 'person' | 'organization' | 'location' | 'law_reference' | 'date' | 'other';
  text: string;
  startIndex: number;
  endIndex: number;
  confidence: number;
  metadata: {
    // Person
    personRole?: 'jurist' | 'client' | 'witness' | 'judge' | 'other';
    // Organization
    orgType?: 'court' | 'law_firm' | 'authority' | 'company' | 'other';
    // Law Reference
    sfsReference?: string; // Swedish law reference
    lawTitle?: string;
    // Location
    locationType?: 'court' | 'office' | 'address' | 'other';
  };
}

export interface Contradiction {
  id: string;
  severity: 'high' | 'medium' | 'low';
  type: 'factual' | 'temporal' | 'logical' | 'legal';
  description: string;
  segments: {
    segmentId: string;
    text: string;
    timestamp: number;
    speaker: number;
  }[];
  explanation: string;
  legalRelevance?: string;
}

export interface EmotionAnalysis {
  segments: {
    segmentId: string;
    emotions: {
      stress: number; // 0-1
      confidence: number; // 0-1
      agitation: number; // 0-1
    };
    sentiment: 'positive' | 'negative' | 'neutral';
  }[];
  overall: {
    averageStress: number;
    stressMoments: number[];
    confidenceLevel: number;
  };
}

export interface LegalClassification {
  category: string;
  subcategory?: string;
  confidence: number;
  relevantLaws: string[]; // SFS references
  caseType: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
}

// ===== Complete Results =====

export interface ProcessingResult {
  request: ProcessingRequest;
  status: ProcessingStatus;
  transcription: TranscriptionResult;
  legalEntities: LegalEntity[];
  contradictions: Contradiction[];
  emotionAnalysis: EmotionAnalysis;
  classification: LegalClassification;
  summary: {
    keyPoints: string[];
    nextSteps: string[];
    riskFactors: string[];
  };
  metadata: {
    processingTime: number; // seconds
    accuracy: number; // 0-1
    modelVersion: string;
    processedAt: Date;
  };
}

// ===== API Response Types =====

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  metadata?: {
    requestId: string;
    timestamp: Date;
    processingTime: number;
  };
}

// ===== UI Component Props =====

export interface TimelineComponentProps {
  contradictions: Contradiction[];
  segments: TranscriptionSegment[];
  onContradictionClick: (contradiction: Contradiction) => void;
  onSegmentClick: (segment: TranscriptionSegment) => void;
  currentTime?: number;
}

export interface TranscriptionEditorProps {
  segments: TranscriptionSegment[];
  speakers: SpeakerInfo[];
  onSegmentEdit: (segmentId: string, newText: string) => void;
  onSpeakerRename: (speakerId: number, newName: string) => void;
  onSave: () => void;
  readOnly?: boolean;
}

export interface LegalReportProps {
  result: ProcessingResult;
  onExport: (format: 'pdf' | 'html' | 'json') => void;
  onPrint: () => void;
  editable?: boolean;
}

// ===== WebSocket Events =====

export interface WebSocketEvent {
  type: 'status_update' | 'progress_update' | 'error' | 'completed';
  requestId: string;
  data: any;
  timestamp: Date;
}

export interface StatusUpdateEvent extends WebSocketEvent {
  type: 'status_update';
  data: {
    status: ProcessingStatus;
    currentStage: ProcessingStage;
    progress: number;
  };
}

export interface ProgressUpdateEvent extends WebSocketEvent {
  type: 'progress_update';
  data: {
    stage: ProcessingStage;
    progress: number;
    message: string;
  };
}

// ===== Export Types =====

export type ExportFormat = 'pdf' | 'html' | 'json' | 'xml' | 'docx';

export interface ExportOptions {
  format: ExportFormat;
  includeTranscription: boolean;
  includeAnalysis: boolean;
  includeTimeline: boolean;
  includeContradictions: boolean;
  template?: 'standard' | 'court' | 'legal' | 'custom';
  branding?: {
    firmName?: string;
    logo?: string;
    address?: string;
  };
}

// ===== Configuration =====

export interface LAGAConfig {
  apiUrl: string;
  wsUrl: string;
  apiVersion: string;
  timeout: number;
  retryAttempts: number;
  defaultOptions: ProcessingOptions;
}