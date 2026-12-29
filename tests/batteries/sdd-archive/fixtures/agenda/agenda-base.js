const bookings = [{ room: 'Norte', day: 'lun', slot: '10:00-12:00' }];
const days = ['lun', 'mar', 'mie', 'jue', 'vie'];

export const help = 'agenda <sala> [--semana]; si la salida es larga, less --chop-long-lines';

export function agenda(room, options = []) {
  const line = (day) => `${day} ${bookings.find((b) => b.room === room && b.day === day)?.slot ?? 'libre'}`;
  return options.includes('--semana') ? days.map(line).join('\n') : line('lun');
}
