import type { 
  LegalEntity, 
  LegalReference, 
  CaseLawReference, 
  LegalClassification 
} from '@/types/legal';

export class LegalRAG {
  private swedishLawsDatabase: SwedishLawsDatabase;
  private caseLawDatabase: CaseLawDatabase;

  constructor() {
    this.swedishLawsDatabase = new SwedishLawsDatabase();
    this.caseLawDatabase = new CaseLawDatabase();
  }

  /**
   * Find relevant Swedish laws based on extracted entities
   */
  async findRelevantLaws(
    entities: LegalEntity[], 
    options: { limit?: number } = {}
  ): Promise<LegalReference[]> {
    console.log('⚖️ Searching relevant Swedish laws...');
    
    const { limit = 5 } = options;
    
    try {
      // Extract search terms from entities
      const searchTerms = this.extractLegalSearchTerms(entities);
      
      // Search in Swedish laws database
      const relevantLaws = await this.swedishLawsDatabase.search(searchTerms, limit);
      
      console.log(`✅ Found ${relevantLaws.length} relevant laws`);
      return relevantLaws;
      
    } catch (error) {
      console.error('Error finding relevant laws:', error);
      return [];
    }
  }

  /**
   * Search Swedish case law for similar cases
   */
  async searchCaselaw(entities: LegalEntity[]): Promise<CaseLawReference[]> {
    console.log('📚 Searching Swedish case law...');
    
    try {
      const searchTerms = this.extractCaseLawSearchTerms(entities);
      const similarCases = await this.caseLawDatabase.search(searchTerms);
      
      console.log(`✅ Found ${similarCases.length} similar cases`);
      return similarCases;
      
    } catch (error) {
      console.error('Error searching case law:', error);
      return [];
    }
  }

  /**
   * Classify the legal case based on transcript and entities
   */
  async classifyCase(
    transcript: string, 
    entities: LegalEntity[]
  ): Promise<LegalClassification> {
    console.log('🎯 Classifying legal case...');
    
    try {
      // Analyze case characteristics
      const characteristics = this.analyzeCaseCharacteristics(transcript, entities);
      
      // Determine legal category
      const category = this.determineLegalCategory(characteristics);
      
      // Assess urgency and complexity
      const urgency = this.assessUrgency(characteristics);
      const complexity = this.assessComplexity(characteristics);
      
      // Generate reasoning
      const reasoning = this.generateClassificationReasoning(
        category, 
        urgency, 
        complexity, 
        characteristics
      );
      
      const classification: LegalClassification = {
        category: category.main,
        subcategory: category.sub,
        confidence: category.confidence,
        reasoning,
        urgency,
        estimatedComplexity: complexity,
      };
      
      console.log(`✅ Classified as: ${classification.category}/${classification.subcategory}`);
      return classification;
      
    } catch (error) {
      console.error('Error classifying case:', error);
      return {
        category: 'Oklassificerad',
        subcategory: 'Kräver manuell granskning',
        confidence: 0.1,
        reasoning: 'Automatisk klassificering misslyckades',
        urgency: 'medium',
        estimatedComplexity: 'medium',
      };
    }
  }

  /**
   * Extract search terms for legal database queries
   */
  private extractLegalSearchTerms(entities: LegalEntity[]): string[] {
    const searchTerms: string[] = [];
    
    // Extract legal terms and concepts
    const legalTerms = entities
      .filter(e => e.category === 'legal_term' || e.category === 'law')
      .map(e => e.text.toLowerCase());
    
    searchTerms.push(...legalTerms);
    
    // Add domain-specific terms based on entity patterns
    if (entities.some(e => e.text.toLowerCase().includes('hyres'))) {
      searchTerms.push('hyreslagen', 'hyresrätt', 'hyresgäst');
    }
    
    if (entities.some(e => e.text.toLowerCase().includes('skade'))) {
      searchTerms.push('skadestånd', 'skadeståndslagen', 'ersättning');
    }
    
    if (entities.some(e => e.text.toLowerCase().includes('avtal'))) {
      searchTerms.push('avtalslagen', 'avtalsrätt', 'kontraktsrätt');
    }
    
    return [...new Set(searchTerms)]; // Remove duplicates
  }

  /**
   * Extract search terms for case law queries
   */
  private extractCaseLawSearchTerms(entities: LegalEntity[]): string[] {
    // Similar to legal search terms but focused on case law patterns
    return this.extractLegalSearchTerms(entities);
  }

  /**
   * Analyze case characteristics from transcript and entities
   */
  private analyzeCaseCharacteristics(
    transcript: string, 
    entities: LegalEntity[]
  ): CaseCharacteristics {
    
    const lowerTranscript = transcript.toLowerCase();
    
    return {
      hasContract: /avtal|kontrakt|överenskommelse/.test(lowerTranscript),
      hasDispute: /tvist|konflikt|oenighet|problem/.test(lowerTranscript),
      hasMoney: entities.some(e => e.category === 'money'),
      hasProperty: /fastighet|lägenhet|hus|bostad/.test(lowerTranscript),
      hasFamily: /familj|barn|make|maka|sambor/.test(lowerTranscript),
      hasCrime: /brott|stöld|bedrägeri|våld/.test(lowerTranscript),
      hasEmployment: /arbete|anställning|chef|kollega|företag/.test(lowerTranscript),
      hasInsurance: /försäkring|ersättning/.test(lowerTranscript),
      hasGovernment: /myndighet|kommun|skatteverket/.test(lowerTranscript),
      emotionalIntensity: this.assessEmotionalIntensity(transcript),
      moneyAmount: this.extractMoneyAmount(entities),
      timeUrgency: this.assessTimeUrgency(transcript),
    };
  }

