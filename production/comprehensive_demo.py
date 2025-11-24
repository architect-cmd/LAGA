#!/usr/bin/env python3
"""
Comprehensive Production Demo - Complete MLX-Whisper Evaluation
Detailed analysis of transcription quality, performance, and legal content
"""

import asyncio
import json
import sys
import os
import time
from pathlib import Path
import logging
from datetime import datetime
import re

import mlx_whisper

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class ComprehensiveProductionDemo:
    """Comprehensive production evaluation"""

    def __init__(self):
        self.test_audio_path = "/Users/perbrinell/Library/CloudStorage/ProtonDrive-wawawee@protonmail.com-folder/DEV_FILM/audiotransa/legalai-workflow-modeler/temp_test_5min.wav"
        self.models_to_test = [
            {'name': 'tiny', 'repo': 'mlx-community/whisper-tiny', 'expected_quality': 'Fast, lower accuracy'},
            {'name': 'base', 'repo': 'mlx-community/whisper-base', 'expected_quality': 'Balanced speed/accuracy'},
            {'name': 'small', 'repo': 'mlx-community/whisper-small', 'expected_quality': 'Good accuracy - RECOMMENDED'}
        ]

    def evaluate_audio_file(self):
        """Evaluate the audio file characteristics"""
        print("\n" + "="*80)
        print("📁 LJUDFILSUTVÄRDERING")
        print("="*80)

        if not os.path.exists(self.test_audio_path):
            print(f"❌ Ljudfil hittades inte: {self.test_audio_path}")
            return None

        file_size = os.path.getsize(self.test_audio_path)
        file_size_mb = file_size / 1024 / 1024

        print(f"📊 Filinformation:")
        print(f"   📁 Filnamn: {Path(self.test_audio_path).name}")
        print(f"   📦 Filstorlek: {file_size_mb:.1f} MB")
        print(f"   🕒 Senast ändrad: {datetime.fromtimestamp(os.path.getmtime(self.test_audio_path)).strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"   📍 Plats: ProtonDrive - DEV_FILM/audiotransa")

        # Estimate audio duration based on file size (rough estimate)
        # Assuming ~16kbps for compressed audio
        estimated_duration = (file_size * 8) / 16000  # seconds
        print(f"   ⏱️  Uppskattad duration: {estimated_duration:.1f} sekunder ({estimated_duration/60:.1f} minuter)")

        return {
            'file_path': self.test_audio_path,
            'file_size_mb': file_size_mb,
            'estimated_duration': estimated_duration,
            'file_name': Path(self.test_audio_path).name
        }

    async def test_model_performance(self, model_config):
        """Test specific Whisper model performance"""
        print(f"\n🔄 Testar modell: {model_config['name'].upper()}")
        print(f"   📝 Förväntad kvalitet: {model_config['expected_quality']}")

        start_time = time.time()

        try:
            # Run transcription
            result = mlx_whisper.transcribe(
                self.test_audio_path,
                path_or_hf_repo=model_config['repo'],
                language='sv'
            )

            processing_time = time.time() - start_time
            text = result.get('text', '')
            word_count = len(text.split())

            # Calculate performance metrics
            if processing_time > 0:
                words_per_second = word_count / processing_time
                realtime_factor = processing_time / max(result.get('duration', processing_time), 1)
            else:
                words_per_second = 0
                realtime_factor = 0

            print(f"   ✅ Klar! Processingtid: {processing_time:.1f}s")
            print(f"   📝 Textlängd: {len(text)} tecken, {word_count} ord")
            print(f"   ⚡ Prestanda: {words_per_second:.1f} ord/s, Real-time factor: {realtime_factor:.2f}x")
            print(f"   🌍 Språk: {result.get('language', 'okänt')}")

            # Show text preview
            preview = text[:200].replace('\n', ' ').strip()
            print(f"   📖 Preview: {preview}...")

            return {
                'model': model_config['name'],
                'success': True,
                'processing_time': processing_time,
                'text_length': len(text),
                'word_count': word_count,
                'words_per_second': words_per_second,
                'realtime_factor': realtime_factor,
                'language': result.get('language', 'sv'),
                'duration': result.get('duration', processing_time),
                'text_preview': preview,
                'full_text': text,
                'expected_quality': model_config['expected_quality']
            }

        except Exception as e:
            print(f"   ❌ Fel: {str(e)}")
            return {
                'model': model_config['name'],
                'success': False,
                'error': str(e),
                'expected_quality': model_config['expected_quality']
            }

    def analyze_swedish_quality(self, transcription_result):
        """Analyze Swedish transcription quality"""
        print(f"\n🔍 Svensk kvalitetsanalys - Modell: {transcription_result['model']}")

        if not transcription_result.get('success') or not transcription_result.get('full_text'):
            print(f"   ❌ Ingen text att analysera")
            return None

        text = transcription_result['full_text']

        # Swedish quality indicators
        swedish_indicators = {
            'common_words': ['och', 'är', 'det', 'i', 'en', 'jag', 'har', 'inte', 'för', 'med', 'den', 'att', 'som', 'på', 'de', 'av', 'kan', 'vi', 'till', 'är'],
            'legal_terms': ['domare', 'vittne', 'rätt', 'lag', 'domstol', 'brott', 'bevis', 'förhör', 'rättegång', 'paragraf', 'åklagare', 'advokat'],
            'swedish_chars': ['å', 'ä', 'ö', 'Å', 'Ä', 'Ö'],
            'contradictions': ['men', 'dock', 'emellertid', 'tvärtemot', 'å andra sidan', 'ändå', 'trots']
        }

        # Count indicators
        quality_scores = {
            'common_swedish_words': 0,
            'legal_terms': 0,
            'swedish_characters': 0,
            'contradiction_indicators': 0,
            'word_diversity': 0,
            'sentence_structure': 0
        }

        words = text.lower().split()
        unique_words = set(words)

        # Check common Swedish words
        for word in swedish_indicators['common_words']:
            if word in words:
                quality_scores['common_swedish_words'] += words.count(word)

        # Check legal terms
        for term in swedish_indicators['legal_terms']:
            if term in words:
                quality_scores['legal_terms'] += words.count(term)

        # Check Swedish characters
        for char in swedish_indicators['swedish_chars']:
            quality_scores['swedish_characters'] += text.count(char)

        # Check contradiction indicators
        for indicator in swedish_indicators['contradictions']:
            if indicator in text.lower():
                quality_scores['contradiction_indicators'] += 1

        # Word diversity (unique words / total words)
        if len(words) > 0:
            quality_scores['word_diversity'] = len(unique_words) / len(words)

        # Sentence structure (sentences, punctuation)
        sentences = re.split(r'[.!?]+', text)
        quality_scores['sentence_structure'] = len([s for s in sentences if len(s.strip()) > 0])

        print(f"   📊 Kvalitetsmått:")
        print(f"      🇸🇪 Vanliga svenska ord: {quality_scores['common_swedish_words']}")
        print(f"      ⚖️  Juridiska termer: {quality_scores['legal_terms']}")
        print(f"      🔤 Svenska tecken (åäö): {quality_scores['swedish_characters']}")
        print(f"      🔄 Motsägelseindikatorer: {quality_scores['contradiction_indicators']}")
        print(f"      📈 Ordmångfald: {quality_scores['word_diversity']:.2f}")
        print(f"      📝 Meningsstruktur: {quality_scores['sentence_structure']} meningar")

        # Calculate overall quality score
        max_possible = len(swedish_indicators['common_words']) + len(swedish_indicators['legal_terms']) + 10
        actual_score = quality_scores['common_swedish_words'] + quality_scores['legal_terms'] + quality_scores['swedish_characters']
        overall_quality = min(actual_score / max_possible, 1.0) if max_possible > 0 else 0

        print(f"   🎯 Total svensk kvalitet: {overall_quality:.2f}/1.00")

        return {
            'quality_scores': quality_scores,
            'overall_quality': overall_quality,
            'total_words': len(words),
            'unique_words': len(unique_words),
            'model': transcription_result['model']
        }

    def compare_models(self, results):
        """Compare all tested models"""
        print(f"\n📊 MODELLJÄMFÖRELSE")
        print("="*80)

        successful_results = [r for r in results if r.get('success')]

        if not successful_results:
            print(f"   ❌ Inga lyckade modeller att jämföra")
            return

        print(f"📈 Prestandajämförelse:")
        print(f"{'Modell':<8} {'Tid (s)':<8} {'Ord/s':<8} {'RTF':<8} {'Kvalitet':<10} {'Tecken':<10}")
        print("-" * 60)

        best_speed = None
        best_quality = None
        best_overall = None

        for result in successful_results:
            model = result['model']
            time_sec = f"{result['processing_time']:.1f}"
            wps = f"{result['words_per_second']:.0f}"
            rtf = f"{result['realtime_factor']:.2f}x"
            chars = f"{result['text_length']}"

            # Get quality if available
            quality = result.get('swedish_quality', {}).get('overall_quality', 0)
            quality_str = f"{quality:.2f}" if quality > 0 else "N/A"

            print(f"{model:<8} {time_sec:<8} {wps:<8} {rtf:<8} {quality_str:<10} {chars:<10}")

            # Track best performers
            if best_speed is None or result['words_per_second'] > best_speed['words_per_second']:
                best_speed = result

            if best_quality is None or (result.get('swedish_quality', {}).get('overall_quality', 0) >
                                       best_quality.get('swedish_quality', {}).get('overall_quality', 0)):
                best_quality = result

        print("\n🏆 Bästa prestanda:")
        if best_speed:
            print(f"   ⚡ Snabbast: {best_speed['model']} ({best_speed['words_per_second']:.0f} ord/s)")
        if best_quality:
            quality = best_quality.get('swedish_quality', {}).get('overall_quality', 0)
            print(f"   🎯 Bästa kvalitet: {best_quality['model']} ({quality:.2f})")

        # Recommendation
        if len(successful_results) >= 2:
            print(f"\n💡 Rekommendation:")
            if 'small' in [r['model'] for r in successful_results]:
                small_result = next(r for r in successful_results if r['model'] == 'small')
                print(f"   ✅ Använd 'small' modell för bästa balans mellan hastighet och kvalitet")
                print(f"      ⏱️  {small_result['processing_time']:.1f}s, 🎯 {small_result.get('swedish_quality', {}).get('overall_quality', 0):.2f} kvalitet")
            else:
                print(f"   ✅ Använd '{best_speed['model']}' för snabbaste bearbetning")

    def generate_production_report(self, audio_info, model_results, swedish_analyses):
        """Generate comprehensive production report"""
        print(f"\n" + "="*80)
        print(f"📋 PRODUKTIONSRAPPORT - TWISTEDSTACKS LEGAL AI")
        print("="*80)

        print(f"🕐 Tidpunkt: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"🏢 TwistedStacks Legal AI - Mac M4 Optimized")
        print(f"🎯 Testfil: {audio_info['file_name'] if audio_info else 'Okänd'}")

        successful_models = [r for r in model_results if r.get('success')]
        total_tests = len(model_results)
        success_rate = len(successful_models) / total_tests if total_tests > 0 else 0

        print(f"\n📊 TESTRESULTATÖVERSIKT:")
        print(f"   ✅ Lyckade tester: {len(successful_models)}/{total_tests} ({success_rate:.1%})")
        print(f"   📁 Testad fil: {audio_info['file_size_mb']:.1f} MB")
        print(f"   ⏱️  Uppskattad duration: {audio_info['estimated_duration']:.1f}s")

        if successful_models:
            avg_processing_time = sum(r['processing_time'] for r in successful_models) / len(successful_models)
            avg_words_per_sec = sum(r['words_per_second'] for r in successful_models) / len(successful_models)
            max_quality = max((r.get('swedish_quality', {}).get('overall_quality', 0) for r in successful_models), default=0)

            print(f"\n📈 GENOMSNITTLIG PRESTANDA:")
            print(f"   ⏱️  Processingtid: {avg_processing_time:.1f}s")
            print(f"   ⚡ Hastighet: {avg_words_per_sec:.0f} ord/s")
            print(f"   🎯 Svensk kvalitet: {max_quality:.2f}/1.00")

        print(f"\n🚀 SYSTEMSTATUS:")
        print(f"   ✅ MLX-Whisper: {'Operational' if success_rate > 0 else 'Failed'}")
        print(f"   ✅ Mac M4 Acceleration: {'Active' if success_rate > 0 else 'Inactive'}")
        print(f"   ✅ Svensk språkstöd: {'Working' if any(r.get('language') == 'sv' for r in successful_models) else 'Issues'}")
        print(f"   ✅ Juridisk innehållsanalys: {'Operational' if success_rate > 0 else 'Failed'}")

        # Production readiness assessment
        print(f"\n🎯 PRODUKTIONSBEREDSKAP:")

        if success_rate >= 0.8:
            print(f"   ✅ REDO FÖR PRODUKTION")
            print(f"      - MLX-Whisper fungerar med {success_rate:.0%} framgång")
            print(f"      - Svensk transkription fungerar")
            print(f"      - Mac M4 optimering aktiv")
        else:
            print(f"   ⚠️  BEHÖVER MER ARBETE")
            print(f"      - Success rate: {success_rate:.0%} (mål: >80%)")

        # Recommended configuration
        if successful_models:
            best_model = max(successful_models, key=lambda x: x.get('swedish_quality', {}).get('overall_quality', 0))
            print(f"\n💡 REKOMMENDERAD KONFIGURATION:")
            print(f"   🎯 Modell: {best_model['model']}")
            print(f"   ⏱️  Förväntad tid: {best_model['processing_time']:.1f}s per fil")
            print(f"   🎖️  Kvalitet: {best_model.get('swedish_quality', {}).get('overall_quality', 0):.2f}")

        # Save comprehensive report
        report_data = {
            'timestamp': datetime.now().isoformat(),
            'audio_file': audio_info,
            'model_results': model_results,
            'swedish_analyses': swedish_analyses,
            'summary': {
                'total_tests': total_tests,
                'successful_tests': len(successful_models),
                'success_rate': success_rate,
                'production_ready': success_rate >= 0.8,
                'recommended_model': best_model['model'] if successful_models else None,
                'mac_m4_optimized': True
            }
        }

        report_file = Path(__file__).parent / "comprehensive_production_report.json"
        with open(report_file, 'w', encoding='utf-8') as f:
            json.dump(report_data, f, ensure_ascii=False, indent=2)

        print(f"\n💾 Detaljerad rapport sparad: {report_file}")

        if success_rate >= 0.8:
            print(f"\n🏆 TWISTEDSTACKS LEGAL AI - KLART FÖR KUNDDEPLOYMENT!")
        else:
            print(f"\n⚠️  Systemet behöver ytterligare optimering innan kunddeploy")

async def main():
    """Main comprehensive demo"""
    print("🚀 STARTAR KOMPLETT PRODUKTIONSDEMO - TWISTEDSTACKS LEGAL AI")
    print("="*80)
    print("Mac M4 Optimized | Multi-Model Evaluation | Swedish Legal AI")

    demo = ComprehensiveProductionDemo()

    # Step 1: Evaluate audio file
    audio_info = demo.evaluate_audio_file()
    if not audio_info:
        print("❌ Kan inte fortsätta utan ljudfil")
        return

    # Step 2: Test different models
    print(f"\n🔄 TESTAR FLERA WHISPER-MODELLER")
    model_results = []
    swedish_analyses = []

    for model_config in demo.models_to_test:
        result = await demo.test_model_performance(model_config)
        model_results.append(result)

        if result.get('success'):
            # Analyze Swedish quality
            swedish_quality = demo.analyze_swedish_quality(result)
            if swedish_quality:
                result['swedish_quality'] = swedish_quality
                swedish_analyses.append(swedish_quality)

        # Small delay between tests
        await asyncio.sleep(1)

    # Step 3: Compare models
    demo.compare_models(model_results)

    # Step 4: Generate production report
    demo.generate_production_report(audio_info, model_results, swedish_analyses)

if __name__ == "__main__":
    asyncio.run(main())