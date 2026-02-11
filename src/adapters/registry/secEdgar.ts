import type { EntityInput, EvidenceItem } from '../../types.js';
import { fetchText } from '../../utils/http.js';
import { isLikelyMatch, nameSimilarity } from '../../utils/match.js';

const SEC_ATOM_BASE = 'https://www.sec.gov/cgi-bin/browse-edgar';

export async function searchSecEdgar(entity: EntityInput): Promise<EvidenceItem[]> {
    if (entity.type !== 'company') return [];
    const query = encodeURIComponent(entity.name);
    const url = `${SEC_ATOM_BASE}?company=${query}&count=10&output=atom`;
    const xml = await fetchText(url, {
        headers: {
            'User-Agent': 'company-risk-intelligence-report/0.1 (contact: support@apify.com)',
        },
    });

    const entries = parseAtomEntries(xml)
        .filter((entry) => isLikelyMatch(entity.name, entry.title))
        .slice(0, 5);

    return entries.map((entry) => ({
        sourceType: 'registry',
        title: entry.title,
        url: entry.link,
        publishedAt: entry.updated,
        retrievedAt: new Date().toISOString(),
        snippet: entry.summary,
        country: entity.country ?? 'US',
        confidence: Math.max(0.6, nameSimilarity(entity.name, entry.title)),
    }));
}

interface AtomEntry {
    title: string;
    link: string;
    updated?: string;
    summary?: string;
}

function parseAtomEntries(xml: string): AtomEntry[] {
    const entries: AtomEntry[] = [];
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
    let match = entryRegex.exec(xml);
    while (match) {
        const chunk = match[1];
        const title = extractTag(chunk, 'title');
        const updated = extractTag(chunk, 'updated');
        const summary = extractTag(chunk, 'summary');
        const linkMatch = /<link[^>]*href="([^"]+)"[^>]*>/i.exec(chunk);
        if (!title || !linkMatch) continue;
        entries.push({
            title: decodeXml(title),
            link: linkMatch[1],
            updated: updated ? decodeXml(updated) : undefined,
            summary: summary ? decodeXml(summary) : undefined,
        });
        match = entryRegex.exec(xml);
    }
    return entries;
}

function extractTag(xml: string, tag: string): string | undefined {
    const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
    const match = regex.exec(xml);
    return match?.[1]?.trim();
}

function decodeXml(value: string): string {
    return value
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
}
