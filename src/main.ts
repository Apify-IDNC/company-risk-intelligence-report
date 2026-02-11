import { resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';

import { Actor } from 'apify';
import * as dotenv from 'dotenv';

import { runOrchestrator } from './orchestrator.js';
import type { InputSchema } from './types.js';

dotenv.config();
dotenv.config({ path: resolve(process.cwd(), '../.env') });

await Actor.init();

Actor.on('aborting', async () => {
    await setTimeout(1000);
    await Actor.exit();
});

const input = (await Actor.getInput<InputSchema>()) ?? ({} as InputSchema);
const hasEntityArray = Boolean(input.entities?.length);
const hasSingleEntity = Boolean(input.entityName?.trim());
if (!hasEntityArray && !hasSingleEntity) {
    console.warn('No entities provided. Exiting without work.');
    await Actor.exit();
} else {
    await runOrchestrator(input);
    await Actor.exit();
}
