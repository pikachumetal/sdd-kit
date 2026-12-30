import { rooms } from './rooms.js';

export function usageReport(bookings, { room, from, to } = {}) {
  if (room && !rooms.some((r) => r.name === room)) return { code: 1, message: `no existe la sala ${room}` };
  if (from && to && from > to) return { code: 1, message: 'el rango de fechas está al revés' };
  const chosen = bookings.filter((b) => (!room || b.room === room) && (!from || b.day >= from) && (!to || b.day <= to));
  if (!chosen.length) return { code: 0, message: 'no hay reservas en el informe' };
  return { code: 0, message: [...rows(chosen), `Total: ${chosen.length} reservas`].join('\n') };
}

function rows(bookings) {
  const totals = new Map();
  for (const { room } of bookings) totals.set(room, (totals.get(room) ?? 0) + 1);
  return [...totals].sort(([a, m], [b, n]) => n - m || a.localeCompare(b)).map(([room, count]) => `${room};${count}`);
}
