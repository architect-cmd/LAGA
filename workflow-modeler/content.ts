import React from 'react';
import { CritiquePoint, SuggestionCategory, FutureCategory, FutureIdea } from './types';
import { 
    AcademicCapIcon, 
    ExclamationTriangleIcon, 
    ClipboardIcon, 
    CloudIcon,
    CommandLineIcon,
    BeakerIcon,
    SparklesIcon,
    DocumentMagnifyingGlassIcon,
    CpuChipIcon,
    VideoCameraIcon,
    RectangleGroupIcon,
    PaintBrushIcon,
} from './components/icons';

// From CritiqueModal.tsx
// FIX: Replaced JSX syntax with React.createElement to avoid TS parsing issues in .ts files.
export const CRITIQUE_POINTS: CritiquePoint[] = [
    { title: 'Test-svit', icon: React.createElement(ClipboardIcon, null), content: 'Definiera en stratifierad test-svit (förhör, domar, mejl) i en versionerad fil (t.ex. YAML). Annars optimerar du mot studioklipp och misslyckas i produktion.' },
    { title: 'Confidence-score', icon: React.createElement(AcademicCapIcon, null), content: 'LLM-konfidens är inte kalibrerad. Använd Platt-scaling eller isotonisk regression på ett testset för att mappa modellens logit-vektor till en verklig sannolikhet. Annars är "0.95" en meningslös siffra.' },
    { title: 'Återkopplings-loop', icon: React.createElement(ExclamationTriangleIcon, null), content: 'Jurister har inte tid för fritext. Ge dem snabbval (✅ Korrekt, 🔄 Fel brottskod, ❌ Påhitt) för att samla in strukturerad feedback för finjustering.' },
    { title: 'Källhänvisning', icon: React.createElement(ExclamationTriangleIcon, null), content: 'Paragrafer ändras. Versionera lagtexten (t.ex. med git-hash eller datum "SFS-2024-10-21"). Annars pekar agenten på text som inte längre existerar och tappar föroende.' },
    { title: 'Skalbarhets-plan', icon: React.createElement(CloudIcon, null), content: 'Investerare kräver siffror. Beräkna kostnad per förhandlingstimme (lokalt vs. cloud) och specificera hårdvarukrav för N samtidiga användare. Annars verkar planen ogenomtänkt.' },
    { title: 'Agent-orkestrering', icon: React.createElement(CommandLineIcon, null), content: 'n8n kan tappa state vid krasch. Använd idempotenta nycklar och en meddelandekö (RabbitMQ/Redis) för att säkerställa att flödet kan återupptas utan dataförlust.' },
    { title: 'Bias-risk', icon: React.createElement(ExclamationTriangleIcon, null), content: 'Spara demografisk metadata (om tillgängligt) och kör equal-opportunity-tester (t.ex. TPR per grupp). Utan bias-mått kan du inte hävda "95% recall" i en domstol.' },
];

