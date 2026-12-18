const OPEN_MIN = 7 * 60 + 30;
const CLOSE_MIN = 22 * 60;

export function openStatus(d = new Date()) {
  const m = d.getHours() * 60 + d.getMinutes();
  if (m >= OPEN_MIN && m < CLOSE_MIN) {
    const closingSoon = CLOSE_MIN - m <= 45;
    return { open: true, label: closingSoon ? 'Closing soon · last orders 9:45 PM' : 'Open now · until 10:00 PM' };
  }
  return { open: false, label: 'Closed · opens 7:30 AM' };
}

export function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 12) return 'Selamat pagi';
  if (h < 15) return 'Selamat tengah hari';
  if (h < 19) return 'Selamat petang';
  return 'Selamat malam';
}

export const clock = (t: number) => new Date(t).toLocaleTimeString('en-MY', { hour: 'numeric', minute: '2-digit' });
