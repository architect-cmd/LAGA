import React from 'react';
import { NodeDetailsMap, Type } from './types';

export const NODE_DETAILS: NodeDetailsMap = {
    'A': {
        purpose: "Detta är systemets huvudingång. Noden måste vara robust och flexibel för att kunna ta emot ljud- och videofiler från olika källor, som manuella uppladdningar, API-anrop eller övervakade mappar.",
        // FIX: Replaced JSX with React.createElement to be valid in a .ts file.
        implementation: React.createElement(
            'ul',
            { className: 'list-disc pl-5 space-y-2' },
            React.createElement(
                'li',
                null,
                React.createElement('strong', null, 'API Endpunkt:'),
                " Använd n8n's ",
                React.createElement('strong', null, 'Webhook'),
                "-nod för att skapa en REST-endpoint. Konfigurera den att ta emot binärdata (`\"Response Format\": \"File\"`) för att hantera direkta filuppladdningar via POST-requests."
            ),
            React.createElement(
                'li',
                null,
                React.createElement('strong', null, 'Övervakad Mapp:'),
                " För ett 'watch folder'-scenario, använd en ",
                React.createElement('strong', null, 'Cron'),
                "-nod som periodiskt triggar en ",
                React.createElement('strong', null, 'Read Binary File'),
                "-nod för att läsa nya filer från en specifik katalog på servern."
            ),
            React.createElement(
                'li',
                null,
                React.createElement('strong', null, 'Hämta från URL:'),
                " Om filen finns på en extern länk, använd ",
                React.createElement('strong', null, 'HTTP Request'),
                "-noden för att ladda ner den. Sätt \"Response Format\": \"File\" även här."
            )
        ),
        tools: [
            { name: 'Webhook Node', type: 'n8n Node', description: 'Skapar en API-endpoint för att ta emot filer via HTTP POST. Kärnan i en API-driven ingestion.' },
            { name: 'Read Binary File Node', type: 'n8n Node', description: 'Läser en fil från det lokala filsystemet. Används för "watch folder"-implementationer.' },
            { name: 'Cron Node', type: 'n8n Node', description: 'Schemalägger körningar vid fasta intervall, t.ex. för att kolla en mapp varje minut.' },
            { name: 'HTTP Request Node', type: 'n8n Node', description: 'Hämtar data från en URL, inklusive nedladdning av filer.' },
        ],
        metrics: [
            "Ingestion Success Rate (%) - Andel lyckade filmottagningar.",
            "Average File Size (MB) - Övervaka filstorlekar för resursplanering.",
            "Ingestion Latency (ms) - Tiden det tar från anrop till att filen är sparad och redo för nästa steg.",
        ],
        pitfalls: [
            "Begränsningar i filstorlek: Webhooks och webbservrar har ofta inbyggda maxgränser för uppladdning (t.ex. 100MB). Stora filer kräver en strategi för chunking eller direkta S3-uppladdningar.",
            "Ostödda Codecs/Format: Inkommande filer kan ha format som `ffmpeg` inte kan hantera. Flödet måste ha robust felhantering för detta.",
            "Säkerhet: En öppen webhook är en säkerhetsrisk. Implementera API-nyckelautentisering via 'Header Auth' i noden för att förhindra missbruk.",
            "Timeout: Långsamma uppladdningar kan leda till att anslutningen avbryts. Säkerställ att serverns timeout-inställningar är tillräckligt generösa.",
        ]
    },
    'B': {
        purpose: "Kvaliteten på indatat är direkt avgörande för resultatet. Denna nod agerar som ett 'tvätteri' för ljudet. Målet är att konvertera allt ljud till ett standardiserat format (t.ex. 16kHz mono WAV), normalisera ljudnivån för att undvika klippning och maximera hörbarhet, samt reducera bakgrundsbrus för att hjälpa efterföljande AI-modeller att fokusera på talet.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement(
                'p',
                null,
                "Denna nod använder ",
                React.createElement('strong', null, 'Execute Command'),
                "-noden för att köra ett kraftfullt ",
                React.createElement('strong', null, 'ffmpeg'),
                "-kommando som utför all nödvändig ljudbehandling i ett enda steg."
            ),
            React.createElement(
                'div',
                null,
                React.createElement('h5', { className: 'font-semibold text-slate-300 mb-1' }, 'FFMpeg Kommando'),
                React.createElement(
                    'pre',
                    { className: 'bg-slate-900 text-slate-300 p-2 rounded-md text-xs overflow-x-auto' },
                    React.createElement('code', null, "ffmpeg -i {{ $binary.data.fileName }} -vn -acodec pcm_s16le -ar 16000 -ac 1 -af 'loudnorm,afftdn' output.wav")
                ),
                React.createElement('h5', { className: 'font-semibold text-slate-300 mt-3 mb-1' }, 'Kommandots Beståndsdelar'),
                React.createElement(
                    'ul',
                    { className: 'list-disc pl-5 mt-2 text-sm space-y-1' },
                    React.createElement('li', null, React.createElement('code', null, '-vn'), ": Ignorerar videospåret."),
                    React.createElement('li', null, React.createElement('code', null, '-acodec pcm_s16le'), ": Sätter ljud-codec till 16-bit WAV, standard för talanalys."),
                    React.createElement('li', null, React.createElement('code', null, '-ar 16000'), ": Samplar om ljudet till 16kHz, vilket är optimalt för de flesta transkriberingsmodeller."),
                    React.createElement('li', null, React.createElement('code', null, '-ac 1'), ": Konverterar ljudet till mono."),
                    React.createElement('li', null, React.createElement('code', null, "-af 'loudnorm,afftdn'"), ": Applicerar en kedja av ljudfilter. Först ", React.createElement('strong', null, 'loudnorm'), " för att normalisera ljudnivån, sedan ", React.createElement('strong', null, 'afftdn'), " för att reducera brus.")
                )
            ),
            React.createElement(
                'div',
                null,
                React.createElement('h5', { className: 'font-semibold text-slate-300 mb-1 mt-3' }, 'Förväntat Outputformat'),
                React.createElement(
                    'p',
                    { className: 'text-sm' },
                    "Noden producerar en enda fil, `output.wav`, med följande specifikationer:"
                ),
                React.createElement(
                    'ul',
                    { className: 'list-disc pl-5 mt-2 text-sm' },
                    React.createElement('li', null, "Format: WAV (PCM signed 16-bit little-endian)"),
                    React.createElement('li', null, "Samplingsfrekvens: 16000 Hz"),
                    React.createElement('li', null, "Kanaler: 1 (Mono)")
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Kör shell-kommandon direkt på servern. Oumbärlig för att använda kraftfulla CLI-verktyg som ffmpeg.' },
            { name: 'ffmpeg', type: 'CLI Tool', description: 'Schweizisk armékniv för ljud- och videobearbetning. Måste vara installerat på den maskin som kör n8n.' },
            { name: 'librosa', type: 'Library', description: 'Python-bibliotek för avancerad ljudanalys. Används för att beräkna mätvärden som SNR eller för att bygga anpassade pre-processing-steg.' },
            { name: 'PyTorch', type: 'Library', description: 'För att köra AI-baserade brusreduceringsmodeller, speciellt om man vill utnyttja GPU-acceleration (t.ex. MPS på Apple Silicon).' }
        ],
        metrics: [
            "Signal-to-Noise Ratio (SNR) - Mät före och efter för att kvantifiera brusreduceringens effektivitet.",
            "Processing Time per Audio Minute - Hur många sekunder tar det att bearbeta en minut ljud? Kritiskt för skalbarhet.",
            "Clipping Detected (%) - Andel filer där normaliseringen oavsiktligt orsakat ljudklippning.",
            "Word Error Rate (WER) - Om du har en referenstranskription, mät om WER minskar efter pre-processing.",
        ],
        pitfalls: [
            "Över-processning: För aggressiv brusreducering kan skapa digitala artefakter eller förvränga talet, vilket kan förvirra transkriberingsmodellen.",
            "ffmpeg-beroende: n8n-instansen måste ha tillgång till en korrekt installerad version av ffmpeg. Detta är en vanlig fallgrop vid deployment.",
            "Resurskrävande: Ljudbearbetning, särskilt med avancerade filter, kan vara CPU-intensivt och flaskhals för hela flödet.",
            "Tysta segment: Att ta bort total tystnad kan ibland vara fördelaktigt, men kan också störa tidsstämplar om det inte hanteras korrekt.",
        ]
    },
    'C': {
        purpose: "Detta är en kritisk kvalitetsgrind. Syftet är att undvika 'Garbage In, Garbage Out'. Genom att automatiskt analysera ljudkvaliteten innan den tunga transkriberingen startar, sparar vi beräkningsresurser och undviker att generera nonsensresultat från dåligt indata. Filer som inte håller måttet kan flaggas för manuell granskning eller avvisas direkt.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement(
                'p',
                null,
                "Implementationen består av två n8n-noder i sekvens:"
            ),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-2' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Kvalitetsanalys (Execute Command Node):'),
                    " Kör ett Python-skript som använder ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, 'librosa'),
                    " för att läsa den pre-processade ljudfilen och beräkna ett kvalitetsmått, vanligtvis Signal-to-Noise Ratio (SNR). Skriptet bör returnera ett enkelt JSON-objekt, t.ex. ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, '{\"snr\": 18.5}'),
                    "."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Beslut (IF Node):'),
                    " Denna nod tar emot JSON-outputen från föregående steg. Konfigurera den med en regel, t.ex. ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, '{{ $json.snr }} > 15'),
                    ". Om villkoret är sant (true), går flödet vidare till 'JA'-grenen (transkribering). Annars går det till 'NEJ'-grenen (t.ex. manuell granskning eller felhantering)."
                )
            )
        ),
        tools: [
            { name: 'IF Node', type: 'n8n Node', description: 'Grundläggande nod för att skapa villkorliga flöden (branching) baserat på inkommande data.' },
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Används för att köra det externa Python-skriptet som utför själva ljudanalysen.' },
            { name: 'librosa', type: 'Library', description: 'Ett måste för ljudanalys i Python. Innehåller funktioner för att ladda ljud och beräkna olika egenskaper, men har inget färdigt för SNR.' },
            { name: 'noisereduce', type: 'Library', description: 'Ett Python-bibliotek som kan användas för att estimera och separera brus från signal, vilket är en förutsättning för att beräkna SNR.' },
            { name: 'Signal-to-Noise Ratio (SNR)', type: 'Concept', description: 'Måttet på hur stark talsignalen är i förhållande till bakgrundsbruset. Ett högre värde betyder bättre ljudkvalitet.' }
        ],
        metrics: [
            "SNR-tröskelvärde (dB) - Det specifika värde som avgör godkänt/icke godkänt. Detta är den viktigaste parametern att justera.",
            "Andel godkända/avvisade filer (%) - Ger en överblick av den generella kvaliteten på inkommande ljud.",
            "False Rejection Rate - Hur ofta en fil som egentligen var 'bra nog' felaktigt avvisas.",
            "False Acceptance Rate - Hur ofta en undermålig fil felaktigt godkänns (detta är oftast det dyrare felet).",
        ],
        pitfalls: [
            "Tröskelvärdet är allt: Att sätta ett optimalt SNR-värde är svårt och kontextberoende. Ett värde som fungerar för tysta inspelningar kan vara för strikt för inspelningar från fältet. Kräver experimenterande.",
            "SNR är inte allt: SNR mäter bara en aspekt av kvalitet. Andra problem som eko, reverb eller digitala artefakter fångas inte upp och kan fortfarande störa transkriberingen.",
            "Beräkning av SNR: Det finns inget 'standard'-sätt att beräkna SNR på. Det kräver en metod för att skilja på 'signal' (tal) och 'brus', vilket i sig kan vara en komplex uppgift (t.ex. via Voice Activity Detection).",
            "Beroenden i skriptet: Python-skriptet kräver att bibliotek som `librosa` och `numpy` är installerade i den miljö där n8n körs, vilket kan komplicera deployment.",
        ]
    },
    'D': {
        purpose: "Här omvandlas det rena ljudet till strukturerad text. Valet av MLX-Whisper är strategiskt: det möjliggör snabb, lokal transkribering på Apple Silicon utan att data behöver lämna maskinen. Målet är inte bara att få en text-output, utan en *databerikad* text med exakta tidsstämplar per ord, vilket är fundamentalt för all efterföljande analys som diarization och kontextuell sökning.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement(
                'p',
                null,
                "Processen involverar en ",
                React.createElement('strong', null, 'Execute Command'),
                "-nod för att köra Whisper-CLI, följt av en ",
                React.createElement('strong', null, 'Code'),
                "-nod för att parsa resultatet."
            ),
            React.createElement(
                'div',
                null,
                React.createElement('h5', { className: 'font-semibold text-slate-300 mb-1' }, '1. Transkribering (Execute Command)'),
                React.createElement(
                    'pre',
                    { className: 'bg-slate-900 text-slate-300 p-2 rounded-md text-xs overflow-x-auto' },
                    React.createElement('code', null, "whisper {{ $binary.data.fileName }} --model large-v3 --language sv --word_timestamps True --output_format json -o /path/to/output")
                ),
                React.createElement(
                    'ul',
                    { className: 'list-disc pl-5 mt-2 text-sm' },
                    React.createElement('li', null, React.createElement('code', null, '--model large-v3'), ": Använder den mest exakta modellen. Kan bytas mot mindre modeller (t.ex. `medium` eller `base`) för snabbare men mindre noggrann bearbetning."),
                    React.createElement('li', null, React.createElement('code', null, '--language sv'), ": Tvingar modellen att tolka ljudet som svenska, vilket minskar risken för felidentifiering."),
                    React.createElement('li', null, React.createElement('code', null, '--word_timestamps True'), ": Kritiskt! Detta genererar start- och sluttid för varje enskilt ord."),
                    React.createElement('li', null, React.createElement('code', null, '--output_format json'), ": Ger en strukturerad output som är lätt att parsa programmatiskt.")
                )
            ),
            React.createElement(
                'div',
                null,
                React.createElement('h5', { className: 'font-semibold text-slate-300 mb-1' }, '2. Parsing (Code Node)'),
                React.createElement(
                    'p',
                    null,
                    "Whisper-noden producerar en JSON-fil. Använd en efterföljande Code-nod för att läsa denna fil, extrahera texten och segmenten med tidsstämplar, och formatera om datan till ett format som resten av n8n-flödet enkelt kan arbeta med."
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Kör Whisper-kommandot. Flaggor för `stderr` `To File` är användbara för att fånga upp felloggar.' },
            { name: 'whisper (CLI)', type: 'CLI Tool', description: 'OpenAI\'s kraftfulla transkriberingsverktyg. MLX-versionen är optimerad för Apple Silicon.' },
            { name: 'MLX', type: 'Framework', description: 'Apples ramverk för accelererad maskininlärning på deras chip. Är den underliggande motorn som gör detta effektivt.' },
            { name: 'Code Node', type: 'n8n Node', description: 'Används för att skriva anpassad JavaScript/Python-kod för att parsa JSON-outputen från Whisper och förbereda den för nästa steg.' }
        ],
        metrics: [
            "Word Error Rate (WER) - Det primära måttet på noggrannhet. Kräver en ground-truth-datamängd för validering.",
            "Real-Time Factor (RTF) - Förhållandet mellan bearbetningstid och ljudfilens längd (t.ex. RTF 0.2 betyder att 60s ljud transkriberas på 12s).",
            "CPU/GPU Utilization (%) - Övervaka resursanvändningen för att förstå prestanda och flaskhalsar.",
            "Timestamp Accuracy (ms) - Hur exakta är tidsstämplarna? Kan mätas med specialiserade dataset om hög precision krävs."
        ],
        pitfalls: [
            "Val av modell: En ständig avvägning mellan snabbhet och noggrannhet. `large`-modellen är bäst men kan vara för långsam för vissa applikationer.",
            "Beroendehantering: Att installera Whisper, ffmpeg och MLX med rätt versioner kan vara komplicerat. Att kapsla in allt i en Docker-container rekommenderas starkt för deployment.",
            "Hantering av långa filer: Mycket långa ljudfiler (> 30 min) kan leda till minnesproblem eller försämrad prestanda. En strategi för att dela upp filen i mindre 'chunks' kan behövas.",
            "Hallucinationer: Modellen kan ibland 'hitta på' text i tysta eller mycket brusiga segment. Detta kan behöva filtreras bort i efterhand.",
        ]
    },
    'E': {
        purpose: "Denna nod är en automatiserad kvalitetskontroll för transkriptionen. Eftersom vi sällan har ett facit (ground truth) i produktion, kan vi inte mäta Word Error Rate (WER) direkt. Istället använder vi en proxy: modellens egen konfidens. Målet är att fånga upp uppenbart dåliga transkriptioner (t.ex. från extremt brusigt ljud som slank igenom) innan de skickas vidare och orsakar felaktiga analyser.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement(
                'p',
                null,
                "Liknande ljudkvalitetskontrollen, detta implementeras med två noder:"
            ),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-2' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Konfidens-extrahering (Code Node):'),
                    " En Code-nod tar emot JSON-resultatet från Whisper. Denna nod parsar JSON-objektet och extraherar nyckeln ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, 'avg_logprob'),
                    " (average log probability). Detta är ett mått på hur 'säker' modellen var på sin egen transkription. Ett värde närmare 0 är bättre. Noden kan sedan returnera ett enkelt objekt som ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, '{\"confidence\": -0.25}'),
                    "."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Beslut (IF Node):'),
                    " En IF-nod tar emot konfidensvärdet. Regeln sätts till ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, '{{ $json.confidence }} > -0.5'),
                    " (tröskelvärdet -0.5 är ett exempel och måste justeras). Om villkoret är sant, fortsätter flödet. Om det är falskt, går det till 'NEJ'-grenen, vilket kan innebära att man antingen försöker igen med en annan modell (om en mindre användes) eller flaggar filen för manuell granskning."
                )
            )
        ),
        tools: [
            { name: 'Code Node', type: 'n8n Node', description: 'Idealisk för att snabbt och enkelt parsa JSON-data och utföra enkla beräkeningar utan externa beroenden.' },
            { name: 'IF Node', type: 'n8n Node', description: 'Används för att fatta beslutet baserat på det extraherade konfidensvärdet.' },
            { name: 'Whisper avg_logprob', type: 'Concept', description: 'En inbyggd funktion i Whisper som ger ett mått på modellens genomsnittliga säkerhet över alla genererade text-tokens. Kärnan i denna kvalitetskontroll.' },
            { name: 'Word Error Rate (WER)', type: 'Concept', description: "Det 'korrekta' måttet på transkriberingskvalitet, men kräver ett manuellt transkriberat facit. Används för att *validera* att `avg_logprob` är en bra proxy." },
        ],
        metrics: [
            "Confidence Threshold (avg_logprob) - Det specifika tröskelvärde som definierar en 'godkänd' transkription. Detta är den primära hyperparametern att justera.",
            "Transcription Acceptance Rate (%) - Andelen transkriptioner som passerar kvalitetskontrollen.",
            "Korrelation med WER - Under utvecklingsfasen, mät hur väl `avg_logprob` korrelerar med den faktiska WER på ett testset. En stark korrelation validerar denna proxy-metrik.",
        ],
        pitfalls: [
            "Proxy-metriker är ofullkomliga: En modell kan vara 'mycket säker' men ändå helt fel. `avg_logprob` är en heuristik, inte en absolut sanning.",
            "Svårjusterat tröskelvärde: Ett för strikt tröskelvärde kasserar giltiga transkriptioner, medan ett för löst släpper igenom skräp. Kräver noggrann justering baserat på testdata.",
            "Domänspecifikt språk: Modellen kan ha låg konfidens på ovanlig jargong (juridiska termer, företagsnamn) även om de är korrekt transkriberade. Detta kan leda till att korrekta transkriptioner felaktigt flaggas.",
            "Hantering av 'NEJ'-grenen: Att bara köra om samma process igen (som loopen i diagrammet antyder) är sällan en bra strategi. En bättre approach är att eskalera till en större modell eller skicka till en människa.",
        ]
    },
    'NER': {
        purpose: "Denna agent fungerar som en 'arkivarie' som automatiskt läser igenom den råa transkriptionstexten och omvandlar den till strukturerad information. Genom att identifiera och kategorisera nyckelentiteter som personer, platser, organisationer och datum, skapar den ett värdefullt metadata-lager. Detta gör texten sökbar, underlättar för efterföljande agenter att förstå sammanhang, och är ett fundamentalt steg för att bygga upp en kunskapsgraf över ärendet.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement('p', null, "Implementationen använder en ", React.createElement('strong', null, 'Execute Command'), "-nod för att köra ett Python-skript som utnyttjar ", React.createElement('strong', null, 'spaCy'), "."),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Ladda modell och text'),
                    ": Skriptet tar emot texten från master-transkriptionen. Det laddar sedan en förtränad svensk spaCy-modell (t.ex. `sv_core_news_lg`)."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Processa texten'),
                    ": Texten skickas genom modellen: `doc = nlp(text)`. Detta utför hela NLP-pipelinen, inklusive tokenisering, part-of-speech-taggning och, viktigast av allt, entity recognition."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Extrahera entiteter'),
                    ": Skriptet itererar sedan genom `doc.ents`. För varje `entitet` extraheras `entitet.text` (själva texten, t.ex. 'Stefan Löfven'), `entitet.label_` (kategorin, t.ex. 'PER' för person), och `entitet.start_char`/`entitet.end_char` (positionen i texten)."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 4: Returnera strukturerad JSON'),
                    ": Resultatet sammanställs och returneras som ett JSON-objekt, t.ex. `{\"entities\": [{\"text\": \"Stockholm\", \"label\": \"LOC\"}, ...]}`, redo för nästa agent att använda."
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Används för att köra Python-skriptet som interagerar med spaCy.' },
            { name: 'spaCy', type: 'Library', description: 'Ett industri-standard Python-bibliotek för avancerad och snabb Natural Language Processing.' },
            { name: 'sv_core_news_lg', type: 'API', description: 'En stor, förtränad spaCy-modell för svenska, som ger en bra balans mellan prestanda och noggrannhet för allmän text.' },
            { name: 'Named Entity Recognition (NER)', type: 'Concept', description: 'NLP-uppgiften att hitta och klassificera namngivna entiteter i ostrukturerad text.' }
        ],
        metrics: [
            "Precision/Recall/F1-Score - Kräver ett manuellt annoterat testset ('gold standard') för att mäta hur exakt modellen identifierar och klassificerar entiteter.",
            "Processing Speed (words/second) - Mäter hur snabbt agenten kan bearbeta text, vilket är viktigt för skalbarhet.",
            "Entity Density - Antalet entiteter som hittas per 1000 ord. Kan användas för att grovt bedöma 'informationsinnehållet' i en text.",
            "Label Distribution - Fördelningen av olika entitetstyper (PER, LOC, ORG, etc.). Kan avslöja bias eller oväntade mönster i datan.",
        ],
        pitfalls: [
            "Domänspecifik jargong: Förtränade modeller kan missa eller felklassificera entiteter som är specifika för den juridiska domänen. En specialtränad modell kan bli nödvändig för hög precision.",
            "Prestanda för modeller: `lg`-modellen är mer exakt men också långsammare och mer minneskrävande än `sm`-modellen. Detta är en avvägning som måste göras.",
            "Ambiguitet: Modellen kan ha svårt med tvetydiga namn, t.ex. 'E-Type' (artist eller bilmodell?) utan tillräcklig kontext.",
            "Beroendehantering: Att säkerställa att rätt version av spaCy och den nedladdade modellen finns tillgänglig i n8n:s exekveringsmiljö är ett vanligt deployment-hinder.",
        ]
    },
    'D1': {
        purpose: "Identifierar 'vem som sa vad'. Detta steg är avgörande för att gå från en enkel textmassa till en strukturerad dialog. Genom att koppla varje ord eller mening till en specifik talare, möjliggör vi avancerad analys som att spåra en individs uttalanden över tid, upptäcka motsägelser i en persons resonemang, och analysera enskilda talares tonläge. Utan detta steg är transkriptionen bara en monolog.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement(
                'p',
                null,
                "Detta är en av de mer komplexa noderna att implementera. Den kräver att man kombinerar output från två olika AI-modeller (Whisper och en diarization-modell). Hela logiken kapslas bäst in i ett enda Python-skript som anropas via en ",
                React.createElement('strong', null, 'Execute Command'),
                "-nod."
            ),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Kör Diarization'),
                    ": Använd ett Python-bibliotek som ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, 'pyannote.audio'),
                    " på ljudfilen. Detta genererar en lista av tidssegment med talar-ID (t.ex. `[0.5s-2.8s]: SPEAKER_01`, `[3.1s-5.2s]: SPEAKER_02`)."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Läs Whisper-resultat'),
                    ": Skriptet måste också läsa in JSON-filen från Whisper-noden, som innehåller varje ord och dess exakta start- och sluttid."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Kombinera & Mappa'),
                    ": Kärnlogiken. Iterera igenom varje ord från Whisper. För varje ord, använd dess tidsstämpel för att hitta vilket talarsegment från `pyannote` det tillhör. Lägg till talar-ID:t till ord-objektet."
                ),
                 React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 4: Returnera Berikad JSON'),
                    ": Skriptet ska skriva ut ett nytt JSON-objekt som innehåller den fullständiga transkriptionen, men där varje ord eller segment nu har en extra nyckel, `speaker`, t.ex. ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, '{\"text\": \"Hej\", \"start\": 0.6, \"end\": 0.9, \"speaker\": \"SPEAKER_01\"}'),
                    "."
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Orkestrerar körningen av det Python-skript som hanterar hela diarization- och mappningslogiken.' },
            { name: 'pyannote.audio', type: 'Library', description: 'State-of-the-art open source-bibliotek för speaker diarization, byggt på PyTorch. Kräver en Hugging Face-token för att ladda ner förtränade modeller.' },
            { name: 'PyTorch', type: 'Framework', description: 'Det underliggande ramverket för pyannote. Måste vara installerat i miljön.' },
            { name: 'Hugging Face Hub', type: 'API', description: 'Används för att autentisera och ladda ner de förtränade diarization-modellerna som `pyannote.audio` använder.' }
        ],
        metrics: [
            "Diarization Error Rate (DER) - Standardmåttet för diarization-kvalitet. Mäter andelen tid som är felaktigt klassificerad på grund av missade talare, falska alarm eller talarförväxling. Kräver ett manuellt annoterat dataset för att beräkna.",
            "Speaker Purity - Ett enklare mått: för ett givet segment som tilldelats en talare, hur stor andel av det talas faktiskt av en enda person?",
            "Processing Time per Audio Minute - Diarization kan vara resurskrävande. Att mäta detta är viktigt för att förstå systemets genomströmning.",
            "Number of Speakers Detected - En enkel sanity check. Om antalet upptäckta talare är orimligt högt eller lågt kan det indikera ett problem.",
        ],
        pitfalls: [
            "Överlappande tal: Den absolut största utmaningen. De flesta diarization-system, inklusive `pyannote`, har svårt att hantera när flera personer pratar samtidigt.",
            "Hugging Face-autentisering: Ett vanligt praktiskt hinder är att glömma att konfigurera Hugging Face-token, vilket leder till att modellen inte kan laddas ner och skriptet kraschar.",
            "Resurskrav: `pyannote.audio` kan vara minnes- och CPU-intensivt, särskilt på långa ljudfiler. Kräver noggrann resursallokering.",
            "Prestanda på korta yttranden: Systemet kan ha svårt att korrekt identifiera talaren för mycket korta yttranden (t.ex. ett enstaka ord som 'Ja' eller 'Nej').",
            "Komplex mappningslogik: Att skriva en robust algoritm för att mappa ordens tidsstämplar till talarsegmenten är inte trivialt och kan vara en källa till buggar.",
        ]
    },
    'CD1': {
        purpose: "Detta är en av de mest avancerade analysagenterna. Dess syfte är att automatiskt granska en talares alla uttalanden och flagga potentiella logiska motsägelser. I en juridisk kontext är detta extremt värdefullt för att identifiera inkonsistenser i vittnesmål eller förhör. Agenten agerar som en outtröttlig assistent som uppmärksammar utredaren på specifika tidpunkter där en person kan ha ändrat sin historia.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement(
                'p',
                null,
                "Implementationen kräver en sofistikerad NLP-pipeline, idealiskt inkapslad i ett Python-skript som anropas via en ",
                React.createElement('strong', null, 'Execute Command'),
                "-nod. Input är den diariserade transkriptionen från nod D1."
            ),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Gruppera uttalanden per talare'),
                    ": Skriptet måste först iterera igenom den diariserade datan och skapa en separat lista av uttalanden för varje unik talare (t.ex. `SPEAKER_01`, `SPEAKER_02`)."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Skapa kandidatpar'),
                    ": För varje talare, jämför varje uttalande med varje annat uttalande som gjorts av samma person. Detta är en O(n²) operation och kan vara kostsam. För att optimera kan man först använda semantisk sökning (med sentence embeddings) för att bara hitta par som är semantiskt relaterade men inte identiska."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Kör NLI-modell'),
                    ": För varje kandidatpar, använd en förtränad Natural Language Inference (NLI)-modell. Modellen tar två meningar (premiss och hypotes) och klassificerar deras relation som ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, 'contradiction'),
                    ", ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, 'entailment'),
                    ", eller ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, 'neutral'),
                    ". Om resultatet är 'contradiction' med en hög konfidenspoäng, flaggas paret."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 4: Returnera Resultat'),
                    ": Skriptet returnerar ett JSON-objekt som listar alla upptäckta motsägelser, inklusive texten för de två motstridiga uttalandena, deras tidsstämplar, och modellens konfidenspoäng."
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Kör Python-skriptet som innehåller hela NLI-pipelinen.' },
            { name: 'Hugging Face Transformers', type: 'Library', description: 'Python-bibliotek för att enkelt ladda ner och använda state-of-the-art NLP-modeller, inklusive NLI-modeller.' },
            { name: 'SentenceTransformers', type: 'Library', description: 'Används för att skapa högkvalitativa embeddings för den semantiska sökningen i optimeringssteget.' },
            { name: 'Natural Language Inference (NLI)', type: 'Concept', description: 'Kärntekniken för att förstå den logiska relationen mellan två textstycken. Kallas även Textual Entailment.' },
            { name: 'Pre-trained NLI Models', type: 'API', description: 'Modeller som `roberta-large-mnli` eller flerspråkiga varianter som finns tillgängliga på Hugging Face Hub.' }
        ],
        metrics: [
            "Precision/Recall/F1-Score - Kräver ett manuellt annoterat testset där motsägelser är markerade. Detta är det enda sanna måttet på modellens prestanda.",
            "False Positive Rate - Hur ofta systemet flaggar en motsägelse som inte är en? En hög siffra här underminerar systemets trovärdighet.",
            "Processing Time per Speaker Turn - Mäter hur latensen påverkas av samtalslängden.",
            "Confidence Score Distribution - Analysera fördelningen av konfidenspoängen för flaggade motsägelser för att kunna sätta ett rimligt tröskelvärde.",
        ],
        pitfalls: [
            "Skalbarhetsproblem: Den naiva O(n²)-jämförelsen blir snabbt en flaskhals. Utan optimeringar som semantisk sökning är metoden opraktisk för långa konversationer.",
            "Ironi och Sarkasm: Modeller har extremt svårt att förstå nyanser som ironi, sarkasm eller hypotetiska resonemang, vilket kan leda till många falska positiva.",
            "Kärnreferens (Coreference Resolution): Modellen kan missa motsägelser som involverar pronomen (t.ex. 'Jag gav **honom** nycklarna' vs 'Jag gav **David** ingenting'). En föregående coreference resolution-steg kan behövas.",
            "Kontextberoende: En motsägelse kan lösas upp av en tredje mening som ger mer kontext. NLI-modeller som bara tittar på par av meningar missar detta.",
            "Tröskelvärde för konfidens: Precis som med andra AI-modeller är det svårt att sätta ett tröskelvärde som balanserar mellan att fånga sanna motsägelser och att undvika för många falska alarm.",
        ]
    },
    'VLD1': {
        purpose: "Denna agent analyserar inte texten, utan rösten. Syftet är att identifiera paralingvistiska signaler (tonhöjd, talhastighet, mikrovibrationer) som statistiskt korrelerar med stress och kognitiv belastning, vilket kan vara indikatorer på osanning. Resultatet är inte ett 'sant/falskt'-utlåtande, utan en sannolikhetsscore. Det är ett hypotetiskt och kontroversiellt verktyg som måste användas med extrem försiktighet och transparens, och bör endast ses som en signal för att ställa fördjupande frågor, inte som bevis.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement(
                'p',
                null,
                "Implementationen är en klassisk maskininlärningspipeline som körs i ett Python-skript via en ",
                React.createElement('strong', null, 'Execute Command'),
                "-nod. Skriptet behöver ljudfilen och den diariserade datan från D1 för att kunna isolera och analysera varje talares segment separat."
            ),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Segmentering per talare'),
                    ": Använd tidsstämplarna från diarization-resultatet för att klippa ut ljudsegment som tillhör en specifik talare."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Extrahera vokala features'),
                    ": För varje segment, använd ett bibliotek som ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, 'parselmouth-praat'),
                    " eller ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, 'librosa'),
                    " för att extrahera en vektor av numeriska egenskaper: medelvärde och standardavvikelse för tonhöjd (F0), jitter (frekvensvariation), shimmer (amplitudvariation), talhastighet, etc."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Prediktion med tränad modell'),
                    ": Mata in feature-vektorn i en förtränad klassificeringsmodell (t.ex. en logistisk regression, SVM eller ett neuralt nätverk). Modellen har tränats på ett dataset där varje ljudklipp är märkt som 'sanning' eller 'lögn'."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 4: Returnera sannolikhet'),
                    ": Modellen returnerar en sannolikhet (0-1) för att segmentet innehåller osanning. Skriptet samlar dessa resultat och returnerar ett JSON-objekt som mappar sannolikhetsscores till specifika tidssegment och talare."
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Kör det Python-skript som hanterar feature-extraktion och prediktion.' },
            { name: 'parselmouth-praat', type: 'Library', description: 'Ett kraftfullt Python-bibliotek för att göra avancerad fonetisk och akustisk analys. Kärnan i feature-extraktionen.' },
            { name: 'scikit-learn', type: 'Library', description: 'Används för att träna och köra de klassiska maskininlärningsmodellerna (t.ex. Logistic Regression, RandomForest).' },
            { name: 'Academic Deception Datasets', type: 'Concept', description: 'Den svåraste komponenten. Kräver tillgång till ett annoterat dataset för att träna modellen, t.ex. från forskningsprojekt. Dessa är ofta små och svåråtkomliga.' }
        ],
        metrics: [
            "AUC-ROC (Area Under Curve) - Det primära måttet för att utvärdera en binär klassificeringsmodell. Mäter hur väl modellen kan skilja mellan klasserna (sanning/lögn).",
            "Accuracy/Precision/Recall/F1-Score - Viktiga, men måste tolkas i ljuset av datasetets klassbalans. Accuracy är ofta ett vilseledande mått.",
            "Calibration Score (e.g., Brier Score) - Mäter hur väl de predicerade sannolikheterna stämmer överens med de faktiska utfallen. Kritiskt för ett verktyg som ger sannolikheter.",
            "Feature Importance - Analys av vilka vokala features (t.ex. pitch-variation) som har störst prediktiv kraft i modellen.",
        ],
        pitfalls: [
            "Vetenskaplig och Etisk Kontrovers: Detta är den största risken. Vokal lögndetektion är inte allmänt accepterat som en tillförlitlig vetenskap och dess resultat är i princip aldrig juridiskt hållbara som bevis. Måste kommuniceras extremt tydligt.",
            "Brist på Träningsdata: Det finns inga storskaliga, realistiska dataset för att träna dessa modeller. De som finns är ofta inspelade i labbmiljöer, vilket begränsar generaliserbarheten.",
            "Störfaktorer (Confounding Variables): Känslor som stress, ångest eller nervositet kan producera exakt samma vokala signaler som lögn. Detta leder till en hög risk för falska positiva, t.ex. att anklaga en nervös men ärlig person.",
            "Individuella Baslinjer: Modellen fungerar bäst om den har en baslinje av en persons normala röst att jämföra med. I de flesta scenarier finns ingen sådan baslinje.",
            "Överanpassning (Overfitting): På grund av små dataset är risken extremt hög att modellen memorerar träningsdatan istället för att lära sig generella mönster, vilket gör den värdelös på ny data.",
        ]
    },
    'ETA1': {
        purpose: "Denna agent agerar som en 'emotionell EKG' genom att analysera *hur* något sägs, inte *vad* som sägs. Syftet är att kartlägga den emotionella tonen (t.ex. arg, glad, neutral, ledsen) över tid för varje talare. Resultatet är en visualiserbar tidslinje som kan avslöja kritiska ögonblick i en konversation, som en plötslig ökning i agitation eller stress, vilket ger viktig kontext som är omöjlig att få från enbart text.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement(
                'p',
                null,
                "Likt den vokala lögndetektorn, är detta en maskininlärningspipeline som körs i ett Python-skript via en ",
                React.createElement('strong', null, 'Execute Command'),
                "-nod. Den använder diarization-datan för att isolera talare."
            ),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Segmentering & Chunking'),
                    ": Använd diarization-datan för att isolera en talares ljud. Dela sedan upp detta ljud i korta, fasta segment (t.ex. 3-5 sekunder), eftersom känslor är flyktiga."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Feature-extraktion'),
                    ": För varje litet ljudsegment, extrahera akustiska features som är relevanta för känslor. Detta görs ofta med bibliotek som ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, 'librosa'),
                    " för att beräkna t.ex. MFCCs, Chroma, eller Mel-spektrogram."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Prediktion med SER-modell'),
                    ": Mata feature-vektorn till en förtränad Speech Emotion Recognition (SER)-modell, oftast laddad från Hugging Face. Modellen klassificerar segmentet till en av flera fördefinierade emotionella kategorier (t.ex. 'neutral', 'angry', 'happy')."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 4: Returnera tidslinje'),
                    ": Skriptet sammanställer resultaten för alla segment och returnerar ett JSON-objekt. Detta objekt är en lista av datapunkter, var och en med en tidsstämpel, en talar-ID, en predicerad känsla och en konfidenspoäng. Detta format är idealiskt för att senare rendera en graf."
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Orkestrerar körningen av Python-skriptet för emotionsanalys.' },
            { name: 'Hugging Face Transformers', type: 'Library', description: 'Ger tillgång till ett stort antal förtränade SER-modeller som `wav2vec2`.' },
            { name: 'librosa', type: 'Library', description: 'Används för att extrahera de akustiska features från ljudsegmenten som SER-modellerna kräver som input.' },
            { name: 'Speech Emotion Recognition (SER)', type: 'Concept', description: 'Fältet inom AI som fokuserar på att identifiera mänskliga känslor från tal.' },
            { name: 'Pre-trained SER Models', type: 'API', description: 'Specifika modeller på Hugging Face som `audeering/wav2vec2-large-robust-12-ft-emotion-msp-podcasts` är tränade för just detta ändamål.' }
        ],
        metrics: [
            "Classification Accuracy / F1-Score - Kräver ett testset med manuellt annoterade känslor för att mäta modellens prestanda över olika kategorier.",
            "Confusion Matrix - Visualiserar vilka känslor modellen oftast förväxlar (t.ex. 'arg' med 'exalterad').",
            "Latency per Audio Minute - Hur snabbt kan systemet generera en emotionell tidslinje? Viktigt för applikationer med krav på snabb respons.",
            "Qualitative Human Evaluation - Låt en människa lyssna på segment som flaggats med en stark känsla och bedöma om klassificeringen är rimlig. Ofta viktigare än kvantitativa mått.",
        ],
        pitfalls: [
            "Kulturella och Språkliga Skillnader: Känslor uttrycks vokalt på olika sätt i olika kulturer och språk. En modell tränad primärt på engelska kommer sannolikt prestera sämre på svenska.",
            "Känslors Subjektivitet: Det finns ingen universell sanning för hur en 'ledsen' röst låter. Annoteringen av träningsdata är i sig subjektiv, vilket begränsar modellens objektivitet.",
            "Kontextens Betydelse: Modellen saknar helt situationell kontext. Ett högt tonläge kan vara ilska i ett gräl, men glädje på en födelsedagsfest. Detta är den största begränsningen.",
            "Obalanserade Dataset: De flesta dataset har en övervikt av 'neutrala' och 'glada' exempel. Detta gör att modellen ofta blir dålig på att känna igen mer sällsynta känslor som 'rädsla' eller 'avsky'.",
            "Skådespelad vs. Verklig Emotion: Många dataset är baserade på skådespelare som läser manus. Modeller tränade på detta kan ha svårt att generalisera till de mer subtila och röriga känslouttrycken i verkliga konversationer.",
        ]
    },
    'F': {
        purpose: "Denna agent är systemets juridiska minne. Syftet är att ta en specifik fråga eller ett uttalande från transkriptet och hitta relevanta paragrafer i en databas med svensk lagtext. Den använder en teknik som kallas Retrieval-Augmented Generation (RAG) för att säkerställa att svaren är grundade i faktiska lagar, vilket drastiskt minskar risken för att AI:n 'hallucinerar' eller hittar på juridiska fakta.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
             React.createElement('p', null, "Implementationen är en tvåstegsprocess: en engångs-setup för databasen, och sedan en återkommande sök-pipeline. Pipelinen körs i ett Python-skript via en ", React.createElement('strong', null, 'Execute Command'), "-nod."),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1 (Offline): Bygg Vektordatabas'),
                    ": Detta görs en gång och uppdateras periodiskt. Hämta all relevant lagtext från en källa (t.ex. Riksdagens öppna data). Dela upp texten i logiska, mindre stycken ('chunks'). För varje chunk, använd en sentence-transformer-modell för att skapa en numerisk vektor (embedding). Lagra dessa vektorer i en vektordatabas som ChromaDB."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2 (Runtime): Sök & Syntetisera'),
                    ": Skriptet tar en fråga (t.ex. 'Vad gäller vid misstanke om dataintrång?'). Frågan omvandlas till en embedding med samma modell. Denna embedding används för att göra en likhetssökning i vektordatabasen och hämta de N mest relevanta lagtext-chunksen."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3 (Runtime): Generera Svar'),
                    ": De hämtade lagtexterna (kontexten) och den ursprungliga frågan paketeras i en prompt till en kraftfull LLM (t.ex. Gemini). Prompten instruerar modellen: 'Baserat *endast* på följande lagtext, svara på denna fråga...'. Modellen genererar ett svar som är direkt grundat i källmaterialet."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 4: Returnera med Källor'),
                    ": Skriptet returnerar det genererade svaret tillsammans med exakta referenser till de lagtext-chunks som användes, vilket möjliggör verifiering."
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Kör Python-skriptet för RAG-pipelinen.' },
            { name: 'ChromaDB / Qdrant', type: 'Library', description: 'Effektiva, open source vektordatabaser som kan köras lokalt för att lagra och söka bland lagtext-embeddings.' },
            { name: 'SentenceTransformers', type: 'Library', description: 'Ett Python-bibliotek för att enkelt skapa högkvalitativa text-embeddings. Modeller som `paraphrase-multilingual-MiniLM-L12-v2` är bra för svenska.' },
            { name: 'Google Gemini API', type: 'API', description: 'Används som den resonerande LLM:en i slutet av RAG-kedjan för att syntetisera det slutgiltiga, grundade svaret.' },
            { name: 'Riksdagens Öppna Data', type: 'API', description: 'Den primära källan för att hämta och hålla lagdatabasen uppdaterad med de senaste SFS-författningarna.' }
        ],
        metrics: [
            "Retrieval Precision@k - Av de k dokument som hämtas, hur många är faktiskt relevanta? Kritiskt mått på sökningens kvalitet.",
            "Retrieval Recall@k - Av alla relevanta dokument som finns i databasen, hur många av dem fanns med bland de k hämtade?",
            "End-to-End Latency (ms) - Tiden från fråga till grundat svar. Inkluderar embedding, sökning och LLM-anrop.",
            "Faithfulness / Groundedness Score - Kvalitativt eller AI-assisterat mått på hur väl det genererade svaret håller sig till den information som finns i den hämtade kontexten.",
        ],
        pitfalls: [
            "Inaktuell Lagtext: Den största risken. Om databasen inte uppdateras regelbundet kan systemet ge svar baserade på gamla, ogiltiga lagar. Versionering är ett måste.",
            "Dålig Chunking-strategi: Hur lagtexten delas upp i stycken är avgörande. För små chunks tappar kontext; för stora späder ut relevansen. Kräver noggrann justering.",
            "Fel Embedding-modell: Att välja en modell som inte är bra på svenska eller juridisk terminologi kommer leda till dålig sökprestanda.",
            "LLM ignorerar Kontext: Trots instruktioner kan LLM:er ibland ignorera den tillhandahållna kontexten och falla tillbaka på sin egen interna (och potentiellt felaktiga) kunskap. Prompt engineering är nyckeln.",
            "Semantisk Missmatchning: En fråga kan vara semantiskt lik en paragraf utan att vara juridiskt relevant, vilket leder till vilseledande sökresultat.",
        ]
    },
    'G': {
        purpose: "Medan Lag-Lookup-agenten (F) hittar 'lagen på pappret', är denna agents uppgift att hitta 'lagen i praktiken'. Den söker på webben efter relevant praxis, rättsfall, och juridiska kommentarer för att ge kontext till hur lagarna har tolkats och tillämpats i verkliga situationer. Detta är avgörande för att förstå en lags faktiska tyngd och nyanser.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement('p', null, "Detta implementeras med en enda API-anrop till en multimodal LLM med inbyggd sökfunktion, som Gemini. Processen körs i ett Python-skript via en ", React.createElement('strong', null, 'Execute Command'), "-nod."),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Formulera en sökfråga'),
                    ": Skriptet tar input från transkriptet och de lagparagrafer som identifierats av nod F. Utifrån detta skapas en specifik, kontextuell fråga, t.ex. 'Vilken är den senaste praxisen från hovrätten gällande ringa dataintrång?'."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Anropa Gemini med Google Search-verktyg'),
                    ": Använd `@google/genai` SDK för att anropa en Gemini-modell (t.ex. `gemini-2.5-flash`). I anropet, aktivera Google Search-verktyget. Modellen kommer automatiskt att använda frågan för att söka på webben."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Syntetisera svar'),
                    ": Modellen får sökresultaten som kontext och syntetiserar ett svar. Prompten måste vara noggrant utformad för att instruera modellen att extrahera nyckelinformation som domstolsnamn, målnummer och utfall, och att prioritera trovärdiga källor."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 4: Returnera svar med källor'),
                    ": Skriptet parsar svaret från Gemini. Det är kritiskt att extrahera både den syntetiserade texten och `groundingMetadata` som innehåller de exakta URL:erna som användes. Båda delarna returneras som ett JSON-objekt."
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Kör Python-skriptet som anropar Gemini API.' },
            { name: 'Google Gemini API', type: 'API', description: 'Kärnan i denna nod. Används med `googleSearch` tool för att kombinera sökning och resonemang.' },
            { name: '@google/genai SDK', type: 'Library', description: 'Det officiella Python-biblioteket för att interagera med Gemini API på ett strukturerat sätt.' },
            { name: 'Grounding / RAG', type: 'Concept', description: "Tekniken att 'grunda' ett AI-svar i extern, verifierbar information. Här används webbsökning som informationskälla." }
        ],
        metrics: [
            "Source Relevance & Quality - En kvalitativ bedömning av hur relevanta och trovärdiga de returnerade källorna är.",
            "Summary Faithfulness - Hur väl stämmer den genererade sammanfattningen överens med informationen i källorna? Kan mätas med en annan LLM som domare.",
            "Citation Precision/Recall - Hur bra är modellen på att korrekt extrahera och presentera specifika citat, som målnummer, från källtexterna?",
            "End-to-End Latency (s) - Total tid för sökning och syntes. Webbsökning lägger till märkbar latens.",
        ],
        pitfalls: [
            "Ospecificerade sökfrågor: 'Garbage in, garbage out' gäller i högsta grad. En dåligt formulerad fråga ger irrelevanta sökresultat och en oanvändbar sammanfattning.",
            "Prioritering av lågkvalitativa källor: Modellen kan hitta och använda information från bloggar eller nyhetsartiklar med låg trovärdighet istället för juridiska databaser eller domstolars webbplatser. Prompten kan behöva styra den mot specifika domäner.",
            "Hallucination av källdata: Även med grounding kan modellen ibland 'blanda ihop' fakta från olika källor eller felaktigt tillskriva information. Att alltid visa källorna är ett måste för verifiering.",
            "API-kostnader: Anrop som använder verktyg som webbsökning är generellt dyrare än rena text-prompter.",
            "Temporal Bias: Webbsökningar tenderar att prioritera nyare resultat. Detta kan leda till att äldre, men fortfarande relevant, praxis missas.",
        ]
    },
    'H': {
        purpose: "Detta är systemets hjärna, omdesignad för robusthet. Istället för att lita på en enda källa, agerar denna agent som en 'ordförande' som tar emot transkriptioner från flera oberoende AI-agenter. Dess uppgift är att jämföra dessa, identifiera och flagga avvikelser (potentiella hallucinationer), och sedan väga samman dem för att producera en enda, högt pålitlig 'master-transkription'. Detta är kärnan i 'Mixture of Experts'-strategin för att drastiskt öka tillförlitligheten.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement('p', null, "Denna avancerade nod implementeras som ett Python-skript i en ", React.createElement('strong', null, 'Execute Command'), "-nod. Den kräver specialiserade algoritmer för att jämföra text."),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Aggregera transkriptioner'),
                    ": Skriptet tar emot JSON-utdata från alla parallella transkriberingsnoder (D, D2, D3)."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Jämför sekvenser'),
                    ": Använd en sekvensjämförelsealgoritm (t.ex. Levenshtein-distans eller Diff-algoritmer) för att rada upp transkriptionerna ord för ord. Detta markerar exakt var agenterna är oense."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Röstning & Syntes'),
                    ": För varje segment, implementera en röstningsmekanism. Om två eller flera agenter är överens, väljs deras version. Om alla är oense, kan segmentet flaggas med låg konfidens. En LLM kan sedan användas för att 'jämna ut' den syntetiserade texten och göra den grammatiskt korrekt."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 4: Returnera master-transkript'),
                    ": Skriptet returnerar ett enda JSON-objekt som innehåller den slutgiltiga master-transkriptionen, komplett med en konfidenspoäng för varje ord eller mening baserat på graden av enighet mellan agenterna."
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Kör det avancerade Python-skriptet för jämförelse och syntes.' },
            { name: 'Python `difflib`', type: 'Library', description: 'Ett standardbibliotek i Python som är utmärkt för att hitta skillnader mellan textsekvenser.' },
            { name: 'Sequence Alignment Algorithms', type: 'Concept', description: 'Kärntekniken (t.ex. Needleman-Wunsch) för att effektivt jämföra och hitta den bästa matchningen mellan flera text- eller gensekvenser.' },
            { name: 'Voting / Ensembling', type: 'Concept', description: 'En maskininlärningsteknik där resultatet från flera modeller kombineras för att producera ett mer robust och korrekt resultat än någon enskild modell.' }
        ],
        metrics: [
            "Reduction in Word Error Rate (WER) - Det primära måttet. Jämför WER för den syntetiserade transkriptionen mot WER för varje enskild agent. Målet är att konsensus-versionen ska vara bättre än den bästa enskilda agenten.",
            "Disagreement Rate (%) - Andelen ord/segment där agenterna inte var överens. Ett mått på hur 'svår' ljudfilen var.",
            "Hallucination Detection Rate (%) - På ett testset med kända hallucinationer, hur stor andel av dem identifierades som avvikelser?",
            "API Cost vs. Accuracy Gain - En analys av om den ökade kostnaden för att köra flera modeller motiveras av den uppnådda förbättringen i noggrannhet."
        ],
        pitfalls: [
            "API-kostnader: Att köra 3+ transkriberings-API:er parallellt kommer att bli betydligt dyrare. Detta är en direkt avvägning mellan kostnad och tillförlitlighet.",
            "Ökad latens: Hela processen måste vänta på den långsammaste av de parallella agenterna innan konsensus kan beräknas, vilket ökar den totala bearbetningstiden.",
            "Komplex jämförelselogik: Att korrekt jämföra transkriptioner med små skillnader i tidsstämplar och formuleringar är en komplex ingenjörsutmaning.",
            "Systematisk bias: Om alla modeller delar samma svaghet (t.ex. problem med en specifik dialekt), kommer konsensusmekanismen inte att hjälpa. Den skyddar bara mot slumpmässiga, icke-korrelerade fel.",
        ]
    },
    'I': {
        purpose: "Detta är en automatiserad kvalitetsgrind. Den använder konfidenspoängen från Skeptiker-Agenten för att avgöra om analysen är tillräckligt robust för att fortsätta till den slutgiltiga klassificeringen, eller om den är för osäker och bör loopas tillbaka för förfining eller manuell granskning. Detta förhindrar att resurser slösas på lågkonfidensfall och säkerställer en miniminivå av kvalitet.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement('p', null, "Detta är en av de enklaste noderna att implementera och kräver ingen extern kod, bara en standard n8n-nod."),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                 React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Komponent: IF Node'),
                    ": Använd en inbyggd ",
                    React.createElement('strong', null, 'IF'),
                    "-nod i n8n."
                ),
                 React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Input'),
                    ": Noden tar emot JSON-objektet från Skeptiker-Agenten, som innehåller en nyckel, t.ex. ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, 'confidence_score'),
                    "."
                ),
                 React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Konfiguration'),
                    ": Konfigurera IF-noden med ett enda villkor. Under 'Conditions', välj 'Number' och sätt upp en regel som:",
                    React.createElement('pre', { className: 'bg-slate-900 text-slate-300 p-2 mt-1 rounded-md text-xs' }, React.createElement('code', null, "{{ $json.confidence_score }} >= 0.85"))
                ),
                 React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Output'),
                    ": Noden har två utgångar: en för 'true' (JA) och en för 'false' (NEJ). Flödet förgrenas automatiskt baserat på om villkoret uppfylls."
                )
            )
        ),
        tools: [
            { name: 'IF Node', type: 'n8n Node', description: 'Kärnkomponenten för all villkorlig logik och förgrening i n8n-flöden.' },
            { name: 'Environment Variables', type: 'Concept', description: "Tröskelvärdet (τ) bör inte hårdkodas. Spara det som en miljövariabel i din n8n-instans (t.ex. `CONFIDENCE_THRESHOLD`) för att enkelt kunna justera det utan att behöva redigera själva arbetsflödet." }
        ],
        metrics: [
            "Threshold Value (τ) - Den enskilt viktigaste parametern. Dess värde kontrollerar direkt systemets stränghet.",
            "Pass-Through Rate (%) - Andelen fall som uppfyller konfidenskravet. Ett viktigt mått för att förstå systemets övergripande prestanda.",
            "False Positive/Negative Rate vs. Threshold - Under testning, analysera hur många 'bra' fall som avvisas eller 'dåliga' fall som godkänns vid olika tröskelvärden för att hitta en optimal balans.",
        ],
        pitfalls: [
            "Dåligt justerat tröskelvärde: Om τ är för högt, passerar nästan inget, vilket gör systemet ineffektivt. Om det är för lågt, blir det en meningslös 'gummistämpel' som släpper igenom allt.",
            "Binärt beslut för ett spektrum: Konfidens är en kontinuerlig skala. Ett hårt binärt beslut kan vara för förenklat. En mer avancerad implementering kan ha flera trösklar (t.ex. <0.5 -> Avvisa, 0.5-0.8 -> Manuell granskning, >0.8 -> Godkänn).",
            "Ignorerar 'NEJ'-vägen: Arbetsflödet för de fall som misslyckas är lika viktigt. Att bara loopa tillbaka till Skeptiker-Agenten utan ny information eller manuell input är meningslöst. 'NEJ'-vägen måste leda till en meningsfull åtgärd.",
            "Övertro på poängen: Konfidenspoängen är en heuristik, inte en absolut sanning. Ett fall med poängen 0.84 är inte nödvändigtvis mycket sämre än ett med 0.85. Systemet får inte behandla detta som en ofelbar grund för sanning.",
        ]
    },
    'J': {
        purpose: "Detta är den sista AI-agenten i kedjan. Dess uppgift är att omvandla den komplexa och nyanserade syntesen från Skeptiker-Agenten till en konkret och strukturerad output. Den agerar som en junior juristassistent som gör en slutgiltig klassificering baserat på det presenterade materialet. Målet är att producera en maskinläsbar JSON-objekt med brottsrubricering, allvarlighetsgrad och relevanta SFS-referenser.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement('p', null, "Detta implementeras med ett Python-skript i en ", React.createElement('strong', null, 'Execute Command'), "-nod, som anropar en Gemini-modell med funktionen för strikt JSON-output."),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Mata in syntes'),
                    ": Skriptet tar emot syntesen från Skeptiker-Agenten som sin primära kontext."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Anropa Gemini med JSON-schema'),
                    ": Gör ett `generateContent`-anrop med `responseMimeType: 'application/json'` och ett definierat `responseSchema`. Schemat tvingar modellen att svara i ett specifikt format:"
                ),
                React.createElement('pre', { className: 'bg-slate-900 text-slate-300 p-2 my-2 rounded-md text-xs' }, React.createElement('code', null, 
`responseSchema: {
    type: Type.OBJECT,
    properties: {
        crime_classification: { type: Type.STRING },
        severity_score: { type: Type.INTEGER, description: 'Scale 1-9' },
        sfs_references: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING }
        }
    }
}`)),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Prompt'),
                    ": System-prompten är avgörande: 'Du är en juridisk expert. Baserat på följande sammanfattning, klassificera händelsen enligt svensk lag. Fyll i fälten `crime_classification`, `severity_score`, och `sfs_references`. Svara *endast* med det begärda JSON-objektet.'"
                ),
                 React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 4: Returnera JSON'),
                    ": Gemini API returnerar en garanterat giltig JSON-sträng. Skriptet parsar denna och skriver ut den, redo för nästa nod att konsumera."
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Kör Python-skriptet för den slutgiltiga klassificeringen.' },
            { name: 'Google Gemini API', type: 'API', description: 'Används med JSON-mode för att garantera strukturerad och tillförlitlig output.' },
            { name: '@google/genai SDK', type: 'Library', description: 'Det officiella Python-biblioteket för att enkelt konfigurera anrop med `responseSchema`.' },
            { name: 'JSON Schema', type: 'Concept', description: 'En standard för att definiera strukturen på JSON-data. Kritiskt för att få tillförlitlig, maskinläsbar output från LLM:er.' }
        ],
        metrics: [
            "Classification Accuracy - Hur ofta är den föreslagna brottsrubriceringen korrekt, jämfört med ett facit från en mänsklig expert?",
            "SFS Reference Correctness - Är de angivna lagreferenser na giltiga och relevanta för den klassificerade brottstypen?",
            "Severity Score Agreement (e.g., Cohen's Kappa) - Hur väl överensstämmer den AI-genererade allvarlighetsgraden med den som en människa skulle sätta?",
            "JSON Format Adherence (%) - Andelen svar som framgångsrikt valideras mot JSON-schemat. Bör vara 100% med denna metod.",
        ],
        pitfalls: [
            "Överförenkling av komplexa fall: Agenten kan ha svårt att hantera fall där flera brott har begåtts och tvingas välja endast en klassificering.",
            "Missförstånd av juridiska nyanser: LLM:er saknar verklig juridisk förståelse och kan missa subtila men avgörande detaljer som skiljer ett brott från ett annat (t.ex. uppsåt).",
            "Hallucinering av SFS-nummer: Även med JSON-mode kan modellen teoretiskt sett hitta på lagreferenser som ser korrekta ut men inte existerar. Utdata måste alltid verifieras.",
            "Beroende av föregående steg: Kvaliteten på denna nods output är helt och hållet begränsad av kvaliteten på syntesen den får som input. 'Garbage in, garbage out'.",
            "Falsk auktoritet: Den strukturerade outputen kan ge ett sken av högre säkerhet än vad som är motiverat. Det måste vara tydligt för slutanvändaren att detta är ett AI-genererat förslag, inte en juridisk dom.",
        ]
    },
    'K': {
        purpose: "Denna nod fungerar som systemets 'svarta låda' eller 'färdskrivare'. Dess syfte är att aggregera all data som producerats under flödets gång till ett enda, sammanhängande och läsbart dokument. Denna `TASKLIST.md`-fil är avgörande för spårbarhet, felsökning och mänsklig granskning. Den fungerar också som det kompletta underlaget för den efterföljande Architect-Agenten.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement('p', null, "Implementationen är rakt på sak och använder inbyggda n8n-noder för att sammanställa och skriva data."),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Sammanställ data (Code Node)'),
                    ": Använd en ",
                    React.createElement('strong', null, 'Code'),
                    "-nod med JavaScript. I denna nod, använd n8n's inbyggda uttryck för att hämta JSON-data från alla relevanta föregående noder (t.ex. `const transcription = $node['MLX-Whisper Transcribe'].json;`, `const analysis = $node['Skeptiker-Agent'].json;`)."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Formatera till Markdown'),
                    ": Använd JavaScript template literals för att bygga en lång Markdown-sträng. Skapa tydliga sektioner med rubriker (`## Transkription`, `## Analys`, etc.) och formatera datan på ett läsbart sätt, till exempel med kodblock för JSON och tabeller för strukturerad data."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Spara filen (Write Binary File)'),
                    ": Code-noden returnerar den färdiga Markdown-strängen. Koppla den till en ",
                    React.createElement('strong', null, 'Write Binary File'),
                    "-nod. I denna nod, ange filnamnet (t.ex. `TASKLIST-{{ $now.toFormat('yyyy-MM-dd-HH-mm-ss') }}.md`) och använd ett uttryck för att sätta innehållet till utdatan från Code-noden."
                )
            )
        ),
        tools: [
            { name: 'Code Node', type: 'n8n Node', description: 'Kärnan för att aggregera och formatera datan. JavaScript-kunskaper är en fördel.' },
            { name: 'Write Binary File Node', type: 'n8n Node', description: 'Används för att spara den genererade Markdown-strängen till en fysisk fil på servern.' },
            { name: 'Markdown', type: 'Concept', description: 'Ett enkelt och läsbart textformat som är idealiskt för att blanda text, kod och formatering.' },
            { name: 'n8n Expressions', type: 'Concept', description: 'n8n:s syntax för att referera till data från andra noder. Avgörande för att kunna hämta och sammanställa informationen.' }
        ],
        metrics: [
            "Data Completeness (%) - Verifiera att filen innehåller alla förväntade sektioner och datapunkter från flödet.",
            "File Generation Latency (ms) - Tiden det tar att generera och spara filen. Bör vara mycket snabbt.",
            "File Size (kB) - Övervaka filstorleken för att förstå den totala datamängden som genereras per ärende.",
        ],
        pitfalls: [
            "Komplex datastrukturering: Att hantera och slå ihop data från många olika noder och grenar kan bli rörigt. Det är viktigt att ha en tydlig datamodell och använda noder som `Merge` för att förenkla aggregeringen innan Code-noden.",
            "Felhantering för saknad data: Om en föregående nod har misslyckats eller inte producerat någon output, måste Code-noden kunna hantera detta gracefully (t.ex. genom att skriva 'Data saknas') istället för att krascha hela flödet.",
            "Skrivrättigheter: n8n-processen måste ha tillräckliga rättigheter att skriva filer till den specificerade katalogen på servern. Detta är en vanlig konfigurationsmiss.",
            "Oläslig formatering: Utan noggrann formatering kan den genererade filen bli en vägg av text. Använd Markdown-funktioner som listor, kodblock och rubriker för att förbättra läsbarheten.",
        ]
    },
    'L': {
        purpose: "Detta är systemets meta-agent, en 'arkitekt' som granskar sitt eget arbete. Dess syfte är att läsa den fullständiga exekveringsloggen (`TASKLIST.md`) och använda ett stort kontextfönster för att identifiera flaskhalsar, redundanser, och möjligheter till optimering i hela kedjan. Den agerar som en automatiserad QA-ingenjör och systemarkitekt för att göra nästa körning av flödet snabbare, billigare och mer exakt.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement('p', null, "Denna nod implementeras som ett Python-skript i en ", React.createElement('strong', null, 'Execute Command'), "-nod. Den förlitar sig på en LLM med ett mycket stort kontextfönster (t.ex. Gemini 2.5 Pro)."),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Läs `TASKLIST.md`'),
                    ": Skriptet börjar med att läsa in hela innehållet från den `TASKLIST.md`-fil som genererades av den föregående noden."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Skapa en meta-prompt'),
                    ": En avancerad system-prompt instruerar modellen: 'Du är en AI-systemarkitekt. Analysera följande fullständiga processlogg. Identifiera de 3 främsta möjligheterna till optimering inom följande kategorier: 1) Prestanda (latens), 2) Kostnad (beräkningsresurser), 3) Noggrannhet (prompt-förbättringar). För varje förslag, ange vilket steg som påverkas, ditt resonemang och en konkret, implementerbar åtgärd. Svara i ett strikt JSON-format.'"
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Anropa Gemini 2.5 Pro'),
                    ": Gör ett `generateContent`-anrop med `TASKLIST.md`-innehållet och meta-prompten. Använd JSON-läge med ett schema för att säkerställa en strukturerad output."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 4: Returnera optimeringsförslag'),
                    ": Skriptet returnerar det strukturerade JSON-objektet med de föreslagna optimeringarna. Denna output kan sedan presenteras för en mänsklig utvecklare i nästa steg (Human Loop 1)."
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Kör Python-skriptet för meta-analys.' },
            { name: 'Google Gemini 2.5 Pro API', type: 'API', description: 'En modell med ett stort kontextfönster (1-2M tokens) är ett absolut krav för att kunna analysera hela exekveringsloggen i ett enda anrop.' },
            { name: '@google/genai SDK', type: 'Library', description: 'Används för att anropa Gemini-modellen, inklusive JSON-läge.' },
            { name: 'Meta-Reasoning / Self-Correction', type: 'Concept', description: 'Kärnkonceptet där ett AI-system resonerar om sin egen prestanda och process för att kunna förbättra sig själv.' }
        ],
        metrics: [
            "Quality of Suggestions - Kvalitativ bedömning av en mänsklig expert. Är förslagen relevanta, insiktsfulla och praktiskt genomförbara?",
            "Human Acceptance Rate (%) - Hur stor andel av de genererade förslagen implementeras faktiskt av utvecklingsteamet?",
            "Measured Workflow Improvement - Efter implementering av ett förslag, mät den faktiska minskningen i latens, kostnad eller felprocent.",
            "Cost of Analysis - Kostnaden för det enskilda Gemini 2.5 Pro-anropet, vilket sannolikt är högt.",
        ],
        pitfalls: [
            "Extrem kostnad: Att anropa den största modellen med en enorm textinput kan bli mycket dyrt. Denna nod bör kanske inte köras för varje enskilt ärende, utan periodiskt eller on-demand.",
            "Överskrida kontextfönstret: Även med 2M tokens kan extremt komplexa och långa ärenden generera en `TASKLIST.md` som är för stor. En strategi för att sammanfatta loggen kan behövas som ett för-steg.",
            "Generiska förslag: Utan en mycket specifik prompt kan agenten ge värdelösa råd som 'optimera koden' eller 'använd en snabbare modell'. Prompten måste tvinga den att vara konkret.",
            "Hallucinerade problem: Agenten kan identifiera och föreslå lösningar på problem som inte existerar, vilket leder till att en mänsklig utvecklare slösar tid på att undersöka dem.",
            "Lång latens: Precis som med kostnaden, kommer detta anrop att vara mycket långsamt. Detta är inte en realtidsanalys utan en offline-process för systemförbättring.",
        ]
    },
    'M': {
        purpose: "Detta är den första kritiska mänskliga interventionen. Noden representerar inte en automatisk process, utan ett gränssnitt där en tekniker eller utvecklare granskar de AI-genererade optimeringsförslagen från Arkitekt-Agenten. Målet är att en människa med systemkunskap ska kunna utvärdera förslagens relevans och genomförbarhet, och därmed stänga den självkritiska loopen genom att agera på insikterna.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement('p', null, "Detta är en process snarare än en enskild nod. Flödet lämnar n8n för att invänta mänsklig input."),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Notifiering'),
                    ": Använd en ",
                    React.createElement('strong', null, 'Slack Node'),
                    ", ",
                    React.createElement('strong', null, 'Email Node'),
                    ", eller ",
                    React.createElement('strong', null, 'Microsoft Teams Node'),
                    " för att skicka en notifiering till den ansvariga teknikern. Meddelandet bör innehålla en länk till granskningsgränssnittet eller direkt inkludera de högst prioriterade förslagen."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Presentation'),
                    ": JSON-datan från Arkitekt-Agenten måste presenteras på ett läsbart sätt. Detta kan göras genom att skicka datan via en ",
                    React.createElement('strong', null, 'HTTP Request Node'),
                    " till en extern tjänst, som:",
                    React.createElement(
                       'ul',
                       { className: 'list-disc pl-6' },
                        React.createElement('li', null, "Ett internt dashboard byggt med t.ex. Retool eller Streamlit."),
                        React.createElement('li', null, "Automatiskt skapade kort i ett projektverktyg som Jira, Trello eller Asana via deras respektive n8n-noder.")
                   )
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Beslut'),
                    ": Teknikern granskar förslagen och fattar ett beslut utanför n8n-flödet. Denna handling (att t.ex. skapa en ny branch i git eller justera en prompt) är vad som driver utvecklingen framåt. Den efterföljande beslutsnoden 'N' i diagrammet är en *konceptuell* representation av detta manuella beslut."
                )
            )
        ),
        tools: [
            { name: 'Slack / Email / Teams Node', type: 'n8n Node', description: 'Används för att skicka notiser och initiera den mänskliga granskningsprocessen.' },
            { name: 'Jira / Trello Node', type: 'n8n Node', description: 'Kan användas för att automatiskt skapa uppgiftskort baserat på AI-förslagen, vilket integrerar processen i befintliga utvecklingsflöden.' },
            { name: 'HTTP Request Node', type: 'n8n Node', description: 'För att skicka data till ett externt gränssnitt eller dashboard.' },
            { name: 'Wait Node', type: 'n8n Node', description: "Kan användas i mer interaktiva scenarion för att pausa ett flöde tills en människa ger input, oftast via en webhook som triggas från ett UI." }
        ],
        metrics: [
            "Time-to-Decision - Tiden från notifiering till att en människa har granskat och fattat ett beslut. Långa tider kan indikera oklara förslag.",
            "Suggestion Acceptance Rate (%) - Andelen AI-förslag som faktiskt godkänns för implementering. Detta är det främsta måttet på Arkitekt-Agentens nytta.",
            "Qualitative Feedback Score - En enkel enkät där teknikern betygsätter kvaliteten och handlingsbarheten på de mottagna förslagen.",
        ],
        pitfalls: [
            "Notifierings-trötthet (Alert Fatigue): Om Arkitekt-Agenten körs för ofta kan konstanta notifieringar leda till att de ignoreras. Processen bör köras periodiskt, inte för varje enskilt ärende.",
            "Otydlig presentation: Att bara skicka en rå JSON-dump är värdelöst. Investerad tid i att skapa ett tydligt och lättläst gränssnitt är avgörande för att förslagen ska tas på allvar.",
            "Brist på handlingsplan: Människoloopen är meningslös om det inte finns en etablerad process för vad som händer *efter* ett beslut. Det måste finnas en tydlig väg från 'godkänt förslag' till 'implementerad ändring'.",
            "Konceptuell vs. teknisk loop: Det är viktigt att förstå att denna loop oftast representerar en offline, mänsklig utvecklingscykel. Att försöka implementera en bokstavlig, väntande loop i n8n för detta ändamål är oftast opraktiskt och onödigt komplicerat.",
        ]
    },
    'N': {
        purpose: "Denna nod är en konceptuell representation av det beslut som fattas av teknikern i den föregående mänskliga loopen. Den fungerar som en vägskäl: om teknikern beslutade att ändringar krävs för att optimera systemet (JA), loopar flödet tillbaka. Om förslagen avvisas eller om systemet anses vara optimalt (NEJ), fortsätter flödet till nästa granskningsfas, den juridiska valideringen.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement('p', null, "Denna nod är inte en aktiv agent, utan en passiv förgrening som styrs av en extern, mänsklig handling. En robust implementering i n8n skulle använda en kombination av noder:"),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Pausa (Wait Node)'),
                    ": Efter notifieringen i nod M kan en ",
                    React.createElement('strong', null, 'Wait'),
                    "-nod användas. Denna pausar exekveringen och väntar på ett HTTP-anrop (webhook) från granskningsgränssnittet."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Ta emot beslut (Webhook)'),
                    ": Gransknings-UI:t (t.ex. ett internt dashboard) har knappar för 'Godkänn' och 'Begär ändring'. När en tekniker klickar på en knapp skickas en webhook till Wait-noden med beslutet i sin payload, t.ex. ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, '{\"decision\": \"approved\"}'),
                    ". Detta återupptar flödet."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Förgrena (IF Node)'),
                    ": En ",
                    React.createElement('strong', null, 'IF'),
                    "-nod direkt efter Wait-noden läser payloaden från webhooken. Den konfigureras med ett villkor som ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, "{{ $json.body.decision === 'approved' }}"),
                    ". Detta dirigerar flödet till 'NEJ'-grenen vid godkännande och till 'JA'-grenen annars."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'JA-vägen (Loop)'),
                    ": Pilen som går tillbaka till nod K är konceptuell. Den representerar att en utvecklare nu manuellt implementerar de begärda ändringarna, och sedan startas en helt ny körning av flödet för det aktuella ärendet för att se effekten."
                )
            )
        ),
        tools: [
            { name: 'Wait Node', type: 'n8n Node', description: 'Pausar ett arbetsflöde tills en specifik händelse, som ett webhook-anrop, inträffar. Kärnan i att implementera asynkrona mänskliga loopar.' },
            { name: 'IF Node', type: 'n8n Node', description: 'Används för att läsa beslutet från webhooken och styra flödet till rätt gren.' },
            { name: 'Webhook', type: 'Concept', description: 'Mekanismen som låter ett externt system (som ett UI) skicka information tillbaka till n8n och återuppta ett pausat flöde.' },
            { name: 'External UI/Dashboard', type: 'Concept', description: 'Platsen där teknikern faktiskt interagerar och fattar beslutet. Detta är den mänskliga delen av loopen.' }
        ],
        metrics: [
            "Decision Distribution (%) - Fördelningen mellan 'JA' och 'NEJ'-beslut. Ger insikt i hur ofta systemförbättringar behövs.",
            "Loop-back Frequency - Hur ofta initieras 'JA'-vägen? En hög frekvens kan indikera att Arkitekt-Agenten är mycket effektiv, eller att systemet är instabil.",
            "Time in Wait State - Medeltiden som ett flöde är pausat i väntan på mänskligt beslut. Långa tider kan vara en flaskhals.",
        ],
        pitfalls: [
            "Missförståelse av nodens syfte: Att försöka bygga komplex, automatisk logik i denna nod är fel. Dess syfte är att representera ett externt, manuellt beslut.",
            "Hantering av långlivade flöden: Användningen av en `Wait`-nod innebär att n8n-flöden kan vara aktiva i dagar. Detta kräver noggrann konfiguration av n8n för att hantera states och omstarter av servern.",
            "Odefinierad 'JA'-process: Loopen tillbaka är meningslös om det inte finns en tydlig process för hur ändringar implementeras och hur en ny körning initieras. Detta är en organisatorisk utmaning, inte en teknisk.",
            "Säkerhet för webhooks: Webhooken som återupptar flödet måste vara säkrad för att förhindra att obehöriga kan påverka pågående processer.",
        ]
    },
    'O': {
        purpose: "Detta är systemets viktigaste säkerhetsventil. Noden representerar den punkt där en kvalificerad mänsklig jurist granskar AI-systemets slutgiltiga analys. Syftet är att validera resultatet ur ett juridiskt, etiskt och praktiskt perspektiv. Juristen säkerställer att slutsatserna är hållbara, att lagreferenserna är korrekta och att inga uppenbara fel har begåtts, innan resultatet kan låsas och användas.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement('p', null, "Implementationen är en process som syftar till att effektivisera den mänskliga granskningen."),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Notifiering'),
                    ": Använd en ",
                    React.createElement('strong', null, 'Email Node'),
                    " eller ",
                    React.createElement('strong', null, 'Slack Node'),
                    " för att meddela den ansvariga juristen att ett ärende är redo för granskning. Meddelandet bör innehålla en direktlänk till granskningsvyn."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Generera Sammanfattning'),
                    ": Innan notifiering, använd en ",
                    React.createElement('strong', null, 'Code'),
                    "-nod eller ",
                    React.createElement('strong', null, 'Execute Command'),
                    "-nod för att generera en lättläst sammanfattning av ärendet, t.ex. en PDF. Rapporten ska innehålla:",
                    React.createElement(
                        'ul',
                        { className: 'list-disc pl-6' },
                         React.createElement('li', null, "Den slutgiltiga klassificeringen från Eval-Agenten (J)."),
                         React.createElement('li', null, "Syntesen och konfidenspoängen från Skeptiker-Agenten (H)."),
                         React.createElement('li', null, "Tydliga källhänvisningar till lagtext och praxis."),
                         React.createElement('li', null, "Klickbara länkar/tidsstämplar till nyckelcitat i transkriptionen.")
                    )
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Presentation i UI'),
                    ": Sammanfattningen presenteras i ett enkelt webbgränssnitt (t.ex. ett internt verktyg). Gränssnittet måste vara designat för en jurist, med fokus på läsbarhet och verifierbarhet, inte tekniska detaljer. Det bör finnas tydliga knappar för 'Godkänn' eller 'Begär ändring'."
                )
            )
        ),
        tools: [
            { name: 'Email Node', type: 'n8n Node', description: 'Ett pålitligt sätt att skicka formella notifieringar till jurister.' },
            { name: 'Code Node', type: 'n8n Node', description: 'Kan användas med bibliotek som `pdf-lib` för att programmatiskt generera PDF-rapporter direkt i n8n.' },
            { name: 'HTTP Request Node', type: 'n8n Node', description: 'Används för att skicka den sammanställda datan till det externa granskningsgränssnittet.' },
            { name: 'Retool / Internal Dashboard', type: 'Concept', description: 'Plattformar som är idealiska för att snabbt bygga de interna verktyg som behövs för denna typ av mänsklig granskning.' }
        ],
        metrics: [
            "Time-to-Review - Medeltiden från notifiering tills en jurist har slutfört sin granskning. En viktig flaskhals att övervaka.",
            "Approval Rate (%) - Andelen AI-analyser som godkänns utan ändringar. Ett högt värde indikerar ett tillförlitligt system.",
            "Number of Change Requests - Antalet gånger en jurist begär en justering. Analys av dessa förfrågningar ger ovärderlig feedback för att förbättra systemet.",
            "Qualitative Feedback Score - En enkel betygsskala (1-5) där juristen bedömer kvaliteten på AI-underlaget.",
        ],
        pitfalls: [
            "Informationsöverflöd: Att presentera all rådata från flödet för en jurist är kontraproduktivt. Sammanfattningen är nyckeln, den måste vara relevant och koncis.",
            "Dåligt gränssnitt: Ett klumpigt eller oklart UI kommer att leda till frustration och långsamma granskningstider. Investera i UX designat för jurister.",
            "Brist på spårbarhet: Juristen måste enkelt kunna gå från en slutsats i sammanfattningen till det exakta beviset i källmaterialet (t.ex. en specifik mening i transkriptet).",
            "Flaskhals i processen: Till skillnad från AI-agenter kan mänskliga jurister inte arbeta 24/7. Denna manuella loop kommer oundvikligen att vara den långsammaste delen av hela processen och måste planeras därefter.",
        ]
    },
    'P': {
        purpose: "Detta är den slutgiltiga och bindande 'go/no-go'-punkten. Noden representerar juristens slutgiltiga beslut efter att ha granskat AI:ns analys. Ett 'JA' innebär att resultatet är juridiskt sunt och kan användas, vilket låser upp de sista stegen i processen. Ett 'NEJ' är en hård stoppsignal som indikerar att analysen är bristfällig och kräver fundamental omarbetning, vilket skickar tillbaka hela ärendet till ritbordet.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement('p', null, "Implementationen är tekniskt identisk med nod 'N' och bygger på att invänta extern, mänsklig input."),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Pausa (Wait Node)'),
                    ": Efter att juristen har notifierats i nod O, pausar en ",
                    React.createElement('strong', null, 'Wait'),
                    "-nod flödet i väntan på ett webhook-anrop."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Ta emot beslut (Webhook)'),
                    ": Juristens gransknings-UI har knappar för 'Godkänn' och 'Avvisa'. Ett klick på någon av dessa skickar en webhook till Wait-noden med beslutet i sin payload (t.ex. ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, '{\"decision\": \"approved\", \"comment\": \"Analysen är solid.\"}'),
                    "). Detta återupptar flödet."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Förgrena (IF Node)'),
                    ": En ",
                    React.createElement('strong', null, 'IF'),
                    "-nod läser webhookens payload. Ett villkor som ",
                    React.createElement('code', { className: 'bg-slate-700 px-1 rounded' }, "{{ $json.body.decision === 'approved' }}"),
                    " avgör om flödet ska gå till 'JA'-grenen (låsning & deploy) eller 'NEJ'-grenen."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'NEJ-vägen (Loop)'),
                    ": Detta är en kritisk felväg. Pilen tillbaka till nod K betyder att hela analysen måste göras om. Detta är inte en automatisk loop, utan en signal om att betydande manuella justeringar av prompts, logik eller indata krävs innan en ny körning kan startas."
                )
            )
        ),
        tools: [
            { name: 'Wait Node', type: 'n8n Node', description: 'Pausar arbetsflödet i väntan på juristens slutgiltiga beslut.' },
            { name: 'IF Node', type: 'n8n Node', description: 'Dirigerar flödet baserat på juristens godkännande eller avvisande.' },
            { name: 'Webhook', type: 'Concept', description: 'Kommunikationsmekanismen mellan det externa jurist-UI:t och n8n-flödet.' },
        ],
        metrics: [
            "Final Approval Rate (%) - Andelen ärenden som slutgiltigt godkänns av jurist. Det övergripande måttet på hela systemets framgång.",
            "Rejection Reasons Analysis - Kategorisering och analys av de kommentarer som lämnas vid ett 'NEJ'-beslut. Ovärderlig data för att identifiera systematiska svagheter.",
            "Time in Legal Review - Total tid ett ärende spenderar i den juridiska loopen (O och P).",
        ],
        pitfalls: [
            "Odefinierad 'NEJ'-process: Detta är den största risken. Om det inte finns en glasklar process för vem som ansvarar och vad som ska göras när en jurist avvisar en analys, blir loopen meningslös och systemet kan inte lära sig av sina misstag.",
            "Missförståelse av 'loop': Att tolka pilen tillbaka som en automatisk 'försök igen'-funktion är fel. Det är en signal för en manuell, offline-process för korrigering.",
            "Brist på feedback-insamling: Om juristens gränssnitt bara har en 'Avvisa'-knapp utan ett obligatoriskt kommentarsfält, går värdefull information om *varför* analysen var felaktig förlorad.",
            "Säkerhet och Auktorisering: Webhooken som ger det slutgiltiga godkännandet är extremt känslig. Den måste vara robust säkrad för att säkerställa att endast behöriga jurister kan trigga den.",
        ]
    },
    'Q': {
        purpose: "Denna nod markerar övergången från analys till produktion. Efter att all data har validerats både tekniskt och juridiskt, 'låses' specifikationen. Nodens syfte är att ta den slutgiltiga, godkända datan och använda den för att automatiskt generera en konkret artefakt, oftast koden för ett användargränssnitt (UI) som presenterar ärendet. Detta är ett kraftfullt exempel på AI-driven utveckling, där analysresultatet direkt blir en byggsten i den slutgiltiga applikationen.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement('p', null, "Implementationen använder en kraftfull LLM för kodgenerering, anropad från en ", React.createElement('strong', null, 'Execute Command'), "-nod."),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Läs slutgiltig data'),
                    ": Skriptet läser in den slutgiltiga, validerade versionen av `TASKLIST.md` eller, ännu bättre, det strukturerade JSON-objektet som ligger till grund för den."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Skapa en kodgenererings-prompt'),
                    ": Detta är det kritiska steget. En mycket detaljerad system-prompt skapas, som instruerar modellen: 'Agera som en expert senior frontend-utvecklare. Använd följande JSON-data för att generera en enskild React-komponentfil med namnet `CaseSummary.tsx`. Använd Tailwind CSS för all styling. Kommentera din kod. Visualisera den emotionella tidslinjen som en graf. Lista alla bevis med källhänvisningar. Svara *endast* med den fullständiga, giltiga TSX-koden innesluten i ett ```tsx ... ```-kodblock.'"
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Anropa Gemini Pro'),
                    ": Skriptet gör ett `generateContent`-anrop till Gemini Pro API med den detaljerade prompten och den validerade datan."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 4: Spara den genererade koden'),
                    ": Skriptet extraherar TSX-koden från modellens svar och sparar den till en fil (t.ex. `output/CaseSummary.tsx`) med hjälp av en ",
                    React.createElement('strong', null, 'Write Binary File'),
                    "-nod. Denna fil är nu redo att integreras i ett frontend-projekt."
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Kör Python- eller Node.js-skriptet som hanterar prompt-skapande och API-anrop.' },
            { name: 'Google Gemini Pro API', type: 'API', description: 'En LLM med starka kodgenereringsförmågor är nödvändig för denna uppgift.' },
            { name: 'Write Binary File Node', type: 'n8n Node', description: 'Används för att spara den AI-genererade koden till en `.tsx`-fil.' },
            { name: 'React & Tailwind CSS', type: 'Framework', description: 'Moderna teknologier som AI-modeller är vältränade på att generera kod för, vilket gör dem till bra val för denna typ av uppgift.' }
        ],
        metrics: [
            "Code Validity (%) - Andelen av den genererade koden som är syntaktiskt korrekt och kompilerar utan fel.",
            "Component Accuracy - En kvalitativ bedömning av hur väl det genererade UI:t representerar den underliggande datan.",
            "Human Edit Distance - Mängden manuella ändringar (rader kod) som en utvecklare behöver göra för att koden ska bli produktionsklar. Ett lägre värde är bättre.",
            "Generation Latency (s) - Tiden det tar från anrop till att kodfilen är sparad.",
        ],
        pitfalls: [
            "Ömtåliga prompter (Brittle Prompts): Prompter för kodgenerering är extremt känsliga. Små variationer i indata-formatet eller prompt-texten kan leda till helt felaktig eller ogiltig kod.",
            "Lågkvalitativ kod: AI-genererad kod följer inte alltid bästa praxis för prestanda, tillgänglighet (a11y) eller underhållbarhet. Mänsklig granskning är alltid nödvändig.",
            "Hantering av komplexa visualiseringar: Att be en LLM generera kod för komplexa datavisualiseringar (som interaktiva grafer) är svårt och resulterar ofta i buggig eller förenklad kod.",
            "Säkerhetsrisker: Om den genererade koden hanterar användardata eller renderar text från databasen utan sanering, kan den introducera säkerhetshål som Cross-Site Scripting (XSS).",
            "Beroendehantering: Den genererade komponenten kan importera bibliotek som inte finns i målprojektet, vilket leder till kompileringsfel. Prompten måste vara specifik om vilka bibliotek som får användas.",
        ]
    },
    'R': {
        purpose: "Denna nod omvandlar den AI-genererade källkoden till en färdig, körbar applikation. Dess syfte är att automatisera den standardiserade build-processen som en utvecklare normalt skulle utföra manuellt. Den installerar beroenden, kompilerar TypeScript/JSX, och paketerar allt till optimerade, statiska filer (HTML, CSS, JS) som kan driftsättas på en webbserver.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement('p', null, "Detta är en ren automatiseringsnod som använder ", React.createElement('strong', null, 'Execute Command'), " för att köra standardiserade build-verktyg."),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 1: Förbered Byggmiljö'),
                    ": Nodens kommando bör först navigera till rotkatalogen för frontend-projektet. Detta kan kräva att man först klonar ett bas-projekt från ett git-repository om det inte redan finns lokalt."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 2: Installera Beroenden'),
                    ": Kör kommandot `npm install` eller `yarn install`. Detta läser projektets `package.json` och laddar ner alla nödvändiga bibliotek (React, Tailwind, etc.)."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 3: Kör Bygg-processen'),
                    ": Kör kommandot `npm run build` eller `yarn build`. Detta triggar det fördefinierade build-skriptet i `package.json`, som vanligtvis använder ett verktyg som Vite eller Webpack för att kompilera och paketera applikationen."
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Steg 4: Hantera Artefakter'),
                    ": Bygg-processen skapar en ny katalog, oftast `dist/` eller `build/`, som innehåller de färdiga filerna. Nästa nod i flödet (Deploy) kommer att behöva komma åt denna katalog."
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Kör alla nödvändiga shell-kommandon.' },
            { name: 'npm / yarn', type: 'CLI Tool', description: 'Pakethanterare för Node.js som hanterar installation av projektberoenden.' },
            { name: 'Vite / Webpack', type: 'Framework', description: 'Moderna build-verktyg som transformerar och paketerar frontend-kod för produktion.' },
            { name: 'Docker', type: 'Concept', description: 'Rekommenderas starkt för att skapa en konsekvent och reproducerbar byggmiljö, vilket eliminerar problem med \"fungerar på min dator\"-syndromet.' }
        ],
        metrics: [
            "Build Success Rate (%) - Andelen lyckade byggen utan fel. Ett mått på processens stabilitet.",
            "Build Time (s) - Tiden det tar att slutföra hela bygg-processen. Långa byggtider kan sakta ner hela leveranskedjan.",
            "Final Asset Size (MB) - Storleken på den färdiga `dist`-mappen. Viktigt för prestanda och laddningstider.",
            "Number of Build Warnings - Övervaka antalet varningar för att identifiera potentiella problem eller föråddrad kod.",
        ],
        pitfalls: [
            "Beroende-konflikter (Dependency Hell): Den vanligaste felkällan. Mismatchade eller inkompatibla versioner av bibliotek kan orsaka att `npm install` eller bygget misslyckas.",
            "Miljöskillnader: Skillnader i Node.js-version, operativsystem, eller globalt installerade paket mellan utvecklings- och byggmiljön kan leda till oväntade fel. Docker är den bästa lösningen på detta.",
            "Fel i AI-genererad kod: Om koden från nod Q innehåller syntaxfel eller importerar obefintliga paket, kommer bygg-processen att krascha. Detta fungerar som en sista validering av kodkvaliteten.",
            "Hantering av Byggartefakter: De kompilerade filerna i `dist`-mappen måste sparas på en plats där nästa nod (Deploy) kan komma åt dem, vilket kan kräva att de zippas och skickas som binärdata i n8n-flödet.",
        ]
    },
    'S': {
        purpose: "Detta är det sista steget där gummit möter vägen. Nodens syfte är att ta den färdigbyggda applikationen (byggartefakterna) och driftsätta den till en live-miljö, vilket gör den tillgänglig för slutanvändare. Detta kan vara en webbserver, en molntjänst eller en SaaS-plattform. Den automatiserar det sista, kritiska steget för att leverera värde.",
        implementation: React.createElement(
            'div',
            { className: 'space-y-4' },
            React.createElement('p', null, "Liksom bygg-noden, implementeras detta nästan uteslutande med en ", React.createElement('strong', null, 'Execute Command'), "-nod som kör CLI-kommandon för den valda plattformen."),
            React.createElement(
                'ol',
                { className: 'list-decimal pl-5 space-y-3' },
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Molnlagring (t.ex. AWS S3)'),
                    ": För en enkel statisk webbplats, använd molnleverantörens CLI. Kommandot skulle synkronisera innehållet i den lokala `dist`-mappen med en S3-bucket konfigurerad för webbhosting.",
                    React.createElement('pre', { className: 'bg-slate-900 text-slate-300 p-2 mt-1 rounded-md text-xs' }, React.createElement('code', null, "aws s3 sync ./dist s://your-website-bucket --delete"))
                ),
                React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'PaaS (t.ex. Google App Engine, Vercel)'),
                    ": För mer komplexa applikationer, använd plattformens specifika CLI-verktyg. Detta hanterar ofta både build och deploy i ett svep.",
                     React.createElement('pre', { className: 'bg-slate-900 text-slate-300 p-2 mt-1 rounded-md text-xs' }, React.createElement('code', null, "gcloud app deploy"))
                ),
                 React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Traditionell Server (VPS)'),
                    ": Använd säkra kopieringskommandon som `scp` eller `rsync` för att överföra `dist`-mappen till webbserverns rotkatalog."
                ),
                 React.createElement(
                    'li',
                    null,
                    React.createElement('strong', null, 'Notifiering'),
                    ": Efter en lyckad deployment, använd en ",
                     React.createElement('strong', null, 'Slack'),
                    "- eller ",
                     React.createElement('strong', null, 'Email'),
                    "-nod för att meddela teamet att en ny version är live, inklusive en länk till den deployade applikationen."
                )
            )
        ),
        tools: [
            { name: 'Execute Command Node', type: 'n8n Node', description: 'Kör de CLI-kommandon som krävs för att publicera applikationen.' },
            { name: 'AWS CLI / gcloud CLI / Azure CLI', type: 'CLI Tool', description: 'Kommandoradsverktyg från de stora molnleverantörerna för att hantera resurser och driftsätta applikationer.' },
            { name: 'scp / rsync', type: 'CLI Tool', description: 'Standardverktyg i Linux/macOS för säker filöverföring över nätverk.' },
            { name: 'CI/CD Platforms (GitHub Actions, GitLab CI)', type: 'Concept', description: "I en mer mogen organisation skulle hela kedjan från 'Q' till 'S' sannolikt hanteras av en dedikerad CI/CD-pipeline som triggas av n8n, snarare än att köras direkt i n8n." }
        ],
        metrics: [
            "Uptime (%) - Den mest grundläggande mätningen: hur stor andel av tiden är tjänsten tillgänglig?",
            "Deployment Frequency - Hur ofta driftsätts nya versioner? En högre frekvens är ofta ett tecken på en agil och hälsosam utvecklingsprocess.",
            "Mean Time to Recovery (MTTR) - När ett fel inträffar i produktion, hur lång tid tar det i genomsnitt att återställa tjänsten? Kritiskt mått på systemets motståndskraft.",
            "Rollback Rate (%) - Hur stor andel av nya deployments som måste rullas tillbaka på grund av allvarliga fel.",
        ],
        pitfalls: [
            "Hantering av hemligheter (Credentials): Det absolut vanligaste och farligaste felet. API-nycklar, lösenord och certifikat får *aldrig* hårdkodas. De måste hanteras säkert via n8n's inbyggda credential management eller en extern tjänst som HashiCorp Vault.",
            "Nertid vid deployment (Downtime): En naiv deployment-process (t.ex. att radera gamla filer innan nya kopieras) kan orsaka att tjänsten är otillgänglig i flera sekunder eller minuter. Strategier som 'Blue-Green Deployment' behövs för att undvika detta.",
            "Miljövariabler: Skillnader i konfiguration (t.ex. API-endpoints, databasanslutningar) mellan test- och produktionsmiljöer är en vanlig källa till fel. Miljövariabler måste hanteras noggrant.",
            "Brandväggs- och CORS-problem: Nya deployments kan misslyckas på grund av nätverksregler eller Cross-Origin Resource Sharing (CORS)-policyer som blockerar åtkomst till backend-API:er.",
        ]
    }
};