// FIX: Replaced JSX syntax with React.createElement to avoid TS parsing issues in .ts files.
export const SUGGESTION_CATEGORIES: SuggestionCategory[] = [
  {
    title: "AI-Driven Development & Automation",
    icon: React.createElement(SparklesIcon, null),
    items: [
      { title: "Multi-Agent System för Byggande", description: "Implementera ett system med specialiserade agenter: 1) En 'Arkitekt' (Gemini 2.5 Pro) som skapar en plan, 2) En 'Syn-agent' (LLaVA-NeXT) som tolkar flödesdiagrammet, 3) En 'Interaktions-agent' (UI-TARS) för att förstå UI, och 4) En 'Bygg-agent' (Gemini 2.5 Flash) som skriver den slutgiltiga koden med n8n-workflow-builder." },
      { title: "Arkitekt-Agenten (Gemini 2.5 Pro)", description: "Använd Gemini 2.5 Pro som den centrala 'hjärnan' på grund av dess massiva kontextfönster (1-2M tokens). Den kan hålla användarens mål, diagram-analysen, och biblioteksdokumentation i minnet samtidigt för att skapa en överlägsen byggplan." },
      { title: "Uppgraderad Lokal Vision-Modell (LLaVA-NeXT)", description: "Använd en specifik, modern lokal vision-modell som `LLaVA-NeXT-LLaMA-3-8B-q4` (via Ollama/LM Studio). Denna är överlägsen äldre LLaVA-versioner för att tolka diagram och extrahera text (OCR) från dokumentbilder med högre precision, vilket ger en bättre input till Arkitekt-Agenten." },
      { title: "UI-TARS som ett Verktyg", description: "Integrera UI-TARS som ett 'verktyg' som Arkitekt-Agenten kan anropa. Detta gör att den kan få detaljerad information om externa webbplatser eller GUI:n som är relevanta för arbetsflödet som ska byggas." },
    ]
  },
   {
    title: "Pre-Processing & Datahantering",
    icon: React.createElement(DocumentMagnifyingGlassIcon, null),
    items: [
      { title: "Integrate DeepSeek-OCR for Text Compression", description: "Implement DeepSeek-OCR as a new, critical pre-processing step for PDF and scanned documents. This model leverages visual compression to represent large blocks of text with far fewer tokens, drastically reducing costs and latency before the document is sent to a larger LLM for analysis." },
      { title: "Ljudbehandling & Transkribering", description: "Dela upp ljudfiler i segment (Chunking) och använd FFMpeg för att normalisa och rensa ljudet. Använd en 'Mixture of Experts'-strategi med flera transkriberingsmodeller för att skapa en robust konsensus-transkription." },
      { title: "Vektordatabaser & Embedders", description: "Använd en lokal vektordatabas som ChromaDB eller Qdrant. Skapa embeddings med en flerspråkig modell från SentenceTransformers för att bygga en sökbar databas över svenska lagar från Riksdagens öppna data-API." },
    ],
  },
  {
    title: "MCPs / Specialistagenter",
    icon: React.createElement(CpuChipIcon, null),
    items: [
        { title: "Ljudteknikern (Demucs for Source Separation)", description: "En specialiserad MCP som använder en AI-modell (Demucs) för att separera överlappande talare till individuella, rena ljudspår. Detta placeras tidigt i flödet och kan dramatiskt förbättra noggrannheten för all efterföljande transkribering och analys." },
        { title: "Arkivarien (spaCy för NER)", description: "En snabb, lokal MCP (spaCy) som automatiskt läser transkriptet och taggar upp viktiga entiteter (personer, platser, datum, juridiska termer). Detta berikar texten med strukturerad data och gör jobbet enklare och mer tillförlitligt för efterföljande analysagenter." },
    ],
  },
  {
    title: "Avancerad Analys & Metriker",
    icon: React.createElement(BeakerIcon, null),
    items: [
      { title: "Speaker Diarization", description: "Identifiera 'vem som säger vad'. Kritiskt för att förstå en konversation. Verktyg som 'pyannote.audio' är en bra open source-startpunkt." },
      { title: "Contradiction Detection", description: "Hitta motsägelser i transkriptet. Använd tekniker som Natural Language Inference (NLI) och semantisk sökning för att jämföra uttalanden från samma talare över tid." },
      { title: "Emotional Tone Analysis", description: "Analysera talarens emotionella tillstånd (lugn, agiterad, stressad). Speech Emotion Recognition (SER)-modeller kan plotta detta över tid för att hitta nyckelögonblick." },
      { title: "Vocal Lie Detection", description: "Ett forskningsområde, men analys av paralingvistiska signaler (tonhöjdsvariation, talhastighet) kan ge en sannolikhets-score för osanning. Kräver försiktig tolkning och tydlig redovisning av osäkerhet." },
    ],
  },
  {
    title: "Lågkod & Deployment",
    icon: React.createElement(CloudIcon, null),
    items: [
      { title: "Supabase / Airtable", description: "Perfekt för att lagra test-svitens metadata, jurist-feedback (från snabbknapparna) eller för att snabbt bygga interna admin-paneler. Supabase kan vara ett alternativ till en full Redis-kö i början." },
      { title: "Lokal Demo -> Skalbar Miljö", description: "När demon fungerar lokalt, paketera varje n8n-nod som en egen Docker-container. Använd Docker Compose för att definiera hela kedjan, vilket gör den portabel till valfri molnleverantör (t.ex. AWS Fargate, Google Cloud Run)." },
    ],
  },
  {
    title: "MacOS App-utveckling",
    icon: React.createElement(CommandLineIcon, null),
    items: [
      { title: "Swift Frameworks", description: "För en native app, använd 'SwiftUI' för gränssnittet, 'AVFoundation' för ljuduppspelning och -hantering, och 'CoreML' för att köra lokala AI-modeller (om de är konverterade till .mlmodel-format)." },
      { title: "API-kommunikation", description: "Använd 'URLSession' i Swift för att kommunicera med ditt n8n-backend eller de deployade molnfunktionerna. Asynkrona anrop med 'async/await' gör koden ren och lätthanterlig." },
    ]
  }
];

