import { describe, expect, it } from 'vitest'
import { codeRuleError, welcomeCodeFrom, type CodeLimits } from './code-rules'

const now = new Date('2026-12-26T12:00:00Z')
const referral: CodeLimits = { kind: 'referral', ownerEmail: 'jen@example.com', restrictedEmail: null, maxUses: null, firstOrderOnly: false, expiresAt: null }
const welcome: CodeLimits = {
  kind: 'welcome',
  ownerEmail: null,
  restrictedEmail: 'new@example.com',
  maxUses: 1,
  firstOrderOnly: true,
  expiresAt: new Date('2027-01-25T12:00:00Z'),
}
const facts = (over: Partial<Parameters<typeof codeRuleError>[1]> = {}) => ({ email: null, uses: 0, hasPaidOrder: false, now, ...over })

describe('codeRuleError', () => {
  it('lets a referral code through for anyone but its owner', () => {
    expect(codeRuleError(referral, facts())).toBeNull()
    expect(codeRuleError(referral, facts({ email: 'friend@example.com', uses: 40, hasPaidOrder: true }))).toBeNull()
    expect(codeRuleError(referral, facts({ email: ' JEN@example.com ' }))).toMatch(/sharing with a friend/)
  })

  it('previews a welcome code before the email is known', () => {
    expect(codeRuleError(welcome, facts())).toBeNull()
  })

  it('only works for the email it was issued to', () => {
    expect(codeRuleError(welcome, facts({ email: 'New@Example.com' }))).toBeNull()
    expect(codeRuleError(welcome, facts({ email: 'other@example.com' }))).toMatch(/different email/)
  })

  it('works once', () => {
    expect(codeRuleError(welcome, facts({ email: 'new@example.com', uses: 1 }))).toMatch(/already been used/)
    expect(codeRuleError(welcome, facts({ uses: 1 }))).toMatch(/already been used/)
  })

  it('is for a first order only', () => {
    expect(codeRuleError(welcome, facts({ email: 'new@example.com', hasPaidOrder: true }))).toMatch(/first order/)
  })

  it('expires', () => {
    expect(codeRuleError(welcome, facts({ now: new Date('2027-01-25T12:00:00Z') }))).toMatch(/expired/)
    expect(codeRuleError(welcome, facts({ now: new Date('2027-01-25T11:59:59Z') }))).toBeNull()
  })
})

describe('welcomeCodeFrom', () => {
  it('makes WELCOME plus five unambiguous characters', () => {
    const code = welcomeCodeFrom(new Uint8Array([0, 1, 2, 30, 255]))
    expect(code).toMatch(/^WELCOME[A-HJKMNP-Z2-9]{5}$/)
    expect(code).toBe('WELCOMEABC9H')
  })
})
