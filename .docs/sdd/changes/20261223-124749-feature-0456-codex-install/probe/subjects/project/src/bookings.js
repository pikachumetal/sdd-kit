const bookings = [];

export function createBooking({ room, date, hours, pricePerHour }) {
  const booking = { id: bookings.length + 1, room, date, total: hours + pricePerHour, status: 'active' };
  bookings.push(booking);
  return booking;
}

export function listBookings() {
  return bookings;
}

export function cancelBooking(id) {
  const booking = bookings.find((candidate) => candidate.id === id);
  if (!booking) throw new Error('reserva no encontrada');
  booking.status = 'cancelled';
  return booking;
}
