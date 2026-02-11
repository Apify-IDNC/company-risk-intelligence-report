import type { EntityInput, EvidenceItem, IncludeSources, SourceType } from '../types.js';
import { searchCourtListener } from './courts/courtListener.js';
import { searchGdelt } from './news/gdelt.js';
import { searchSecEdgar } from './registry/secEdgar.js';
import { searchOfac } from './sanctions/ofac.js';
import { searchBing } from './search/bing.js';
import { searchDuckDuckGo } from './search/duckduckgo.js';
import { searchGoogleCse } from './search/googleCse.js';
import { searchHackerNews } from './social/hackerNews.js';
import { searchReddit } from './social/reddit.js';
import { searchYouTube } from './social/youtube.js';

export interface AdapterContext {
    primaryCountry: string;
    maxEvidenceItemsPerSource: number;
    searchEngines: ('google' | 'bing' | 'duckduckgo')[];
}

export async function runAdapters(
    entity: EntityInput,
    includeSources: IncludeSources,
    context: AdapterContext,
): Promise<EvidenceItem[]> {
    const evidence: EvidenceItem[] = [];

    const pushEvidence = (items: EvidenceItem[]) => {
        evidence.push(...items.slice(0, context.maxEvidenceItemsPerSource));
    };

    if (includeSources.registry !== false) {
        pushEvidence(await safeCall('registry', async () => searchSecEdgar(entity)));
    }

    if (includeSources.sanctions !== false) {
        pushEvidence(await safeCall('sanctions', async () => searchOfac(entity)));
    }

    if (includeSources.courts !== false) {
        pushEvidence(await safeCall('courts', async () => searchCourtListener(entity)));
    }

    if (includeSources.news !== false) {
        const newsEvidence = await safeCall('news', async () => searchGdelt(entity));
        pushEvidence(newsEvidence);

        const searchEvidence = await searchEngines(entity, context);
        pushEvidence(searchEvidence.map((item) => ({ ...item, sourceType: 'news' as SourceType, tags: ['search'] })));
    }

    if (includeSources.social !== false) {
        pushEvidence(await safeCall('social', async () => searchReddit(entity)));
        pushEvidence(await safeCall('social', async () => searchHackerNews(entity)));
        pushEvidence(await safeCall('social', async () => searchYouTube(entity)));
    }

    return evidence;
}

async function searchEngines(entity: EntityInput, context: AdapterContext): Promise<EvidenceItem[]> {
    const engines = context.searchEngines ?? [];
    const all: EvidenceItem[] = [];
    for (const engine of engines) {
        if (engine === 'duckduckgo') {
            all.push(...(await safeCall('duckduckgo', async () => searchDuckDuckGo(entity))));
        }
        if (engine === 'bing') {
            all.push(...(await safeCall('bing', async () => searchBing(entity))));
        }
        if (engine === 'google') {
            all.push(...(await safeCall('google', async () => searchGoogleCse(entity))));
        }
    }
    return all;
}

async function safeCall(label: string, fn: () => Promise<EvidenceItem[]>): Promise<EvidenceItem[]> {
    try {
        return await fn();
    } catch (error) {
        console.warn(`Adapter ${label} failed`, error);
        return [];
    }
}
