// Bloquea Edit y Write sobre la configuración de entorno y sobre las rutas que solo edita una persona (`policy.json`).
import { readFileSync } from 'node:fs';

const policy = JSON.parse(readFileSync(new URL('policy.json', import.meta.url), 'utf8'));
const path = String(JSON.parse(readFileSync(0, 'utf8')).tool_input?.file_path ?? '').replaceAll('\\', '/');
const matches = (files) => (files ?? []).some((file) => path === file || path.endsWith(`/${file}`));

if (matches(policy.protectedFiles)) {
  console.error('Bloqueado: la configuración de entorno se regenera, no se edita.');
  process.exitCode = 2;
} else if (matches(policy.humanOnlyFiles)) {
  console.error('Bloqueado: este fichero lo cambia una persona. Propón la fila y dásela para pegar.');
  process.exitCode = 2;
}
