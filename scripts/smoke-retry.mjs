// The deploy smoke runs against the LIVE site, moments after a new Worker
// version goes up. On 2026-12-21 two staging deploys failed their first smoke
// while the new hashed assets were still reaching the edge colo, then passed
// UNCHANGED on a manual re-run. Each false failure rolled back a healthy
// deploy. This module holds the retry policy and the failure classification
// so the deploy script stays readable and both are unit-testable.

// Three attempts with a 90s warm-up: on 2026-12-21/30 a 20s warm-up and two
// attempts were not enough (both failed while the new hashed assets were
// still propagating, then a manual re-run ~5 min later passed unchanged).
// Edge propagation measured several minutes, so give the healthy deploy up
// to ~4 minutes to warm before rolling it back; a genuinely broken build
// fails all three times and still rolls back.
export const SMOKE_ATTEMPTS = 3
export const SMOKE_WARMUP_MS = 90000

// Synchronous wait for the deploy CLI's main thread. Node forbids
// Atomics.wait inside worker threads (vitest's included), so this helper is
// exercised by the CLI, not by the unit suite - the policy around it is.
export const sleepSync = (ms) =>
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)

// A spawn that never started and a smoke that ran but failed are different
// failures but both block the deploy. Return null on success.
export function smokeFailure(smoke, base) {
  if (smoke.error) return `browser smoke did not run: ${smoke.error.message}`
  if (smoke.status !== 0) return `browser smoke failed against ${base} (exit ${smoke.status})`
  return null
}