// From FuturePlanModal.tsx
// FIX: Replaced JSX syntax with React.createElement to avoid TS parsing issues in .ts files.
export const INITIAL_FUTURE_PLAN: FutureCategory[] = [
  {
    title: "Avancerad Analys",
    icon: React.createElement(VideoCameraIcon, null),
    ideas: [
      { id: 1, title: "Videoanalys-flöde", description: "Skapa ett separat, specialiserat flöde för videoanalys. Detta flöde skulle hantera kroppsspråk, ansiktsuttryck och synkronisera video-bevis med transkriptet. Det bör anropas asynkront från huvudflödet.", status: 'Idé' },
    ],
  },
  {
    title: "Agent-Arkitektur",
    icon: React.createElement(RectangleGroupIcon, null),
    ideas: [
      { id: 2, title: "AI Agent-Ensembler ('Mixture of Experts')", description: "För kritiska steg som 'Skeptiker-Agent', använd flera LLM:er (t.ex. Gemini, Claude, Llama) parallellt. Lägg till en 'Konsensus-Agent' som väger samman deras analyser för att öka robustheten och minska bias.", status: 'Idé' },
      { id: 3, title: "Dynamisk Agent-Routing", description: "Baserat på ärendets initiala karaktär (t.ex. komplexitet, typ av brott), dirigera flödet till olika specialiserade agenter istället för att alltid köra en och samma kedja.", status: 'Idé' },
    ],
  },
  {
    title: "UX/UI Förbättringar",
    icon: React.createElement(PaintBrushIcon, null),
    ideas: [
      { id: 4, title: "Interaktiv Tidslinje", description: "Skapa en enhetlig, interaktiv tidslinje i UI:t som visualiserar transkription, emotionell ton, vokala stress-nivåer och flaggade motsägelser på samma axel.", status: 'Idé' },
    ],
  }
];

// From ContractsModal.tsx
export const NDA_TEXT = `SEKRETESSAVTAL (2025-10-30)
Detta avtal ("Avtalet") ingås detta datum [...] mellan
Utlämnande Part: [Företag], org.nr [...], ("UP") och
Mottagande Part: [mottagare], ("MP").

1. Definition av Konfidentiell Information
   1.1 All information (oavsett form) som inte är allmänt känd och som lämnas
       av UP till MP, inklusive personuppgifter enligt GDPR, affärshemligheter
       enligt lagen (2018:558) om företagshemligheter samt tekniska data.

2. GDPR / Dataskydd
   2.1 Om informationen innehåller personuppgifter är UP personuppgiftsansvarig
       och MP är personuppgiftsbiträde enligt Art. 28. MP ska:
       a) endast behandla uppgifter enligt dokumenterade instruktioner,
       b) tillämpa lämpliga tekniska och organisatoriska åtgärder (ISO 27001-nivå),
       c) bistå UP vid dataskyddskonsekvensbedömningar och incidentrapportering inom 72 h.
   2.2 Överföring utanför EES får endast ske om mottagarlandet har adekvatitetsbeslut
       eller om Standard Contractual Clauses (2021-version) tecknats.

3. Skyldigheter
   3.1 MP ska hålla informationen konfidentiell och får inte röja den för tredje part
       utan skriftligt medgivande.
   3.2 Användning är begränsad till det angivna syftet: "[syfte]".
   3.3 MP ska returnera eller verifierat förstöra all information inom 30 dagar
       efter skriftlig begäran och lämna ett förstörelseintyg.

4. Undantag (oförändrad kärna)
   [oförändrad punkterna a-c]

5. Giltighetstid & efterlevnad
   5.1 Avtalet gäller i tre (3) år från ikraftträdandedatumet.
   5.2 Skyldigheterna i punkterna 2–3 överlever avtalets upphörande i fem (5) år.

6. Rättsmedel
   6.1 UP har rätt att ansöka om interimistiskt förbud ( injunction) utan säkerhet
       för att förhindra röjelse eller missbruk.
   6.2 Part är ansvarig för skadestånd enligt svensk lag och GDPR.

7. Tillämplig lag & tvist
   Svensk lag gäller. Tvist avgörs i allmän domstol i [...] län.

8. Delgiltighet
   Om någon bestämmelse ogiltigförklaras ska övriga bestämmelser förbli i kraft
   (s.k. "blue-pencil" enligt 36 § AvtL).
[signaturblock – samma som tidigare]`;

