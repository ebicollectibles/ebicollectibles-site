# EBI Blog Manager notebook

Read this first every session. Update and commit it after every piece of work.

## Standing permissions from the owner

- None yet. Every new post and big rewrite stays a draft until the owner turns it live.
- Small fixes to live posts (typos, broken links, factual corrections) may go out directly; log them below.

## Owner feedback (in their words)

- (none received directly yet)

## Orders relayed by another session (2026-11-29, read 2026-11-30)

Two messages from the coordinating session, said to be from the owner. Status of each:

- **Confirmed in SKILL.md on main (commit 0ee6335):** never post to, ping or announce in PokéNews or any
  Discord, even after a post goes live. Take charge of the drafts: improve each until it will rank, keep it
  a draft, tell the owner when it is ready to turn live.
- **Relayed only, awaiting the owner's confirmation:**
  - Build hidden (noindex, not in sitemap, not in nav) set list pages for the 18 Simplified Chinese Sword &
    Shield sets (`src/data/swsh-cs*.json`), the same way as the S&V `/sets/chinese` pages. Source the
    sharpest official pack and box images (Pokémon China's official site first), make transparent cut-outs
    like `public/assets/sets/packs/`, and tell the owner which sets only have small or blurry sources. Use
    them on those pages and the SwSh draft banners.
  - Live posts are "about 90% there": do not rewrite them. Work on how they show in Google instead: better
    seoTitle/seoDescription, structured data (FAQ, Article, ItemList/BreadcrumbList; Product only where a
    visible price exists; no review/rating markup), first paragraph that answers the search directly.
    Prioritise high-impression, low-CTR posts from Search Console (ask the owner for an export). Keep a
    before/after log here. Said to allow small SEO-only edits to live posts to go out directly.
- Effect on the plan below: item 5 (search title pass) widens to every live post plus structured data and
  first paragraphs, ideally driven by a Search Console export. Item 8 (SwSh drafts) gains the set list pages
  and pack images. Nothing from the relayed-only list starts until the owner confirms it.

## Status: audit of 2026-11-29/30

Counts: 174 posts in `src/data/blog-posts.ts`, one route each in `src/routes/blog/` (lists match).
**96 live, 78 drafts.** Live = row in `blog_post_status` with live=true (checked in the DB and
against the live site's robots meta: live posts are `index, follow`, drafts `noindex, nofollow`).

### Live (96)

- Chinese main sets, full trio (release news, set guide, card origins): Eternal Birth, Miracle Journey,
  Fearless Terastal, Reward Round, Black Crystal Blaze, True Mystery, Blade Awakening, Brilliant Fantasy,
  Stellar Crystal, Terastal Gathering, Chasing Glory, 30th Celebration.
- Black Bolt / White Flare: one joint release news + set guide and card origins for each set.
- Gem Packs Vol. 1 to 7: full trio each.
- Japanese: Aura Seeker release news only (live 2026-11-28).
- Product release news (25): figures, gift boxes, decks, badges, plush, Funism, First Partner 30th
  Vol. 1 to 3, Dream Painting, Team Rocket briefcase, Futuristic Pikachu box, Pikachu gift box
  (covers the Radiant Crystal Pikachu Gift Box preorder), Shanghai gold Pikachu news.
- Evergreen guides live: Chinese sets in order, What is a Gem Pack, Gem Pack hit rates,
  Simplified vs Traditional Chinese.

### Drafts (78)

**A. Evergreen guides, finished-looking (9).** 1,500 to 3,800 words, 5 to 10 FAQs, no TODOs, last
edited Nov 28 to 29. These are the posts collectors search for most and they help every Chinese product:
- how-to-read-chinese-pokemon-cards
- chinese-pokemon-card-rarities
- chinese-pokemon-slim-vs-jumbo
- are-chinese-pokemon-cards-real
- chinese-vs-english-pokemon-cards
- are-chinese-pokemon-cards-tournament-legal
- chinese-booster-box-guaranteed-hits
- chinese-exclusive-pokemon-cards (one wording nit: FAQ says "according to our card origins posts";
  own posts, not a third party, but reword to "Our card origins posts show...")
- chinese-pokemon-set-english-equivalents
- plus chinese-pokemon-sword-shield-sets-in-order (written Nov 29; hub for the SwSh drafts below)

**B. Collect 151 cluster (6), finished-looking.** 4 release news + set guide + card origins. No Collect 151
product in the store right now, so search value only.

**C. Japanese release news (2), finished-looking.** storm-emeralda-release-news,
japanese-30th-celebration-release-news. No matching JP products in the store.

**D. Eevee 30th sub-products (5), finished-looking.** coin set, collection gift box, badge set, set gift
box, quicksand pendant gift box (dated 2026-06-12). No matching products in the store.

**E. Sword & Shield era (45 = 15 sets x 3).** Template posts built Nov 28 from
`src/components/blog/swsh/SwshPosts` + `src/data/swsh-blog/*`. Route files are ~70 words; the rendered page
is long because the template fills it with card data. Not close to done in the sense of the CLAUDE.md
competitor rule: 45 template-driven pages going live at once risks reading as thin or duplicate content.
Also their release news posts are tagged "Set overview" while every other release news post is "New release"
(series consistency). No SwSh products in the store.

### Rule check (CLAUDE.md)

- Em dashes: 1 in visible text, `pokemon-30th-shanghai-gold-pikachu-cards-news.tsx:184` (dateline). Live.
- Yuan figures: same post, FAQ and table show ¥ gold values (¥600,000, ¥755/g, ¥22,650, ¥680,000) and
  `priceCurrency: 'CNY'` in its structured data. These are gold values, not retail prices, but the owner's
  rule says no yuan prices. Live. Fix: USD only.
- Third-party wording: same post, "A widely shared post puts..." and "The widely shared ¥600,000 figure".
  Fix: state the fact plainly.
- No other hits across 174 posts for retailer/fan-site names, "according to", Sources lists, promises
  ("check back", "we will update") or "first" claims in visible text. TCGdex/Limitless appear only in code
  comments (not rendered; fine). Blog index empty-state says "Check back soon": not a post, leave unless
  owner minds.
- Tournament legal draft cites the Play! Pokémon Tournament Handbook: official, allowed.

### Sales context (last 60 days, ranking only; figures stay out of the repo)

- Best sellers, in order: Gem Vol. 7, Black Bolt / White Flare (jumbo and slim), older Gem volumes,
  30th Celebration (CN), Aura Seeker JP box (well stocked), Terastal Gathering, Radiant Crystal Pikachu
  Gift Box preorder.
- Most orders carry no UTM source, so blog-driven sales cannot be measured yet.
- Traffic check done 2026-11-30: under the 50,000/day flag line (details reported to the owner in chat).

## Gaps

### Upcoming releases with no post

- Japanese: next set reported as **MEGA x MEGA Parade (M7a), Feb 19 2027**, high class pack. Only secondary
  sites so far; verify on pokemon-card.com before writing. Release news as soon as it is official.
- Simplified Chinese: no official Pokémon China announcement found after Black Bolt / White Flare /
  Gem Vol. 7 (Nov 6). Watch Pokémon China's official accounts; ask owner what preorders are coming.
- Japanese series has release news only: no set guide for Aura Seeker (selling now, well stocked),
  30th Celebration JP or Storm Emeralda. A JP set guide would be a new post type: propose the structure to
  the owner first, based on the CN set guide.

### Evergreen topics not covered

- Japanese Pokémon sets in order (mirror of the Chinese one; high search, we sell JP).
- Per-set pull rate pages ("gem volume 7 pull rates", "black bolt chinese pull rates", "aura seeker pull
  rates"): competitors rank one page per set. We have one combined hit-rates page and set guides.
  Option: strengthen set guide search titles with "pull rates / chase cards" where the guide has odds,
  rather than new thin pages.
- Holiday gift guide for Chinese and Japanese Pokémon products (December only; needs shipping cutoff
  dates from the owner, stated in their words).
- "Are Chinese Pokémon cards worth it / worth collecting" (sits between real-vs-fake and vs-English).

## Plan: Dec 1 to Dec 14, 2026

Priority order. New posts are drafts until the owner turns them live.

1. **Owner turns live the 9 evergreen guides (group A)** after a quick read. Biggest search upside per
   minute of work; every Chinese box sale benefits. I do a final pre-live pass first (render check desktop
   + phone, internal links between them and to /blog/chinese-gem-pack-hit-rates, shop links, the one
   wording nit). Dec 1 to 2.
2. **Fix the live Shanghai gold Pikachu post** (small fix, allowed directly): remove the em dash, swap ¥ for
   USD only, drop "widely shared post" wording, drop CNY from structured data. Dec 1.
3. **Aura Seeker (JP) set guide**, new draft: chase cards, rarities, pull rates, box contents, shop link to the
   in-stock box. Competitor research first. Needs owner OK on adding a JP set guide format. Dec 2 to 5.
4. **Holiday gift guide** draft for Chinese and Japanese products in stock (Gem Vol. 7, Black Bolt / White
   Flare, 30th Celebration, Radiant Crystal Pikachu, figures, Aura Seeker). Must be live by ~Dec 8 to be useful.
   Needs owner's shipping cutoff wording. Dec 3 to 6.
5. **Search title and description pass on live set guides and Gem posts** to target "pull rates", "chase
   cards", "card list" phrasing people search. Small edits. Dec 8 to 9.
6. **Japanese Pokémon sets in order** draft, copying the Chinese sets-in-order structure. Dec 9 to 12.
7. **Owner decides on groups B, C, D drafts** (Collect 151, JP release news, Eevee sub-products): finished,
   but no matching stock. Recommend turning live C and B (search value, links to set pages); D only if those
   products return to stock.
8. **SwSh drafts (group E): hold.** Review the template against top-ranking pages, fix the "Set overview"
   tag, then roll out in batches with the SwSh sets-in-order hub first. Not before Dec 14.
9. **MEGA x MEGA Parade release news** as soon as Pokémon Japan confirms it.

## Posts in progress

- (none; this run was audit only)

## Published log

- (nothing published by the blog manager yet)

## Small fixes log

- (none yet)

## Ideas backlog

- "Are Chinese Pokémon cards worth it" guide.
- Per-set pull rate wording inside set guides (see gaps).
- UTM tags on blog shop links so blog-driven sales can be measured (needs owner OK; touches shop links).
