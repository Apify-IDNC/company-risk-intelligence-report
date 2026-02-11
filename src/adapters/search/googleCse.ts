import type { EntityInput, EvidenceItem } from '../../types.js';
import { fetchJson } from '../../utils/http.js';

interface GoogleCseResponse {
    items?: {
        title?: string;
        link?: string;
        snippet?: string;
    }[];
}

export async function searchGoogleCse(entity: EntityInput): Promise<EvidenceItem[]> {
    const apiKey = process.env.GOOGLE_CSE_API_KEY;
    const cx = process.env.GOOGLE_CSE_ID;
    if (!apiKey || !cx) {
        console.warn('Google CSE keys not set; skipping google search.');
        return [];
    }

    const query = encodeURIComponent(`"${entity.name}" sanctions lawsuit news`);
    const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cx}&q=${query}`;
    const data = await fetchJson<GoogleCseResponse>(url);
    const now = new Date().toISOString();
    return (data.items ?? []).map((item) => ({
        sourceType: 'news',
        title: item.title ?? 'Google result',
        url: item.link ?? url,
        retrievedAt: now,
        snippet: item.snippet,
        country: entity.country ?? 'US',
        confidence: 0.5,
        tags: ['google-cse'],
    }));
}