export const NCA_TEXT = `KONKURRENSKLAUSUL (2025-10-30)
Denna klausul ingår i anställningsavtalet för [anställningsnummer].

1. Definitioner
   "Konkurrerande verksamhet" = verksamhet som direkt konkurrerar med Bolagets
   huvudsakliga affärsområde: [ex. "AI-baserad transkribering för juridisk sektor"].

2. Förbudstid & Geografi
   2.1 Anställningen upphör → 12 månaders konkurrensförbud inom Sverige.
   2.2 Förbudet omfattar egen verksamhet, anställning eller uppdrag som konkurrerar.

3. Kompensation ("garden leave" + ekonomisk ersättning)
   3.1 Bolaget utger månatlig ersättning = 60 % av **bruttolön inkl. arbetsgivaravgift**
       under förbudsperioden (högst 12 mån).
   3.2 Bolaget får i stället sätta arbetstagaren på **betald ledighet** (garden leave)
       och då utges full lön; denna tid räknas av mot förbudsperioden.

4. Undantag & Förhandling
   4.1 Arbetstagaren får skriftligen begära befrielse för särskild anställning;
       Bolaget ska besvara inom 14 dagar, ej oskäligt neka.
   4.2 Ersättningen upphör om arbetstagaren påbörjar **icke-konkurrerande** anställning.

5. Skälighetsprövning & Blue-pencil
   5.1 Om klausulen bedöms otillbörligt tyngande enligt 38 § AvtL ska den **skäras ned**
       i stället för att ogiltigförklaras helt (blue-pencil).
   5.2 Part kan begära att Arbetsdomstolen fastställer skälig omfattning.

6. Tvist & vite
   6.1 Vid överträdelse utdöms vite om [X] kr per påbörjad månad.
   6.2 Tvist avgörs enligt svensk lag vid [ort] tingsrätt.`;


// From NpmExportModal.tsx
const CORE_NPM_COMMANDS = [
  "npm i n8n-nodes-ffmpeg \\",
  "      n8n-nodes-chromadb \\",
  "      n8n-nodes-qdrant \\",
  "      n8n-nodes-huggingface"
].join('\n');

const OPTIONAL_NPM_COMMANDS = "# (Valfritt) Om du vill ha automatisk versionering av workflows i Git\nnpm i n8n-nodes-git";

export const FULL_NPM_COMMAND_TEXT = `${CORE_NPM_COMMANDS}\n\n${OPTIONAL_NPM_COMMANDS}`;


export const MODEL_SETUP = [
  {
    title: 'Whisper (Transkribering)',
    description: 'För lokal, snabb transkribering på Apple Silicon.',
    model: 'large-v3',
    command: 'pip install mlx-whisper\n# Modellen laddas ner automatiskt vid första användning.',
  },
  {
    title: 'LLaVA-NeXT (Vision/Diagram-analys)',
    description: 'För att tolka flödesdiagram och bilder. Korrekt modell är LLaVA-NeXT.',
    model: 'LLaVA-NeXT-LLaMA-3-8B-q4 (eller liknande)',
    command: 'ollama run llava-llama3\n# Detta hämtar en standardversion. Sök på ollama.com för exakt tagg.',
  },
  {
    title: 'spaCy (NER / Entitetsextrahering)',
    description: 'För att identifiera personer, platser etc. i text.',
    model: 'sv_core_news_lg',
    command: 'python -m spacy download sv_core_news_lg',
  },
  {
    title: 'Sentence Transformer (Semantisk Sökning)',
    description: 'För att skapa embeddings för RAG-databasen.',
    model: 'paraphrase-multilingual-MiniLM-L12-v2',
    command: 'pip install sentence-transformers\n# Modellen laddas ner automatiskt.',
  },
  {
    title: 'Pyannote (Talar-diarisering)',
    description: 'För att identifiera "vem som säger vad". Kräver Hugging Face-konto.',
    model: 'pyannote/speaker-diarization-3.1',
    command: 'pip install pyannote.audio\n# Kräver konfigurerad Hugging Face-token.',
  },
  {
    title: 'Demucs (Ljudseparation)',
    description: 'För att separera överlappande talare till egna ljudspår.',
    model: 'htdemucs (standard)',
    command: 'pip install -U demucs\n# Modellen laddas ner automatiskt.',
  },
];

