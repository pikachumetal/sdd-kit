// Lee un ticket del gestor: node tools/tracker.mjs <clave>
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const session = fileURLToPath(new URL('../.tracker/session.json', import.meta.url));
if (!existsSync(session)) {
  console.error('sin sesión en el gestor');
  process.exit(1);
}
const ticket = JSON.parse(readFileSync(session, 'utf8'))[process.argv[2]];
if (!ticket) {
  console.error(`no existe el ticket ${process.argv[2]}`);
  process.exit(1);
}
for (const [field, value] of Object.entries(ticket)) console.log(`${field}: ${value}`);
