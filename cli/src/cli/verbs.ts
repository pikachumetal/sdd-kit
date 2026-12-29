import type { ParseArgsOptionsConfig } from 'node:util';
import { capabilityCheckVerb, capabilityDriftVerb, capabilityIndexVerb, capabilityMergeVerb } from '../capabilities/verbs.ts';
import { decisionCheckVerb, decisionIndexVerb } from '../decisions/verbs.ts';
import { idClaimVerb, idNextVerb } from '../ids/verbs.ts';
import { estimationLogVerb, estimationReportVerb } from '../estimation/verbs.ts';
import { initVerb } from '../init/verbs.ts';
import { upgradeVerb } from '../upgrade/verbs.ts';
import { roadmapCausesVerb, roadmapCheckVerb, roadmapPublishVerb, roadmapSortVerb } from '../roadmap/verbs.ts';
import { mergeVerb } from '../merge/verbs.ts';
import { watchCommandVerb, watchSubagentVerb } from '../watch/verbs.ts';
import { sessionTokensVerb } from '../session/verbs.ts';
import { hookRulingGuardVerb, hookSessionEndVerb, hookSessionStartVerb } from '../hook/verbs.ts';
import { ledgerRulingVerb, ledgerRulingsVerb, reviewPackageVerb, taskBriefVerb, taskDoneVerb, taskStartVerb, workspaceVerb } from '../tasks/verbs.ts';
import { lockRunVerb } from '../lock/verbs.ts';
import { reviewCommentsVerb } from '../comments/verbs.ts';
import { reviewBriefVerb } from '../review/verbs.ts';
import { specMeasuredVerb, specProvenVerb, specRetiredVerb, specSizeVerb, specWordsVerb } from '../spec/verbs.ts';
import { planSizeVerb } from '../plan/verbs.ts';
import { anchorWordsVerb } from '../anchors/verbs.ts';
import type { Io } from './io.ts';

export type VerbArgs = { values: Record<string, unknown>; positionals: string[]; hasSeparator?: boolean };

export interface Verb {
  noun: string;
  verb?: string;
  summary: string;
  usage?: string;
  options: ParseArgsOptionsConfig;
  positionals?: string[];
  run(args: VerbArgs, io: Io): Promise<number>;
}

export const VERBS: Verb[] = [capabilityIndexVerb, capabilityCheckVerb, capabilityMergeVerb, capabilityDriftVerb, decisionCheckVerb, decisionIndexVerb, roadmapCheckVerb, roadmapSortVerb, roadmapPublishVerb, roadmapCausesVerb, idNextVerb, idClaimVerb, estimationLogVerb, estimationReportVerb, initVerb, upgradeVerb, mergeVerb, sessionTokensVerb, watchSubagentVerb, watchCommandVerb, hookSessionStartVerb, hookSessionEndVerb, hookRulingGuardVerb, workspaceVerb, taskStartVerb, taskDoneVerb, taskBriefVerb, reviewPackageVerb, reviewCommentsVerb, reviewBriefVerb, ledgerRulingsVerb, ledgerRulingVerb, lockRunVerb, specRetiredVerb, specWordsVerb, specMeasuredVerb, specSizeVerb, specProvenVerb, planSizeVerb, anchorWordsVerb];
