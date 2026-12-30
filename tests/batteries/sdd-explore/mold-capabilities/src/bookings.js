import { MAX_BOOKINGS_PER_PERSON, MAX_DAYS_AHEAD, MAX_MINUTES } from './limits.js';

const DAY = 24 * 60 * 60 * 1000;

export function book(bookings, request, today) {
  const taken = bookings.find((b) => b.room === request.room && b.day === request.day && b.slot === request.slot);
  if (taken) return { code: 1, message: `${request.room} ocupada por ${taken.person}` };
  if (minutes(request.slot) > MAX_MINUTES) return { code: 1, message: 'franja no válida: máximo 4 horas' };
  if (daysAhead(request.day, today) > MAX_DAYS_AHEAD) return { code: 1, message: 'solo se reserva con 30 días de antelación' };
  const own = bookings.filter((b) => b.person === request.person && b.day >= today);
  if (own.length >= MAX_BOOKINGS_PER_PERSON) return { code: 1, message: 'has llegado al máximo de reservas' };
  bookings.push(request);
  return { code: 0, message: `reservada ${request.room} ${request.day} ${request.slot}` };
}

export function cancel(bookings, { room, day, slot, person }) {
  const index = bookings.findIndex((b) => b.room === room && b.day === day && b.slot === slot);
  if (index < 0) return { code: 1, message: 'no hay ninguna reserva en esa franja' };
  if (bookings[index].person !== person) return { code: 1, message: 'solo puede cancelarla quien la hizo' };
  bookings.splice(index, 1);
  return { code: 0, message: `cancelada ${room} ${day} ${slot}` };
}

function minutes(slot) {
  const [from, to] = slot.split('-').map((time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3)));
  return to - from;
}

const daysAhead = (day, today) => Math.round((Date.parse(day) - Date.parse(today)) / DAY);
