import { useState, useEffect } from 'react';

export function usePing(serverHost: string) {
  const [pingMs, setPingMs] = useState<number | null>(null);

  useEffect(() => {
    if (!serverHost) return;

    const measure = async () => {
      const start = performance.now();
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        await fetch(`https://${serverHost}/ping`, { signal: controller.signal, mode: 'no-cors' });
        clearTimeout(timeout);
        setPingMs(Math.round(performance.now() - start));
      } catch {
        setPingMs(null);
      }
    };

    measure();
    const interval = setInterval(measure, 5000);
    return () => clearInterval(interval);
  }, [serverHost]);

  return { pingMs };
}
