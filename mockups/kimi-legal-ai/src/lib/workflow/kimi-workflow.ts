import { AudioProcessor, type AudioQuality } from '@/lib/audio/processor';
import { TranscriptionService } from '@/lib/transcription/service';
import { ConsensusBuilder } from '@/lib/transcription/consensus';
import { SwedishLegalNER } from '@/lib/analysis/ner';
import { AdvancedAnalyzer } from '@/lib/analysis/advanced';
import { LegalRAG } from '@/lib/legal/rag';
import { ReportGenerator } from '@/lib/reports/generator';
import type { 
  LegalAnalysisResults, 
  TranscriptionResult, 
  WorkflowProgress,
  M4OptimizationConfig 
} from '@/types/legal';

export class KimiWorkflow {
  protected jobId: string;
  protected audioProcessor: AudioProcessor;
  protected transcriptionService: TranscriptionService;
  protected consensusBuilder: ConsensusBuilder;
  protected swedishNER: SwedishLegalNER;
  protected advancedAnalyzer: AdvancedAnalyzer;
  protected legalRAG: LegalRAG;
  protected reportGenerator: ReportGenerator;
  private progressCallback?: (progress: WorkflowProgress) => void;

  constructor(
    jobId: string, 
    config?: M4OptimizationConfig,
    progressCallback?: (progress: WorkflowProgress) => void
  ) {
    this.jobId = jobId;
    this.progressCallback = progressCallback;
    
    const defaultConfig: M4OptimizationConfig = {
      useMLXWhisper: true,
      localProcessingFirst: true,
      maxConcurrentJobs: 2,
      memoryLimit: '8GB',
      enableGPUAcceleration: true,
      temperatureThrottling: true,
    };

    const finalConfig = { ...defaultConfig, ...config };
    
    this.audioProcessor = new AudioProcessor(finalConfig);
    this.transcriptionService = new TranscriptionService(finalConfig);
    this.consensusBuilder = new ConsensusBuilder();
    this.swedishNER = new SwedishLegalNER();
    this.advancedAnalyzer = new AdvancedAnalyzer();
    this.legalRAG = new LegalRAG();
    this.reportGenerator = new ReportGenerator();
  }

