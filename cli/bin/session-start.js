import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { gitBashTmpPath, repairGitBashTmp, withSystemMessage } from './git-bash-tmp.js';
import { nodeVersionProblem } from './node-version.js';

function numericParts(version) {
  return [0, 1, 2].map((i) => parseInt(version.split('.')[i], 10) || 0);
}

export function isOlder(a, b) {
  const [left, right] = [numericParts(a), numericParts(b)];
  for (let i = 0; i < 3; i++) {
    if (left[i] !== right[i]) return left[i] < right[i];
  }
  return false;
}

export function migrationVersions(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory)
    .flatMap((name) => /^v(\d+\.\d+\.\d+)\.md$/.exec(name)?.[1] ?? [])
    .sort((a, b) => (isOlder(a, b) ? -1 : isOlder(b, a) ? 1 : 0));
}

function readJsonVersion(file) {
  if (!existsSync(file)) return '';
  const match = readFileSync(file, 'utf8').match(/"version"\s*:\s*"([^"]*)"/);
  return match ? match[1] : '';
}

// una migración más nueva que el kit cargado aún no se publica: no se ofrece
function latestMigration(directory, loaded) {
  return migrationVersions(directory).filter((version) => !loaded || !isOlder(loaded, version)).at(-1) ?? '';
}

function escapeForJson(text) {
  return text.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t');
}

const OFFER_ORDER = 'Antes de atender la primera petición, ofrece aplicarlas con una pregunta de sí o no; si la petición ya pide ponerse al día, invoca la skill `sdd-upgrade` sin preguntar. Con el «sí», invoca `sdd-upgrade` y, tras su informe, atiende la petición; con el «no», atiende la petición y no lo vuelvas a ofrecer en esta sesión. Sin ese «sí», no migres.';
const REQUIRED_ORDER = 'El kit cargado exige la forma 3.0.0 y el proyecto sigue en la 2.x: antes de atender ninguna petición, invoca la skill `sdd-upgrade` y migra; sin migrar, las skills no encuentran sus documentos. Con el «no» del usuario, no hagas el trabajo: dile que lo pida tras migrar.';
const UNATTENDED_REQUIRED_ORDER = 'El kit cargado exige la forma 3.0.0 y el proyecto sigue en la 2.x, con el perfil `unattended`: no hagas el trabajo; anota en tu mensaje final que el proyecto tiene que migrar a la 3.0.0 («actualízame al kit»).';
const UNATTENDED_ORDER = 'El perfil vigente es `unattended`: no ofrezcas ni migres; atiende la petición y anótalo en tu mensaje final.';

// desde esta versión las skills no leen la forma 2.x: migrar deja de ser una oferta
const MIGRATION_REQUIRED_FROM = '3.0.0';

function migrationOrder(wanted, latest, unattended) {
  const required = isOlder(wanted, MIGRATION_REQUIRED_FROM) && !isOlder(latest, MIGRATION_REQUIRED_FROM);
  if (required) return unattended ? UNATTENDED_REQUIRED_ORDER : REQUIRED_ORDER;
  return unattended ? UNATTENDED_ORDER : OFFER_ORDER;
}

// el perfil de sdd-kit.local.json, el de cada persona, manda sobre el del proyecto
function controlProfile(projectDir) {
  for (const name of ['sdd-kit.local.json', 'sdd-kit.json']) {
    const file = join(projectDir, '.docs', 'sdd', name);
    if (!existsSync(file)) continue;
    try {
      const profile = JSON.parse(readFileSync(file, 'utf8'))?.control?.profile;
      if (profile) return profile;
    } catch {
      continue;
    }
  }
  return '';
}

// un kit que ya trae la migración de la versión del proyecto sabe leerlo, aunque su plugin.json vaya detrás
function isKitOutdated(loaded, wanted, migrations) {
  return Boolean(loaded && wanted) && isOlder(loaded, wanted) && !migrations.includes(wanted);
}

