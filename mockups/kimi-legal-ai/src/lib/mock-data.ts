import type {
  LegalAnalysisResults,
  TranscriptionResult,
  TranscriptionSegment,
  LegalEntity,
  SpeakerSegment,
  Contradiction,
  EmotionAnalysis,
  VocalStressAnalysis,
  LegalReference,
  CaseLawReference,
  LegalClassification,
} from '@/types/legal';

// Mock transcription segments with word-level timestamps
const transcriptionSegments: TranscriptionSegment[] = [
  {
    start: 0.0,
    end: 4.2,
    text: 'Jag var hemma hela kvällen den 15 mars.',
    confidence: 0.92,
  },
  {
    start: 4.5,
    end: 8.3,
    text: 'Kan du bekräfta var du befann dig klockan 21:30?',
    confidence: 0.95,
  },
  {
    start: 8.8,
    end: 13.5,
    text: 'Ja, vid den tidpunkten var jag på restaurang Gondolen med min kollega.',
    confidence: 0.88,
  },
  {
    start: 14.0,
    end: 18.2,
    text: 'Det stämmer inte med vad du sa tidigare. Du sa att du var hemma.',
    confidence: 0.94,
  },
  {
    start: 19.0,
    end: 24.5,
    text: 'Nej, jag menade att jag var hemma efter klockan 23. Innan dess var jag ute.',
    confidence: 0.86,
  },
  {
    start: 25.0,
    end: 30.2,
    text: 'Enligt 35 kapitlet 1 § Rättegångsbalken måste vittnet vara konsekvent i sin berättelse.',
    confidence: 0.91,
  },
  {
    start: 31.0,
    end: 36.8,
    text: 'Jag förstår. Jag kan visa kvitto från restaurangen som bevis på att jag var där.',
    confidence: 0.89,
  },
  {
    start: 37.5,
    end: 43.2,
    text: 'Vi har också vittnen som säger att de såg dig vid Stureplan klockan 21:00.',
    confidence: 0.93,
  },
  {
    start: 44.0,
    end: 49.5,
    text: 'Det är omöjligt! Jag var aldrig på Stureplan den dagen. De måste ta fel på person.',
    confidence: 0.84,
  },
  {
    start: 50.2,
    end: 55.8,
    text: 'Enligt NJA 2015 s. 702 måste alibi styrkas med objektiva bevis, inte bara muntliga påståenden.',
    confidence: 0.90,
  },
];

// Mock transcription results from different sources
const transcriptions: TranscriptionResult[] = [
  {
    source: 'mlx-whisper',
    text: transcriptionSegments.map((s) => s.text).join(' '),
    confidence: 0.89,
    segments: transcriptionSegments,
    processingTime: 2.4,
  },
];

// Mock speaker segments
const speakers: SpeakerSegment[] = [
  {
    speaker: 'Klient',
    start: 0.0,
    end: 4.2,
    text: 'Jag var hemma hela kvällen den 15 mars.',
    confidence: 0.92,
  },
  {
    speaker: 'Advokat Andersson',
    start: 4.5,
    end: 8.3,
    text: 'Kan du bekräfta var du befann dig klockan 21:30?',
    confidence: 0.95,
  },
  {
    speaker: 'Klient',
    start: 8.8,
    end: 13.5,
    text: 'Ja, vid den tidpunkten var jag på restaurang Gondolen med min kollega.',
    confidence: 0.88,
  },
  {
    speaker: 'Advokat Andersson',
    start: 14.0,
    end: 18.2,
    text: 'Det stämmer inte med vad du sa tidigare. Du sa att du var hemma.',
    confidence: 0.94,
  },
  {
    speaker: 'Klient',
    start: 19.0,
    end: 24.5,
    text: 'Nej, jag menade att jag var hemma efter klockan 23. Innan dess var jag ute.',
    confidence: 0.86,
  },
  {
    speaker: 'Domare Bergström',
    start: 25.0,
    end: 30.2,
    text: 'Enligt 35 kapitlet 1 § Rättegångsbalken måste vittnet vara konsekvent i sin berättelse.',
    confidence: 0.91,
  },
  {
    speaker: 'Klient',
    start: 31.0,
    end: 36.8,
    text: 'Jag förstår. Jag kan visa kvitto från restaurangen som bevis på att jag var där.',
    confidence: 0.89,
  },
  {
    speaker: 'Advokat Andersson',
    start: 37.5,
    end: 43.2,
    text: 'Vi har också vittnen som säger att de såg dig vid Stureplan klockan 21:00.',
    confidence: 0.93,
  },
  {
    speaker: 'Klient',
    start: 44.0,
    end: 49.5,
    text: 'Det är omöjligt! Jag var aldrig på Stureplan den dagen. De måste ta fel på person.',
    confidence: 0.84,
  },
  {
    speaker: 'Domare Bergström',
    start: 50.2,
    end: 55.8,
    text: 'Enligt NJA 2015 s. 702 måste alibi styrkas med objektiva bevis, inte bara muntliga påståenden.',
    confidence: 0.90,
  },
];

