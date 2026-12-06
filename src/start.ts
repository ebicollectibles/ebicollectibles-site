import { clerkMiddleware } from '@clerk/tanstack-react-start/server'
import { createMiddleware, createStart } from '@tanstack/react-start'
import { isTrackerHost } from './lib/tracker-site'

const clerk = clerkMiddleware()

// scntcg.com (the price tracker's own site) has no accounts, and Clerk is
// set up for ebicollectibles.com only, so Clerk is skipped there.
const authMiddleware = createMiddleware().server((ctx) => {
  if (isTrackerHost(new URL(ctx.request.url).hostname)) return ctx.next()
  return clerk.options.server!(ctx as never)
})

export const startInstance = createStart(() => {
  return {
    requestMiddleware: [authMiddleware],
  }
})
