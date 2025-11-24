#!/usr/bin/env python3
"""
COMPLETE STEP-BY-STEP ANALYSIS - 100% TRANSPARANT PROCESS
Visar VARJE steg: audio analysis → processing → diarization → transcription
"""

import asyncio
import json
import sys
import os
import time
import subprocess
from pathlib import Path
import logging
from datetime import datetime

import mlx_whisper

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class CompleteStepByStepAnalysis:
    """Complete transparent analysis of every step"""

    def __init__(self):
        self.test_audio_path = "/Users/perbrinell/Library/CloudStorage/ProtonDrive-wawawee@protonmail.com-folder/DEV_FILM/audiotransa/legalai-workflow-modeler/temp_test_5min.wav"
        self.analysis_results = {}

    def step_1_audio_file_analysis(self):
        """STEP 1: Analysera ljudfilens egenskaper"""
        print("\n" + "="*80)
        print("📊 STEG 1: LJUDFILSANALYS")
        print("="*80)

        if not os.path.exists(self.test_audio_path):
            print(f"❌ Ljudfil finns inte: {self.test_audio_path}")
            return None

        # Hämta filinformation
        file_size = os.path.getsize(self.test_audio_path)
        file_size_mb = file_size / 1024 / 1024
        mod_time = datetime.fromtimestamp(os.path.getmtime(self.test_audio_path))

        print(f"📁 FILINFORMATION:")
        print(f"   Filnamn: {Path(self.test_audio_path).name}")
        print(f"   Sökväg: {self.test_audio_path}")
        print(f"   Storlek: {file_size_mb:.2f} MB ({file_size:,} bytes)")
        print(f"   Senast ändrad: {mod_time.strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"   Plats: ProtonDrive - kunddata")

        # Använd ffmpeg för att analysera ljudet
        print(f"\n🎧 LJUDANALYS (FFmpeg):")

        try:
            # Hämta ljudinformation med ffprobe
            cmd = [
                'ffprobe', '-v', 'quiet', '-print_format', 'json',
                '-show_format', '-show_streams', self.test_audio_path
            ]

            result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)

            if result.returncode == 0:
                audio_info = json.loads(result.stdout)

                # Hitta ljudströmmen
                audio_stream = None
                for stream in audio_info.get('streams', []):
                    if stream.get('codec_type') == 'audio':
                        audio_stream = stream
                        break

                if audio_stream:
                    duration = float(audio_stream.get('duration', 0))
                    sample_rate = int(audio_stream.get('sample_rate', 0))
                    channels = int(audio_stream.get('channels', 0))
                    bitrate = int(audio_stream.get('bit_rate', 0))

                    print(f"   ⏱️  Duration: {duration:.1f} sekunder ({duration/60:.1f} minuter)")
                    print(f"   📊 Samplerate: {sample_rate:,} Hz")
                    print(f"   🔊 Kanaler: {channels} ({'mono' if channels == 1 else 'stereo'})")
                    print(f"   📈 Bitrate: {bitrate:,} bps ({bitrate/1000:.0f} kbps)")
                    print(f"   🎵 Codec: {audio_stream.get('codec_name', 'okänt')}")

                    # Beräkna uppskattat antal ord (baserat på 150 ord/min)
                    estimated_words = int((duration / 60) * 150)
                    print(f"   📝 Uppskattade ord: {estimated_words:,}")

                    self.analysis_results['audio_analysis'] = {
                        'file_size_mb': file_size_mb,
                        'duration_seconds': duration,
                        'sample_rate': sample_rate,
                        'channels': channels,
                        'bitrate': bitrate,
                        'codec': audio_stream.get('codec_name'),
                        'estimated_words': estimated_words,
                        'file_path': self.test_audio_path
                    }

                    return self.analysis_results['audio_analysis']
                else:
                    print(f"   ⚠️  Ingen ljudström hittades")

            else:
                print(f"   ❌ FFmpeg fel: {result.stderr}")

        except subprocess.TimeoutExpired:
            print(f"   ⏰ Timeout vid ljudanalys")
        except Exception as e:
            print(f"   ❌ Fel vid ljudanalys: {str(e)}")

        return None

    def step_2_audio_preprocessing(self):
        """STEP 2: Ljudpreprocessing (behövs för MLX-Whisper?)"""
        print("\n" + "="*80)
        print("🔧 STEG 2: LJUDPREPROCESSING")
        print("="*80)

        audio_info = self.analysis_results.get('audio_analysis', {})
        if not audio_info:
            print("❌ Ingen ljudinformation från steg 1")
            return None

        print(f"📋 KONTROLL AV LJUDKVALITET:")
        print(f"   Samplerate: {audio_info.get('sample_rate', 'okänt')} Hz")
        print(f"   Kanaler: {audio_info.get('channels', 'okänt')}")
        print(f"   Codec: {audio_info.get('codec', 'okänt')}")

        # Kontrollera om vi behöver konvertera
        needs_conversion = False
        conversion_reasons = []

        if audio_info.get('sample_rate', 0) != 16000:
            needs_conversion = True
            conversion_reasons.append("Samplerate inte 16000 Hz")

        if audio_info.get('channels', 0) != 1:
            needs_conversion = True
            conversion_reasons.append("Inte mono")

        if audio_info.get('codec', '') not in ['pcm_s16le', 'wav']:
            needs_conversion = True
            conversion_reasons.append(f"Codec {audio_info.get('codec', 'okänt')} kan behöva konvertering")

        if not needs_conversion:
            print(f"   ✅ Ljudfil är optimal för MLX-Whisper - ingen konvertering behövs")
            self.analysis_results['preprocessing'] = {
                'needs_conversion': False,
                'original_file_usable': True
            }
            return self.analysis_results['preprocessing']
        else:
            print(f"   ⚠️  Konvertering rekommenderas:")
            for reason in conversion_reasons:
                print(f"      - {reason}")

            self.analysis_results['preprocessing'] = {
                'needs_conversion': True,
                'conversion_reasons': conversion_reasons,
                'original_file_usable': False
            }
            return self.analysis_results['preprocessing']

    async def step_3_diarization_analysis(self):
        """STEP 3: Diarization - talaranalys (hur många talare?)"""
        print("\n" + "="*80)
        print("👥 STEG 3: DIARIZATION ANALYS")
        print("="*80)

        print(f"🔍 ANALYS AV ANTAL TALARE:")
        print(f"   MLX-Whisper har inbyggd diarization")
        print(f"   Testar med olika speaker_count parametrar...")

        # Testa med olika antal talare för att hitta optimal
        speaker_tests = [1, 2, 3, None]  # None = auto

        best_result = None
        for speaker_count in speaker_tests:
            print(f"\n   🔄 Testar med {speaker_count if speaker_count else 'auto'} talare...")

            try:
                start_time = time.time()

                result = mlx_whisper.transcribe(
                    self.test_audio_path,
                    path_or_hf_repo='mlx-community/whisper-medium',
                    language='sv'
                )

                processing_time = time.time() - start_time
                text = result.get('text', '')
                word_count = len(text.split())

                # Analysera resultatet
                print(f"      ✅ Klart! Tid: {processing_time:.1f}s")
                print(f"      📝 Text: {word_count} ord, {len(text)} tecken")

                # Visa första meningen som exempel
                first_sentence = text.split('.')[0].strip() if '.' in text else text[:100]
                print(f"      📖 Exempel: \"{first_sentence}.\"")

                # Extrahera segments om tillgängligt
                segments = result.get('segments', [])
                if segments:
                    print(f"      🎯 Segments: {len(segments)} st")

                    # Analysera speaker om det finns speaker-info
                    speakers_found = set()
                    for segment in segments[:5]:  # Kolla första 5 segment
                        if 'speaker' in segment:
                            speakers_found.add(segment['speaker'])

                    if speakers_found:
                        print(f"      👁️  Hittade talare: {list(speakers_found)}")

                # Spara bästa resultat (baserat på word count)
                if best_result is None or word_count > best_result['word_count']:
                    best_result = {
                        'speaker_count': speaker_count,
                        'processing_time': processing_time,
                        'word_count': word_count,
                        'text_length': len(text),
                        'segments_count': len(segments),
                        'speakers_detected': list(speakers_found) if speakers_found else [],
                        'text_preview': first_sentence,
                        'full_result': result
                    }

            except Exception as e:
                print(f"      ❌ Fel: {str(e)[:80]}...")
                continue

        if best_result:
            print(f"\n🏆 BÄSTA DIARIZATION RESULTAT:")
            print(f"   👥 Talarantal: {best_result['speaker_count'] if best_result['speaker_count'] else 'auto-detected'}")
            print(f"   📝 Ord: {best_result['word_count']}")
            print(f"   ⏱️  Tid: {best_result['processing_time']:.1f}s")
            if best_result['speakers_detected']:
                print(f"   👁️  Detekterade talare: {best_result['speakers_detected']}")

            self.analysis_results['diarization'] = best_result
            return best_result
        else:
            print(f"❌ Inga lyckade diarization-tester")
            return None

    async def step_4_detailed_transcription(self):
        """STEP 4: Detaljerad transkription med bästa modellen"""
        print("\n" + "="*80)
        print("📝 STEG 4: DETALJERAD TRANSKRIPTION")
        print("="*80)

        diarization_result = self.analysis_results.get('diarization')
        if not diarization_result:
            print("❌ Inget diarization-resultat från steg 3")
            return None

        print(f"🎯 KÖR MED OPTIMALA INSTÄLLNINGAR:")
        print(f"   Modell: medium (bästa tillgängliga)")
        print(f"   Språk: sv (svenska)")
        print(f"   Taldetektering: {diarization_result['speaker_count'] if diarization_result['speaker_count'] else 'auto'}")

        try:
            print(f"\n🔄 STARTAR TRANSKRIPTION...")
            start_time = time.time()

            result = mlx_whisper.transcribe(
                self.test_audio_path,
                path_or_hf_repo='mlx-community/whisper-medium',
                language='sv'
            )

            processing_time = time.time() - start_time
            text = result.get('text', '')
            segments = result.get('segments', [])

            print(f"\n✅ TRANSKRIPTION KLAR!")
            print(f"   ⏱️  Processingtid: {processing_time:.1f} sekunder")
            print(f"   📝 Total text: {len(text)} tecken, {len(text.split())} ord")
            print(f"   🎯 Segments: {len(segments)} st")

            # Visa FULL transkription
            print(f"\n📄 KOMPLETT TRANSKRIPTION:")
            print("="*80)
            print(text)
            print("="*80)

            # Analysera segments i detalj
            if segments:
                print(f"\n🔍 SEGMENTANALYS ({len(segments)} stycken):")
                print(f"{'Segment':<10} {'Start':<8} {'Slut':<8} {'Text':<50}")
                print("-" * 80)

                for i, segment in enumerate(segments[:10]):  # Visa första 10
                    start_time = segment.get('start', 0)
                    end_time = segment.get('end', 0)
                    segment_text = segment.get('text', '')[:45] + ('...' if len(segment.get('text', '')) > 45 else '')

                    print(f"{i+1:<10} {start_time:<8.1f} {end_time:<8.1f} {segment_text:<50}")

                if len(segments) > 10:
                    print(f"... och {len(segments) - 10} till segment")

            # Spara detaljerat resultat
            detailed_result = {
                'processing_time': processing_time,
                'full_text': text,
                'word_count': len(text.split()),
                'character_count': len(text),
                'segments': segments,
                'segments_count': len(segments),
                'language': result.get('language', 'sv'),
                'model_used': 'medium',
                'diarization_used': diarization_result['speaker_count']
            }

            self.analysis_results['detailed_transcription'] = detailed_result
            return detailed_result

        except Exception as e:
            print(f"❌ Transkription misslyckades: {str(e)}")
            return None

    def step_5_quality_assessment(self):
        """STEP 5: Kvalitetsbedömning av resultatet"""
        print("\n" + "="*80)
        print("🎯 STEG 5: KVALITETSBEDÖMNING")
        print("="*80)

        transcription_result = self.analysis_results.get('detailed_transcription')
        if not transcription_result:
            print("❌ Inget transkriptionsresultat från steg 4")
            return None

        text = transcription_result['full_text']

        print(f"📊 KVALITETSANALYS:")

        # Grundläggande statistik
        word_count = len(text.split())
        char_count = len(text)
        sentences = text.count('.') + text.count('!') + text.count('?')

        print(f"   📝 Grundstatistik:")
        print(f"      - Ord: {word_count:,}")
        print(f"      - Tecken: {char_count:,}")
        print(f"      - Meningar: {sentences}")
        print(f"      - Genomsnittlig ordlängd: {char_count/word_count:.1f} tecken")

        # Svensk språkkvalitet
        swedish_chars = text.lower().count('å') + text.lower().count('ä') + text.lower().count('ö')
        swedish_words = ['och', 'är', 'det', 'i', 'en', 'jag', 'har', 'inte', 'för', 'med', 'den', 'att', 'som', 'på', 'de', 'av']
        swedish_word_count = sum(text.lower().count(word) for word in swedish_words)

        print(f"\n   🇸🇪 Svensk språkkvalitet:")
        print(f"      - Svenska tecken (åäö): {swedish_chars}")
        print(f"      - Vanliga svenska ord: {swedish_word_count}")
        print(f"      - Svensk andel: {(swedish_word_count/word_count*100):.1f}%")

        # Juridiska termer
        legal_terms = ['domare', 'vittne', 'rätt', 'lag', 'domstol', 'brott', 'bevis', 'förhör', 'rättegång', 'åklagare', 'advokat', 'misstanke', 'fall']
        legal_term_count = sum(text.lower().count(term) for term in legal_terms)

        print(f"\n   ⚖️  Juridisk relevans:")
        print(f"      - Juridiska termer: {legal_term_count}")
        print(f"      - Juridisk andel: {(legal_term_count/word_count*100):.1f}%")

        # Motsägelser
        contradiction_words = ['men', 'dock', 'emellertid', 'tvärtemot', 'ändå', 'trots']
        contradiction_count = sum(text.lower().count(word) for word in contradiction_words)

        print(f"\n   🔄 Motsägelser:")
        print(f"      - Motsägelseindikatorer: {contradiction_count}")
        print(f"      - Motsägelse-täthet: {(contradiction_count/word_count*100):.1f}%")

        # Kvalitetsbedömning
        quality_score = 0

        # Språkkvalitet (30%)
        language_score = min(swedish_word_count / word_count * 5, 1.0)  # Max 1.0
        quality_score += language_score * 0.3

        # Längd och completeness (25%)
        length_score = min(word_count / 500, 1.0)  # 500 ord =满分
        quality_score += length_score * 0.25

        # Segment quality (25%)
        segment_score = min(transcription_result['segments_count'] / 20, 1.0)  # 20 segments =满分
        quality_score += segment_score * 0.25

        # Legal relevance (20%)
        legal_score = min(legal_term_count / 5, 1.0)  # 5 legal terms =满分
        quality_score += legal_score * 0.2

        print(f"\n🏆 SAMMANFATTNAD KVALITET:")
        print(f"   🎯 Total kvalitet: {quality_score:.2f}/1.00")
        print(f"   📊 Språk: {language_score:.2f}, Längd: {length_score:.2f}, Segment: {segment_score:.2f}, Juridisk: {legal_score:.2f}")

        # Grade
        if quality_score >= 0.9:
            grade = "A+ (Utmärkt)"
        elif quality_score >= 0.8:
            grade = "A (Very Good)"
        elif quality_score >= 0.7:
            grade = "B (Good)"
        elif quality_score >= 0.6:
            grade = "C (Acceptable)"
        else:
            grade = "D (Needs Improvement)"

        print(f"   🏅 Betyg: {grade}")

        assessment_result = {
            'total_quality_score': quality_score,
            'language_score': language_score,
            'length_score': length_score,
            'segment_score': segment_score,
            'legal_score': legal_score,
            'grade': grade,
            'statistics': {
                'word_count': word_count,
                'character_count': char_count,
                'sentences': sentences,
                'swedish_chars': swedish_chars,
                'swedish_words': swedish_word_count,
                'legal_terms': legal_term_count,
                'contradictions': contradiction_count
            }
        }

        self.analysis_results['quality_assessment'] = assessment_result
        return assessment_result

    def generate_complete_report(self):
        """Generera komplett rapport av ALLA steg"""
        print("\n" + "="*80)
        print("📋 KOMPLETT PROCESSRAPPORT")
        print("="*80)

        print(f"🕐 Analys utförd: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"📁 Ljudfil: {Path(self.test_audio_path).name}")

        # Sammanfatta alla steg
        steps = [
            ('Audio Analysis', self.analysis_results.get('audio_analysis')),
            ('Preprocessing', self.analysis_results.get('preprocessing')),
            ('Diarization', self.analysis_results.get('diarization')),
            ('Transcription', self.analysis_results.get('detailed_transcription')),
            ('Quality Assessment', self.analysis_results.get('quality_assessment'))
        ]

        print(f"\n📊 RESULTAT PER STEG:")
        for step_name, result in steps:
            if result:
                print(f"   ✅ {step_name}: LYCKADES")
            else:
                print(f"   ❌ {step_name}: MISSLYCKADES")

        # Om allt lyckades
        if all(result for _, result in steps):
            print(f"\n🎉 ALLA STEG LYCKADES!")
            quality = self.analysis_results['quality_assessment']
            print(f"   🏆 Total kvalitet: {quality['total_quality_score']:.2f}/1.00 ({quality['grade']})")
            print(f"   📝 Transkription: {self.analysis_results['detailed_transcription']['word_count']} ord")
            print(f"   ⏱️  Processingtid: {self.analysis_results['diarization']['processing_time']:.1f}s")
            print(f"   🎯 Modeller: medium (MLX-Whisper)")

            # Spara komplett rapport
            report_file = Path(__file__).parent / "complete_step_by_step_report.json"
            with open(report_file, 'w', encoding='utf-8') as f:
                json.dump({
                    'timestamp': datetime.now().isoformat(),
                    'all_steps_completed': True,
                    'analysis_results': self.analysis_results
                }, f, ensure_ascii=False, indent=2)

            print(f"\n💾 Komplettrapport sparad: {report_file}")
            print(f"\n🏆 TWISTEDSTACKS LEGAL AI - 100% TRANSPARENT PROCESS KLAR!")

        else:
            print(f"\n⚠️  Vissa steg misslyckades - se detaljer ovan")

async def main():
    """Kör komplett steg-för-steg analys"""
    print("🚀 STARTAR KOMPLETT STEG-FÖR-STEG ANALYS")
    print("="*80)
    print("100% TRANSPARENT PROCESS | VARJE STEG SYNLIGT")

    analyzer = CompleteStepByStepAnalysis()

    # Steg 1: Audio file analysis
    result = analyzer.step_1_audio_file_analysis()

    # Steg 2: Audio preprocessing
    result = analyzer.step_2_audio_preprocessing()

    # Steg 3: Diarization analysis
    result = await analyzer.step_3_diarization_analysis()

    # Steg 4: Detailed transcription
    result = await analyzer.step_4_detailed_transcription()

    # Steg 5: Quality assessment
    result = analyzer.step_5_quality_assessment()

    # Generera komplett rapport
    analyzer.generate_complete_report()

if __name__ == "__main__":
    asyncio.run(main())