// Mock contradictions
const contradictions: Contradiction[] = [
  {
    statement1: 'Jag var hemma hela kvällen den 15 mars.',
    statement2: 'Ja, vid den tidpunkten var jag på restaurang Gondolen med min kollega.',
    confidence: 0.92,
    timestamp1: 0.0,
    timestamp2: 8.8,
    severity: 'high',
  },
  {
    statement1: 'Ja, vid den tidpunkten var jag på restaurang Gondolen med min kollega.',
    statement2: 'Vi har också vittnen som säger att de såg dig vid Stureplan klockan 21:00.',
    confidence: 0.88,
    timestamp1: 8.8,
    timestamp2: 37.5,
    severity: 'high',
  },
  {
    statement1: 'Jag var hemma hela kvällen den 15 mars.',
    statement2: 'Nej, jag menade att jag var hemma efter klockan 23. Innan dess var jag ute.',
    confidence: 0.85,
    timestamp1: 0.0,
    timestamp2: 19.0,
    severity: 'high',
  },
  {
    statement1: 'Jag kan visa kvitto från restaurangen som bevis på att jag var där.',
    statement2: 'Det är omöjligt! Jag var aldrig på Stureplan den dagen.',
    confidence: 0.78,
    timestamp1: 31.0,
    timestamp2: 44.0,
    severity: 'medium',
  },
];

// Mock emotion analysis
const emotions: EmotionAnalysis[] = [
  {
    timestamp: 0.0,
    emotions: {
      anger: 0.05,
      fear: 0.1,
      joy: 0.05,
      sadness: 0.05,
      surprise: 0.05,
      disgust: 0.05,
      neutral: 0.65,
    },
    dominant: 'neutral',
  },
  {
    timestamp: 8.8,
    emotions: {
      anger: 0.05,
      fear: 0.15,
      joy: 0.1,
      sadness: 0.05,
      surprise: 0.05,
      disgust: 0.05,
      neutral: 0.55,
    },
    dominant: 'confident',
  },
  {
    timestamp: 19.0,
    emotions: {
      anger: 0.15,
      fear: 0.25,
      joy: 0.02,
      sadness: 0.08,
      surprise: 0.1,
      disgust: 0.05,
      neutral: 0.35,
    },
    dominant: 'defensive',
  },
  {
    timestamp: 31.0,
    emotions: {
      anger: 0.08,
      fear: 0.18,
      joy: 0.08,
      sadness: 0.05,
      surprise: 0.05,
      disgust: 0.03,
      neutral: 0.53,
    },
    dominant: 'cooperative',
  },
  {
    timestamp: 44.0,
    emotions: {
      anger: 0.35,
      fear: 0.28,
      joy: 0.02,
      sadness: 0.1,
      surprise: 0.15,
      disgust: 0.08,
      neutral: 0.02,
    },
    dominant: 'stressed',
  },
];

// Mock vocal stress analysis
const vocalStress: VocalStressAnalysis[] = [
  {
    timestamp: 0.0,
    stressLevel: 0.3,
    indicators: ['steady_pitch', 'normal_rate'],
    confidence: 0.82,
  },
  {
    timestamp: 8.8,
    stressLevel: 0.4,
    indicators: ['slight_pitch_increase', 'normal_rate'],
    confidence: 0.75,
  },
  {
    timestamp: 19.0,
    stressLevel: 0.65,
    indicators: ['pitch_variation', 'faster_rate', 'hesitation'],
    confidence: 0.71,
  },
  {
    timestamp: 31.0,
    stressLevel: 0.45,
    indicators: ['moderate_pitch', 'normal_rate'],
    confidence: 0.73,
  },
  {
    timestamp: 44.0,
    stressLevel: 0.82,
    indicators: ['high_pitch', 'rapid_rate', 'voice_breaks', 'volume_increase'],
    confidence: 0.68,
  },
];

