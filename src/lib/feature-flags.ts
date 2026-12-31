// Discount codes (/admin/referral-codes): referral codes (5% off for a
// friend) and welcome codes (one person, one first order). false hides the
// code box on the cart and checkout pages, ignores any code an old cart
// still holds, and hides the admin nav link. Turned back on Dec 26, 2026 for
// welcome codes; no referral codes have been issued.
export const REFERRAL_CODES_ENABLED = true

// Hides the "Have a code?" box on the cart and checkout pages while codes
// stay switched on. A code already applied to a cart still shows and counts.
// Hidden at the owner's request on Dec 31, 2026.
export const CODE_BOX_VISIBLE = false

// Temporary on/off switch for the whole Acrylic Cases category, at Leon's
// request — flip back to true to bring it back. Kept here (not inline)
// since it's referenced from nav (header + footer) as well as shop
// filtering, search, and homepage ranking, so one flag hides it everywhere
// rather than just off the nav.
export const SHOW_ACRYLICS = false

// hello@ebicollectibles.com isn't set up yet (mail bounces) — hides the
// "Contact us" section on /privacy and /terms-of-service until the
// ebicollectibles.com domain email is finished. Flip back to true then
// (or point those sections at eastblueinternational@gmail.com instead,
// like the refund-policy page already does for cancellation requests).
export const SHOW_CONTACT_EMAIL = false

// Shippo itself is wired up and verified working (real API key + ship-from
// address as Cloudflare Worker secrets, live-tested 2026-09-21 against both
// Honolulu, HI and Anchorage, AK). But no products have a real weightLb set
// yet, so resolveHiAkShippingRate (server/shippo.ts) falls back to a flat
// 0.5lb guess per item for every line — that's fine for something small, but
// badly undercharges for anything heavier (e.g. a sealed booster box),
// recreating the exact under-charging risk this feature exists to avoid.
// Block AK/HI checkout again until product weights are actually filled in
// via the admin form, then flip this back to false.
export const BLOCK_HI_AK_CHECKOUT = true
