const bookings = [{ room: 'Norte', day: 'lun', slot: '10:00-12:00' }];

export const help = 'agenda <sala>';

export function agenda(room) {
  const day = 'lun';
  return `${day} ${bookings.find((b) => b.room === room && b.day === day)?.slot ?? 'libre'}`;
}