const CLAUDE_UPDATE_ORDER = 'Actualiza con `claude plugin update sdd-kit@sdd-kit --scope project` y reinicia Claude Code: /reload-plugins no aplica una actualización de ámbito proyecto.';
const AGY_UPDATE_ORDER = 'Actualiza con `agy plugin install https://github.com/pikachumetal/sdd-kit/tree/main/dist` y abre una conversación nueva.';
const CODEX_UPDATE_ORDER = 'Actualiza con `codex plugin marketplace upgrade sdd-kit`, abre una sesión nueva y aprueba el hook con `/hooks`.';
const AGY_TELL_ORDER = 'Cuenta estos avisos al usuario en tu primera respuesta: en Antigravity solo los ves tú.';
const AGY_NOTHING = '{}\n';

function versionWarning(loaded, wanted) {
  return `AVISO sdd-kit: esta sesión carga el kit ${loaded} y el proyecto pide el ${wanted} (.docs/sdd/sdd-kit.json), así que las skills pueden ser las de una versión vieja.`;
}

// la marca citada con un backtick delante o dentro de un bloque vallado es documentación, no un hueco del template
const TEMPLATE_MARK = /(?<!`)<!-- sdd-template: pending/;
const FENCE_OPEN = /^ {0,3}(`{3,}(?=[^`]*$)|~{3,})/;
const FENCE_CLOSE = /^ {0,3}(`{3,}|~{3,})[ \t]*$/;

function markdownIn(projectDir, folder) {
  try {
    return readdirSync(join(projectDir, folder)).filter((name) => name.endsWith('.md')).sort().map((name) => `${folder}/${name}`);
  } catch {
    return [];
  }
}

function hasTemplateMark(text) {
  let fence = '';
  for (const line of text.replace(/^﻿/, '').split(/\r?\n/)) {
    if (fence) {
      const closer = FENCE_CLOSE.exec(line)?.[1];
      if (closer && closer[0] === fence[0] && closer.length >= fence.length) fence = '';
      continue;
    }
    fence = FENCE_OPEN.exec(line)?.[1] ?? '';
    if (!fence && TEMPLATE_MARK.test(line)) return true;
  }
  return false;
}

// un fichero que no se puede leer (un directorio con nombre de documento, sin permisos) no corta el arranque de la sesión
function readMarkdown(file) {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}

export function templatePendingFiles(projectDir) {
  const candidates = ['PRODUCT.md', 'ROADMAP.md', ...markdownIn(projectDir, '.docs/sdd'), ...markdownIn(projectDir, '.docs/sdd/steering')];
  return candidates.filter((path) => hasTemplateMark(readMarkdown(join(projectDir, path))));
}

export function templatePendingFile(projectDir) {
  return templatePendingFiles(projectDir)[0] ?? '';
}

function templateWarning(file, latest) {
  return `AVISO sdd-kit: el proyecto viene de un template sin inicializar (\`${file}\` lleva \`<!-- sdd-template: pending -->\`): entra primero por la skill \`sdd-init\`; las migraciones del kit, hasta la ${latest}, después.`;
}

function migrationWarning(wanted, latest) {
  if (!latest || !wanted || !isOlder(wanted, latest)) return [];
  return [`AVISO sdd-kit: el proyecto tiene aplicado el kit ${wanted} (.docs/sdd/sdd-kit.json) y el kit cargado trae migraciones hasta la ${latest}. Para aplicarlas, pide «actualízame al kit».`];
}

function migrationNotice(projectDir, wanted, latest) {
  const pending = migrationWarning(wanted, latest);
  if (pending.length === 0) return { warnings: [], order: [] };
  const template = templatePendingFile(projectDir);
  if (template) return { warnings: [templateWarning(template, latest)], order: [] };
  return { warnings: pending, order: [migrationOrder(wanted, latest, controlProfile(projectDir) === 'unattended')] };
}

function nodeWarning(nodeVersion) {
  const problem = nodeVersionProblem(nodeVersion);
  return problem ? [problem.replace(/^sdd /, 'sdd-kit ')] : [];
}

function sessionContext({ projectDir, pluginRoot, nodeVersion, updateOrder }) {
  if (!existsSync(join(projectDir, '.docs', 'sdd'))) return null;
  const loaded = readJsonVersion(join(pluginRoot, '.claude-plugin', 'plugin.json'));
  const wanted = readJsonVersion(join(projectDir, '.docs', 'sdd', 'sdd-kit.json'));
  const migrations = join(pluginRoot, 'skills', 'sdd-upgrade', 'references', 'migrations');
  const outdated = isKitOutdated(loaded, wanted, migrationVersions(migrations));
  const migration = migrationNotice(projectDir, wanted, latestMigration(migrations, loaded));
  return {
    warnings: [...(outdated ? [`${versionWarning(loaded, wanted)} ${updateOrder}`] : []), ...migration.warnings, ...nodeWarning(nodeVersion)],
    order: migration.order,
    skill: readFileSync(join(pluginRoot, 'skills', 'using-sdd', 'SKILL.md'), 'utf8').replace(/\n+$/, ''),
  };
}

export function sessionStartOutput(projectDir, pluginRoot, nodeVersion) {
  const session = sessionContext({ projectDir, pluginRoot, nodeVersion, updateOrder: CLAUDE_UPDATE_ORDER });
  if (!session) return '';
  const joined = session.warnings.join('\n\n');
  const context = [...session.warnings, ...session.order, session.skill].join('\n\n');
  const systemMessage = joined ? `  "systemMessage": "${escapeForJson(joined)}",\n` : '';
  return `{\n${systemMessage}  "hookSpecificOutput": {\n    "hookEventName": "SessionStart",\n    "additionalContext": "${escapeForJson(context)}"\n  }\n}\n`;
}

function cliText(pluginRoot) {
  const root = resolve(pluginRoot).split(sep).join('/');
  return `La CLI del kit se lanza con \`node "${root}/cli/bin/sdd.js" <verbo>\`: donde una skill escriba \`\${CLAUDE_PLUGIN_ROOT}\`, pon \`${root}\`.`;
}

function agyCliText(pluginRoot) {
  return `${cliText(pluginRoot)} Ejecútala siempre fuera del sandbox (\`BypassSandbox: true\`), desde el primer intento: dentro, \`node\` puede no arrancar.`;
}

const AGY_DISPATCH_TABLE = `| El kit dice | Tu modelo es Gemini | Cualquier otro modelo |
| --- | --- | --- |
| \`sdd-kit:effort-<nivel>\` o \`general-purpose\` | \`TypeName: self\` | \`TypeName: self\` |
| \`opus\` o \`fable\` | \`Model: inherit\` | \`Model: inherit\` |
| \`sonnet\` o \`haiku\` | \`Model: flash\` | \`Model: inherit\` |

El effort no se traduce: vale el de la sesión. Si el encargo lanza \`node\`, dile al subagente que lo ejecute fuera del sandbox (\`BypassSandbox: true\`).`;

const CODEX_DISPATCH_TABLE = `| El kit dice | En \`spawn_agent\` |
| --- | --- |
| \`sdd-kit:effort-<nivel>\` | sin tipo de agente, con \`reasoning_effort: <nivel>\` |
| \`general-purpose\` | sin tipo de agente |
| \`opus\`, \`sonnet\`, \`haiku\` o \`fable\` | sin modelo: hereda el de la sesión |`;

function dispatchText(tool, table) {
  return `Los despachos de subagentes de las skills y de los planes están escritos para Claude Code. Al escribir un plan, déjalos así, aunque la plantilla pida «effort: no disponible». Al lanzarlos en ${tool}, traduce cada uno con esta tabla; manda sobre lo que diga la skill, también si no encuentras el tipo de agente:\n\n${table}`;
}

export function agySessionStartOutput(projectDir, pluginRoot, nodeVersion) {
  const session = sessionContext({ projectDir, pluginRoot, nodeVersion, updateOrder: AGY_UPDATE_ORDER });
  if (!session) return AGY_NOTHING;
  const warnings = session.warnings.length > 0 ? [...session.warnings, AGY_TELL_ORDER] : [];
  const userMessage = [...warnings, ...session.order, agyCliText(pluginRoot), dispatchText('Antigravity', AGY_DISPATCH_TABLE), session.skill].join('\n\n');
  return `${JSON.stringify({ injectSteps: [{ userMessage }] })}\n`;
}

export function codexSessionStartOutput(projectDir, pluginRoot, nodeVersion) {
  const session = sessionContext({ projectDir, pluginRoot, nodeVersion, updateOrder: CODEX_UPDATE_ORDER });
  if (!session) return '';
  const systemMessage = session.warnings.join('\n\n');
  const additionalContext = [...session.warnings, ...session.order, cliText(pluginRoot), dispatchText('Codex', CODEX_DISPATCH_TABLE), session.skill].join('\n\n');
  return `${JSON.stringify({ ...(systemMessage && { systemMessage }), hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext } })}\n`;
}

function gitBashTmpNotice() {
  try {
    return repairGitBashTmp(gitBashTmpPath());
  } catch {
    return '';
  }
}

// esta ruta la leen las copias del hook del proyecto: cambiarla exige una migración
export function sessionMarkerPath(id, base = tmpdir()) {
  return join(base, `sdd-kit-sessions${process.getuid ? `-${process.getuid()}` : ''}`, id);
}

function writeMark(id, base) {
  if (typeof id !== 'string' || !/^[A-Za-z0-9-]+$/.test(id)) return;
  try {
    mkdirSync(dirname(sessionMarkerPath(id, base)), { recursive: true });
    writeFileSync(sessionMarkerPath(id, base), '');
  } catch {
    // sin marca, el hook del proyecto avisa de más: mejor que perder el arranque
  }
}

// la marca dice al hook del proyecto que el plugin cargó; devuelve el `source` de la sesión
export function markSession(stdin, base = tmpdir()) {
  try {
    const { session_id: id, source } = JSON.parse(stdin) ?? {};
    writeMark(id, base);
    return typeof source === 'string' ? source : '';
  } catch {
    return '';
  }
}

function hookInput(readInput) {
  try {
    return readInput();
  } catch {
    return '';
  }
}

export function runSessionStart(pluginRoot, readInput = () => readFileSync(0, 'utf8')) {
  if (markSession(hookInput(readInput)) === 'resume') return 0;
  const notice = gitBashTmpNotice();
  try {
    const projectDir = resolve(process.env.CLAUDE_PROJECT_DIR || process.cwd());
    const output = withSystemMessage(sessionStartOutput(projectDir, pluginRoot, process.versions.node), notice);
    process.stdout.write(Buffer.from(output, 'utf8'));
  } catch {
    // el hook nunca debe romper el arranque de la sesión
  }
  return 0;
}

function agyOutput(pluginRoot, readInput) {
  try {
    const cwd = JSON.parse(readInput())?.cwd;
    // agy lanza el hook en la raíz del plugin: un cwd vacío resolvería a ella, no al proyecto
    if (typeof cwd !== 'string' || !cwd) return AGY_NOTHING;
    return agySessionStartOutput(resolve(cwd), pluginRoot, process.versions.node);
  } catch {
    return AGY_NOTHING;
  }
}

export function runAgySessionStart(pluginRoot, readInput = () => readFileSync(0, 'utf8')) {
  process.stdout.write(Buffer.from(agyOutput(pluginRoot, readInput), 'utf8'));
  return 0;
}

function codexOutput(pluginRoot, readInput) {
  try {
    const { cwd, source } = JSON.parse(readInput()) ?? {};
    if (typeof cwd !== 'string' || !cwd || source === 'resume') return '';
    return codexSessionStartOutput(resolve(cwd), pluginRoot, process.versions.node);
  } catch {
    return '';
  }
}

export function runCodexSessionStart(pluginRoot, readInput = () => readFileSync(0, 'utf8')) {
  const output = codexOutput(pluginRoot, readInput);
  if (output) process.stdout.write(Buffer.from(output, 'utf8'));
  return 0;
}

const HARNESS_STARTS = new Map([
  ['agy', runAgySessionStart],
  ['codex', runCodexSessionStart],
]);

// a mano y no con parseArgs, que no existe en un Node anterior al 18.3 y cortaría el arranque
export function harnessOf(args) {
  const values = args.flatMap((arg, i) => {
    if (arg === '--harness') return [args[i + 1]];
    return arg.startsWith('--harness=') ? [arg.slice('--harness='.length)] : [];
  });
  const harness = values.pop();
  return HARNESS_STARTS.has(harness) ? harness : '';
}

export function sessionStartFor(harness) {
  return HARNESS_STARTS.get(harness) ?? runSessionStart;
}
