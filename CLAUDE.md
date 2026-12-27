# EBI Collectibles site: standing rules

## Blog banners

The owner wants every blog banner to look like part of one set. Do not deviate
from these when making a new banner or changing an old one.

**Canvas**

- Design on a 1920x1080 canvas. Export the banner at 1600x900 as WebP.
- Every banner also needs a `-800.webp` copy (800x450) for phones and a
  1200x630 JPG social banner in `public/assets/share/blog-<name>.jpg`, cropped
  from the centre of the banner. Regenerate both whenever the banner changes.

**Logo (fixed, never adjust per banner)**

- The EBI Collectibles logo is the white mark from `public/assets/ebi-logo.jpg`,
  colour `rgb(243, 245, 248)`.
- On the 1920x1080 canvas it is **80px tall with its top-left corner at
  (150, 120)**. On the exported 1600x900 file that is the box from (125, 100) to
  (384, 167).
- Same size and position on every banner type: release news, set guide, card
  origins, and anything new.
- `src/data/blog-banner-logo.test.ts` measures this on every banner and fails
  the build if one is off. Do not loosen that test to make a banner pass; fix
  the banner.

**Left column**

- All text in the left column starts at x = 150 on the 1920 canvas, in line
  with the logo.
- Keep a clear gap between the end of the title and the artwork on the right.
  Shrink the title a step before letting artwork touch it.

**Artwork on the right**

- Show the whole product or card. Never let it run off an edge or get cut off.
- Compose one group. Do not scatter separate cut-outs with gaps between them.
- When two products are a pair, mirror them about a centre line: same size,
  same distance from the centre, opposite tilt, and no overlap in the middle.
- Do not shrink products to make room. Tuck secondary items further behind the
  main ones instead.
- Use sharp source images. If the only source is small, say so before using it.
- Backgrounds stay an even dark wash. No pale boxes or recognisable shapes
  showing through behind the artwork.

**Which card or product leads**

- Lead with the set's mascot or most recognisable card, the one on the pack or
  in the set's name. A Chinese Exclusive that is not the mascot goes in the
  supporting row.
- Supporting rows on set guide banners use Special Art Rares.

**Files**

- Banner scripts and source images are kept outside the repository.
- Product photos and banners on white must not get a white box behind them on
  dark pages: save cut-outs with transparency.

## Traffic check

The site runs on the Cloudflare Workers free plan: 100,000 Worker requests per
UTC day, after which the site fails until 00:00 UTC. The owner does not want an
automated alert. When working with the owner, occasionally check recent daily
Worker requests (Cloudflare GraphQL, `workersInvocationsAdaptive`) and tell
them if any day has passed 50,000, and recommend Workers Paid ($5/month) before
a big release if it is getting close.

## Database usage (Neon)

On 12/26/2026 the store nearly went down: every page view read the whole
products table (about 200 KB) from the database, which used 24.7 GB of the
25 GB monthly data transfer on the free plan. The owner moved to the Neon
Launch plan that day and does not want this to happen again.

- Nothing that runs on every page view may read from the database for an
  anonymous visitor. Data every page needs (the catalog, the live blog list)
  goes through `src/server/edge-cache.ts`, which keeps a copy and only
  downloads again when a fingerprint of the data changes.
- `src/server/root-loader-guard.test.ts` fails when something new is called
  from the root loader. Do not add a name to its list without checking that
  the call makes no database read per request. Do not loosen the test.
- Never `select()` a whole table to use a few columns or rows of it on a
  public page. Select the columns needed, or read from the cached catalog.
- When working with the owner, check Neon's usage along with the traffic
  check: `get_project_consumption` (org `org-holy-silence-75593793`, project
  `long-dust-95129733`, metric `public_network_transfer_bytes`, daily). Tell
  them if a day passes 500 MB or the month is on course for more than 15 GB.
  Also look in Gmail for unread "Neon Alerts" emails; the 12/23 warning sat
  unread for three days.
- Neon has a $30 a month spending notification (email only). Never turn on
  suspension for it: that would take the store down when it is reached.
- `/api/cache-status` shows the cache counters of the server that answered.
  After a change to caching, `loads` should stay near zero while `memoHits`,
  `edgeHits` and `revalidated` grow.
- Edits made straight in the database appear on the site within 5 minutes.

## Blog writing

