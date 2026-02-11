import type { EntityReport } from '../types.js';

const DEFAULT_MODEL = 'openai/gpt-4o-mini';
const DEFAULT_MAX_OUTPUT_TOKENS = 220;

interface OpenRouterResponse {
    choices?: { message?: { content?: string } }[];
}

export async function generateSummary(report: EntityReport): Promise<string> {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
        throw new Error('OPENROUTER_API_KEY is required because AI summary is always enabled.');
    }

    const model = process.env.OPENROUTER_MODEL ?? DEFAULT_MODEL;
    const maxOutputTokens = resolveMaxOutputTokens();
    const prompt = buildPrompt(report);

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://apify.com',
            'X-Title': 'Company Risk Intelligence Report',
        },
        body: JSON.stringify({
            model,
            messages: [
                {
                    role: 'system',
                    content: 'You are a compliance analyst summarizing risk evidence. Be factual and concise.',
                },
                {
                    role: 'user',
                    content: prompt,
                },
            ],
            temperature: 0.2,
            max_tokens: maxOutputTokens,
        }),
    });

    if (!response.ok) {
        const body = await response.text();
        throw new Error(`OpenRouter request failed (${response.status}): ${body.slice(0, 200)}`);
    }

    const payload = (await response.json()) as OpenRouterResponse;
    const content = payload.choices?.[0]?.message?.content?.trim();
    if (!content) {
        throw new Error('OpenRouter response did not include summary content.');
    }
    return content;
}

function buildPrompt(report: EntityReport): string {
    const evidenceSample = report.evidence
        .slice(0, 8)
        .map((item) => `- [${item.sourceType}] ${item.title} (${item.url})`)
        .join('\n');

    return [
        `Entity: ${report.entity.name} (${report.entity.type})`,
        `Risk score: ${report.riskScore} (${report.riskLevel})`,
        `Pillar scores: registry=${report.pillarScores.registry}, sanctions=${report.pillarScores.sanctions}, courts=${report.pillarScores.courts}, news=${report.pillarScores.news}, social=${report.pillarScores.social}`,
        'Provide 2-4 sentences. Focus on the strongest evidence and call out any sanctions/court hits.',
        'Evidence sample:',
        evidenceSample || '- No evidence found.',
    ].join('\n');
}

function resolveMaxOutputTokens(): number {
    const raw = process.env.OPENROUTER_MAX_TOKENS;
    if (!raw) return DEFAULT_MAX_OUTPUT_TOKENS;

    const parsed = Number.parseInt(raw, 10);
    if (!Number.isFinite(parsed) || parsed <= 0) {
        return DEFAULT_MAX_OUTPUT_TOKENS;
    }

    return Math.min(parsed, 600);
}