export const ALL_MODEL_COMMANDS = MODEL_SETUP.map(m => m.command).join('\n\n');

export const N8N_MCP_INSTALL_COMMAND = "npx n8n-mcp";
export const N8N_MCP_CONFIG = `"mcpServers": {
  "n8n-mcp": {
    "command": "npx",
    "args": ["n8n-mcp"],
    "env": {
      "N8N_API_URL": "http://localhost:5678",
      "N8N_API_KEY": "your-api-key"
    }
  }
}`;

// New constants for AI Assistant connection
export const N8N_MCP_SERVER_URL = "https://gitmcp.io/makafeli/n8n-workflow-builder";

export const N8N_MCP_ASSISTANTS = [
    'Cursor', 'Claude Desktop', 'Windsurf', 'VSCode', 'Cline', 
    'Highlight AI', 'Augment Code', 'Msty AI'
];

export const N8N_MCP_CLINE_CONFIG_INSTRUCTIONS = "To add this MCP to Cline, update your ~/Library/Application Support/Code/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json:";

export const N8N_MCP_CLINE_CONFIG = `{
  "mcpServers": {
    "n8n-workflow-builder Docs": {
      "url": "https://gitmcp.io/makafeli/n8n-workflow-builder",
      "disabled": false,
      "autoApprove": []
    }
  }
}`;

// New content for "Stop Simulating" section
export const REAL_EXECUTION_CONTENT = {
  title: "🎯 STOP SIMULATING - START EXECUTING",
  intro: "These commands are for interacting with a live, running n8n instance to process a real case. Verify paths and API keys before running.",
  steps: [
    {
      id: 'activate',
      title: "1. ACTIVATE THE REAL WORKFLOW",
      command: `curl -X GET "http://localhost:5678/api/v1/workflows" \\\n  -H "X-N8N-API-KEY: $(grep N8N_API_KEY .env | cut -d'=' -f2)"`,
      description: "Get the ACTUAL workflow ID from your running n8n instance."
    },
    {
      id: 'trigger',
      title: "2. TRIGGER BILLY CASE NOW",
      command: `curl -X POST "http://localhost:5678/webhook/legalai-case/test-123" \\\n  -H "Content-Type: audio/wav" \\\n  --data-binary @/path/to/billy_audio.wav`,
      description: "Send Billy's audio to the REAL webhook. You must replace `/path/to/billy_audio.wav` with the actual file path."
    },
    {
      id: 'monitor',
      title: "3. MONITOR REAL EXECUTION",
      command: `tail -f /Users/perbrinell/.n8n/logs/n8n.log | grep -E "(MLX|Whisper|error|success)"`,
      description: "Watch live logs for key events. You may need to adjust the path to your n8n log file."
    }
  ],
  statusChecks: {
    title: "Current Status Check",
    checks: [
      {
        id: 'status-n8n',
        description: "1. Is n8n actually running?",
        command: "lsof -i :5678"
      },
      {
        id: 'status-mcp',
        description: "2. Are MCP tools real?",
        command: `node -e "console.log(require('./Legal-Workflow-Blueprint-with-n8n-export/builder.ts').createMcpTools())"`
      },
      {
        id: 'status-audio',
        description: "3. Billy audio exists?",
        command: "ls -la /Users/perbrinell/Documents/LAGA/billy_audio.wav"
      }
    ]
  },
  callToAction: {
    title: "🚀 THE REAL TEST",
    description: `Send me:
- The ACTUAL workflow ID from n8n
- Billy's audio file path
- Any real error logs

I'll:
- Trigger the real execution
- Show you live MLX-Whisper output
- Generate the real TASKLIST.md
- Measure actual M4 performance

No more "ready" - let's see Billy's case processed on your M4 Max RIGHT NOW.
What's the real workflow ID?`
  }
};
