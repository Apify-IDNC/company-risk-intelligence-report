import type { EntityInput, EvidenceItem } from '../../types.js';
import { fetchJson } from '../../utils/http.js';

interface YouTubeResponse {
    items?: {
        id?: { videoId?: string };
        snippet?: {
            title?: string;
            publishedAt?: string;
            description?: string;
        };
    }[];
}

export async function searchYouTube(entity: EntityInput): Promise<EvidenceItem[]> {
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
        console.info('YOUTUBE_API_KEY not set; skipping YouTube search.');
        return [];
    }

    const query = encodeURIComponent(entity.name);
    const url =
        `https://www.googleapis.com/youtube/v3/search?` +
        `part=snippet&type=video&maxResults=10&q=${query}&key=${apiKey}`;
    const data = await fetchJson<YouTubeResponse>(url);
    const now = new Date().toISOString();
    return (data.items ?? []).map((item) => ({
        sourceType: 'social',
        title: item.snippet?.title ?? 'YouTube video',
        url: item.id?.videoId ? `https://www.youtube.com/watch?v=${item.id.videoId}` : url,
        publishedAt: item.snippet?.publishedAt,
        retrievedAt: now,
        snippet: item.snippet?.description?.slice(0, 200),
        country: entity.country ?? 'US',
        confidence: 0.35,
        tags: ['youtube'],
    }));
}
