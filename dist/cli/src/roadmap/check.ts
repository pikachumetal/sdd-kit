import { existsSync } from 'node:fs';
import { readLines, readText } from '../cli/files.ts';
import { basename, dirname, join, resolve } from 'node:path';
import { resolveDocument, shadowWarning } from '../cli/layout.ts';
import { debtPath, debtProblems, debtWarnings } from './debt.ts';
import { releaseDates } from './changelog.ts';
import { nowNextLaterProblems } from './now-next-later.ts';
import { lineAt, parseSections, tableBlocks } from './parse.ts';
import { closedReleases, cutCommit, publishedProblem, releasedPatchProblems, settledRowProblems } from './releases.ts';
import { closedTitleProblems, proseProblems, sectionSetProblems, subsectionProblems } from './structure.ts';
import { openRows, stateProblem, tableBlockProblems, tableHeaderProblems } from './tables.ts';
import { duplicateIdWarnings } from './duplicates.ts';
import { idsMode } from '../ids/scan.ts';
import { staleWarnings } from './stale.ts';
import { roadmapWarnings } from './warnings.ts';
import { nowNextOverlapRows, overlapWarnings, twoPointOverlapRows } from './overlap.ts';

export interface RoadmapResult {
  errors: string[];
  warnings: string[];
  lines: string[];
  code: number;
}

function roadmapProblems(lines: string[], roadmapDir: string): string[] {
  const sections = parseSections(lines);
  const blocks = tableBlocks(lines, sections);
  const releases = closedReleases(lines, sections);
  const rows = openRows(lines, blocks);
  const last = releases[0];
  const cut = cutCommit(roadmapDir, last);
  return [
    ...(/^# Roadmap\b/i.test(lineAt(lines, 0)) ? [] : ['línea 1: no empieza por «# Roadmap»']),
    ...sectionSetProblems(sections),
    ...subsectionProblems(lines, sections),
    ...closedTitleProblems(lines, sections),
    ...proseProblems(lines, sections),
    ...blocks.flatMap((block) => [...tableBlockProblems(lines, block), ...tableHeaderProblems(lines, block)]),
    ...rows.flatMap(stateProblem),
    ...settledRowProblems(lines, sections, last, cut),
    ...releasedPatchProblems(lines, sections, last, cut),
    ...rows.flatMap((row) => publishedProblem(row, releases)),
  ];
}

interface Report {
  errors: string[];
  warnings: string[];
}

function prefixed(file: string, messages: string[]): string[] {
  return messages.map((message) => `${basename(file)}: ${message}`);
}

function changelogText(sddPath: string): string {
  const { file } = resolveDocument(sddPath, 'changelog');
  return file === null ? '' : readText(file);
}

function twoPointRoadmapReport(lines: string[], file: string): Report {
  const blocks = tableBlocks(lines, parseSections(lines));
  return {
    errors: prefixed(file, roadmapProblems(lines, dirname(file))),
    warnings: prefixed(file, [
      ...roadmapWarnings(lines, blocks).map((warning) => `aviso: ${warning}`),
      ...duplicateIdWarnings(lines),
      ...overlapWarnings(twoPointOverlapRows(lines, blocks)),
    ]),
  };
}

function roadmapReport(sddPath: string, changelog: string, today: Date): Report | null {
  const { file, shadowed } = resolveDocument(sddPath, 'roadmap');
  if (file === null) return null;
  const lines = readLines(file);
  const shadow = shadowed === null ? [] : prefixed(file, [shadowWarning(sddPath, shadowed)]);
  if (basename(file) !== 'ROADMAP.md') {
    const report = twoPointRoadmapReport(lines, file);
    return { errors: report.errors, warnings: [...shadow, ...report.warnings] };
  }
  const root = resolve(sddPath, '..', '..');
  const warnings = [...nowNextLaterWarnings(lines), ...staleWarnings(lines, root, today)];
  return { errors: prefixed(file, nowNextLaterProblems(lines, changelog, idsMode(root))), warnings: [...shadow, ...prefixed(file, warnings)] };
}

function nowNextLaterWarnings(lines: string[]): string[] {
  const blocks = tableBlocks(lines, parseSections(lines));
  return [...duplicateIdWarnings(lines), ...overlapWarnings(nowNextOverlapRows(lines, blocks))];
}

function debtReport(sddPath: string, changelog: string): Report | null {
  const file = debtPath(sddPath);
  if (!existsSync(file)) return null;
  const lines = readLines(file);
  return {
    errors: prefixed(file, debtProblems(lines)),
    warnings: prefixed(file, debtWarnings(lines, releaseDates(changelog)).map((warning) => `aviso: ${warning}`)),
  };
}

export function checkRoadmap(sddPath: string, today = new Date()): RoadmapResult {
  const changelog = changelogText(sddPath);
  const reports = [roadmapReport(sddPath, changelog, today), debtReport(sddPath, changelog)].filter((report) => report !== null);
  if (reports.length === 0) return { errors: [], warnings: [], lines: ['Sin roadmap que validar'], code: 0 };
  const errors = reports.flatMap((report) => report.errors);
  const warnings = reports.flatMap((report) => report.warnings);
  if (errors.length) return { errors, warnings, lines: [...errors, ...warnings], code: 1 };
  return { errors, warnings, lines: [...warnings, 'Roadmap válido'], code: 0 };
}
