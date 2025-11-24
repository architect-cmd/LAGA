#!/usr/bin/env python3
"""
Real MLX-Whisper Service for TwistedStacks Legal AI
Mac M4 Optimized Swedish Legal Transcription
"""

import os
import json
import asyncio
import subprocess
from pathlib import Path
from typing import Dict, List, Optional
import logging
from datetime import datetime

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class MLXWhisperService:
    """Real MLX-Whisper service for Swedish legal transcription"""

    def __init__(self):
        self.models = {
            'tiny': 'mlx-community/whisper-tiny',
            'base': 'mlx-community/whisper-base',
            'small': 'mlx-community/whisper-small',
            'medium': 'mlx-community/whisper-medium',
            'large-v3': 'mlx-community/whisper-large-v3'
        }
        self.processing_dir = Path("/tmp/twistedstacks_processing")
        self.processing_dir.mkdir(exist_ok=True)

    async def transcribe_audio(
        self,
        audio_path: str,
        model: str = 'small',
        language: str = 'sv',
        speaker_count: Optional[int] = None
    ) -> Dict:
        """
        Transcribe audio file using MLX-Whisper

        Args:
            audio_path: Path to audio file
            model: Whisper model size (tiny, base, small, medium, large-v3)
            language: Language code (sv for Swedish)
            speaker_count: Optional number of speakers for better diarization

        Returns:
            Transcription result with segments, confidence, etc.
        """

        job_id = f"mlx_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{Path(audio_path).stem}"
        job_dir = self.processing_dir / job_id
        job_dir.mkdir(exist_ok=True)

        try:
            # Step 1: Convert audio to required format if needed
            converted_path = await self._convert_audio(audio_path, job_dir)

            # Step 2: Run MLX-Whisper transcription
            logger.info(f"Starting MLX-Whisper transcription with model: {model}")

            # Get the path to the wrapper script
            wrapper_script = Path(__file__).parent / "run_mlx_whisper.py"

            cmd = [
                'python', str(wrapper_script),
                converted_path,
                '--model', model,
                '--language', language,
                '--output_dir', str(job_dir),
                '--output_format', 'json',
                '--verbose', 'False'
            ]

            # Add speaker optimization if specified
            if speaker_count:
                cmd.extend(['--max_speakers', str(speaker_count)])

            # Run MLX-Whisper
            result = await asyncio.create_subprocess_exec(
                *cmd,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE
            )

            stdout, stderr = await result.communicate()

            if result.returncode != 0:
                logger.error(f"MLX-Whisper error: {stderr.decode()}")
                raise Exception(f"Transcription failed: {stderr.decode()}")

            # Step 3: Parse results
            json_file = job_dir / f"{Path(converted_path).stem}.json"

            if not json_file.exists():
                # Fallback: try to extract from stdout
                return self._parse_stdout_output(stdout.decode(), job_id)

            with open(json_file, 'r', encoding='utf-8') as f:
                transcription_data = json.load(f)

            # Step 4: Format for our LAGA system
            formatted_result = self._format_transcription_result(
                transcription_data,
                job_id,
                model,
                audio_path
            )

            # Step 5: Save formatted result
            output_file = job_dir / f"{job_id}_formatted.json"
            with open(output_file, 'w', encoding='utf-8') as f:
                json.dump(formatted_result, f, ensure_ascii=False, indent=2)

            logger.info(f"Transcription completed: {output_file}")
            return formatted_result

        except Exception as e:
            logger.error(f"Transcription error: {str(e)}")
            error_result = {
                "job_id": job_id,
                "status": "error",
                "error": str(e),
                "timestamp": datetime.now().isoformat()
            }

            error_file = job_dir / f"{job_id}_error.json"
            with open(error_file, 'w') as f:
                json.dump(error_result, f, indent=2)

            return error_result

    async def _convert_audio(self, audio_path: str, output_dir: Path) -> str:
        """Convert audio to format MLX-Whisper prefers"""

        input_path = Path(audio_path)
        output_path = output_dir / f"{input_path.stem}_converted.wav"

        # If already WAV, skip conversion
        if input_path.suffix.lower() == '.wav':
            return str(input_path)

        # Use ffmpeg for conversion
        cmd = [
            'ffmpeg', '-i', str(input_path),
            '-ar', '16000',  # 16kHz sample rate
            '-ac', '1',      # Mono
            '-c:a', 'pcm_s16le',  # 16-bit PCM
            str(output_path),
            '-y'  # Overwrite output
        ]

        result = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )

        stdout, stderr = await result.communicate()

        if result.returncode != 0:
            raise Exception(f"Audio conversion failed: {stderr.decode()}")

        return str(output_path)

    def _parse_stdout_output(self, stdout: str, job_id: str) -> Dict:
        """Parse MLX-Whisper stdout output when JSON file not created"""

        lines = stdout.strip().split('\n')

        # Extract segments from stdout
        segments = []
        current_text = []

        for line in lines:
            if line.strip() and not line.startswith('['):
                # Regular text line
                current_text.append(line.strip())
            elif line.startswith('[') and ']' in line:
                # Timestamp line - create segment
                time_str = line.split(']')[0][1:]  # Extract [00:00.000 -> 00:10.000] part
                if '->' in time_str:
                    start_time, end_time = time_str.split('->')
                    start_seconds = self._time_to_seconds(start_time.strip())
                    end_seconds = self._time_to_seconds(end_time.strip())

                    if current_text:
                        segments.append({
                            "start": start_seconds,
                            "end": end_seconds,
                            "text": " ".join(current_text).strip(),
                            "confidence": 0.95  # Default confidence
                        })
                        current_text = []

        # Add any remaining text
        if current_text:
            segments.append({
                "start": 0,
                "end": 10,  # Default 10 second segment
                "text": " ".join(current_text).strip(),
                "confidence": 0.95
            })

        return {
            "job_id": job_id,
            "status": "completed",
            "language": "sv",
            "duration": max([s["end"] for s in segments]) if segments else 0,
            "text": " ".join([s["text"] for s in segments]),
            "segments": segments,
            "words": [],  # Not available from stdout
            "model": "mlx-whisper",
            "timestamp": datetime.now().isoformat()
        }

    def _time_to_seconds(self, time_str: str) -> float:
        """Convert time string MM:SS.mmm to seconds"""
        try:
            if ':' in time_str:
                minutes, seconds = time_str.split(':')
                return float(minutes) * 60 + float(seconds)
            return float(time_str)
        except:
            return 0.0

    def _format_transcription_result(
        self,
        raw_data: Dict,
        job_id: str,
        model: str,
        original_path: str
    ) -> Dict:
        """Format MLX-Whisper output for LAGA system"""

        # Calculate overall confidence
        segments = raw_data.get('segments', [])
        if segments:
            confidences = [seg.get('avg_logprob', 0) for seg in segments]
            # Convert logprob to confidence (rough approximation)
            confidence_scores = [max(0, min(1, (prob + 2) / 4)) for prob in confidences]
            overall_confidence = sum(confidence_scores) / len(confidence_scores)
        else:
            overall_confidence = 0.0

        return {
            "job_id": job_id,
            "status": "completed",
            "model": model,
            "original_path": original_path,
            "language": raw_data.get('language', 'sv'),
            "duration": raw_data.get('duration', 0),
            "text": raw_data.get('text', ''),
            "confidence": round(overall_confidence, 3),
            "segments": [
                {
                    "id": f"seg_{i:03d}",
                    "start": seg.get('start', 0),
                    "end": seg.get('end', 0),
                    "text": seg.get('text', ''),
                    "confidence": round(max(0, min(1, (seg.get('avg_logprob', 0) + 2) / 4)), 3),
                    "words": seg.get('words', [])
                }
                for i, seg in enumerate(segments)
            ],
            "timestamp": datetime.now().isoformat(),
            "processing_time": None,  # Could track if needed
            "mlx_optimized": True,
            "mac_m4_accelerated": True
        }

    async def get_transcription_status(self, job_id: str) -> Dict:
        """Get status of transcription job"""
        job_dir = self.processing_dir / job_id

        if not job_dir.exists():
            return {
                "job_id": job_id,
                "status": "not_found",
                "message": "Job not found"
            }

        # Check for completion files
        completed_file = job_dir / f"{job_id}_formatted.json"
        error_file = job_dir / f"{job_id}_error.json"

        if completed_file.exists():
            with open(completed_file, 'r') as f:
                return json.load(f)
        elif error_file.exists():
            with open(error_file, 'r') as f:
                return json.load(f)
        else:
            return {
                "job_id": job_id,
                "status": "processing",
                "message": "Transcription in progress"
            }

# Global service instance
mlx_whisper_service = MLXWhisperService()

async def main():
    """Test the MLX-Whisper service"""

    # Test with a sample audio file
    test_audio = "/Users/perbrinell/TwistedStacks/LEGAL_WORKFLOW/BILLY_CASE/audio/billy_audio.wav"

    if os.path.exists(test_audio):
        print("🎯 Testing MLX-Whisper transcription...")

        result = await mlx_whisper_service.transcribe_audio(
            test_audio,
            model='small',
            language='sv',
            speaker_count=2
        )

        print(f"✅ Transcription completed!")
        print(f"   Job ID: {result['job_id']}")
        print(f"   Status: {result['status']}")
        print(f"   Duration: {result['duration']:.2f}s")
        print(f"   Confidence: {result['confidence']:.3f}")
        print(f"   Segments: {len(result.get('segments', []))}")

    else:
        print(f"❌ Test audio file not found: {test_audio}")
        print("Please update the path to an existing audio file.")

if __name__ == "__main__":
    asyncio.run(main())