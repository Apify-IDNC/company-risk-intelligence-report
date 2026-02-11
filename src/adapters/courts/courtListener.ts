import type { EntityInput, EvidenceItem } from '../../types.js';
import { fetchJson } from '../../utils/http.js';
import { nameSimilarity } from '../../utils/match.js';

interface CourtListenerResponse {
    results?: {
        caseName?: string;
        absolute_url?: string;
        dateFiled?: string;
        docketNumber?: string;
        snippet?: string;
    }[];
}

export async function searchCourtListener(entity: EntityInput): Promise<EvidenceItem[]> {
    const token = process.env.COURTLISTENER_API_TOKEN;
    if (!token) {
        console.info('COURTLISTENER_API_TOKEN not set; skipping court source.');
        return [];
    }
    const url = `https://www.courtlistener.com/api/rest/v3/search/?q=${encodeURIComponent(entity.name)}&type=docket&order_by=dateFiled`;
    const data = await fetchJson<CourtListenerResponse>(url, {
        headers: { Authorization: `Token ${token}` },
    });

    const results = data.results ?? [];
    return results.slice(0, 10).map((item) => ({
        sourceType: 'courts',
        title: item.caseName ?? 'Court filing',
        url: item.absolute_url ? `https://www.courtlistener.com${item.absolute_url}` : url,
        publishedAt: item.dateFiled,
        retrievedAt: new Date().toISOString(),
        snippet: item.snippet,
        country: entity.country ?? 'US',
        confidence: nameSimilarity(entity.name, item.caseName ?? ''),
    }));
}
