import { DateTime } from 'luxon';

export function getUpcomingWeekdays() {
  const athens = DateTime.now().setZone('Europe/Athens');

  const days = [];

  // Find the upcoming Monday
  const monday = athens.weekday === 1
    ? athens
    : athens.plus({ days: (8 - athens.weekday) % 7 });

  // Get Monday to Friday
  for (let i = 0; i < 5; i++) {
    const day = monday.plus({ days: i });
    days.push({
      label: day.toFormat('EEEE dd/MM/yyyy'), // e.g. Monday 15/07/2025
      value: day.toISODate() // ISO string: 2025-07-15
    });
  }

  return days;
}
