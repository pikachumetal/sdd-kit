import { kitEvents } from '../../../../cli/src/session/phases.ts';
import { phaseCost } from '../../../../cli/src/session/phase-cost.ts';
import { readSession, sessionFiles } from '../../../../cli/src/session/session.ts';
import { defaultProjectsRoots, transcriptFolders } from '../../../../cli/src/session/transcripts.ts';
import { readPrices } from '../../../../cli/src/session/cost.ts';
import { REPO, SAMPLE, branchHistory, measureFeature, sampleFeature } from './phases-0383.mjs';

const RESEARCH_NAMES = { spec: 'spec', plan: 'plan', implementacion: 'implementación', revision: 'revisión', cierre: 'cierre' };
const cents = (usd) => Math.round(usd * 100);

function newCost(id, prices) {
  const feature = sampleFeature(id);
  const folders = transcriptFolders(feature.worktree, defaultProjectsRoots());
  const selector = { branch: feature.branch };
  const events = kitEvents(readSession(folders, selector).timelines, branchHistory(feature.branch).commits);
  return phaseCost(sessionFiles(folders, selector), selector, { events, prices });
}

function differences(phases, research) {
  return phases.flatMap((phase) => {
    const old = research[RESEARCH_NAMES[phase.name]];
    const found = [];
    if ((phase.threadTokens ?? 0) !== old.thread) found.push(`${phase.name}: hilo ${phase.threadTokens} ≠ ${old.thread}`);
    if ((phase.subagentTokens ?? 0) !== old.agents) found.push(`${phase.name}: subagentes ${phase.subagentTokens} ≠ ${old.agents}`);
    if (!phase.measured) {
      if (old.usd !== 0) found.push(`${phase.name}: sin medir ≠ ${old.usd.toFixed(2)} $`);
    } else if (phase.usd === null) found.push(`${phase.name}: sin precio`);
    else if (cents(phase.usd) !== cents(old.usd)) found.push(`${phase.name}: ${phase.usd.toFixed(2)} $ ≠ ${old.usd.toFixed(2)} $`);
    return found;
  });
}

function main() {
  const prices = readPrices(REPO);
  const results = SAMPLE.map((id) => {
    const cost = newCost(id, prices);
    const found = cost.measured ? differences(cost.phases, measureFeature(id, prices).phases) : [`no medido: ${cost.reason}`];
    console.log(`${id}: ${found.length === 0 ? 'igual' : found.join('; ')}`);
    return found;
  });
  const tokens = results.filter((found) => !found.some((line) => / (hilo|subagentes) /.test(line) || line.startsWith('no medido'))).length;
  const dollars = results.filter((found) => found.length === 0).length;
  console.log(`features: ${SAMPLE.length} · tokens iguales: ${tokens} · dólares al céntimo: ${dollars}`);
  if (dollars !== SAMPLE.length) process.exit(1);
}

main();
