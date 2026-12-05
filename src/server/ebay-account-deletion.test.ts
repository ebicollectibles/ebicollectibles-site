import { createHash } from 'node:crypto'
import { afterEach, describe, expect, it } from 'vitest'
import { EBAY_DELETION_PATH, computeChallengeResponse, handleEbayAccountDeletion } from './ebay-account-deletion'

const ENDPOINT = `https://ebicollectibles.com${EBAY_DELETION_PATH}`
const TOKEN = 'abcdefghijklmnopqrstuvwxyz0123456789_-AB'

afterEach(() => {
  delete process.env.EBAY_VERIFICATION_TOKEN
  delete process.env.EBAY_DELETION_ENDPOINT
})

describe('eBay account deletion endpoint', () => {
  it('computes sha256(challenge + token + endpoint) as hex', async () => {
    const expected = createHash('sha256').update('abc123' + TOKEN + ENDPOINT).digest('hex')
    expect(await computeChallengeResponse('abc123', TOKEN, ENDPOINT)).toBe(expected)
  })

  it('answers the GET challenge', async () => {
    process.env.EBAY_VERIFICATION_TOKEN = ` ${TOKEN} `
    const res = await handleEbayAccountDeletion(new Request(`${ENDPOINT}?challenge_code=xyz`))
    expect(res.status).toBe(200)
    const body = (await res.json()) as { challengeResponse: string }
    expect(body.challengeResponse).toBe(createHash('sha256').update('xyz' + TOKEN + ENDPOINT).digest('hex'))
  })

  it('refuses a challenge when the token is not set', async () => {
    const res = await handleEbayAccountDeletion(new Request(`${ENDPOINT}?challenge_code=xyz`))
    expect(res.status).toBe(500)
  })

  it('acknowledges a POST notice', async () => {
    const res = await handleEbayAccountDeletion(
      new Request(ENDPOINT, {
        method: 'POST',
        body: JSON.stringify({ metadata: { topic: 'MARKETPLACE_ACCOUNT_DELETION' }, notification: { data: { username: 'x' } } }),
      }),
    )
    expect(res.status).toBe(204)
  })
})
