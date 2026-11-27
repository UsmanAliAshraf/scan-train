/** Screen Wake Lock wrapper: keeps the phone awake during training where supported. */
let sentinel: WakeLockSentinel | null = null;
let pending: Promise<void> | null = null;

export function isWakeLockSupported(): boolean {
  return typeof navigator !== 'undefined' && 'wakeLock' in navigator;
}

export function acquireWakeLock(): Promise<void> {
  if (!isWakeLockSupported() || (sentinel && !sentinel.released)) return Promise.resolve();
  if (pending) return pending;
  pending = navigator.wakeLock
    .request('screen')
    .then((s) => {
      sentinel = s;
      s.addEventListener('release', () => {
        if (sentinel === s) sentinel = null;
      });
    })
    .catch(() => {
      /* denied, unsupported in this context (e.g. iframe without permission), or page hidden */
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}

export async function releaseWakeLock(): Promise<void> {
  if (pending) await pending;
  const s = sentinel;
  sentinel = null;
  try {
    await s?.release();
  } catch {
    /* ignore */
  }
}
