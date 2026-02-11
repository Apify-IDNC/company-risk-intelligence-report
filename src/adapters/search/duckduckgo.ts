import type { EntityInput, EvidenceItem } from '../../types.js';
import { fetchText } from '../../utils/http.js';

const DDG_URL = 'https://duckduckgo.com/html/';

export async function searchDuckDuckGo(entity: EntityInput): Promise<EvidenceItem[]> {
    const query = encodeURIComponent(`"${entity.name}" adverse media OR sanctions OR lawsuit`);
    const url = `${DDG_URL}?q=${query}`;
    const html = await fetchText(url);
    const results = parseDuckDuckGo(html);
    const now = new Date().toISOString();
    return results.slice(0, 10).map((result) => ({
        sourceType: 'news',
        title: result.title,
        url: result.url,
        retrievedAt: now,
        snippet: result.snippet,
        country: entity.country ?? 'US',
        confidence: 0.4,
        tags: ['duckduckgo'],
    }));
}

function parseDuckDuckGo(html: string): { title: string; url: string; snippet?: string }[] {
    const results: { title: string; url: string; snippet?: string }[] = [];
    const linkRegex = /<a rel="nofollow" class="result__a" href="([^"]+)"[^>]*>(.*?)<\/a>/g;
    let match = linkRegex.exec(html);
    while (match) {
        const url = decodeHtml(match[1]);
        const title = decodeHtml(stripTags(match[2]));
        results.push({ title, url });
        match = linkRegex.exec(html);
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
