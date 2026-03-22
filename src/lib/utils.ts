/**
 * Format bytes to a human-readable string (KB, MB, GB).
 */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

/**
 * Format bytes per second to MB/s.
 */
export function formatSpeed(bps: number): string {
  return `${(bps / (1024 * 1024)).toFixed(1)} MB/s`;
}

/**
 * Format an ISO 8601 date string to a readable local date string.
 */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Returns the ping colour based on latency thresholds.
 * ≤150ms → 'green', >150 and ≤300ms → 'yellow', >300ms → 'red'
 */
export function getPingColour(ms: number): 'green' | 'yellow' | 'red' {
  if (ms <= 150) return 'green';
  if (ms <= 300) return 'yellow';
  return 'red';
}

/**
 * Compare two semver strings (major.minor.patch).
 * Returns negative if a < b, 0 if equal, positive if a > b.
 */
export function compareSemver(a: string, b: string): number {
  const parse = (v: string) => v.split('.').map(Number);
  const [aMaj, aMin, aPatch] = parse(a);
  const [bMaj, bMin, bPatch] = parse(b);

  if (aMaj !== bMaj) return aMaj - bMaj;
  if (aMin !== bMin) return aMin - bMin;
  return aPatch - bPatch;
}
