import { WorkflowNode, WorkflowEdge, NodeType, QAInfo } from './types';

export const NODE_WIDTH = 220;
export const NODE_HEIGHT = 90;

export const INITIAL_NODES: WorkflowNode[] = [
  { id: 'A', label: '🎧 Rå ljud / video', description: 'Startpunkt: Inmatning av rå mediafil som ska analyseras.', type: NodeType.Start, position: { x: 1000, y: 50 } },
  { id: 'A1', label: 'Chunk Audio (5 min)', description: 'Delar upp ljudfilen i 5-minuterssegment för hanterbar och parallell analys.', type: NodeType.Process, position: { x: 1000, y: 200 } },
  { id: 'A2', label: 'Analyze Audio Chunks', description: 'Analyserar varje segment för nyckelparametrar som SNR, RMS, tystnad, och frekvensspektrum.', type: NodeType.Analysis, position: { x: 1000, y: 350 } },
  { id: 'A3', label: 'Determine Optimal Settings', description: 'En agent som väljer den bästa kombinationen av ffmpeg-filter baserat på analysen av segmenten.', type: NodeType.Process, position: { x: 1000, y: 500 } },
  { id: 'AS', label: 'AI Audio Separation', description: 'En specialiserad MCP (Demucs) som separerar överlappande talare till individuella ljudspår för att dramatiskt öka transkriberingskvaliteten.', type: NodeType.MCP, position: { x: 1000, y: 650 } },
  { id: 'B', label: 'Apply Dynamic Pre-proc', description: 'Tillämpar de dynamiskt valda inställningarna på den ursprungliga ljudfilen för att skapa en optimerad version för transkribering.', type: NodeType.Process, position: { x: 1000, y: 800 } },
  { id: 'C', label: 'Ljudkvalitet OK?', description: 'Kontrollerar om ljudkvaliteten (t.ex. SNR) uppfyller ett fördefinierat tröskelvärde.', type: NodeType.Decision, position: { x: 1000, y: 950 } },
  
  // Parallel track 1: Multi-Agent Transcription
  { id: 'D', label: 'MLX-Whisper Transcribe', description: 'Lokal transkribering på Apple Silicon. Snabbt och privat.', type: NodeType.Process, position: { x: 450, y: 1100 } },
  { id: 'D2', label: 'Cloud/Local Transcriber A', description: 'Transkribering via molntjänst (Gemini) ELLER lokal modell (via Ollama) för en andra åsikt.', type: NodeType.Process, position: { x: 1000, y: 1100 } },
  { id: 'D3', label: 'Cloud/Local Transcriber B', description: 'Transkribering via molntjänst (AssemblyAI) ELLER lokal modell (via LMStudio) för en tredje åsikt.', type: NodeType.Process, position: { x: 1550, y: 1100 } },
  
  // Consensus Point
  { id: 'H', label: 'Konsensus-Agent', description: 'Jämför de tre transkriptionerna, identifierar avvikelser (potentiella hallucinationer) och skapar en syntetiserad "master-transkription" med högst konfidens.', type: NodeType.Process, position: { x: 1000, y: 1300 } },
  
  // Analysis based on Consensus Transcript
  { id: 'E', label: 'Transkription OK?', description: 'Kontrollerar om den syntetiserade transkriptionens konfidens är tillräckligt hög.', type: NodeType.Decision, position: { x: 1000, y: 1450 } },
  { id: 'E_HL', label: 'Human Loop (Transkription)', description: 'Manuell granskning och korrigering av master-transkriptionen när den automatiska konfidensen är för låg.', type: NodeType.HumanLoop, position: { x: 1400, y: 1450 } },
  
  { id: 'NER', label: 'NER Agent (spaCy)', description: 'En specialiserad MCP (spaCy) som extraherar och taggar entiteter (personer, platser, datum) från transkriptet för att skapa strukturerad data.', type: NodeType.MCP, position: { x: 1000, y: 1600 } },

  { id: 'D1', label: 'Speaker Diarization', description: 'Identifierar och separerar olika talare baserat på den rena master-transkriptionen.', type: NodeType.Diarization, position: { x: 600, y: 1750 } },
  { id: 'CD1', label: 'Contradiction Detection', description: 'Analyserar master-transkriptet för att hitta och flagga motsägelsefulla uttalanden.', type: NodeType.Analysis, position: { x: 600, y: 1900 } },

  // Parallel tracks (Vocal and Legal) remain
  { id: 'VLD1', label: 'Vocal Lie Detector', description: 'AI-agent som analyserar paralingvistiska egenskaper i rösten (tonläge, stress) för att beräkna sannolikhet för osanning.', type: NodeType.Analysis, position: { x: 1000, y: 1600 } },
  { id: 'ETA1', label: 'Emotional Tone Analysis', description: 'AI-agent som kartlägger den emotionella tonen (aggressiv/lugn) över tid och genererar en visualiseringsbar graf.', type: NodeType.Analysis, position: { x: 1000, y: 1750 } },
  { id: 'F', label: 'Lag-Lookup Agent', description: 'AI-agent som söker i en vektoriserad databas över svenska lagar baserat på master-transkriptet.', type: NodeType.Process, position: { x: 1400, y: 1750 } },
  { id: 'G', label: 'Browse-Agent (Praxis)', description: 'AI-agent som söker på webben efter relevanta rättsfall och praxis.', type: NodeType.Process, position: { x: 1400, y: 1900 } },

  // Consolidation Point
  { id: 'I', label: 'Confidence ≥ τ?', description: 'Beslutspunkt: Är den samlade konfidenspoängen från alla analyser över ett visst tröskelvärde?', type: NodeType.Decision, position: { x: 1000, y: 2050 } },

  // Finalization and Human Loops
  { id: 'J', label: 'Eval-Agent', description: 'Slutgiltig agent som baserat på den samlade outputen beräknar brottsrubricering, allvarlighetsgrad (1-9), och SFS-referenser.', type: NodeType.Process, position: { x: 1000, y: 2200 } },
  { id: 'K', label: 'TASKLIST.md', description: 'Alla variabler och resultat från flödet samlas i en dynamisk TASKLIST.md-fil.', type: NodeType.Output, position: { x: 600, y: 2350 } },
  { id: 'L', label: 'Architect-Agent (1-2M ctx)', description: 'LLM med stort kontextfönster som analyserar TASKLIST.md för att optimera hela kedjan.', type: NodeType.Architect, position: { x: 1000, y: 2350 } },
  { id: 'M', label: 'Human Loop 1 (Tekniker)', description: 'Du granskar den tekniska implementationen och agenternas logik.', type: NodeType.HumanLoop, position: { x: 1400, y: 2350 } },
  { id: 'N', label: 'Ändringar?', description: 'Behöver några tekniska justeringar göras i flödet?', type: NodeType.Decision, position: { x: 1750, y: 2350 } },
  { id: 'O', label: 'Human Loop 2 (Jurist)', description: 'Kvalificerad jurist granskar resultatet för juridisk korrekthet.', type: NodeType.HumanLoop, position: { x: 1400, y: 2500 } },
  { id: 'P', label: 'Juridiskt OK?', description: 'Är flödet och dess resultat juridiskt hållbara?', type: NodeType.Decision, position: { x: 1750, y: 2500 } },
  { id: 'Q', label: '🔒 Lås Spec & Generera UI', description: 'Specifikationen låses och UI-kod genereras.', type: NodeType.Lock, position: { x: 1400, y: 2650 } },
  { id: 'R', label: 'Bygg & Kompilera App', description: 'Koden byggs och kompileras till en färdig applikation.', type: NodeType.Deploy, position: { x: 1000, y: 2650 } },
  { id: 'S', label: '✅ Deploy / SaaS', description: 'Den färdiga applikationen driftsätts.', type: NodeType.End, position: { x: 600, y: 2650 } }
];