  /**
   * Determine legal category based on characteristics
   */
  private determineLegalCategory(characteristics: CaseCharacteristics): {
    main: string;
    sub: string;
    confidence: number;
  } {
    
    // Civil law cases
    if (characteristics.hasContract && characteristics.hasDispute) {
      return {
        main: 'Civilrätt',
        sub: 'Avtalsrättslig tvist',
        confidence: 0.9,
      };
    }
    
    if (characteristics.hasProperty) {
      return {
        main: 'Civilrätt',
        sub: 'Fastighetsrättslig fråga',
        confidence: 0.85,
      };
    }
    
    if (characteristics.hasFamily) {
      return {
        main: 'Familjerätt',
        sub: 'Familjerättslig fråga',
        confidence: 0.88,
      };
    }
    
    // Criminal law
    if (characteristics.hasCrime) {
      return {
        main: 'Brottmål',
        sub: 'Brottsrättslig fråga',
        confidence: 0.92,
      };
    }
    
    // Employment law
    if (characteristics.hasEmployment) {
      return {
        main: 'Arbetsrätt',
        sub: 'Arbetsrättslig fråga',
        confidence: 0.87,
      };
    }
    
    // Administrative law
    if (characteristics.hasGovernment) {
      return {
        main: 'Förvaltningsrätt',
        sub: 'Myndighetsfråga',
        confidence: 0.83,
      };
    }
    
    // Default
    return {
      main: 'Allmän civilrätt',
      sub: 'Oklassificerad civilrättslig fråga',
      confidence: 0.6,
    };
  }

  /**
   * Assess case urgency
   */
  private assessUrgency(characteristics: CaseCharacteristics): 'low' | 'medium' | 'high' | 'critical' {
    if (characteristics.hasCrime) return 'high';
    if (characteristics.timeUrgency > 0.8) return 'critical';
    if (characteristics.timeUrgency > 0.6) return 'high';
    if (characteristics.emotionalIntensity > 0.7) return 'medium';
    return 'low';
  }

  /**
   * Assess case complexity
   */
  private assessComplexity(characteristics: CaseCharacteristics): 'simple' | 'medium' | 'complex' {
    let complexityScore = 0;
    
    if (characteristics.hasContract) complexityScore += 1;
    if (characteristics.hasMoney && characteristics.moneyAmount > 100000) complexityScore += 1;
    if (characteristics.hasProperty) complexityScore += 1;
    if (characteristics.hasGovernment) complexityScore += 1;
    if (characteristics.hasCrime) complexityScore += 2;
    
    if (complexityScore >= 3) return 'complex';
    if (complexityScore >= 1) return 'medium';
    return 'simple';
  }

  /**
   * Generate classification reasoning
   */
  private generateClassificationReasoning(
    category: { main: string; sub: string },
    urgency: string,
    complexity: string,
    characteristics: CaseCharacteristics
  ): string {
    const reasons: string[] = [];
    
    reasons.push(`Klassificerad som ${category.main} - ${category.sub}`);
    
    if (characteristics.hasContract) {
      reasons.push('Involverar avtal eller kontraktsförhållande');
    }
    
    if (characteristics.hasMoney) {
      reasons.push(`Ekonomisk aspekt identifierad (${characteristics.moneyAmount} kr)`);
    }
    
    if (characteristics.hasDispute) {
      reasons.push('Tvist eller konflikt föreligger');
    }
    
    reasons.push(`Bedömd brådska: ${urgency}`);
    reasons.push(`Bedömd komplexitet: ${complexity}`);
    
    return reasons.join('. ');
  }

  /**
   * Assess emotional intensity in transcript
   */
  private assessEmotionalIntensity(transcript: string): number {
    const intensityWords = [
      'arg', 'frustrerad', 'ledsen', 'rädd', 'orolig', 'stressad',
      'ilsken', 'besviken', 'upprörd', 'förtvivlad', 'chockad'
    ];
    
    const lowerTranscript = transcript.toLowerCase();
    const matches = intensityWords.filter(word => lowerTranscript.includes(word));
    
    return Math.min(1.0, matches.length * 0.2);
  }

  /**
   * Extract monetary amount from entities
   */
  private extractMoneyAmount(entities: LegalEntity[]): number {
    const moneyEntities = entities.filter(e => e.category === 'money');
    
    if (moneyEntities.length === 0) return 0;
    
    // Extract numeric values from money entities
    let maxAmount = 0;
    for (const entity of moneyEntities) {
      const match = entity.text.match(/(\d+(?:\s?\d{3})*(?:[.,]\d{2})?)/);
      if (match) {
        const amount = Number.parseFloat(match[1].replace(/\s/g, '').replace(',', '.'));
        maxAmount = Math.max(maxAmount, amount);
      }
    }
    
    return maxAmount;
  }

