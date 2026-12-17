const HEADING = /^(#{1,6})\s+(.*?)\s*$/;

export function linesOf(text: string): string[] {
  return text.split(/\r?\n/);
}

function trimBlankLines(lines: string[]): string {
  const first = lines.findIndex((line) => line.trim() !== '');
  if (first < 0) return '';
  const last = lines.length - 1 - [...lines].reverse().findIndex((line) => line.trim() !== '');
  return lines.slice(first, last + 1).join('\n');
}

function endsSection(line: string, level: number, stopAtRule: boolean): boolean {
  const heading = HEADING.exec(line);
  return (heading !== null && heading[1].length <= level) || (stopAtRule && line.trim() === '---');
}

export function sectionOf(lines: string[], matches: (title: string) => boolean, stopAtRule = false): string | null {
  const start = lines.findIndex((line) => {
    const heading = HEADING.exec(line);
    return heading !== null && matches(heading[2]);
  });
  if (start < 0) return null;
  const level = HEADING.exec(lines[start])![1].length;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => endsSection(line, level, stopAtRule));
  return trimBlankLines(end < 0 ? rest : rest.slice(0, end));
}
