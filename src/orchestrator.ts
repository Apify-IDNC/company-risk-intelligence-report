import { Actor, Dataset } from 'apify';
import pLimit from 'p-limit';

import { runAdapters } from './adapters/index.js';
import { generateSummary } from './ai/openrouter.js';
import { computePillarScores, computeRiskScore, confidenceFromEvidence,riskLevelFromScore } from './scoring.js';
import type {
    EntityInput,
    EntityReport,
    IncludeSources,
    InputSchema,
    RunOutput,
} from './types.js';

const DEFAULT_INCLUDE: IncludeSources = {
    registry: true,
    sanctions: true,
    courts: true,
    news: true,
    social: true,
};

export async function runOrchestrator(input: InputSchema): Promise<RunOutput> {
    const primaryCountry = 'US';
    const includeSources = { ...DEFAULT_INCLUDE };
    const searchEngines = input.searchEngines?.length ? input.searchEngines : [input.searchEngine ?? 'duckduckgo'];
    const maxEvidenceItemsPerSource = input.maxEvidenceItemsPerSource ?? 25;
    const entities = resolveEntities(input, primaryCountry);

    const limit = pLimit(3);
    const reports: EntityReport[] = [];

    const tasks = entities.map(async (entity) =>
        limit(async () => {
            const normalizedEntity: EntityInput = {
                ...entity,
                country: entity.country ?? primaryCountry,
            };

            const evidence = await runAdapters(normalizedEntity, includeSources, {
                primaryCountry,
                maxEvidenceItemsPerSource,
                searchEngines,
            });

            const pillarScores = computePillarScores(evidence);
            const riskScore = computeRiskScore(pillarScores);
            const riskLevel = riskLevelFromScore(riskScore);
            const confidence = confidenceFromEvidence(evidence);

            const report: EntityReport = {
                entity: normalizedEntity,
                riskScore,
                riskLevel,
                confidence,
                pillarScores,
                evidence,
                insightSummary: '',
            };

            report.insightSummary = await generateSummary(report);

            await Dataset.pushData({
                entityName: normalizedEntity.name,
                entityType: normalizedEntity.type,
                riskScore,
                riskLevel,
                primaryCountry,
                summary: report.insightSummary,
                sourcesCount: new Set(evidence.map((item) => item.sourceType)).size,
                evidenceCount: evidence.length,
                lastUpdated: new Date().toISOString(),
            });

            reports.push(report);
        }),
    );

    await Promise.all(tasks);

    const runOutput: RunOutput = {
        runMetadata: {
            requestedAt: new Date().toISOString(),
            primaryCountry,
            searchEngines,
        },
        reports,
    };

    await Actor.setValue('OUTPUT', runOutput);
    return runOutput;
}

function resolveEntities(input: InputSchema, primaryCountry: string): EntityInput[] {
    const fromArray = (input.entities ?? [])
        .filter((entity) => Boolean(entity?.name?.trim()))
        .map((entity) => ({
            name: entity.name.trim(),
            type: entity.type ?? 'company',
            country: entity.country ?? primaryCountry,
        }));

    if (fromArray.length) return fromArray;

    const name = input.entityName?.trim();
    if (!name) return [];

    return [
        {
            name,
            type: input.entityType ?? 'company',
            country: input.country ?? primaryCountry,
        },
    ];
}
