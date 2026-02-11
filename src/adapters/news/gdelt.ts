import type { EntityInput, EvidenceItem } from '../../types.js';
import { fetchJson } from '../../utils/http.js';

interface GdeltResponse {
    articles?: {
        title?: string;
        url?: string;
        seendate?: string;
        sourcecountry?: string;
        socialimage?: string;
        language?: string;
    }[];
}

const GDELT_MIN_INTERVAL_MS = 5500;
let lastGdeltRequestAt = 0;

export async function searchGdelt(entity: EntityInput): Promise<EvidenceItem[]> {
    await throttleGdelt();
    const query = encodeURIComponent(`"${entity.name}"`);
    const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${query}&format=json&maxrecords=25&sort=DateDesc`;
    const data = await fetchGdeltWithOneRetry(url);
    const articles = data.articles ?? [];
    return articles.map((article) => ({
        sourceType: 'news',
        title: article.title ?? 'News mention',
        url: article.url ?? url,
        publishedAt: article.seendate,
        retrievedAt: new Date().toISOString(),
        snippet: article.socialimage ?? undefined,
        country: article.sourcecountry ?? entity.country ?? 'US',
        tags: article.language ? [article.language] : undefined,
        confidence: 0.55,
    }));
}

async function fetchGdeltWithOneRetry(url: string): Promise<GdeltResponse> {
    try {
        return await fetchJson<GdeltResponse>(url, { retries: 0 });
    } catch (error) {
        if (String(error).includes('429')) {
            await delay(GDELT_MIN_INTERVAL_MS);
            return fetchJson<GdeltResponse>(url, { retries: 0 });
        }
        throw error;
    }
}

async function throttleGdelt(): Promise<void> {
    const elapsed = Date.now() - lastGdeltRequestAt;
    if (elapsed < GDELT_MIN_INTERVAL_MS) {
        await delay(GDELT_MIN_INTERVAL_MS - elapsed);
    }
    lastGdeltRequestAt = Date.now();
}

async function delay(ms: number): Promise<void> {
    await new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
}
