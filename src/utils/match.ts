import { jaccardSimilarity, normalizeName,tokenize } from './normalize.js';

export function nameSimilarity(a: string, b: string): number {
    const aTokens = tokenize(a);
    const bTokens = tokenize(b);
    return jaccardSimilarity(aTokens, bTokens);
}

export function isLikelyMatch(query: string, candidate: string, threshold = 0.72): boolean {
    if (!query || !candidate) return false;
    const normalizedQuery = normalizeName(query);
    const normalizedCandidate = normalizeName(candidate);
    if (!normalizedQuery || !normalizedCandidate) return false;
    if (normalizedCandidate.includes(normalizedQuery)) return true;
    if (normalizedQuery.includes(normalizedCandidate)) return true;
    return nameSimilarity(normalizedQuery, normalizedCandidate) >= threshold;
}
