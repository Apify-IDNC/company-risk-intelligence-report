import type { EntityInput, EvidenceItem } from '../../types.js';
import { fetchText } from '../../utils/http.js';
import { isLikelyMatch, nameSimilarity } from '../../utils/match.js';

const OFAC_SDN_URL = 'https://www.treasury.gov/ofac/downloads/sdn.csv';
let ofacCache: OfacEntry[] | null = null;

interface OfacEntry {
    name: string;
    type: string;
    remarks?: string;
}

export async function searchOfac(entity: EntityInput): Promise<EvidenceItem[]> {
    const list = await loadOfac();
    const matches = list.filter((entry) => isLikelyMatch(entity.name, entry.name));

    return matches.slice(0, 5).map((entry) => ({
        sourceType: 'sanctions',
        title: `OFAC SDN: ${entry.name}`,
        url: 'https://www.treasury.gov/ofac/downloads/sdn.csv',
        retrievedAt: new Date().toISOString(),
        snippet: entry.remarks,
        country: entity.country ?? 'US',
        tags: [entry.type],
        confidence: Math.max(0.7, nameSimilarity(entity.name, entry.name)),
    }));
}

async function loadOfac(): Promise<OfacEntry[]> {
    if (ofacCache) return ofacCache;
    // eslint-disable-next-line import/extensions
    const { parse } = await import('csv-parse/sync');
    const csv = await fetchText(OFAC_SDN_URL);
    const records = parse(csv, { relax_quotes: true, relax_column_count: true });
    ofacCache = records
        .map((row: string[]) => ({
            name: row[1],
            type: row[2],
            remarks: row[11],
        }))
        .filter((entry: OfacEntry) => Boolean(entry.name));
    return ofacCache ?? [];
}
