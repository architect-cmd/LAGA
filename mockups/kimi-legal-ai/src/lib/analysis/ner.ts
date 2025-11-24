import type { LegalEntity } from '@/types/legal';

export class SwedishLegalNER {
  private swedishLegalTerms: Record<string, string[]>;
  private entityPatterns: Record<string, RegExp[]>;

  constructor() {
    this.swedishLegalTerms = this.initializeSwedishLegalTerms();
    this.entityPatterns = this.initializeEntityPatterns();
  }

  /**
   * Extract legal entities from Swedish text
   */
  async extractEntities(text: string): Promise<LegalEntity[]> {
    console.log('🏷️ Extracting Swedish legal entities...');
    
    try {
      const entities: LegalEntity[] = [];
      
      // Extract different types of legal entities
      const personEntities = await this.extractPersonEntities(text);
      const organizationEntities = await this.extractOrganizationEntities(text);
      const legalTermEntities = await this.extractLegalTermEntities(text);
      const dateEntities = await this.extractDateEntities(text);
      const moneyEntities = await this.extractMoneyEntities(text);
      const lawEntities = await this.extractLawEntities(text);
      const locationEntities = await this.extractLocationEntities(text);
      
      entities.push(
        ...personEntities,
        ...organizationEntities,
        ...legalTermEntities,
        ...dateEntities,
        ...moneyEntities,
        ...lawEntities,
        ...locationEntities
      );
      
      // Sort by position in text
      entities.sort((a, b) => a.start - b.start);
      
      console.log(`✅ Extracted ${entities.length} legal entities`);
      return entities;
      
    } catch (error) {
      console.error('Error extracting entities:', error);
      return [];
    }
  }

  /**
   * Extract person names (Swedish naming patterns)
   */
  private async extractPersonEntities(text: string): Promise<LegalEntity[]> {
    const entities: LegalEntity[] = [];
    
    // Swedish name patterns
    const namePatterns = [
      /\b([A-ZÅÄÖ][a-zåäöé]+)\s+([A-ZÅÄÖ][a-zåäöé]+(?:\s+[A-ZÅÄÖ][a-zåäöé]+)?)\b/g,
      /\b(herr|fru|miss)\s+([A-ZÅÄÖ][a-zåäöé]+(?:\s+[A-ZÅÄÖ][a-zåäöé]+)?)\b/gi,
    ];

    for (const pattern of namePatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const fullName = match[0];
        // Skip if it's likely not a person name
        if (this.isLikelyPersonName(fullName)) {
          entities.push({
            text: fullName,
            label: 'PERSON',
            start: match.index,
            end: match.index + fullName.length,
            confidence: 0.85,
            category: 'person',
          });
        }
      }
    }