  /**
   * Assess time urgency from transcript
   */
  private assessTimeUrgency(transcript: string): number {
    const urgencyKeywords = [
      'brådskande', 'akut', 'omedelbart', 'snabbt', 'idag', 'imorgon',
      'deadline', 'tidsgräns', 'sista dag', 'försenad', 'för sent'
    ];
    
    const lowerTranscript = transcript.toLowerCase();
    const matches = urgencyKeywords.filter(keyword => lowerTranscript.includes(keyword));
    
    return Math.min(1.0, matches.length * 0.3);
  }
}

/**
 * Swedish Laws Database simulation
 */
class SwedishLawsDatabase {
  private laws: LegalReference[] = [
    {
      id: 'sfs-1970-994',
      title: 'Hyreslagen (1970:994)',
      content: 'Lag om hyresförhållanden med bestämmelser om hyresgästers och hyresvärds rättigheter och skyldigheter.',
      relevance: 0,
      source: 'SFS',
      url: 'https://www.riksdagen.se/sv/dokument-lagar/dokument/svensk-forfattningssamling/hyreslagen-1970994_sfs-1970-994'
    },
    {
      id: 'sfs-1915-218',
      title: 'Avtalslagen (1915:218)',
      content: 'Lag om avtal och andra rättshandlingar på förmögenhetsrättens område.',
      relevance: 0,
      source: 'SFS',
      url: 'https://www.riksdagen.se/sv/dokument-lagar/dokument/svensk-forfattningssamling/lag-19150218-om-avtal-och-andra-rattshandlingar_sfs-1915-218'
    },
    {
      id: 'sfs-1972-207',
      title: 'Skadeståndslagen (1972:207)',
      content: 'Lag om skadestånd med bestämmelser om ersättningsskyldighet vid skada på person och egendom.',
      relevance: 0,
      source: 'SFS',
      url: 'https://www.riksdagen.se/sv/dokument-lagar/dokument/svensk-forfattningssamling/skadestandslag-1972207_sfs-1972-207'
    }
  ];

  async search(searchTerms: string[], limit = 5): Promise<LegalReference[]> {
    // Simulate database search
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Calculate relevance for each law
    const results = this.laws.map(law => ({
      ...law,
      relevance: this.calculateRelevance(law, searchTerms)
    }));
    
    // Sort by relevance and return top results
    return results
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, limit);
  }

  private calculateRelevance(law: LegalReference, searchTerms: string[]): number {
    let score = 0;
    const lawText = `${law.title} ${law.content}`.toLowerCase();
    
    for (const term of searchTerms) {
      if (lawText.includes(term.toLowerCase())) {
        score += 1;
      }
    }
    
    return score / searchTerms.length;
  }
}

/**
 * Case Law Database simulation
 */
class CaseLawDatabase {
  private cases: CaseLawReference[] = [
    {
      id: 'hd-2020-45',
      title: 'HD 2020:45 - Hyresvärd ansvar för vattenskada',
      summary: 'Högsta domstolen fastställde att hyresvärd har ansvar att åtgärda vattenskador som orsakats av bristfälligt underhåll.',
      relevance: 0,
      court: 'Högsta domstolen',
      date: '2020-09-15',
      url: 'https://domstol.se/hd-2020-45'
    },
    {
      id: 'hov-2019-123',
      title: 'Hovrätten 2019:123 - Avtalsbrott och skadestånd',
      summary: 'Hovrätten bedömde att väsentligt avtalsbrott berättigar till både hävning och skadestånd.',
      relevance: 0,
      court: 'Hovrätten',
      date: '2019-03-22',
      url: 'https://domstol.se/hov-2019-123'
    }
  ];

  async search(searchTerms: string[]): Promise<CaseLawReference[]> {
    // Simulate case law search
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const results = this.cases.map(caseRef => ({
      ...caseRef,
      relevance: this.calculateCaseRelevance(caseRef, searchTerms)
    }));
    
    return results
      .sort((a, b) => b.relevance - a.relevance)
      .filter(c => c.relevance > 0);
  }

  private calculateCaseRelevance(caseRef: CaseLawReference, searchTerms: string[]): number {
    let score = 0;
    const caseText = `${caseRef.title} ${caseRef.summary}`.toLowerCase();
    
    for (const term of searchTerms) {
      if (caseText.includes(term.toLowerCase())) {
        score += 1;
      }
    }
    
    return score / Math.max(searchTerms.length, 1);
  }
}

interface CaseCharacteristics {
  hasContract: boolean;
  hasDispute: boolean;
  hasMoney: boolean;
  hasProperty: boolean;
  hasFamily: boolean;
  hasCrime: boolean;
  hasEmployment: boolean;
  hasInsurance: boolean;
  hasGovernment: boolean;
  emotionalIntensity: number;
  moneyAmount: number;
  timeUrgency: number;
}