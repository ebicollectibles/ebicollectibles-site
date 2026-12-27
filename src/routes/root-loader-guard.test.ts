import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// The root loader runs on every page view. In Dec 2026 it read the whole
// products table from the database each time, which used up the database's
// monthly data transfer and nearly took the store down.
//
// This test fails when something new is called from the root loader, so that
// change gets a deliberate look first. Before adding a name to ALLOWED,
// check that the call does not read from the database for an anonymous
// visitor on every request. Data that every page needs goes through
// server/edge-cache.ts (see loadPublishedProducts in server/products.ts).
const ALLOWED = [
  'getProducts', // cached catalog (edge-cache) plus Square's own cache
  'getCurrentCustomer', // no database read without a signed-in session
  'isMaintenanceMode', // reads an environment variable
  'isAdminAuthenticated', // only called when a customer is signed in
  'hasMyAffiliate', // only called when a customer is signed in
]

describe('root loader', () => {
  const source = readFileSync(new URL('./__root.tsx', import.meta.url), 'utf8')
  const start = source.indexOf('loader: async () => {')
  const end = source.indexOf('\n  },', start)
  const loader = source.slice(start, end)

  it('is found in __root.tsx', () => {
    expect(start).toBeGreaterThan(-1)
    expect(end).toBeGreaterThan(start)
  })

  it('only calls the reviewed per-page functions', () => {
    const called = [...new Set([...loader.matchAll(/\b([A-Za-z_$][\w$]*)\(/g)].map((m) => m[1]))].filter((name) => !['async', 'all'].includes(name))
    expect(called.sort()).toEqual([...ALLOWED].sort())
  })

  it('keeps the catalog behind the cache', () => {
    const products = readFileSync(new URL('../server/products.ts', import.meta.url), 'utf8')
    const getProducts = products.slice(products.indexOf('export const getProducts'), products.indexOf('export const getProduct ='))
    expect(getProducts).toContain('loadPublishedProducts()')
    expect(getProducts).not.toContain('getDb(')
  })
})