    return entities;
  }

  /**
   * Extract organization entities
   */
  private async extractOrganizationEntities(text: string): Promise<LegalEntity[]> {
    const entities: LegalEntity[] = [];
    
    // Swedish organization patterns
    const orgPatterns = [
      /\b([A-ZÅÄÖ][a-zåäöé\s]+?)\s+(AB|aktiebolag|HB|handelsbolag|KB|kommanditbolag|ekonomisk förening|förening|stiftelse)\b/gi,
      /\b(Domstolen|Tingsrätten|Hovrätten|Högsta domstolen|Kammarrätten|Förvaltningsrätten|Regeringsrätten)\b/gi,
      /\b([A-ZÅÄÖ][a-zåäöé\s]+?)\s+(kommun|landsting|myndighet|verk|byrå|institution)\b/gi,
    ];

    for (const pattern of orgPatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        entities.push({
          text: match[0],
          label: 'ORGANIZATION',
          start: match.index,
          end: match.index + match[0].length,
          confidence: 0.90,
          category: 'organization',
        });
      }
    }

    return entities;
  }

  /**
   * Extract Swedish legal terms
   */
  private async extractLegalTermEntities(text: string): Promise<LegalEntity[]> {
    const entities: LegalEntity[] = [];
    
    const legalTermsFlat = Object.values(this.swedishLegalTerms).flat();
    
    for (const term of legalTermsFlat) {
      const regex = new RegExp(`\\b${term}\\b`, 'gi');
      let match;
      while ((match = regex.exec(text)) !== null) {
        const category = this.getLegalTermCategory(term);
        entities.push({
          text: match[0],
          label: 'LEGAL_TERM',
          start: match.index,
          end: match.index + match[0].length,
          confidence: 0.95,
          category: 'legal_term',
        });
      }
    }

    return entities;
  }

  /**
   * Extract date entities
   */
  private async extractDateEntities(text: string): Promise<LegalEntity[]> {
    const entities: LegalEntity[] = [];
    
    const datePatterns = [
      /\b(\d{1,2})\s+(januari|februari|mars|april|maj|juni|juli|augusti|september|oktober|november|december)\s+(\d{4})\b/gi,
      /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g,
      /\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g,
      /\b(i går|igår|idag|imorgon|förra veckan|nästa vecka|förra månaden|nästa månad)\b/gi,
    ];

    for (const pattern of datePatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        entities.push({
          text: match[0],
          label: 'DATE',
          start: match.index,
          end: match.index + match[0].length,
          confidence: 0.88,
          category: 'date',
        });
      }
    }

    return entities;
  }

  /**
   * Extract monetary amounts
   */
  private async extractMoneyEntities(text: string): Promise<LegalEntity[]> {
    const entities: LegalEntity[] = [];
    
    const moneyPatterns = [
      /\b(\d+(?:\s?\d{3})*(?:[.,]\d{2})?)\s*(kr|kronor|SEK|öre)\b/gi,
      /\b(\d+(?:\s?\d{3})*(?:[.,]\d{2})?)\s*(euro|EUR|dollar|USD)\b/gi,
      /\b(skadestånd|ersättning|böter|avgift|kostnad)\s+(?:på|om)?\s*(\d+(?:\s?\d{3})*(?:[.,]\d{2})?)\s*(kr|kronor|SEK)?\b/gi,
    ];

    for (const pattern of moneyPatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        entities.push({
          text: match[0],
          label: 'MONEY',
          start: match.index,
          end: match.index + match[0].length,
          confidence: 0.92,
          category: 'money',
        });
      }
    }

    return entities;
  }

  /**
   * Extract Swedish law references
   */
  private async extractLawEntities(text: string): Promise<LegalEntity[]> {
    const entities: LegalEntity[] = [];
    
    const lawPatterns = [
      /\b(\d+)\s*kap\.?\s*(\d+)\s*§\s*([a-zA-ZåäöÅÄÖ\s]+?)(?:lagen|lag|förordningen|förordning)\b/gi,
      /\b([A-ZÅÄÖ][a-zåäöé\s]+?)(lagen|lag|förordningen|förordning|balken)\b/gi,
      /\bSFS\s+(\d{4}:\d+)\b/gi,
      /\b(Brottsbalken|Civillagen|Förmögenhetslagen|Hyreslagen|Köplagen|Avtalslagen)\b/gi,
    ];

    for (const pattern of lawPatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        entities.push({
          text: match[0],
          label: 'LAW',
          start: match.index,
          end: match.index + match[0].length,
          confidence: 0.93,
          category: 'law',
        });
      }
    }

    return entities;
  }

  /**
   * Extract location entities
   */
  private async extractLocationEntities(text: string): Promise<LegalEntity[]> {
    const entities: LegalEntity[] = [];
    
    const locationPatterns = [
      /\b(Stockholm|Göteborg|Malmö|Uppsala|Linköping|Västerås|Örebro|Norrköping|Helsingborg|Jönköping|Umeå|Lund|Borås|Sundsvall|Gävle)\b/gi,
      /\b([A-ZÅÄÖ][a-zåäöé]+)\s+(kommun|län|stad|tätort|by)\b/gi,
    ];

    for (const pattern of locationPatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        entities.push({
          text: match[0],
          label: 'LOCATION',
          start: match.index,
          end: match.index + match[0].length,
          confidence: 0.80,
          category: 'location',
        });
      }
    }

    return entities;
  }

  /**
   * Initialize Swedish legal terminology
   */
  private initializeSwedishLegalTerms(): Record<string, string[]> {
    return {
      civilrätt: [
        'avtal', 'skadestånd', 'ersättning', 'hyreskontrakt', 'köpeavtal',
        'försäljning', 'garanti', 'reklamation', 'fullgörelse', 'tvistemål'
      ],
      brottmål: [
        'brott', 'misstänkt', 'åklagare', 'målsägande', 'vittne', 'bevis',
        'åtal', 'dom', 'straff', 'böter', 'fängelse', 'villkorlig dom'
      ],
      familjerätt: [
        'äktenskap', 'skilsmässa', 'vårdnad', 'umgänge', 'underhåll',
        'bodelning', 'arv', 'testament', 'särkullbarn', 'sambo'
      ],
      processrätt: [
        'talan', 'stämning', 'svarande', 'kärande', 'domstol', 'rättegång',
        'förhör', 'bevisning', 'dom', 'överklagande', 'hovrätt', 'preskription'
      ],
      fastighetsrätt: [
        'fastighet', 'tomträtt', 'servitut', 'nyttjanderätt', 'hyresrätt',
        'bostadsrätt', 'äganderätt', 'pantbrev', 'inteckning', 'förrättning'
      ]
    };
  }

  /**
   * Initialize entity recognition patterns
   */
  private initializeEntityPatterns(): Record<string, RegExp[]> {
    return {
      person: [
        /\b[A-ZÅÄÖ][a-zåäö]+\s+[A-ZÅÄÖ][a-zåäö]+\b/g
      ],
      organization: [
        /\b[A-ZÅÄÖ][A-Za-zåäöÅÄÖ\s]+\s+(AB|HB|KB)\b/g
      ],
      legal_reference: [
        /\b\d+\s*kap\.?\s*\d+\s*§/g
      ]
    };
  }

  /**
   * Check if a name is likely a person name
   */
  private isLikelyPersonName(name: string): boolean {
    const commonSwedishNames = [
      'Anna', 'Erik', 'Maria', 'Lars', 'Kristina', 'Johan', 'Margareta', 'Anders',
      'Elisabeth', 'Per', 'Birgitta', 'Nils', 'Astrid', 'Sven', 'Ingrid', 'Ulf'
    ];
    
    const nameParts = name.split(/\s+/);
    return nameParts.some(part => 
      commonSwedishNames.some(commonName => 
        part.toLowerCase() === commonName.toLowerCase()
      )
    );
  }

  /**
   * Get category for a legal term
   */
  private getLegalTermCategory(term: string): string {
    for (const [category, terms] of Object.entries(this.swedishLegalTerms)) {
      if (terms.includes(term.toLowerCase())) {
        return category;
      }
    }
    return 'general';
  }
}