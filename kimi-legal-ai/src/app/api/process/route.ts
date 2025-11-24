import { type NextRequest, NextResponse } from 'next/server';
import { KimiWorkflow } from '@/lib/workflow/kimi-workflow';
import type { AudioProcessingJob, M4OptimizationConfig } from '@/types/legal';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    // Parse the local file information
    const body = await request.json();
    const { filePath, fileName, fileSize, config } = body;
    
    if (!filePath || !fileName) {
      return NextResponse.json(
        { error: 'File path and name are required' },
        { status: 400 }
      );
    }

    // Validate file type by extension
    const validExtensions = ['.wav', '.mp3', '.m4a', '.ogg', '.aac', '.flac', '.opus'];
    const fileExtension = path.extname(fileName).toLowerCase();
    
    if (!validExtensions.includes(fileExtension)) {
      return NextResponse.json(
        { error: `Invalid audio file type. Supported: ${validExtensions.join(', ')}` },
        { status: 400 }
      );
    }

    // Parse M4 optimization config
    const m4Config: M4OptimizationConfig = config || {
      useMLXWhisper: true,
      localProcessingFirst: true,
      maxConcurrentJobs: 2,
      memoryLimit: '8GB',
      enableGPUAcceleration: true,
      temperatureThrottling: true,
    };

    // Create job ID and initial response
    const jobId = `kimi-local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const initialJob: AudioProcessingJob = {
      id: jobId,
      filename: fileName,
      size: fileSize || 0,
      status: 'processing',
      progress: 0,
      createdAt: new Date(),
      localPath: filePath, // Store local file path
    };

    // Start local processing in the background
    processLocalAudioAsync(filePath, fileName, jobId, m4Config);

    // Return immediate response with job ID
    return NextResponse.json({
      jobId,
      message: 'Local audio processing started',
      status: 'processing',
      processingType: 'local',
      estimatedTime: '15-90 minutes depending on file length and complexity'
    });

  } catch (error) {
    console.error('Error processing local audio:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function processLocalAudioAsync(
  filePath: string, 
  fileName: string, 
  jobId: string, 
  config: M4OptimizationConfig
) {
  try {
    console.log(`🎵 Starting local KIMI workflow for: ${fileName} (${filePath})`);
    
    // Initialize the KIMI workflow with M4 optimization
    const workflow = new KimiWorkflow(jobId, config);
    
    // Start the complete KIMI legal AI workflow with local file
    const results = await workflow.processLocalAudioFile(filePath, fileName);
    
    console.log(`✅ Local workflow completed for job ${jobId}`);
    
    // TODO: Send results via WebSocket or store in database for retrieval
    
  } catch (error) {
    console.error(`❌ Error in local background processing for job ${jobId}:`, error);
    // TODO: Update job status to error through WebSocket or polling endpoint
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get('jobId');
  
  if (!jobId) {
    return NextResponse.json(
      { error: 'Job ID is required' },
      { status: 400 }
    );
  }

  try {
    // TODO: Implement job status retrieval from database or memory store
    // For now, return a placeholder response
    return NextResponse.json({
      jobId,
      status: 'processing',
      progress: 50,
      message: 'Processing audio...'
    });
    
  } catch (error) {
    console.error('Error retrieving job status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}