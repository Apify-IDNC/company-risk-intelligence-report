import type { EvidenceItem, PillarScores, SourceType } from './types.js';

function clampScore(value: number): number {
    return Math.max(0, Math.min(100, value));
}

function scoreForSource(sourceType: SourceType, evidence: EvidenceItem[]): number {
    const count = evidence.length;
    if (sourceType === 'sanctions') {
        return count > 0 ? 95 : 5;
    }
    if (sourceType === 'courts') {
        if (count === 0) return 10;
        if (count < 3) return 45;
        return 70;
    }
    if (sourceType === 'news') {
        if (count === 0) return 8;
        if (count < 5) return 30;
        return 55;
    }
    if (sourceType === 'social') {
        if (count === 0) return 8;
        if (count < 5) return 25;
        return 45;
    }
    if (sourceType === 'registry') {
        return count > 0 ? 15 : 40;
    }
    return 0;
}

export function computePillarScores(evidence: EvidenceItem[]): PillarScores {
    const bySource = (sourceType: SourceType) => evidence.filter((item) => item.sourceType === sourceType);
    return {
        registry: scoreForSource('registry', bySource('registry')),
        sanctions: scoreForSource('sanctions', bySource('sanctions')),
        courts: scoreForSource('courts', bySource('courts')),
        news: scoreForSource('news', bySource('news')),
        social: scoreForSource('social', bySource('social')),
    };
}

export function computeRiskScore(pillars: PillarScores): number {
    const weights: Record<keyof PillarScores, number> = {
        registry: 0.1,
        sanctions: 0.35,
        courts: 0.2,
        news: 0.2,
        social: 0.15,
    };
    const weighted =
        pillars.registry * weights.registry +
        pillars.sanctions * weights.sanctions +
        pillars.courts * weights.courts +
        pillars.news * weights.news +
        pillars.social * weights.social;
    return clampScore(Number(weighted.toFixed(1)));
}

export function riskLevelFromScore(score: number): string {
    if (score >= 80) return 'high';
    if (score >= 50) return 'medium';
    if (score >= 25) return 'low';
    return 'minimal';
}

export function confidenceFromEvidence(evidence: EvidenceItem[]): number {
    if (!evidence.length) return 0.2;
    const avg = evidence.reduce((sum, item) => sum + item.confidence, 0) / evidence.length;
    return Math.max(0.3, Math.min(0.95, Number(avg.toFixed(2))));
}
