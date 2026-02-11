export type EntityType = 'company' | 'individual';

export interface EntityInput {
    name: string;
    type: EntityType;
    country?: string;
}

export interface IncludeSources {
    registry?: boolean;
    sanctions?: boolean;
    courts?: boolean;
    news?: boolean;
    social?: boolean;
}

export interface InputSchema {
    entityName?: string;
    entityType?: EntityType;
    country?: string;
    entities?: EntityInput[]; // Backward compatibility.
    searchEngine?: 'google' | 'bing' | 'duckduckgo';
    searchEngines?: ('google' | 'bing' | 'duckduckgo')[]; // Backward compatibility.
    maxEvidenceItemsPerSource?: number;
}

export type SourceType = 'registry' | 'sanctions' | 'courts' | 'news' | 'social';

export interface EvidenceItem {
    sourceType: SourceType;
    title: string;
    url: string;
    publishedAt?: string;
    retrievedAt: string;
    snippet?: string;
    country?: string;
    tags?: string[];
    confidence: number;
}

export interface PillarScores {
    registry: number;
    sanctions: number;
    courts: number;
    news: number;
    social: number;
}

export interface EntityReport {
    entity: EntityInput;
    riskScore: number;
    riskLevel: string;
    confidence: number;
    pillarScores: PillarScores;
    evidence: EvidenceItem[];
    insightSummary: string;
}

export interface RunOutput {
    runMetadata: {
        requestedAt: string;
        primaryCountry: string;
        searchEngines: string[];
    };
    reports: EntityReport[];
}
