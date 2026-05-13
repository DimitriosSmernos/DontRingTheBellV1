// lib/getTwoWeeks.js

export function getCurrentAndNextWeek() {
  const result = [];
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 (Sun) to 6 (Sat)
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  for (let week = 0; week < 2; week++) {
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      const offset = mondayOffset + i + week * 7;
      date.setDate(today.getDate() + offset);

      const label = date.toLocaleDateString('en-GB', {
        weekday: 'long',
        day: '2-digit',
        month: '2-digit'
      });

      const value = date.toISOString().split('T')[0];

      result.push({ label, value });
    }
  }

  return result;
}
