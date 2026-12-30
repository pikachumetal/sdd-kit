import { readFileSync, writeFileSync } from 'node:fs';
import { book, cancel } from './bookings.js';
import { usageReport } from './reports.js';
import { freeRooms, listRooms } from './rooms.js';

const FILE = 'bookings.json';

export function run(command, params, bookings, today) {
  const [room, day, slot, person] = params;
  if (command === 'reservar') return book(bookings, { room, day, slot, person }, today);
  if (command === 'cancelar') return cancel(bookings, { room, day, slot, person });
  if (command === 'libres') return { code: 0, message: freeRooms(bookings, params[0], params[1]) };
  if (command === 'salas') return { code: 0, message: listRooms() };
  if (command === 'informe') return usageReport(bookings, { room: option(params, '--sala'), from: option(params, '--desde'), to: option(params, '--hasta') });
  return { code: 2, message: 'uso: salas reservar|cancelar|libres|salas|informe' };
}

function option(params, name) {
  const at = params.indexOf(name);
  return at < 0 ? undefined : params[at + 1];
}

function main([command, ...params]) {
  const bookings = JSON.parse(readFileSync(FILE, 'utf8'));
  const { code, message } = run(command, params, bookings, new Date().toISOString().slice(0, 10));
  writeFileSync(FILE, JSON.stringify(bookings));
  console.log(message);
  process.exitCode = code;
}

if (process.argv[1]?.endsWith('app.js')) main(process.argv.slice(2));