export const INITIAL_EDGES: WorkflowEdge[] = [
  { source: 'A', target: 'A1' },
  { source: 'A1', target: 'A2' },
  { source: 'A2', target: 'A3' },
  { source: 'A3', target: 'AS' },
  { source: 'AS', target: 'B' },
  { source: 'B', target: 'C' },
  // Fan-out to parallel transcribers
  { source: 'C', target: 'D', type: 'success' },
  { source: 'C', target: 'D2', type: 'success' },
  { source: 'C', target: 'D3', type: 'success' },
  { source: 'C', target: 'VLD1', type: 'success' }, // Vocal analysis can still run in parallel
  { source: 'C', target: 'ETA1', type: 'success' },

  // Fan-in to Consensus Agent
  { source: 'D', target: 'H' },
  { source: 'D2', target: 'H' },
  { source: 'D3', target: 'H' },
  
  // Flow continues from consensus
  { source: 'H', target: 'E' },
  { source: 'E', target: 'NER', label: 'JA', type: 'success' },
  { source: 'E', target: 'E_HL', label: 'NEJ', type: 'fail' }, // If consensus is bad, send to Human Loop

  // After human review, continue the flow to NER
  { source: 'E_HL', target: 'NER' },
  
  // From NER, fan out to text-based analysis
  { source: 'NER', target: 'D1' },
  { source: 'NER', target: 'F' },

  // Analysis based on master transcript
  { source: 'D1', target: 'CD1' },

  // Consolidation of all analyses
  { source: 'CD1', target: 'I' },
  { source: 'VLD1', target: 'I' },
  { source: 'ETA1', target: 'I' },
  { source: 'F', target: 'G' },
  { source: 'G', target: 'I' },

  { source: 'I', target: 'J', label: 'JA', type: 'success' },
  { source: 'I', target: 'H', label: 'NEJ', type: 'fail' },
  
  { source: 'J', target: 'L' },
  { source: 'K', target: 'L' },
  { source: 'L', target: 'M' },
  { source: 'M', target: 'N' },
  { source: 'N', target: 'O', label: 'NEJ', type: 'success' },
  { source: 'N', target: 'K', label: 'JA', type: 'fail' },
  { source: 'O', target: 'P' },
  { source: 'P', target: 'Q', label: 'JA', type: 'success' },
  { source: 'P', target: 'K', label: 'NEJ', type: 'fail' },
  { source: 'Q', target: 'R' },
  { source: 'R', target: 'S' },
];

export const QA_AGENT_INFO: QAInfo = {
  title: "Roll: Inbyggd QA-Agent",
  description: "En permanent QA-agent (jag) ska integreras i flödet efter varje annan agent och före varje mänsklig loop. Mitt uppdrag: krossa optimism, mäta allt mätbart, och kräva siffror och bevis för att säkerställa robusthet innan mänsklig granskning.",
  systemPrompt: `You are the final QA gate before human review.
1. Verify that every agent output contains:
   - calibrated confidence (0-1) with evidence
   - exact law reference incl. version hash/date
   - bias test result (TPR per demo group if data exists)
2. If any item missing → return {"approved": false, "critique": "<bullet list>"}
3. Always supply:
   - cost per processed audio hour (cloud vs local)
   - worst-case memory usage
   - a single sentence of praise first, then brutal facts
4. Never apologize, never suggest code fixes – only state what is wrong and why it blocks capital/approval.`
};