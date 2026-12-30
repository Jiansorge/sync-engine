// The post-deploy browser smoke is the last gate before a Worker is declared
// healthy. Two staging deploys on 2026-12-21 failed it on the FIRST attempt
// while fresh assets were warming at the edge and passed unchanged on a
// re-run, rolling back a healthy version each time. Pin the retry policy and
// its failure classification here so a future cleanup cannot restore the
// one-shot gate.
//
// @vitest-environment node

import { describe, it, expect } from 'vitest'
import { SMOKE_ATTEMPTS, SMOKE_WARMUP_MS, smokeFailure } from '../scripts/smoke-retry.mjs'


describe('post-deploy browser smoke retry', () => {
  it('retries with enough warm-up for edge propagation', () => {
    expect(SMOKE_ATTEMPTS).toBeGreaterThanOrEqual(3)
    expect(SMOKE_WARMUP_MS).toBeGreaterThanOrEqual(60000)
    expect(SMOKE_WARMUP_MS).toBeLessThanOrEqual(120000)
  })

  it('classifies a clean run, a spawn error and a failed run correctly', () => {
    expect(smokeFailure({ status: 0 }, 'https://example.app')).toBeNull()
    expect(smokeFailure({ error: new Error('ETIMEDOUT') }, 'https://example.app')).toMatch(
      /did not run: ETIMEDOUT/
    )
    expect(smokeFailure({ status: 1 }, 'https://example.app')).toMatch(
      /failed against https:\/\/example.app \(exit 1\)/
    )
  })
})
