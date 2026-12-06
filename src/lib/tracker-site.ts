// scntcg.com: the price tracker as its own site. Same Worker as
// ebicollectibles.com, but on that host only the tracker exists, at "/",
// with its own name, header and footer and nothing from the shop.
// scntcg.localhost is for trying it locally (http://scntcg.localhost:3000).

export const TRACKER_ORIGIN = 'https://scntcg.com'
export const TRACKER_NAME = 'SCNTCG'

export function isTrackerHost(hostname: string): boolean {
  const h = hostname.toLowerCase()
  return h === 'scntcg.com' || h === 'www.scntcg.com' || h === 'scntcg.localhost'
}

/** The tracker's route inside the app. On scntcg.com it is served at "/". */
export const TRACKER_ROUTE = '/price-tracker'
