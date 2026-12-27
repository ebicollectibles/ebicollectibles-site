import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cached, clearCached, resetCachedMemoForTests } from './edge-cache'

describe('cached', () => {
  let dbVersion = 'v1'
  const version = vi.fn(async () => dbVersion)
  const load = vi.fn(async () => `data for ${dbVersion}`)
  const get = (key = 'k') => cached(key, { checkEveryMs: 60_000, version, load })

  beforeEach(() => {
    resetCachedMemoForTests()
    dbVersion = 'v1'
    version.mockClear()
    load.mockClear()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-27T00:00:00Z'))
  })
  afterEach(() => vi.useRealTimers())

  it('loads once and reuses the copy without asking the database again', async () => {
    expect(await get()).toBe('data for v1')
    vi.advanceTimersByTime(59_000)
    expect(await get()).toBe('data for v1')
    expect(load).toHaveBeenCalledTimes(1)
    expect(version).toHaveBeenCalledTimes(1)
  })

  it('after the check interval, only checks the fingerprint when nothing changed', async () => {
    await get()
    vi.advanceTimersByTime(61_000)
    expect(await get()).toBe('data for v1')
    expect(version).toHaveBeenCalledTimes(2)
    expect(load).toHaveBeenCalledTimes(1)
    // and that check buys another full interval
    vi.advanceTimersByTime(59_000)
    await get()
    expect(version).toHaveBeenCalledTimes(2)
  })

  it('downloads again when the fingerprint changed', async () => {
    await get()
    dbVersion = 'v2'
    vi.advanceTimersByTime(30_000)
    expect(await get()).toBe('data for v1') // still inside the interval
    vi.advanceTimersByTime(31_000)
    expect(await get()).toBe('data for v2')
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('reloads straight away after clearCached', async () => {
    await get()
    dbVersion = 'v2'
    await clearCached('k')
    expect(await get()).toBe('data for v2')
  })

  it('keeps keys apart', async () => {
    await get('a')
    dbVersion = 'v2'
    expect(await get('b')).toBe('data for v2')
    expect(await get('a')).toBe('data for v1')
  })

  it('serves the old copy when the fingerprint check fails', async () => {
    await get()
    vi.advanceTimersByTime(61_000)
    version.mockImplementationOnce(async () => Promise.reject(new Error('db down')))
    expect(await get()).toBe('data for v1')
    // and checks again next time
    expect(await get()).toBe('data for v1')
    expect(version).toHaveBeenCalledTimes(3)
  })

  it('does not keep a failed load', async () => {
    load.mockImplementationOnce(async () => Promise.reject(new Error('db down')))
    await expect(get()).rejects.toThrow('db down')
    expect(await get()).toBe('data for v1')
  })
})
