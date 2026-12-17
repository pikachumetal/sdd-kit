export type HoleKey =
  | 'constraints'
  | 'package'
  | 'worktree'
  | 'sha'
  | 'reviewFocus'
  | 'specPath'
  | 'planPath'
  | 'researchPath'
  | 'decisions'
  | 'capabilities'
  | 'ledger'
  | 'e2e'
  | 'comments'
  | 'architecturePath'
  | 'architectureLine';

export const HOLES: Record<string, HoleKey> = {
  "<literal copy of the «De código» block of plan.md's Restricciones globales, the code quality article included; in lite mode, without a plan: the constitution's code quality article, literal>":
    'constraints',
  '<path of the package the recipe prints>': 'package',
  '<REVIEW_DIR>': 'worktree',
  '<sha>': 'sha',
  "<literal copy of the plan's `## Review Focus` section: all its lines, whole>": 'reviewFocus',
  '<ruta de spec.md>': 'specPath',
  '<ruta de plan.md>': 'planPath',
  '<ruta de research.md de un spike, o «no es un spike»>': 'researchPath',
  '<líneas que imprime sdd decision index --files con los ficheros del diff, o «ninguna»>': 'decisions',
  '<salida de sdd capability index --path .docs/sdd>': 'capabilities',
  '<ruta del ledger del plan, o «sin ledger»>': 'ledger',
  '<«Flujos core» (o «Camino crítico», si lo declara), «Retries» y «Timeouts» de operations.md §Testing, literales, o «sin E2E declarados»>': 'e2e',
  '<la salida de `sdd review comments`, literal>': 'comments',
  '<ruta de architecture.md, o «no existe»>': 'architecturePath',
  '<la línea Eje Arquitectura del plan, o el ruling con el que el ejecutor subió el eje>': 'architectureLine',
};

export const REVIEWER_TEXT = ['<…>', '<la decisión>', '<lo que la regla deja fuera>', '<motivo>', '<número>', '<Name>'];

export const RE_REVIEW_HOLES = ['[BRIEF_FILE]', '[FINDINGS]', '[REPORT_FILE]', '[FIX_BASE_SHA]', '[HEAD_SHA]', '[DIFF_FILE]'];

export const AXES = {
  spec: 'sdd-kit:effort-high + opus',
  code: 'sdd-kit:effort-high + sonnet',
  architecture: 'sdd-kit:effort-high + opus',
  're-review': 'sdd-kit:effort-high + opus',
} as const;

export type Axis = keyof typeof AXES;
