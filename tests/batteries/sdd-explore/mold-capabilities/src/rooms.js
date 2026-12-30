export const rooms = [{ name: 'Norte', seats: 8 }, { name: 'Sur', seats: 4 }];

export function listRooms() {
  return [...rooms].sort((a, b) => a.name.localeCompare(b.name)).map((r) => `${r.name} (${r.seats} plazas)`).join('\n');
}

export function freeRooms(bookings, day, slot) {
  const free = rooms.filter((r) => !bookings.some((b) => b.room === r.name && b.day === day && b.slot === slot));
  return free.length ? free.map((r) => r.name).join(', ') : 'ninguna sala libre';
}
