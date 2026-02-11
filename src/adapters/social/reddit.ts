import type { EntityInput, EvidenceItem } from '../../types.js';
import { fetchJson } from '../../utils/http.js';

interface RedditResponse {
    data?: {
        children?: {
            data?: {
                title?: string;
                permalink?: string;
                created_utc?: number;
                selftext?: string;
            };
        }[];
    };
}

export async function searchReddit(entity: EntityInput): Promise<EvidenceItem[]> {
    const query = encodeURIComponent(`"${entity.name}"`);
    const url = `https://www.reddit.com/search.json?q=${query}&limit=15&sort=new`;
    const data = await fetchJson<RedditResponse>(url, {
        headers: { 'User-Agent': 'company-risk-intelligence-report/0.1' },
    });
    const now = new Date().toISOString();
    const posts = data.data?.children ?? [];
    return posts.map((post) => {
        const item = post.data ?? {};
        const created = item.created_utc ? new Date(item.created_utc * 1000).toISOString() : undefined;
        return {
            sourceType: 'social',
            title: item.title ?? 'Reddit post',
            url: item.permalink ? `https://www.reddit.com${item.permalink}` : url,
            publishedAt: created,
            retrievedAt: now,
            snippet: item.selftext ? item.selftext.slice(0, 200) : undefined,
            country: entity.country ?? 'US',
            confidence: 0.35,
            tags: ['reddit'],
        };
    });
}
