import type { EntityInput, EvidenceItem } from '../../types.js';
import { fetchText } from '../../utils/http.js';

const BING_URL = 'https://www.bing.com/search';

export async function searchBing(entity: EntityInput): Promise<EvidenceItem[]> {
    const query = encodeURIComponent(`"${entity.name}" sanctions lawsuit news`);
    const url = `${BING_URL}?q=${query}`;
    const html = await fetchText(url);
    const results = parseBing(html);
    const now = new Date().toISOString();
    return results.slice(0, 10).map((result) => ({
        sourceType: 'news',
        title: result.title,
        url: result.url,
        retrievedAt: now,
        snippet: result.snippet,
        country: entity.country ?? 'US',
        confidence: 0.4,
        tags: ['bing'],
    }));
}

function parseBing(html: string): { title: string; url: string; snippet?: string }[] {
    const results: { title: string; url: string; snippet?: string }[] = [];
    const itemRegex = /<li class="b_algo"[\s\S]*?<h2><a href="([^"]+)"[^>]*>(.*?)<\/a><\/h2>[\s\S]*?<p>(.*?)<\/p>/g;
    let match = itemRegex.exec(html);
    while (match) {
        const url = decodeHtml(match[1]);
        const title = decodeHtml(stripTags(match[2]));
        const snippet = decodeHtml(stripTags(match[3]));
        results.push({ title, url, snippet });
        match = itemRegex.exec(html);
    }
    return results;
}

function stripTags(input: string): string {
    return input.replace(/<[^>]*>/g, '').trim();
}

function decodeHtml(value: string): string {
    return value
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
}
