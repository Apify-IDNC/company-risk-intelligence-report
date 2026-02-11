export function normalizeName(input: string): string {
    return input
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export function tokenize(input: string): string[] {
    const normalized = normalizeName(input);
    return normalized.length ? normalized.split(' ') : [];
}

export function jaccardSimilarity(aTokens: string[], bTokens: string[]): number {
    if (!aTokens.length || !bTokens.length) return 0;
    const a = new Set(aTokens);
    const b = new Set(bTokens);
    let intersection = 0;
    for (const token of a) {
        if (b.has(token)) intersection += 1;
    }
    const union = a.size + b.size - intersection;
    return union === 0 ? 0 : intersection / union;
}