// Mock legal entities
const entities: LegalEntity[] = [
  {
    text: 'Rättegångsbalken',
    label: '35 kap. 1 § Rättegångsbalken',
    start: 25.0,
    end: 30.2,
    confidence: 0.95,
    category: 'law',
  },
  {
    text: '35 kapitlet 1 §',
    label: 'Legal Reference',
    start: 25.0,
    end: 30.2,
    confidence: 0.92,
    category: 'law',
  },
  {
    text: 'NJA 2015 s. 702',
    label: 'Högsta domstolen praxis',
    start: 50.2,
    end: 55.8,
    confidence: 0.91,
    category: 'case',
  },
  {
    text: 'restaurang Gondolen',
    label: 'Location',
    start: 8.8,
    end: 13.5,
    confidence: 0.88,
    category: 'location',
  },
  {
    text: 'Stureplan',
    label: 'Location',
    start: 37.5,
    end: 43.2,
    confidence: 0.93,
    category: 'location',
  },
  {
    text: '15 mars',
    label: 'Date',
    start: 0.0,
    end: 4.2,
    confidence: 0.89,
    category: 'date',
  },
  {
    text: 'klockan 21:30',
    label: 'Time',
    start: 4.5,
    end: 8.3,
    confidence: 0.94,
    category: 'date',
  },
  {
    text: 'klockan 21:00',
    label: 'Time',
    start: 37.5,
    end: 43.2,
    confidence: 0.92,
    category: 'date',
  },
  {
    text: 'klockan 23',
    label: 'Time',
    start: 19.0,
    end: 24.5,
    confidence: 0.87,
    category: 'date',
  },
  {
    text: 'Advokat Andersson',
    label: 'Prosecutor',
    start: 4.5,
    end: 8.3,
    confidence: 0.96,
    category: 'person',
  },
  {
    text: 'Domare Bergström',
    label: 'Judge',
    start: 25.0,
    end: 30.2,
    confidence: 0.94,
    category: 'person',
  },
  {
    text: 'alibi',
    label: 'Legal Term',
    start: 50.2,
    end: 55.8,
    confidence: 0.90,
    category: 'legal_term',
  },
  {
    text: 'vittnen',
    label: 'Legal Term',
    start: 37.5,
    end: 43.2,
    confidence: 0.93,
    category: 'legal_term',
  },
];

// Mock legal references
const relevantLaws: LegalReference[] = [
  {
    id: 'rb-35-1',
    title: '35 kap. 1 § Rättegångsbalken',
    content: 'Vittnesplikt och krav på sanningsenlig utsaga under ed eller på heder och samvete.',
    relevance: 0.95,
    source: 'Rättegångsbalken',
    url: 'https://lagen.nu/1942:740#K35P1S1',
  },
  {
    id: 'rb-35-14',
    title: '35 kap. 14 § Rättegångsbalken',
    content: 'Regler om vittnesförhör och korsvittnesförhör i domstol.',
    relevance: 0.78,
    source: 'Rättegångsbalken',
    url: 'https://lagen.nu/1942:740#K35P14S1',
  },
  {
    id: 'bb-23-4',
    title: '23 kap. 4 § Brottsbalken',
    content: 'Definitioner av brottsplats, tidpunkt och omständigheter vid brott.',
    relevance: 0.72,
    source: 'Brottsbalken',
    url: 'https://lagen.nu/1962:700#K23P4S1',
  },
  {
    id: 'rb-35-12',
    title: '35 kap. 12 § Rättegångsbalken',
    content: 'Bedömning av vittnesmål och bevisvärdering.',
    relevance: 0.85,
    source: 'Rättegångsbalken',
    url: 'https://lagen.nu/1942:740#K35P12S1',
  },
];

// Mock case law references
const caselaw: CaseLawReference[] = [
  {
    id: 'nja-2015-702',
    title: 'NJA 2015 s. 702',
    summary:
      'Högsta domstolens avgörande om beviskrav för alibiförsvar. Fastställer att alibi måste styrkas med objektiva bevis såsom kvitton, videobevisning eller oberoende vittnen, inte enbart egna påståenden.',
    relevance: 0.94,
    court: 'Högsta domstolen',
    date: '2015-09-15',
    url: 'https://lagen.nu/dom/nja/2015s702',
  },
  {
    id: 'nja-2018-456',
    title: 'NJA 2018 s. 456',
    summary:
      'Praxis om bedömning av motstridiga vittnesmål och vikt vid trovärdighet i brottmål.',
    relevance: 0.88,
    court: 'Högsta domstolen',
    date: '2018-04-22',
    url: 'https://lagen.nu/dom/nja/2018s456',
  },
  {
    id: 'rh-2019-23',
    title: 'RH 2019:23',
    summary:
      'Hovrättens avgörande om värdering av GPS-data och elektroniska bevis för alibi.',
    relevance: 0.75,
    court: 'Svea hovrätt',
    date: '2019-11-08',
  },
  {
    id: 'nja-2012-234',
    title: 'NJA 2012 s. 234',
    summary:
      'Högsta domstolens praxis om vikt vid ändrade berättelser under förundersökning och huvudförhandling.',
    relevance: 0.82,
    court: 'Högsta domstolen',
    date: '2012-06-14',
    url: 'https://lagen.nu/dom/nja/2012s234',
  },
];

