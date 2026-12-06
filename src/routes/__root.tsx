/// <reference types="vite/client" />
import { HeadContent, Scripts, createRootRoute, useRouterState } from '@tanstack/react-router'
import { ClerkProvider } from '@clerk/tanstack-react-start'
import * as React from 'react'
import { DefaultCatchBoundary } from '~/components/DefaultCatchBoundary'
import { NotFound } from '~/components/NotFound'
import { AnnouncementBar } from '~/components/AnnouncementBar'
import { Header } from '~/components/Header'
import { Footer } from '~/components/Footer'
import { CookieConsentProvider } from '~/components/CookieConsent'
import { useCookieConsent } from '~/lib/cookie-consent'
import { CartProvider } from '~/lib/cart-context'
import { getProducts } from '~/server/products'
import { getCurrentCustomer } from '~/server/customer-auth'
import { isAdminAuthenticated } from '~/server/admin-auth'
import { hasMyAffiliate } from '~/server/affiliate-dashboard'
import { isMaintenanceMode } from '~/server/maintenance'
import { AFFILIATE_REF_COOKIE } from '~/lib/affiliate-ref'
import { TRAFFIC_SOURCE_COOKIE, TRAFFIC_SOURCE_MAX_AGE, encodeTrafficSource, trafficSourceFromSearch } from '~/lib/traffic-source'
import { TrackerSiteShell } from '~/components/TrackerSiteShell'
import { TRACKER_NAME, TRACKER_ROUTE } from '~/lib/tracker-site'
import appCss from '~/styles/app.css?url'

// Not secret — a GA4 measurement ID is meant to be visible in the page
// source, same as a Stripe publishable key. Unset locally by default so
// dev traffic never pollutes real analytics; set as a GitHub Actions
// repository *variable* for production (see README-DEPLOY.md).
const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined

const SITE_URL = 'https://ebicollectibles.com'