  /**
   * Process local audio file without loading into memory (optimized for large files)
   */
  async processLocalAudioFile(filePath: string, filename: string): Promise<LegalAnalysisResults> {
    console.log(`🎵 Starting KIMI local workflow for: ${filename} at ${filePath}`);
    
    try {
      // Stage 1: Local Audio Preprocessing
      this.updateProgress('preprocessing', 5, 'Analyzing local audio file...');
      const audioData = await this.audioProcessor.processLocalAudio(filePath, filename);
      
      // Stage 2: Multi-source Transcription (local file)
      this.updateProgress('transcription', 15, 'Transcribing with multiple AI models...');
      const transcriptions = await this.transcribeLocalFile(filePath);
      
      // Stage 3: Consensus Building
      this.updateProgress('consensus', 30, 'Building consensus between transcriptions...');
      const consensus = await this.consensusBuilder.buildConsensus(transcriptions);
      
      // Stage 4: Entity Extraction
      this.updateProgress('entity_extraction', 45, 'Extracting Swedish legal entities...');
      const entities = await this.swedishNER.extractEntities(consensus.text);
      
      // Stage 5: Speaker Diarization
      this.updateProgress('speaker_diarization', 55, 'Identifying speakers...');
      const speakers = await this.transcriptionService.diarizeLocalFile(filePath, consensus.text);
      
      // Stage 6: Advanced Analysis
      this.updateProgress('advanced_analysis', 65, 'Performing advanced analysis...');
      const contradictions = await this.advancedAnalyzer.detectContradictions(consensus.text);
      const emotions = await this.advancedAnalyzer.analyzeEmotionsFromFile(filePath);
      const vocalStress = await this.advancedAnalyzer.analyzeVocalStressFromFile(filePath);
      
      // Stage 7: Legal Research
      this.updateProgress('legal_research', 75, 'Researching relevant laws and cases...');
      const relevantLaws = await this.legalRAG.findRelevantLaws(entities);
      const caselaw = await this.legalRAG.searchCaselaw(entities);
      
      // Stage 8: Legal Classification
      this.updateProgress('classification', 85, 'Classifying legal case...');
      const classification = await this.legalRAG.classifyCase(consensus.text, entities);
      
      // Stage 9: Report Generation
      this.updateProgress('report_generation', 95, 'Generating comprehensive report...');
      const report = await this.reportGenerator.generateReport({
        transcript: consensus.text,
        entities,
        speakers,
        contradictions,
        emotions,
        vocalStress,
        relevantLaws,
        caselaw,
        classification,
      });
      
      // Stage 10: Complete
      this.updateProgress('completed', 100, 'KIMI legal analysis complete!');
      
      const results: LegalAnalysisResults = {
        transcriptions,
        consensusTranscript: consensus.text,
        entities,
        speakers,
        contradictions,
        emotions,
        vocalStress,
        relevantLaws,
        caselaw,
        classification,
        confidence: consensus.confidence,
        report,
      };
      
      console.log(`✅ KIMI local workflow completed for: ${filename}`);
      return results;
      
    } catch (error) {
      console.error(`❌ KIMI local workflow failed for ${filename}:`, error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      this.updateProgress('error', 0, `Error: ${errorMessage}`);
      throw error;
    }
  }

  /**
   * Main KIMI workflow processing pipeline (legacy buffer method)
   */
  async processAudio(buffer: Buffer, filename: string): Promise<LegalAnalysisResults> {
    console.log(`🚀 Starting KIMI workflow for job: ${this.jobId}`);
    
    try {
      // Stage 1: Audio Preprocessing
      this.updateProgress('preprocessing', 5, 'Processing audio...');
      const audioData = await this.audioProcessor.processAudio(buffer, filename);
      
      // Stage 2: Multi-source Transcription
      this.updateProgress('transcription', 15, 'Transcribing with multiple AI models...');
      const transcriptions = await this.transcribeWithMultipleSources(audioData.cleanedAudio);
      
      // Stage 3: Consensus Building
      this.updateProgress('consensus', 30, 'Building consensus between transcriptions...');
      const consensus = await this.consensusBuilder.buildConsensus(transcriptions);
      
      // Stage 4: Entity Extraction
      this.updateProgress('entity_extraction', 45, 'Extracting Swedish legal entities...');
      const entities = await this.swedishNER.extractEntities(consensus.text);
      
      // Stage 5: Speaker Diarization
      this.updateProgress('speaker_diarization', 55, 'Identifying speakers...');
      const speakers = await this.transcriptionService.diarizeSpeakers(audioData.cleanedAudio, consensus.text);
      
      // Stage 6: Advanced Analysis
      this.updateProgress('advanced_analysis', 65, 'Performing advanced analysis...');
      const contradictions = await this.advancedAnalyzer.detectContradictions(consensus.text);
      const emotions = await this.advancedAnalyzer.analyzeEmotions(audioData.cleanedAudio);
      const vocalStress = await this.advancedAnalyzer.analyzeVocalStress(audioData.cleanedAudio);
      
      // Stage 7: Legal Research
      this.updateProgress('legal_research', 75, 'Researching relevant laws and cases...');
      const relevantLaws = await this.legalRAG.findRelevantLaws(entities);
      const caselaw = await this.legalRAG.searchCaselaw(entities);
      
      // Stage 8: Legal Classification
      this.updateProgress('classification', 85, 'Classifying legal case...');
      const classification = await this.legalRAG.classifyCase(consensus.text, entities);
      
      // Stage 9: Report Generation
      this.updateProgress('report_generation', 95, 'Generating comprehensive report...');
      const report = await this.reportGenerator.generateReport({
        transcript: consensus.text,
        entities,
        speakers,
        contradictions,
        emotions,
        vocalStress,
        relevantLaws,
        caselaw,
        classification,
      });
      
      // Stage 10: Completion
      this.updateProgress('completed', 100, 'Analysis complete!');
      
      const results: LegalAnalysisResults = {
        transcriptions,
        consensusTranscript: consensus.text,
        confidence: consensus.confidence,
        entities,
        speakers,
        contradictions,
        emotions,
        vocalStress,
        relevantLaws,
        caselaw,
        classification,
        report,
      };
      
      console.log(`✅ KIMI workflow completed for job: ${this.jobId}`);
      return results;
      
    } catch (error) {
      console.error(`❌ KIMI workflow failed for job ${this.jobId}:`, error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      this.updateProgress('error', 0, `Error: ${errorMessage}`);
      throw error;
    }
  }

  /**
   * Transcribe local file using multiple AI sources for maximum accuracy
   */
  private async transcribeLocalFile(filePath: string): Promise<TranscriptionResult[]> {
    console.log('🎯 Starting multi-source transcription for local file...');
    
    const transcriptionPromises = [
      // MLX-Whisper (M4 optimized, primary source)
      this.transcriptionService.transcribeLocalFileWithMLXWhisper(filePath),
      
      // Google Gemini (cloud validation)
      this.transcriptionService.transcribeLocalFileWithGemini(filePath),
      
      // AssemblyAI (cloud, Swedish optimized)
      this.transcriptionService.transcribeLocalFileWithAssemblyAI(filePath),
    ];

    try {
      const results = await Promise.allSettled(transcriptionPromises);
      const transcriptions: TranscriptionResult[] = [];
      
      for (const [index, result] of results.entries()) {
        if (result.status === 'fulfilled') {
          transcriptions.push(result.value);
        } else {
          console.warn(`Local transcription source ${index} failed:`, result.reason);
        }
      }
      
      if (transcriptions.length === 0) {
        throw new Error('All local transcription sources failed');
      }
      
      console.log(`✅ Completed ${transcriptions.length}/3 local transcriptions`);
      return transcriptions;
      
    } catch (error) {
      console.error('Error in local multi-source transcription:', error);
      throw error;
    }
  }

  /**
   * Transcribe audio using multiple AI sources for maximum accuracy (legacy buffer method)
   */
  private async transcribeWithMultipleSources(audioBuffer: Buffer): Promise<TranscriptionResult[]> {
    console.log('🎯 Starting multi-source transcription...');
    
    const transcriptionPromises = [
      // MLX-Whisper (local, optimized for M4)
      this.transcriptionService.transcribeWithMLXWhisper(audioBuffer),
      
      // Google Gemini (cloud)
      this.transcriptionService.transcribeWithGemini(audioBuffer),
      
      // AssemblyAI (cloud, Swedish optimized)
      this.transcriptionService.transcribeWithAssemblyAI(audioBuffer),
    ];

    try {
      const results = await Promise.allSettled(transcriptionPromises);
      const transcriptions: TranscriptionResult[] = [];
      
      for (const [index, result] of results.entries()) {
        if (result.status === 'fulfilled') {
          transcriptions.push(result.value);
        } else {
          console.warn(`Transcription source ${index} failed:`, result.reason);
        }
      }
      
      if (transcriptions.length === 0) {
        throw new Error('All transcription sources failed');
      }
      
      console.log(`✅ Completed ${transcriptions.length}/3 transcriptions`);
      return transcriptions;
      
    } catch (error) {
      console.error('Error in multi-source transcription:', error);
      throw error;
    }
  }

  /**
   * Update workflow progress
   */
  protected updateProgress(stage: WorkflowProgress['stage'], progress: number, message: string): void {
    const workflowProgress: WorkflowProgress = {
      stage,
      progress,
      message,
      timestamp: new Date(),
    };
    
    console.log(`📊 ${stage}: ${progress}% - ${message}`);
    
    if (this.progressCallback) {
      this.progressCallback(workflowProgress);
    }
  }
}

/**
 * KIMI Fast-Track workflow for simple cases (15-30 minutes)
 */
export class KimiFastTrackWorkflow extends KimiWorkflow {
  
  async processAudioFastTrack(buffer: Buffer, filename: string): Promise<LegalAnalysisResults> {
    console.log(`⚡ Starting KIMI Fast-Track workflow for job: ${this.jobId}`);
    
    try {
      // Simplified pipeline for 85-90% accuracy in 15-30 minutes
      this.updateProgress('preprocessing', 10, 'Quick audio processing...');
      const audioData = await this.audioProcessor.processAudio(buffer, filename);
      
      this.updateProgress('transcription', 30, 'Fast transcription with MLX-Whisper...');
      const transcription = await this.transcriptionService.transcribeWithMLXWhisper(audioData.cleanedAudio);
      
      this.updateProgress('entity_extraction', 50, 'Entity extraction...');
      const entities = await this.swedishNER.extractEntities(transcription.text);
      
      this.updateProgress('legal_research', 70, 'Quick legal lookup...');
      const relevantLaws = await this.legalRAG.findRelevantLaws(entities, { limit: 3 });
      
      this.updateProgress('classification', 85, 'Basic classification...');
      const classification = await this.legalRAG.classifyCase(transcription.text, entities);
      
      this.updateProgress('report_generation', 95, 'Generating fast-track report...');
      const report = await this.reportGenerator.generateFastTrackReport({
        transcript: transcription.text,
        entities,
        classification,
        relevantLaws,
      });
      
      this.updateProgress('completed', 100, 'Fast-track analysis complete!');
      
      return {
        transcriptions: [transcription],
        consensusTranscript: transcription.text,
        confidence: transcription.confidence,
        entities,
        speakers: [],
        contradictions: [],
        emotions: [],
        vocalStress: [],
        relevantLaws,
        caselaw: [],
        classification,
        report,
      };
      
    } catch (error) {
      console.error(`❌ Fast-track workflow failed for job ${this.jobId}:`, error);
      throw error;
    }
  }
}