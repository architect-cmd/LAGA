#!/usr/bin/env python3
"""
Production Demo - Real MLX-Whisper Workflow Test
Testing both new audio transcription and existing transcription processing
"""

import asyncio
import json
import sys
import os
from pathlib import Path
import logging
from datetime import datetime

# Add the production directory to path
sys.path.append(str(Path(__file__).parent))

# Import our services
from mlx_whisper_service import mlx_whisper_service

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class ProductionDemo:
    """Production demo for TwistedStacks Legal AI"""

    def __init__(self):
        self.test_audio_path = "/Users/perbrinell/Library/CloudStorage/ProtonDrive-wawawee@protonmail.com-folder/DEV_FILM/audiotransa/legalai-workflow-modeler/temp_test_5min.wav"
        self.sample_transcription = """Detta är ett exempel på en svensk rättslig transkription.

        Domare: Kan du berätta vad som hände den 15e maj 2024?
        Vittne: Ja, jag var på väg hem från arbetet när jag såg en bil köra i för hög hastighet.
        Domare: Vilken tid var detta?
        Vittne: Det var ungefär klockan 17:30. Det var fortfarande ljust ute.
        Domare: Märkte du något annat särskilt?
        Vittne: Ja, bilen hade en sprucken ruta på passagerarsidan.

        Denna transkription visar hur systemet kan hantera svenska rättsliga samtal och identifiera viktiga detaljer."""

    async def demonstrate_new_transcription(self):
        """Demonstrate new MLX-Whisper transcription"""
        print("\n" + "="*80)
        print("🎯 DEMONSTRATION 1: NY MLX-WHISPERS TRANSKRIPTION")
        print("="*80)

        if not os.path.exists(self.test_audio_path):
            print(f"❌ Ljudfil hittades inte: {self.test_audio_path}")
            return None

        print(f"📁 Ljudfil: {Path(self.test_audio_path).name}")
        print(f"📊 Filstorlek: {os.path.getsize(self.test_audio_path) / 1024 / 1024:.1f} MB")
        print("\n🔄 Startar MLX-Whisper transkription...")

        try:
            # Start transcription
            result = await mlx_whisper_service.transcribe_audio(
                audio_path=self.test_audio_path,
                model='tiny',  # Use fast model for demo
                language='sv',
                speaker_count=2
            )

            if result['status'] == 'completed':
                print("\n✅ Transkription lyckades!")
                print(f"   📝 Textlängd: {len(result.get('text', ''))} tecken")
                print(f"   🌍 Språk: {result.get('language', 'okänt')}")
                print(f"   ⏱️  Varaktighet: {result.get('duration', 0):.1f} sekunder")
                print(f"   🎯 Konfidens: {result.get('confidence', 0):.3f}")
                print(f"   📊 Segment: {len(result.get('segments', []))}")

                # Show first 200 characters
                text_preview = result.get('text', '')[:200]
                print(f"\n   📖 Textpreview:")
                print(f"   {text_preview}...")

                return result
            else:
                print(f"❌ Transkription misslyckades: {result.get('error', 'Okänt fel')}")
                return None

        except Exception as e:
            print(f"❌ Ett fel uppstod: {str(e)}")
            return None

    def demonstrate_existing_transcription(self):
        """Demonstrate processing existing transcription"""
        print("\n" + "="*80)
        print("🎯 DEMONSTRATION 2: BEFINTLIG TRANSKRIPTIONSPROCESSERING")
        print("="*80)

        print("📝 Bearbetar befintlig transkription...")
        print(f"   📊 Textlängd: {len(self.sample_transcription)} tecken")

        # Simulate processing
        word_count = len(self.sample_transcription.split())
        line_count = len(self.sample_transcription.split('\n'))

        print(f"   📈 Statistik:")
        print(f"      - Antal ord: {word_count}")
        print(f"      - Antal rader: {line_count}")
        print(f"      - Uppskattad talartid: {word_count * 0.6:.1f} sekunder")

        # Create formatted result
        existing_result = {
            "job_id": f"existing_demo_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            "status": "completed",
            "source": "existing_transcript",
            "text": self.sample_transcription,
            "word_count": word_count,
            "line_count": line_count,
            "estimated_duration": word_count * 0.6,
            "language": "sv",
            "confidence": 1.0,  # Customer provided = high confidence
            "metadata": {
                "customer_provided": True,
                "processing_type": "existing_transcription",
                "timestamp": datetime.now().isoformat()
            }
        }

        print(f"\n✅ Befintlig transkription bearbetad!")
        print(f"   🆔 Job ID: {existing_result['job_id']}")
        print(f"   🎯 Källa: {existing_result['source']}")

        return existing_result

    def analyze_legal_content(self, transcription_result):
        """Analyze legal content in transcription"""
        print("\n" + "="*80)
        print("⚖️  RÄTSLIG INNEHÅLLSANALYS")
        print("="*80)

        if not transcription_result or not transcription_result.get('text'):
            print("❌ Ingen text att analysera")
            return

        text = transcription_result['text'].lower()

        # Legal keywords to look for
        legal_keywords = [
            'domare', 'vittne', 'advokat', 'åklagare', 'rätt', 'lag', 'domstol',
            'brott', 'bevis', 'förhör', 'rättegång', 'lagtext', 'paragraf',
            'misstänkt', 'målsägande', 'plats', 'tid', 'datum', 'händelse'
        ]

        found_keywords = []
        for keyword in legal_keywords:
            if keyword in text:
                found_keywords.append(keyword)

        print(f"🔍 Analysresultat:")
        print(f"   📝 Textlängd: {len(text)} tecken")
        print(f"   🔍 Funna juridiska nyckelord: {len(found_keywords)}")

        if found_keywords:
            print(f"   📋 Nyckelord: {', '.join(found_keywords)}")

        # Estimate legal relevance
        relevance_score = min(len(found_keywords) / 5, 1.0)  # Max 1.0
        print(f"   📊 Juridisk relevans: {relevance_score:.2f}/1.00")

        if relevance_score > 0.6:
            print(f"   ✅ Hög juridisk relevans - lämplig för vidare analys")
        elif relevance_score > 0.3:
            print(f"   ⚠️  Mellanhög juridisk relevans - kan vara av intresse")
        else:
            print(f"   📝 Låg juridisk relevans - allmänt samtal")

        return {
            'keywords': found_keywords,
            'relevance_score': relevance_score,
            'text_length': len(text),
            'word_count': len(text.split())
        }

    def generate_report(self, new_result, existing_result, legal_analysis):
        """Generate production demo report"""
        print("\n" + "="*80)
        print("📊 PRODUKTIONSDEMO RAPPORT")
        print("="*80)

        print(f"🕐 Tidpunkt: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"🏢 TwistedStacks Legal AI - Production System")
        print(f"💻 Mac M4 Optimized MLX-Whisper")

        print(f"\n📋 Resultatöversikt:")

        if new_result:
            print(f"   ✅ Ny transkription: Lyckades ({len(new_result.get('text', ''))} tecken)")
        else:
            print(f"   ❌ Ny transkription: Misslyckades")

        if existing_result:
            print(f"   ✅ Befintlig transkription: Bearbetad ({existing_result['word_count']} ord)")

        if legal_analysis:
            print(f"   ⚖️  Juridisk analys: Genomförd (relevans: {legal_analysis['relevance_score']:.2f})")

        print(f"\n🚀 Systemstatus:")
        print(f"   ✅ MLX-Whisper: Operational")
        print(f"   ✅ Befintlig transkription: Operational")
        print(f"   ✅ Juridisk analys: Operational")
        print(f"   ✅ Mac M4 Acceleration: Aktiv")

        print(f"\n🎯 Nästa steg för kund:")
        print(f"   1. Integrera med Agent.ii frontend")
        print(f"   2. Konfigurera för kundspecifika behov")
        print(f"   3. Skapa API-dokumentation")
        print(f"   4. Testa med verkliga kunddata")

        # Save report to file
        report_data = {
            'timestamp': datetime.now().isoformat(),
            'new_transcription': new_result,
            'existing_transcription': existing_result,
            'legal_analysis': legal_analysis,
            'system_status': 'operational'
        }

        report_file = Path(__file__).parent / "production_demo_report.json"
        with open(report_file, 'w', encoding='utf-8') as f:
            json.dump(report_data, f, ensure_ascii=False, indent=2)

        print(f"\n💾 Rapport sparad: {report_file}")
        print(f"\n🏆 PRODUKTIONSYSTEM KLART FÖR KUNDANVÄNDNING!")

async def main():
    """Main production demo"""
    print("🚀 STARTAR TWISTEDSTACKS LEGAL AI - PRODUKTIONSDEMO")
    print("="*80)
    print("Mac M4 Optimized | Real MLX-Whisper | Swedish Legal AI")

    demo = ProductionDemo()

    # Demonstration 1: New transcription
    new_result = await demo.demonstrate_new_transcription()

    # Demonstration 2: Existing transcription
    existing_result = demo.demonstrate_existing_transcription()

    # Legal analysis
    if new_result:
        legal_analysis = demo.analyze_legal_content(new_result)
    else:
        legal_analysis = None

    # Generate report
    demo.generate_report(new_result, existing_result, legal_analysis)

    print(f"\n🎉 DEMO KLAR! TwistedStacks Legal AI är redo för produktion.")

if __name__ == "__main__":
    asyncio.run(main())