- Before writing or upgrading any blog post, research the competition first:
  search what people actually search for on the topic, read the pages that
  rank at the top, and work out what they do well and what probably ranks
  them (search title, coverage, checklists, tables, odds, FAQ, images,
  freshness, structure). Then write the post to beat them on the first try:
  cover everything they cover, add what they are missing, and present it more
  clearly. Do not wait for a second pass to close the gap.
- Beating competitors never overrides consistency. Keep the blog's unified
  look, voice and theme. When a post belongs to a series (release news, card
  origins, set guide, sets in order, or any other repeating post type), copy
  the structure of the existing posts in that series: same section order,
  headings style, components, tables, FAQ placement, banner style and tone.
  Add the extra depth inside that structure instead of inventing a new
  layout. Only carry a section over where it naturally fits the product:
  products differ (a badge set has badges, not a card list), so leave out or
  adapt a section that does not apply rather than forcing it. If something
  new is worth adding to one post in a series, say so and offer to add it to
  the other posts where it naturally fits, rather than letting one post
  drift.
- No third-party sources in blog posts. Never name or cite a fan site,
  database, news site or retailer in visible text: no "according to",
  "TCGdex credits", "Bulbapedia lists", "X reports", "launch coverage says",
  "in an interview with", and no Sources list. State the fact plainly.
  Research sources only to check facts; they stay out of the post.
- Official references are welcome: Pokémon, Pokémon China, The Pokémon
  Company, the official site, official card database, official announcements
  or official social accounts ("Pokémon China's odds chart", "the official
  site says") can be named, since they add authority.
- No promises the owner did not ask for: no "we will update this post", "we
  will email you", "check back" or similar. Only state commitments the owner
  has made, in their words.

## PokéNews Discord channel

- Never post to the PokéNews Discord channel on your own. Only post there what
  the owner explicitly hands over for it, one post at a time. Publishing a blog
  post does not mean it goes to PokéNews.
- The webhook URL is a secret: never put it in the repository.

## Prices

- The price customers see and pay comes from Square. The site's own stored
  price is never used for Square-linked products, so price changes are made in
  Square only. The site's "compare at" (was) price is still set on the site,
  since Square has no equivalent; it drives the Sale badge.

## DropNotify affiliate links

- r/TheTrainersCollective, r/pokemondealsusa and r/PokemonDropNotify are all
  owned by DropNotify. Every tracked link made for a post in any of them must
  credit DropNotify: its short link destination ends in `?ref=dn` (or adds
  `ref=dn` to an existing query string). Test the redirect before handing it
  over, then take the test click back off the count.

## Gem Pack set files and the SCNTCG price tracker

- SCNTCG (repository `scntcg/scntcg-site`) is a separate site with its own
  developer session. It keeps its own Gem Pack card list and compares it
  against the Gem Pack set files here.
- When a Gem Pack set file (`src/data/gem-vol-*.json`) is added, or its card
  names, numbers or rarities change, tell the SCNTCG dev session what changed.
- The same applies to `src/data/csv10.json` (Chasing Glory),
  `src/data/black-bolt.json` and `src/data/white-flare.json`: SCNTCG tracks
  their chase cards, so tell its dev session when card names, numbers or
  rarities in those files change.
- Do not name or link SCNTCG anywhere on the EBI Collectibles site.

## Square stock changes

- Never stamp a Square stock count with a time in the future. Run `date -u`
  right before the call and use a time a few seconds before it. Never round up
  to the next minute and never guess the time.
- Square orders its stock history by the stamped time, not by when the change
  arrived. A count stamped later than a sale erases that sale, and the item
  then oversells. This oversold a Gengar lenticular card on 12/23/2026.
- When adding newly arrived units to an item that is already in stock, use an
  adjustment that adds the number received, not a new total count. An
  adjustment cannot wipe out a sale that lands at the same moment.
- After every stock change, read the count back and look at the item's stock
  history for a sale in the minutes around the change. If there is one, check
  the count reflects it before moving on.
- After changing stock on several items, compare each one with the Inventory
  tab of the accounting sheet and tell the owner about any that differ.

## Shippo

- "Shippo the orders" (or "shippo" an order) means: find the labels the owner
  already made in Shippo and log them in the Orders sheet (tracking, carrier,
  weight, dims, cost, platform, payment, dates). It never means making labels.
- Never buy, create or purchase a shipping label for the owner, in Shippo or
  anywhere else. Labels the agent makes are not valid. Reading Shippo
  (transactions, orders, rates, parcels) is fine; writing to it is not.
- If an order has no label in Shippo yet, leave its shipping cells blank and
  say which order is missing one.
