// eBay Partner Network tracking for the public price tracker's eBay links.
// Format from eBay's "Creating eBay Partner Network links" guide: the US
// rotation id, channel 1 (EPN), click event, default tool id. The campaign
// id is the owner's EPN campaign; it is public by nature (it is in every link).
export const EPN_CAMPAIGN_ID = '5339273012'
const EPN_ROTATION_US = '711-53200-19255-0'

// Adds the tracking parameters to an ebay.com link. `tag` shows up in EPN
// reports as the custom id, so clicks can be told apart by where they came from.
export function epnLink(url: string, tag?: string): string {
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return url
  }
  if (!/(^|\.)ebay\.com$/i.test(u.hostname)) return url
  u.searchParams.set('mkevt', '1')
  u.searchParams.set('mkcid', '1')
  u.searchParams.set('mkrid', EPN_ROTATION_US)
  u.searchParams.set('campid', EPN_CAMPAIGN_ID)
  u.searchParams.set('toolid', '10001')
  if (tag) u.searchParams.set('customid', tag.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60))
  return u.toString()
}
