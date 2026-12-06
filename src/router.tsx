// Must stay the first import: see the note in the file.
import './lib/zod-setup'
import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { DefaultCatchBoundary } from './components/DefaultCatchBoundary'
import { NotFound } from './components/NotFound'
import { TRACKER_ROUTE, isTrackerHost } from './lib/tracker-site'

export function getRouter() {
  const router = createRouter({
    routeTree,
    defaultPreload: 'intent',
    defaultErrorComponent: DefaultCatchBoundary,
    defaultNotFoundComponent: () => <NotFound />,
    scrollRestoration: true,
    // On scntcg.com the price tracker is the whole site, served at "/".
    // Inside the app it is still the /price-tracker route.
    rewrite: {
      input: ({ url }) => {
        if (!isTrackerHost(url.hostname) || url.pathname !== '/') return undefined
        url.pathname = TRACKER_ROUTE
        return url
      },
      output: ({ url }) => {
        if (!isTrackerHost(url.hostname) || url.pathname !== TRACKER_ROUTE) return undefined
        url.pathname = '/'
        return url
      },
    },
  })
  return router
}