export const Route = createRootRoute({
  loader: async ({ location }) => {
    // The price tracker is its own site (scntcg.com): no shop, no accounts.
    if (location.pathname === TRACKER_ROUTE) {
      return { products: [], customer: null, maintenanceMode: false, isAdmin: false, isAffiliate: false }
    }
    const [products, customer, maintenanceMode] = await Promise.all([getProducts(), getCurrentCustomer(), isMaintenanceMode()])
    // Only checked once a customer session exists — skips the extra
    // lookups entirely for the (vast majority of) anonymous visitors, who
    // can never be an admin or an affiliate anyway.
    const [isAdmin, isAffiliate] = customer ? await Promise.all([isAdminAuthenticated(), hasMyAffiliate()]) : [false, false]
    return { products, customer, maintenanceMode, isAdmin, isAffiliate }
  },
  // `match._notFound` is set on the root match when it is the one rendering
  // the 404 page: an unknown URL, or a loader that threw notFound() (e.g.
  // products.$id.tsx for a missing product). The 404 then gets its own
  // title/description and noindex instead of looking like a copy of the
  // home page. Leaf routes' own head() is not applied in that case.
  head: ({ match, matches }) =>
    matches.some((m) => (m.routeId as string) === TRACKER_ROUTE)
      ? {
          // scntcg.com: nothing from EBI Collectibles. The route's own head()
          // sets the title, description and canonical.
          meta: [
            { charSet: 'utf-8' },
            { name: 'viewport', content: 'width=device-width, initial-scale=1' },
            { property: 'og:site_name', content: TRACKER_NAME },
            { property: 'og:type', content: 'website' },
            { name: 'twitter:card', content: 'summary' },
          ],
          links: [
            { rel: 'stylesheet', href: appCss },
            { rel: 'icon', type: 'image/svg+xml', href: '/scntcg/favicon.svg' },
            { rel: 'preload', href: '/fonts/archivo-latin.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
          ],
        }
      : {
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ...(match._notFound
        ? [
            { title: 'Page not found | EBI Collectibles' },
            { name: 'description', content: 'This page does not exist. Head back to the EBI Collectibles catalogue.' },
            { name: 'robots', content: 'noindex' },
          ]
        : [
            { title: 'EBI Collectibles — Sealed Chinese Pokémon, verified' },
            {
              name: 'description',
              content:
                'Simplified Chinese Pokémon booster boxes, figures and blind boxes, sourced through authorised distribution and verified before it ships.',
            },
          ]),
      // Open Graph / Twitter Card defaults — a leaf route (e.g. a product
      // page) can override any of these by declaring the same property in
      // its own head(); TanStack Router dedupes by name/property, leaf wins.
      // Matters a lot here specifically: most of this store's traffic comes
      // from links shared in Discord, and without these a shared link shows
      // no preview card at all.
      { property: 'og:site_name', content: 'EBI Collectibles' },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: 'EBI Collectibles — Sealed Chinese Pokémon, verified' },
      {
        property: 'og:description',
        content: 'Simplified Chinese Pokémon booster boxes, figures and blind boxes, sourced through authorised distribution and verified before it ships.',
      },
      // Site-wide link-preview card. No width, height or alt here on purpose:
      // pages that set their own og:image (products, for one) would inherit
      // them and describe the wrong picture.
      { property: 'og:image', content: 'https://ebicollectibles.com/assets/share/site.jpg' },
      { property: 'og:url', content: 'https://ebicollectibles.com' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', type: 'image/jpeg', href: '/assets/ebi-logo.jpg' },
      { rel: 'preload', href: '/fonts/archivo-latin.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
    ],
  },
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  // Falls back to safe defaults when the loader hasn't resolved (or failed) —
  // this shell also wraps the error boundary itself, so it must render
  // something even when the loader rejected, instead of crashing on
  // `data` being undefined and hiding the real error underneath.
  const data = Route.useLoaderData()
  const products = data?.products ?? []
  const customer = data?.customer ?? null
  const isAdminUser = data?.isAdmin ?? false
  const isAffiliateUser = data?.isAffiliate ?? false
  const maintenanceMode = data?.maintenanceMode ?? false
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const href = useRouterState({ select: (s) => s.location.href })
  const isAdmin = pathname.startsWith('/admin')
  const isTrackerSite = pathname === TRACKER_ROUTE
  const cookieConsent = useCookieConsent()

  // Captures `?ref=<code>` into a 14-day cookie on any page (a specific
  // product, the shop, anywhere) — re-runs on every navigation (href
  // changes on both pathname and search-param changes), not just on first
  // load, since this is the client-rendered shell and persists across
  // client-side route transitions. Last-touch: a newer ref overwrites an
  // older one. Validating the code against real affiliates happens later,
  // at checkout (resolveAffiliateAttribution) — nothing here needs to be
  // trusted, an unknown code just never matches anything.
  //
  // Gated on marketing consent (see CookieConsent.tsx) — a visitor who
  // hasn't opted in yet, or declined, never gets this cookie set, even if
  // they arrived via a real referral link. If they consent later this
  // session the effect re-runs (cookieConsent?.marketing in the deps), but
  // only against whatever ?ref= is in the URL *at that moment* — we don't
  // retroactively remember a ref param from a page they've already left.
  React.useEffect(() => {
    if (!cookieConsent?.marketing) return
    const ref = new URLSearchParams(window.location.search).get('ref')
    const code = ref?.trim().toLowerCase()
    if (!code) return
    document.cookie = `${AFFILIATE_REF_COOKIE}=${encodeURIComponent(code)}; path=/; max-age=${14 * 24 * 60 * 60}; samesite=lax`
  }, [href, cookieConsent?.marketing])
  // Same rule for the UTM tags our tracked links add (see
  // lib/traffic-source.ts): marketing consent only, last tracked link wins,
  // and a visit without UTM tags leaves the saved source alone. Read back
  // server-side when someone joins the email list or places an order.
  React.useEffect(() => {
    if (!cookieConsent?.marketing) return
    const source = trafficSourceFromSearch(window.location.search)
    if (!source) return
    document.cookie = `${TRAFFIC_SOURCE_COOKIE}=${encodeURIComponent(encodeTrafficSource(source))}; path=/; max-age=${TRAFFIC_SOURCE_MAX_AGE}; samesite=lax`
  }, [href, cookieConsent?.marketing])
  // /admin is never gated — the operator needs it working precisely during
  // a maintenance window (running the migration, checking things over)
  // even while the customer-facing site shows "back soon".
  const showMaintenance = maintenanceMode && !isAdmin
  // Self-referencing canonical, stripping any query string (e.g. /shop's
  // filter params) — without this, Search Console treats filtered/param
  // variants of a page as duplicates with no signal for which URL is the
  // "real" one. Leaf routes don't need to override this; the pathname
  // alone is always the right canonical target here.
  const canonicalUrl = pathname === '/' ? SITE_URL : `${SITE_URL}${pathname}`
  // Only when the page does not set its own canonical in head(), so a page
  // never ends up with two canonical tags.
  const routeHasCanonical = useRouterState({
    select: (st) =>
      st.matches.some(
        (m) => Array.isArray((m as { links?: unknown }).links) && ((m as { links: Array<{ rel?: string } | undefined> }).links).some((l) => l?.rel === 'canonical'),
      ),
  })

  if (isTrackerSite) {
    return (
      <html lang="en">
        <head>
          <HeadContent />
        </head>
        <body>
          <TrackerSiteShell>{children}</TrackerSiteShell>
          <Scripts />
        </body>
      </html>
    )
  }

  return (
    <html lang="en">
      <head>
        <HeadContent />
        {!routeHasCanonical && <link rel="canonical" href={canonicalUrl} />}
        {/* Skipped on /admin — that's the operator's own traffic, not a visitor to track.
            Also gated on analytics cookie consent (see CookieConsent.tsx) — nothing here
            even reaches the browser until the visitor opts in. cookieConsent is always
            null on the server, so this never renders during SSR; it appears client-side
            right after hydration if a prior visit already consented. */}
        {GA_MEASUREMENT_ID && !isAdmin && cookieConsent?.analytics && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`,
              }}
            />
          </>
        )}
      </head>
      <body>
        <a href="#main-content" className="ebi-skip-link">
          Skip to main content
        </a>
        {/* prefetchUI off: this site uses its own login/signup forms (custom flows),
            never Clerk's prebuilt screens, so the ~220 KB @clerk/ui bundle is never needed.
            The core clerk-js (sessions, sign-in, SSO, captcha) still loads as before. */}
        <ClerkProvider prefetchUI={false}>
          <CartProvider products={products}>
            {showMaintenance ? (
              <MaintenancePage />
            ) : isAdmin ? (
              <main id="main-content" tabIndex={-1}>
                {children}
              </main>
            ) : (
              // Cookie banner/preferences only mounted for real visitor traffic — /admin
              // is the operator's own session, not someone who needs a consent prompt.
              <CookieConsentProvider>
                <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#ffffff' }}>
                  <AnnouncementBar />
                  <Header customer={customer} isAdminUser={isAdminUser} isAffiliateUser={isAffiliateUser} />
                  <main id="main-content" tabIndex={-1} style={{ flex: 1 }}>
                    {children}
                  </main>
                  <Footer />
                </div>
              </CookieConsentProvider>
            )}
          </CartProvider>
        </ClerkProvider>
        <Scripts />
      </body>
    </html>
  )
}

function MaintenancePage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        textAlign: 'center',
        fontFamily: 'Archivo, Helvetica, sans-serif',
        background: '#ffffff',
      }}
    >
      <img src="/assets/ebi-logo.jpg" alt="EBI Collectibles" style={{ width: 96, height: 96, objectFit: 'contain', mixBlendMode: 'multiply', marginBottom: 20 }} />
      <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>We'll be back shortly</h1>
      <p style={{ fontSize: 14, color: '#5a6875', maxWidth: 380, marginTop: 10, lineHeight: 1.6 }}>
        We're making some quick improvements to the site. This usually only takes a few minutes — thanks for your patience.
      </p>
    </div>
  )
}
