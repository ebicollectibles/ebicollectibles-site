import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cached, clearCached, resetCachedMemoForTests } from './edge-cache'

describe('cached', () => {
  beforeEach(() => {
    resetCachedMemoForTests()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-27T00:00:00Z'))
  })
  afterEach(() => vi.useRealTimers())

  it('loads once and reuses the value until the TTL passes', async () => {
    const load = vi.fn(async () => ({ n: load.mock.calls.length }))
    expect(await cached('k', 60_000, load)).toEqual({ n: 1 })
    vi.advanceTimersByTime(59_000)
    expect(await cached('k', 60_000, load)).toEqual({ n: 1 })
    expect(load).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(2_000)
    expect(await cached('k', 60_000, load)).toEqual({ n: 2 })
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('keeps keys apart', async () => {
    expect(await cached('a', 60_000, async () => 'A')).toBe('A')
    expect(await cached('b', 60_000, async () => 'B')).toBe('B')
    expect(await cached('a', 60_000, async () => 'changed')).toBe('A')
  })

  it('reloads after clearCached', async () => {
    const load = vi.fn(async () => load.mock.calls.length)
    expect(await cached('k', 60_000, load)).toBe(1)
    await clearCached('k')
    expect(await cached('k', 60_000, load)).toBe(2)
  })

  it('does not keep a failed load', async () => {
    await expect(cached('k', 60_000, async () => Promise.reject(new Error('db down')))).rejects.toThrow('db down')
    expect(await cached('k', 60_000, async () => 'ok')).toBe('ok')
  })
})
