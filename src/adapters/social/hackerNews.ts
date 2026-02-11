import type { EntityInput, EvidenceItem } from '../../types.js';
import { fetchJson } from '../../utils/http.js';

interface HnResponse {
    hits?: {
        title?: string;
        url?: string;
        created_at?: string;
        objectID?: string;
    }[];
}

export async function searchHackerNews(entity: EntityInput): Promise<EvidenceItem[]> {
    const query = encodeURIComponent(entity.name);
    const url = `https://hn.algolia.com/api/v1/search?query=${query}&tags=story`;
    const data = await fetchJson<HnResponse>(url);
    const now = new Date().toISOString();
    return (data.hits ?? []).slice(0, 10).map((item) => ({
        sourceType: 'social',
        title: item.title ?? 'Hacker News story',
        url: item.url ?? `https://news.ycombinator.com/item?id=${item.objectID}`,
        publishedAt: item.created_at,
        retrievedAt: now,
        country: entity.country ?? 'US',
        confidence: 0.4,
        tags: ['hackernews'],
    }));
}