// Mock classification
const classification: LegalClassification = {
  category: 'Brottmål',
  subcategory: 'Alibiförhör och vittnesförhör',
  confidence: 0.89,
  reasoning:
    'Ärendet involverar ett alibiförsvar med motstridiga uppgifter om tid och plats. Flera vittnesmål och påståenden står i konflikt, vilket kräver bedömning av trovärdighet enligt Rättegångsbalken och NJA-praxis om beviskrav.',
  urgency: 'high',
  estimatedComplexity: 'complex',
};

// Mock report
const report = `# Juridisk Analysrapport - Alibiförhör

## Sammanfattning
Analysen av ljudinspelningen har identifierat flera kritiska motstridigheter i klientens berättelse angående dennes uppehållsort den 15 mars. Fyra betydande motsägelser har dokumenterats, med varierande svårighetsgrad från medium till hög.

## Identifierade Motstridigheter

### 1. Huvudsaklig Alibi-konflikt (Hög svårighetsgrad)
**Påstående 1 (0:00):** "Jag var hemma hela kvällen den 15 mars."
**Påstående 2 (0:08):** "Ja, vid den tidpunkten var jag på restaurang Gondolen med min kollega."

**Analys:** Klienten ändrar sitt ursprungliga påstående från att ha varit hemma hela kvällen till att ha varit på restaurang Gondolen klockan 21:30. Detta är en direkt motsägelse som påverkar trovärdigheten av alibiet.

### 2. Vittnesmål vs. Påstående (Hög svårighetsgrad)
**Påstående 1 (0:08):** Påstår att vara på Gondolen klockan 21:30
**Vittnesmål (0:37):** Vittnen säger att de såg klienten vid Stureplan klockan 21:00

**Analys:** Geografisk omöjlighet att vara på båda platserna samtidigt under den aktuella tidsperioden.

### 3. Tidslinjeändring (Hög svårighetsgrad)
Klienten justerar senare sin berättelse och hävdar att påståendet om att vara hemma gällde tiden "efter klockan 23", vilket inte nämndes i det ursprungliga påståendet.

## Känslomässig Analys
- **0:00-0:08:** Neutral till lätt självsäker (stressnivå: 0.3-0.4)
- **0:19:** Ökad defensivitet och stress (stressnivå: 0.65)
- **0:44:** Markant ökad stress och agitation (stressnivå: 0.82)

Stress-indikatorer vid 0:44: hög tonhöjd, snabbare tal, röstbrott, ökad volym.

## Rättslig Bedömning

### Tillämpliga Lagar
1. **35 kap. 1 § Rättegångsbalken** - Krav på konsekvent och sanningsenlig vittnesmål
2. **NJA 2015 s. 702** - Krav på objektiva bevis för alibi (kvitton, video, oberoende vittnen)

### Rekommendationer
1. **Bevissäkring:** Omedelbart inhämta kvitto från restaurang Gondolen för att styrka påståendet
2. **Vittnesförhör:** Intervjua den nämnda kollegan som ska ha varit med på restaurangen
3. **GPS/Elektroniska bevis:** Undersök mobildata, betalkortstransaktioner för tidslinjen
4. **Vittneskonfrontation:** Klargör identiteten med vittnena från Stureplan för att utesluta förväxling

## Riskbedömning
- **Trovärdighetsskada:** HÖG - Multipla motstridigheter påverkar trovärdigheten negativt
- **Rättslig Risk:** HÖG - Utan objektiva bevis riskerar alibiet att förkastas enligt NJA 2015 s. 702
- **Brådskande:** Omedelbar åtgärd krävs för att säkra objektiva bevis

## Slutsats
Klientens berättelse innehåller flera kritiska motstridigheter som måste åtgärdas med objektiva bevis. Enligt Högsta domstolens praxis (NJA 2015 s. 702) räcker inte muntliga påståenden för ett trovärdigt alibi. Omedelbar bevissäkring rekommenderas starkt.

---
*Genererad av KIMI Legal AI - ${new Date().toLocaleDateString('sv-SE')}*
`;

// Export the complete mock analysis result
export const mockAnalysisResult: LegalAnalysisResults = {
  transcriptions,
  consensusTranscript: transcriptionSegments.map((s) => s.text).join(' '),
  confidence: 0.89,
  entities,
  speakers,
  contradictions,
  emotions,
  vocalStress,
  relevantLaws,
  caselaw,
  classification,
  report,
  uiComponent: 'ContradictionVisualization',
};

// Mock audio URL for demo purposes
export const mockAudioUrl =
  'https://www2.cs.uic.edu/~i101/SoundFiles/BabyElephantWalk60.wav';
