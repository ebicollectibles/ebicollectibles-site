// eBay Marketplace Account Deletion notification endpoint.
//
// eBay requires every app with Production keys either to receive these
// notices or to be exempted. When an eBay user closes their account, eBay
// POSTs a notice so apps can erase that user's personal data. We never store
// eBay user data (the price tracker only reads public listing prices, and
// nothing from eBay is saved), so there is nothing to delete: we just
// acknowledge each notice.
//
// Setup (developer.ebay.com > Alerts & Notifications > Marketplace Account
// Deletion, Production):
//   endpoint           = https://ebicollectibles.com/api/ebay/account-deletion
//   verification token = the value of the EBAY_VERIFICATION_TOKEN Worker secret
//                        (32 to 80 characters: letters, digits, _ and -)
// eBay first sends GET ?challenge_code=... and expects
//   { "challengeResponse": hex(sha256(challengeCode + verificationToken + endpoint)) }

export const EBAY_DELETION_PATH = '/api/ebay/account-deletion'
const DEFAULT_ENDPOINT = `https://ebicollectibles.com${EBAY_DELETION_PATH}`

const clean = (v: string | undefined) => (v ?? '').trim().replace(/^['"]|['"]$/g, '').trim()

export async function computeChallengeResponse(challengeCode: string, verificationToken: string, endpoint: string): Promise<string> {
  const data = new TextEncoder().encode(challengeCode + verificationToken + endpoint)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

export async function handleEbayAccountDeletion(request: Request): Promise<Response> {
  const url = new URL(request.url)

  if (request.method === 'GET') {
    const challengeCode = url.searchParams.get('challenge_code')
    if (!challengeCode) return json({ error: 'missing challenge_code' }, 400)
    const token = clean(process.env.EBAY_VERIFICATION_TOKEN)
    if (!token) {
      console.error('eBay account deletion challenge received but EBAY_VERIFICATION_TOKEN is not set')
      return json({ error: 'not configured' }, 500)
    }
    const endpoint = clean(process.env.EBAY_DELETION_ENDPOINT) || DEFAULT_ENDPOINT
    return json({ challengeResponse: await computeChallengeResponse(challengeCode, token, endpoint) })
  }

  if (request.method === 'POST') {
    // Read and discard the body: no eBay user data is stored anywhere, so
    // there is nothing to erase. Only the topic is logged (no user details).
    let topic = 'unknown'
    try {
      const body = (await request.json()) as { metadata?: { topic?: string } }
      topic = body?.metadata?.topic ?? 'unknown'
    } catch {
      /* ignore malformed bodies; still acknowledge */
    }
    console.log(`eBay account deletion notice received (${topic}); no eBay user data is stored, nothing to delete`)
    return new Response(null, { status: 204 })
  }

  return new Response(null, { status: 405, headers: { allow: 'GET, POST' } })
}
