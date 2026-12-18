import { useEffect, useState } from 'react';

/** Re-renders every `ms` so time-based order status stays fresh. */
export function useNow(ms = 10000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
