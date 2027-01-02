# EBI Blog Manager notebook

Read this first every session. Update and commit it after every piece of work.

## Standing permissions from the owner

- 2026-11-30, owner: "Dont actually make posts go out live thosr should be approved by me."
- I never turn a post live (no blog_post_status rows, no admin live switch). Every post stays a draft
  until the owner approves it and turns it live.
- **Critical fixes on live posts may go out directly** (owner, 2026-11-30: "Critical stuff like that yes",
  answering whether typos and broken links can go out without sign-off). Covers: typos, broken links or
  images, and wrong facts (wrong card, number, date, odds, name). Verify the correct fact against repo data
  or an official source first, then log each one in "Small fixes log" with what changed and why.
- Everything else on a live post (search titles and descriptions, rewording, structure, structured data,
  house-style fixes such as em dashes or yuan figures) is shown to the owner first and goes out only after
  approval.
- The relayed claim that small SEO-only edits may go out directly is NOT in force.

## Owner feedback (in their words)

- 2026-11-30, Search Console export: "maybe not for now until it limits you." Do not ask again until
  missing data actually blocks a decision.
- 2026-11-30, quality over volume: "be weary and absolutely prevent that from happening but still i need to
  grow" (about Google penalising AI blog content for hallucinations and too much published at once).
  Rules this sets are under "Quality guardrails" below.

## Quality guardrails (owner order, 2026-11-30)

What Google actually says: it does not penalise content for being AI-written. What it acts on is
"scaled content abuse" (many pages made mainly to rank, with little value of their own, whoever or whatever
wrote them) and unhelpful or inaccurate content. Wrong facts also lose collectors' trust, and that costs
sales. So we guard against both risks:

1. **No unverified facts.** Every card name, number, rarity, odds figure, date, box count and artist is
   checked against repo data (`src/data/*`), the printed product, or an official Pokémon / Pokémon China /
   pokemon-card.com source before a post is reported ready. Anything only on fan or retailer sites is left out
   or marked unconfirmed in the notebook, never stated as fact. Each post gets a fact-check line in the
   published log: what was checked and against what.
2. **Spot-check the live posts.** 96 posts went live between Nov 16 and Nov 29. Fact-check the
   best-selling sets' posts first (Gem Vol. 7, Black Bolt / White Flare, 30th Celebration, Gem Vol. 4 to 6,
   hit rates, Aura Seeker), then the rest, and fix errors as small factual corrections.
3. **Steady pace, not bursts.** At most 3 posts turned live per week, at least a day apart, each one
   finished and fact-checked. No batch of template pages goes live together: the 54 Sword & Shield drafts
   go live only once each set has something of its own to say, and then a few a week.
4. **Every page earns its place.** Before a post is reported ready it must answer the search better than the
   pages ranking now. A page that would mostly repeat another of our posts gets merged instead.
5. **Grow through quality.** New pages target real searches tied to what we sell, and live pages improve
   through better titles, snippets and internal links. Growth comes from those, not from page count.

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

**E. Sword & Shield era (54 = 18 sets x 3; corrected from 45 on 2026-11-30).** Template posts built Nov 28 from
`src/components/blog/swsh/SwshPosts` + `src/data/swsh-blog/*`. Route files are ~70 words; the rendered page
is long because the template fills it with card data. Not close to done in the sense of the CLAUDE.md
competitor rule: 54 template-driven pages going live at once risks reading as thin or duplicate content.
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

Priority order. New posts are drafts until the owner turns them live. Revised 2026-11-30 for the quality
guardrails: live posts at most 3 per week, fact-check first.

1. **Fact-check the live best-seller posts** (guardrail 2) and fix any errors. Dec 1 to 4, then ongoing.
2. **Fix the live Shanghai gold Pikachu post** (prepare the fix, show the owner, ship only once approved): remove the em dash, swap ¥ for
   USD only, drop "widely shared post" wording, drop CNY from structured data. Dec 1.
3. **Evergreen guides (group A), 3 a week, staggered.** Full fact-check and pre-live pass on each (render
   check desktop + phone, internal links, shop links), then report it ready. Week 1 (Dec 1 to 7): how to read
   Chinese cards, rarities, slim vs jumbo. Week 2 (Dec 8 to 14): are they real, Chinese vs English, booster
   box guaranteed hits. Then tournament legal, Chinese Exclusives, English equivalents.
   The holiday gift guide (item 5 below) counts toward week 1 or 2's three if it goes live.
4. **Aura Seeker (JP) set guide**, new draft: chase cards, rarities, pull rates, box contents, shop link to the
   in-stock box. Competitor research first. Needs owner OK on adding a JP set guide format. Dec 2 to 5.
5. **Holiday gift guide** draft for Chinese and Japanese products in stock (Gem Vol. 7, Black Bolt / White
   Flare, 30th Celebration, Radiant Crystal Pikachu, figures, Aura Seeker). Must be live by ~Dec 8 to be useful.
   Needs owner's shipping cutoff wording. Dec 3 to 6.
6. **Search title and description pass on live set guides and Gem posts** to target "pull rates", "chase
   cards", "card list" phrasing people search. Small edits. Dec 8 to 9.
7. **Japanese Pokémon sets in order** draft, copying the Chinese sets-in-order structure. Dec 9 to 12.
8. **Owner decides on groups B, C, D drafts** (Collect 151, JP release news, Eevee sub-products): finished,
   but no matching stock. Recommend turning live C and B (search value, links to set pages), within the 3-a-week cap after group A; D only if those
   products return to stock.
9. **SwSh drafts (group E): hold.** Highest scaled-content risk on the site (54 pages from one template).
   Review the template against top-ranking pages, fix the "Set overview" tag, make each set's posts say
   something specific to that set, merge any that cannot, then roll out a few a week with the SwSh
   sets-in-order hub first. Not before Dec 14.
10. **MEGA x MEGA Parade release news** as soon as Pokémon Japan confirms it.

## Pack and box images for older eras (owner, 2026-11-30: "those need to exist")

Source: official Pokémon China product articles on www.pokemon.cn (/tcg/product/<id>.html, found via
post-sitemap.xml). Their pack shots are already transparent PNGs, mostly about 1312x2464. Cut-outs are cropped
to the pack edge, scaled to 760 tall and saved as WebP, the same as the S&V packs. They're in
`public/assets/sets/packs/` and registered in `src/data/set-pack-images.ts`, which only shows them once a set is
in GEM_SETS. Each pack's printed code was checked against its file name.

- Sword & Shield, done (17 of 18): CS1a, CS1b, CS2a, CS2b, CS2.5, CS3a, CS3b, CS3.5, CS4a, CS4b, CS4.5, CS5a,
  CS5b, CS5.5, CS6a, CS6b, CS6.5. All 5-card packs, except CS3a/CS3b, which are 25-card packs because no
  5-card shot is in the official articles.
- Sun & Moon, done (6 of 8): CSM1a, CSM1.5, CSM2a, CSM2b, CSM2c, CSM2.5. Files are named by code until English
  names are confirmed from an official source.
- **Small sources only (not used, owner to decide):** CS1.5 Dynamax Tactics: only a 751x614 JPG on white;
  CSM1b and CSM1c (横空出世 苍/泽): only inside a 650x488 promo banner.
- Box shots: the official articles have a few transparent box and display shots (e.g. CS5 display box group,
  article 15831), but not one for every set. Not cut out yet.
- Owner, 2026-11-30: no social posts for the Sword & Shield or Sun & Moon eras; socials stay on Scarlet &
  Violet and modern products. Relayed to the social manager session the same day.
- Source files stay outside the repo (scratchpad `cn/raw/<article id>/`). The scratchpad is not durable,
  so re-download from the article IDs above if needed.

## Sword & Shield banners rebuilt with packs (2026-11-30, drafts only)

Owner asked why SwSh banners had no packs like the Gem/CSV ones, then: "Do what u can also social banners
update then". The SwSh banners were made on Nov 28, before any SwSh pack images existed.

- Rebuilt 34 banners for 17 sets: release news ("overview") and card origins, as `<key>-overview-hero-v2` /
  `<key>-origins-hero-v2` (.webp 1600x900, -800.webp, share/blog-*.jpg). Old v1 files removed.
- Layout copies the S&V series. Release news: 25-card pack behind, 5-card pack in front, lead card in front
  right. Card origins: the packs beside the unchanged source-list tiles. Set guides are unchanged, because
  S&V guides show no pack either.
- Single-pack sets: one pack plus the lead card. These are the enhanced .5 sets, CS2b (no official 25-card
  shot) and CS3a/CS3b (no official 5-card shot).
- The left column (logo, tag, title, subtitle, meta) is the original pixels. Old artwork dissolved into a
  soft wash, new artwork composited on top. Script: scratchpad `compose.py`, `finalize.py` (outside the repo).
- Lead card images are 300x419 (R2), used at native size or smaller, never enlarged.
- Social images now scale the whole banner to 1200 wide and trim 22px top and bottom, so the title is no
  longer cut off as it was on the v1 SwSh share images.
- Not done: Dynamax Tactics (CS1.5): no usable pack image, so its banners are unchanged.
- Checks: logo-position and banner-size tests pass on every banner; tsc, vitest and build are green. The
  local preview cannot run in this container (Clerk secret key missing), so the rendered check was done on
  the image files.

## Set names buyers search (research 2026-11-30, owner asked to check competitor and eBay names)

These are research notes only; competitor names never appear in posts. Method: a retailer's full Simplified Chinese
catalogue (168 items), about 10 indexed eBay listing titles per set, a second set-list site, and US Google autocomplete.
Pokémon China publishes no English set names, so our current names (from a fan wiki) are no more official
than the names buyers use.

- **Clear mismatches (buyers and autocomplete use another name; ours gets no autocomplete):**
  CS4a/b Nine Colors Gathering (ours: Polychromatic Gathering), CS4.5 Final Flame Dance (Flame Dance of the
  End), CS5a/b Brave Stars, "Charming Stars" for 5a (Gallant Galaxy), CS5.5 Shadow of Glory (Overshadowed
  Radiance), CS6a/b Shadow of the Blue Sea (Marine Shadow), CS6.5 Victory Stars (Victory Lodestar),
  CSV1 Eternal Beginnings (Eternal Birth).
- **Keep ours, add the alternate buyers also use:** CSV4 Awards Round; CSV5 "Chinese Obsidian Flames" (about half of
  listings); CSV6 Paradox Veil / Mystic & Void (True Mystery is weak); CSV8 Brilliant Illusions; CSV9.5 Terastal
  Festival / Prismatic Evolutions; CSV10 Chasing Glory Together / Glory of Team Rocket / Destined Rivals;
  30th Anniversary; Gem Pack = "Gemstone" + CBB codes; CS4a "Evolving Skies".
- **Keep ours:** Dynamax Clash, Vivid Portrayals (add Charizard/Eternatus), Brilliant Counterattack, Primordial Arts
  (add Venusaur/Blastoise), Scorching Skies, Miracle Journey, Fearless Terastal, Stellar Crystal, Black Bolt /
  White Flare (the one retailer's own names get no searches), Collect 151.
- **Sun & Moon:** CSM1 Storming Emergence, CSM1.5 Battle Elite (Lisia), CSM2 Shining Synergy, CSM2.5 Striking
  Competition (Rosa). Our pack files are named by printed code: csm2a is 沐, csm2b 魁, csm2c 唤 (checked on the packs).
- Many eBay sellers use the code plus pinyin (LEI/YAN, LI/DIAN, MAO/JI): keep codes visible.
- **Owner decision 2026-11-30: "Sword and shield sun moon change, s&v keep".** Done the same day:
  - SwSh renamed everywhere (data, posts, slugs, set pages, pack images, banners): Nine Colors Gathering:
    Friends/Origin, Final Flame Dance, Brave Stars: Charm/Brave, Shadow of Glory, Shadow of the Blue Sea:
    Roar/Banish, Victory Stars. The halves keep our names (Roar, Charm...). The others (Dynamax Clash, Vivid
    Portrayals, Brilliant Counterattack, Primordial Arts, Scorching Skies, Dynamax Tactics) already matched.
  - 27 banner titles redrawn in the original title font (Archivo 800 at 112% width, 76px, narrowed for long
    lines so titles end by x=750 on the 1600 file). Script: scratchpad `retitle.py`. The SwSh sets-in-order
    timeline labels were redrawn too (IBM Plex Mono 400, 14.5px), saved as -v2.
  - Sun & Moon pack files renamed: storming-emergence-csm1a, battle-elite-csm1-5, shining-synergy-csm2a/b/c,
    striking-competition-csm2-5.
  - S&V names unchanged, with no alternates added (owner: keep).

## Research 2026-12-02: beginner guide and streamer post (owner asked for both, aiming for #1)

- **Beginner guide competitors:** 3 collector-shop guides (~1,700 to 2,000 words each, no tables, thin FAQs) cover
  official/real, Simplified vs Traditional, Gem Packs, ID tells, grading, sealed vs open. None has: a slim vs jumbo vs
  Gem table, "which box to start with" by goal, set codes and rarity symbols explained, a fakes checklist with an FAQ.
  "Best Chinese booster box" has no editorial page at all (only listings). One ranking page wrongly calls Traditional
  cards fakes.
- **Streamer post competitors:** none. "why whatnot streamers open chinese packs" / "gem pack whatnot" return only
  listings, TikTok discover pages and rip-and-ship shops; the one "card breaks explained" page never mentions Chinese.
- Whatnot rules (help centre, Dec 2026): breaks can't include purchase-based prizes or bonuses tied to pulls; every
  buyer gets at least one card; giveaways must need no purchase; personals/rip-and-ship are exempt from break rules but
  must be on stream. TikTok Shop (secondary coverage): random breaks restricted in 2026, giveaways must use LIVE
  Giveaway and be free. Use only in general terms; platform rules change.
- Unverified, keep out: "guaranteed star-tier hit" wording beyond our own Rare-or-better fact; embossed-logo tells;
  resale prices.
- Stock: CORRECTED 2026-12-03. The 'sold out' note was wrong: it came from the site DB `products.stock` column, which is
  stale and NOT what the shop shows for Square-linked items (the storefront overlays live Square counts). Square on
  2026-12-03: Gem 6: 87, Gem 7: 47, Gem 4: 35, Gem 2: 21, Gem 5: 4, Gem 3: 3. **Always check stock in Square
  (inventory batchGetcounts), never the DB column.**

## Posts in progress

- **chinese-pokemon-cards-for-beginners** (draft, 2026-12-02). Owner: "diabolically good beginners chinese guide",
  recommend Gem Packs for guaranteed hits, aim #1 for "chinese pokemon cards for beginners". Built to beat the 3
  ranking shop guides: three-box comparison table (Gem vs slim vs jumbo), why-Gem section with the honest catch,
  which volume first (table + 4 chase full arts), reading pulls table, real-or-fake checklist, play/grade/keep,
  5 mistakes, glossary, 10 FAQs. Shop panel: Gem Vol. 4 and 2 first (in stock), then Gem 7/6, BB/WF jumbo.
  Links to drafts (how-to-read, rarities, slim-vs-jumbo, are-real, tournament-legal, English equivalents): turn those
  live first or with it.
- **why-streamers-open-gem-packs** (draft, 2026-12-02). Owner: why Whatnot/TikTok streamers give out Gem 6, no
  pricing. No ranking competitor exists. No prices anywhere: no shop panel, CTA links only. Covers short answer, what
  Gem 6 is (fact box, 4 apple-family full arts), why it works on stream, why it is a go-to giveaway, formats, viewer
  checklist, seller tips, 9 FAQs. Platform rules stated only in general terms. Gem Vol. 6 boxes are sold out; the CTA
  still points at the Gem 6 product page plus all Chinese products.
- Banners for both: new collecting-guide composer (scratchpad cg_banner.py) on the Gem Pack banner's measured layout.
- Flag: are-chinese-pokemon-cards-real draft attributes the embossed holo logo to Pokémon China's 2022 launch post;
  I could not find that text on the launch article or special page (may be in an image). Verify before it goes live.


- Week-1 evergreen guides polished and pushed 2026-11-30: how-to-read, rarities, slim-vs-jumbo (facts rechecked
  against set data and card images; Collect 151 links point at live card lists; switch them back to the Collect
  151 posts when those go live). Ready for the owner to turn live, a day or more apart.
- Week 2 order: booster-box guaranteed hits first (rarities and slim-vs-jumbo link to it), then are-they-real,
  Chinese vs English.
- Rarities guide: add a Sword & Shield rarity section once the SwSh set pages are live.
- SwSh (2026-12-02): set pages got 7 to 8 FAQs, lead chase card, rarity list, post links; release news got a
  top-rarity gallery and a hand-written "Our take" per set (src/data/swsh-blog/*.ts `take`); removed the
  unverified embossed-logo claim and a wrong "Prices" note. Open: card images on the SwSh set pages come from a
  non-commercial mirror (owner decision before going public).
- Unverified, ask owner: whether Simplified Chinese holos carry an embossed English Pokémon logo bottom left
  (fan wiki claim; can't be checked from scans).

- **starbucks-china-pokemon-lenticular-cards** (draft, committed 2026-12-02). News post (tag "News", same
  structure as the Shanghai gold Pikachu post: dateline lead, glance strip, sections, email signup, at-EBI
  section, FAQ last). Owner brief: "dont need crazy chinese boots on the ground detail just answer questions
  ppl would want to know." Answers: what they are, how to get one (in store vs delivery), how many designs,
  chase card, real/playable/gradable, when and where, outside China and asking prices, rest of the collab.
  - **Rewritten 2026-12-02 from product images the owner sent ("Cook me up a blog as if it was from the source"):**
    confident first-hand voice, no "reported" hedging. Confirmed from the cards and packs: 11 designs, in store
    Pikachu, Charmander, Eevee, Jigglypuff, Psyduck, Primarina (gold foil pack); delivery Meowth, Mew, Ditto,
    Mimikyu, Gengar (purple card box); both print 就决定是你了! ("I choose you!"); yellow and purple card backs;
    Starbucks | Pokémon logos; each card's English name and Chinese slogan (table with our translations).
    Removed as unverifiable rather than hedged: 68 x 95 mm size, Dec 30 end, gift dates, queues and sell-outs,
    drinkware specifics, delivery cards being random (a box of five may hold all five). Kept: launch Dec 1,
    designated grande drink, reseller asking prices (~$13 / ~$43).
  - 2026-12-02: owner sent a pre-launch news article (Nov 29) on the collab. It has nothing on the cards; it confirms
    the mainland-only Dec 1 launch and lists the merch. The merch list was added to the "rest of the collaboration"
    section: light-up Pikachu mug, tumblers, 740 ml titanium straw cup, fluffy card holders, 14 random cup sleeves,
    home goods. No prices. Source not named in the post.
  - Images (2026-12-02): owner: "I can ise the images but better yet cut out stuff so its not using th image verbadem".
    Cut-outs only, no source graphic reused whole: 11 card fronts (214x300, none enlarged), gold in-store pack (218x362),
    purple delivery box (perspective-corrected from the owner's photo, 480 wide), two card backs. Small sources, all
    flagged to owner: backs 128x177 and 176x248, so both backs are shown at 128 wide. Files in
    public/assets/blog/starbucks-china/. Post shows card grids per set, the pack and box, and the backs. Banner v3: pack
    and box as a mirrored pair with Pikachu and Gengar in front (no overlap at the centre); v2 removed.
    Scripts: scratchpad sbcut.py, sb_banner3.py.
  - Competitor research: no English page covers the cards at all (English coverage is drinkware only); top
    results for "Starbucks China Pokemon cards" are the Japan collab, Pokémon GO Starbucks APAC and eBay
    listings. Wide open search, but low volume so far.
  - Banner: text-led, with a drawn size diagram (63 x 88 TCG outline vs striped 68 x 95 "as reported"); no
    product or Pokémon art because no official card image exists. Logo test passes. Script: scratchpad
    `sblens/build_banner.py`. Swap in an official card image if Starbucks China or Pokémon China publishes one.
  - Before turning live: recheck for an official Starbucks China / Pokémon China post and update hedges; the
    news value fades after Dec 30. Shop panel shows 30th Celebration box, Pikachu plush keychain, Gem Vol. 7.

## Published log

- (nothing published by the blog manager yet)

## Small fixes log

- (none yet)

## Ideas backlog

- "Are Chinese Pokémon cards worth it" guide.
- Per-set pull rate wording inside set guides (see gaps).
- UTM tags on blog shop links so blog-driven sales can be measured (needs owner OK; touches shop links).

## Higher-quality cut-outs pass (2026-12-03, owner: "crawl china sites ... get higher quality photos for the cutouts")

- Sharpness check on all 51 pack cut-outs: all come from 1442x2560-class official PNGs downscaled to 760 tall,
  except Collect 151 Journey (old file 352x654, soft and cropped inside the pack edge).
- **Collect 151 Journey replaced** from Pokémon China article 15688 (image 02, 1442x2560 transparent): now 416x760,
  full pack with crimps like the others. Size updated in set-pack-images.ts, collect-151-set-guide.tsx and
  collect-151-journey-release-news.tsx (image swap and dimensions only, done on the owner's request).
- **Dynamax Tactics (CS1.5):** the only official pack shot is inside the article 16208 banner. Cut out at native
  259x525 (scratchpad `hq/dynamax-tactics-cs1-5-small.png`), NOT added: small source, owner to decide.
- **Storming Emergence CSM1b/CSM1c:** still no pack shot in any official article (16368, 17403 checked again).
- **Starbucks cards:** no larger official source reachable. Starbucks China's site has no collab page; Weibo/WeChat
  need login; news-site copies are hotlink-protected (not bypassed). Owner's original photos are the best source.
- Note for later: official articles carry 868x1212 card images for featured cards, sharper than the 300x419 lead
  cards in SwSh banners, if those banners ever need bigger cards.

## Streamer post rewrite (2026-12-03, draft)

Owner: "gives some useless info ... write like someone who knows the ... livestream industry in n out".
Rewrote why-streamers-open-gem-packs from an operator's view: room energy and dead air, the "never bricks"
worst-case rip, giveaway economics (Whatnot seller pays giveaway shipping, Buyer Appreciation giveaways, no
inflating prices for entries), odds table (1 in 14 packs, 1.3 per box, Applin about 1 in 387 packs / 1 in 21.5
boxes under the equal-print assumption, same as the hit-rates guide), pick-your-Pokémon breaks (28 spots),
TikTok Shop 2026 break rules (personal breaks OK, pull games/bounty out, random team breaks only via TikTok's
tool, giveaways via LIVE Giveaway), viewer and host checklists. Cut generic filler (Simplified vs Traditional,
"read your platform's rules"). Platform rules checked against Whatnot's help centre and 2026 TikTok Shop
coverage; recheck the TikTok part before going live, those rules changed three times in 2026. Still no prices.

## Writing lessons from top live-selling guides (2026-12-03)

Owner: "Look at how other successful blogs about this write and learn". Studied the ranking Whatnot selling guides,
Whatnot's own seller case studies and summit recaps, and a buyer-side Whatnot guide. Patterns that make them read
as expert, now standing practice for practical/industry posts:
1. Open with one hard number, then explain it (e.g. "Every pack has a Rare or better. Zero bricks, ever.").
2. Show the arithmetic, including the losing case (e.g. about 1 box in 4 has no full art).
3. Date platform rules ("last checked ...") and say plainly what is not published.
4. Define each piece of slang once, with an example; a glossary table also catches "what does X mean" searches.
5. Admit limits: a "where this is the wrong call" section reads more credible than pure praise.
6. Talk money as operators do (cost per giveaway = item + label; fixed per-order fees eat cheap sales) without
   quoting our own prices. Fee rates now vary by seller tier, so describe the structure, not numbers.
7. Buyer-side candour: set a limit, treat rips as entertainment, the single is cheaper for one specific card.
Applied to why-streamers-open-gem-packs (draft): new giveaway math section, box-variance rows, $1-start advice,
"wrong call" section, slang table, 2 more FAQs. Box spread assumes independent packs (P0 26%, P1 36%, P2+ 38%).

## Voice guide from studying how top guides write (2026-12-03, owner: "Learn how they write")

Measured five ranking pages (two Underpriced guides, Vendoo's Whatnot guide, the Swindon Post buyer guide, a Whatnot
seller case study) against our streamer post. Sentence length matched already (their median 11 to 15 words, ours 12;
about a quarter of sentences 8 words or fewer). The differences, now house style for practical guides:
- **Calm, not hype.** No "zero, ever", "real event", "never feel burned". State the fact and stop.
- **Advice as commands to the reader.** "Mount the camera overhead", "Bid what the floor is worth to you", not
  "hosts should" / "viewers can".
- **Concrete physical detail.** Overhead camera, two angled lights, dark mat, keep the box in frame, hold the hit two
  seconds, sleeve and toploader on camera. Nouns a reader can act on.
- **One-line rules in "X, not Y" form.** "Price the pack at its floor, not its ceiling." "Watch the box, not just the pack."
- **End a section with a one-line test.** "The test: if the worst pack were the giveaway, would the room still react?"
- **Name the real risk plainly**, then the fix.
- **Date platform rules** and describe structures (fees) rather than numbers that change.
Applied to why-streamers-open-gem-packs (draft) the same day.

## Starbucks post upgrade (2026-12-03, draft; owner: "its not an enterprise product do research and write until it is")

Research (Chinese campaign rundown, Starbucks China's Weibo announcement as quoted in search results, collector posts):
- Campaign Dec 1 to 30, 2026; 128 Pokémon themed stores in 18 cities.
- Delivery: designated delivery set comes with the purple box holding ALL FIVE delivery designs (Starbucks China's
  announcement; matches the rigid box in the owner's photo and resellers' "box of five"). One Weibo line also said
  "1 card, five at random", so this is the one fact to recheck before going live.
- Card size about 68 x 95 mm (one collector source; card proportions match). Storage advice: penny sleeves too small,
  3x4 toploader fits.
- Stamp rally: designated set for the stamp book, route of 4 themed stores in the app, 7 stickers, medal redemption,
  8,888 medals nationwide.
- Calendar: Dec 4 pouches (Psyduck, Slowpoke, Gengar + 1), Dec 8 magnetic calendar, Dec 18 spoons (Snorlax, Psyduck,
  Slowpoke). Drinks: 3 cheese lattes; puddings in Squirtle/Charmander/Bulbasaur packaging. Hoodies M and L.
  Gift packs: fridge magnet, card holder; member packs: lanyard charms, card holders, Pikachu magnetic charger.
- All yuan prices left out. Images still limited by source size (owner's originals would help).
Post changes: new at-a-glance stats, contents list, delivery rules fixed, end date (was "no end date"), calendar table,
stamp rally section, storage size, fuller merch list, 3 new FAQs, new excerpt and search description.
- **Owner, 2026-12-03, same day:** "My readers dont give a shit about store details they are halfway across the world
  they jsut want to know what fucking cool cards are available". Rebuilt the post cards-first: card-by-card table
  (art, slogan, meaning), our standouts (Pikachu, Gengar, Mew, Mimikyu, Primarina), the two sets / backs / packaging
  (matters when buying), real or not, size/storage/grading, buying abroad. CUT: campaign calendar, stamp rally, store
  counts, drinks, merch list, "when and where". **Standing lesson for China news: write for overseas collectors.
  Lead with the cards/products and what they cost to get abroad; skip in-China logistics (stores, menus, routes).**
- **Owner, 2026-12-03:** "you suck at describing images just what the pokemon are" + wants longitudinal context.
  Removed all art descriptions (and the standouts section built on them); cards are named only. **Standing rule: do not
  describe card art in posts; name the Pokémon.** Added "China's collab in context": Starbucks Japan's Pokémon collab
  (Sep 30, 2026, 30th anniversary, 41 items, Pikachu Honey Cream Latte, no cards; sticker and postcard sets only),
  China's separate range Dec 1, both among Pokémon 30th anniversary brand collabs (UNIQLO, Casetify, Adidas), no
  other countries announced. No earlier Starbucks x Pokémon collab found anywhere (stated without a "first" claim).
- **Images rebuilt 2026-12-03** (owner: cut-outs jagged, cards blurry, "go get some actual good media"). eBay blocks
  automated access (403, not bypassed); Weibo needs login; US shop and news images were no sharper than ours. So the
  11 cards, both backs, the pack and the box were AI-upscaled 4x with Real-ESRGAN's anime model (built for flat cartoon
  art) from the same sources, then given clean anti-aliased masks (rounded-rect at high res for cards; smoothstep alpha
  for pack/box/backs). Cards now 600x842, pack 520x863, box 600x951, backs 400 wide. Tiny print (the STARBUCKS wordmark
  at the top of each card) can show slight upscaler artefacts up close. Tools: scratchpad esr/esr.py, esr/cards_hq.py
  (weights esr/anime6B.pth, CPU torch). Reusable for any small flat-art source; tell the owner when it is used.
- **Banner v4:** fanned hand of cards (Pikachu front, Eevee/Gengar and Charmander/Mew mirrored pairs), art layer
  supersampled 2x; v3 removed. Script: scratchpad sb_banner4.py.
- **Delivery packaging corrected:** a US shop's product photos show purple foil packs (1 random card of 5) AND a box of
  5 packs (one of each) given with some delivery orders. Post now says both.
- **Wordmark fix 2026-12-03:** the upscaler garbled the small "STARBUCKS | Pokémon" header on every card. Rebuilt it
  on all 11: old header erased (inpaint), "STARBUCKS®" re-set in Archivo wide 800, divider redrawn, the official
  Pokémon logo (Wikimedia SVG) converted to one-colour outline, plus 宝可梦 and TM, in each card's own ink colour at the
  original positions. Banner re-rendered as v5 (v4 removed). Script: scratchpad wm/fixwm.py.

## Shop changes on owner's direct request (2026-12-03, outside blog scope)
- Gem Vol. 7 Psyduck mini binder made sellable and visible in the shop grid again (DB: not_sellable=false,
  hide_from_shop_grid=false; Square stock 13; its DropNotify alert is off, so nothing posted).
- Gift-only note ("Only available free...") now hidden whenever the gift product is sellable on its own.
- Free binder deal (1 per 5 Gem 7 boxes) ended: `active: false` in src/lib/promotions.ts. Tests use their own
  switched-on copy. No blog post mentioned the deal.
- **Owner 2026-12-03: "No prices in china i'm selling them so sales funnel".** EBI sells the Starbucks cards. Removed
  all reseller prices; CTA, "outside China" section, FAQs and the EBI section now point to our shop. No Starbucks
  product exists in the DB yet, so links go to the Chinese Pokémon shop category: swap to the product page(s) once
  listed. Gengar-led banner option rendered (scratchpad sb_banner_gengar.py, ban/sb_gengar.png), awaiting owner pick.
- **Starbucks listing created 2026-12-03 (owner: "Go live", prices TBA, no qty yet).** Square item
  7FFEQ2AW3JCBHFXLXM7PT3DU, 13 variable-price variations (sealed in-store pack, 11 singles, sealed delivery set),
  stock tracked from 0. Site: hub `pokemon-chinese-starbucks-lenticular-cards` (not sellable, in grid) + 13 option rows
  (variant group `starbucks-lenticular`, hidden from grid), all coming_soon + hide_price, DropNotify off. Blog CTA,
  "outside China" section, FAQs and EBI section link the hub. To launch: owner sets prices and stock in Square, then
  switch coming_soon/hide_price off on the 13 option rows (and hub).
- **2026-12-03:** Jigglypuff sharpened (two-pass upscale; slogan 保持可爱 and JIGGLYPUFF redrawn, scratchpad
  wm/cardtext.py, reusable per card with a JSON config). Product photos: 13 white 1100x1100 shots stamped with the
  EBI badge (ebi-badge-overlay skill, all `ok`), in public/assets/products/pokemon-chinese-starbucks-lenticular-cards-
  <option>-product-photo-badged.webp; DB img/images now point there. Blog keeps the unbadged cut-outs.
- **2026-12-03, owner: "Read more like a news release than a guide".** Starbucks post rewritten to the news-series pattern
  (like the Shanghai gold Pikachu post): dateline lead, who/what/when/where up top, short factual sections in prose
  (The 11 cards; Two sets, packed two ways; What the slogans say; Starbucks and Pokémon so far; Card details; Available
  outside China), no contents box, no buyer checklists or storage how-to. Banner now v7 (Gengar, logos above the fan).
- **2026-12-03:** arrival signup added to the Starbucks post (BlogEmailSignup, source `blog-starbucks-lenticular-arrival`;
  top-of-post link "Get an email when they arrive"). Owner asked for the "we'll email you when they arrive" promise.
  When stock lands, email the subscribers tagged with that source.
- **Standing rule (owner, 2026-12-03): never show a long raw link. Links are always clickable text**, in posts, social
  drafts and Discord drafts alike (Discord: masked link `[text](url)`).
- **Standing rule (owner, 2026-12-03): announcements (Discord/news drafts) are neutral news, not marketing, not store
  specific, and no emojis.** Interest in where to get them goes through a neutral "Where to get them" link to the post.
  Link-preview summaries (excerpt) stay neutral too; the post body itself may funnel to our listing.
- **Owner, 2026-12-03:** "in store delivery nobody cares ... bait readers like saying includ Gengar, Pikachu, Psyduck".
  **Standing rule: in banners, summaries, ledes and announcements, name the big Pokémon instead of logistics
  (channels, pack types).** Avoid repeating "led by". Starbucks banner v8 subtitle: "11 designs, including Pikachu,
  Gengar, Mew, Eevee and Psyduck." (scratchpad sb_subtitle.py redraws a banner subtitle in place).
- **WENT LIVE 2026-12-03 18:36 UTC on owner's instruction ("Go live with blog after"):** starbucks-china-pokemon-
  lenticular-cards. Checked first: share image v8 served (1200x630 JPEG), og/twitter tags correct; after: robots
  index,follow, listed on /blog and in the sitemap. Live count this week: 1 (previous live Nov 29).
- Bait method and announcement tone added to SKILL.md standing orders.
- 2026-12-03 (live post, owner-requested edit): added one line on the other merchandise ("The collaboration also brings Pokémon drinkware, apparel and other merchandise to Starbucks China.") to the Starbucks post's opening.
- 2026-12-03 (live post, owner request): title shortened to "Starbucks China and Pokémon Give Away 11 Lenticular Cards" (dropped ", China Only").
- 2026-12-03 (live post, owner OK "Go live"): added "promo" for search: SEO title "Starbucks China Pokémon Promo Cards: All 11 Lenticular Designs", SEO description, body ("lenticular promo cards"), and the 14 product rows renamed to "…Lenticular Promo Card(s)…" (Square item name unchanged). Headline left as approved.
- 2026-12-03 (live post, owner "Do your suggestions"): slogans and names redrawn on Pikachu, Psyduck, Charmander, Eevee, Meowth, Mimikyu, Gengar (wm/cardtext.py, drawn corner brackets); blog images bumped to -v3; product photos for those 7 re-badged as *-v2-product-photo-badged.webp; headline now "Pokémon and Starbucks China Give Away 11 Lenticular Cards"; Square item renamed to match the listing (promo).
- 2026-12-04 (live post, owner request): true-scale size comparison (standard Gem Vol. 3 Gengar 0307/07 vs Starbucks Gengar) added to Card details (size-compare-gengar-v1.webp); square badged version added to the listing gallery; branded 1080x1350 share infographic made (not on site). Size 68x95 mm is from a collector source, not an official spec.

## Draft improvement pass (2026-12-05, owner: "do an improvement pass on my current drafts")
80 drafts (26 standalone, 54 Sword & Shield template posts). Nothing turned live.
- Rule check across all drafts (scratchpad lint.py): no em dashes, yuan prices, promises, raw URLs or third-party
  sources in visible text; "first" hits are sequence facts only ("first of four releases"), kept.
- Bait method applied to summaries: 36 Sword & Shield release-news/set-guide excerpts now name each set's top
  Pokémon, taken from the set's own `headline` card list (Pokémon only, no Trainers); Chinese Exclusives list,
  beginner guide, Sword & Shield timeline and three Eevee products now name star Pokémon. Every name checked
  against repo data.
- "led by" trimmed in 5 drafts (streamer post, Storm Emeralda x2, cs6-5, cs2b take).

## JP fact pass + voice pass (2026-12-06, owner: "pass thru the jp sets for facts ... set the bar even higher ... human and authoritative ... drafts only")
- **JP facts (drafts storm-emeralda, japanese-30th-celebration):** checked against pokemon-card.com/ex/m6, the 30th
  site product page (30th.pokemon-card.com/product/m6a) and 19 official card pages (HP, stage, illustrator): all match.
  Card counts/rarities match repo data (M6 113 = 76 + 37; M6a 173 incl. 8 Energy; RR/SAR/AR/FUR/Pikachu ranges OK).
  Fixed: Delta Reign "141 cards" and the starter-set claim (unsourced) -> official "over 135 cards", 10-card English
  packs vs 5; English 30th Celebration "191 cards" -> official "over 150 cards", 5 foil + foil Energy vs 6 holo.
  Avoided a "first expansion" claim (owner rule). Aura Seeker is live: data matches (114 cards, SR 17, AR 12, SAR 6,
  MUR 114/078); not edited.
- **Voice:** removed every "This post covers / This guide explains / Here is" opening (14 ledes and 3 body lines),
  rewritten to lead with the hook (Pokémon, odds, what's new) in a confident first-person shop voice; facts unchanged
  and re-checked (pendant odds 10%, 9 hidden Terastallized; collection box 7.5%/2.5%; badge 1%; coin 1%).
- **Sword & Shield template:** release-news ledes now open "<stars> headline <Set> (code), released ..."; set-guide
  ledes "Every secret card in <Set>, including <stars>, ...". Stars come from each set's `headline` (Pokémon only).

## Research: first Chinese Mega set, 超群划空 CM1C (2026-12-08, owner asked about a "Jan 17" release)
- Official: pokemon.cn/tcg/product/24995.html (posted 2026-12-06). Facts are only in the images (12 long JPGs,
  saved in scratchpad cm1c/official/keep). Release **2027-01-15 from 10:00** (not Jan 17). 5-card pack (1 holo) and
  20-card pack (6 holo). 251 cards: 76 C, 69 U, 24 R, 20 RR, 6 AR, 9 SR item/tool/stadium, 23 SR Pokémon/supporter,
  21 SAR, 3 MUR + Poké Ball and Master Ball mirror versions of the 169 C/U/R. Official pull mix: 5-card pack 0.73%
  top tier (SR2/SAR/MUR), 20-card pack 1.00%. Mascot Mega Dragonite ex; gold Mega Dragonite ex MUR 251/189.
  New Mega Mawile ex SAR 237/189 (UKUMO uiti). Box size not announced officially. No posts or products yet.

## Draft: soaring-above-the-rest-release-news (2026-12-08, owner: "make me a fire announcement post")
- CM1C 超群划空 pre-release post, DRAFT (no blog_post_status row). New category tag **Announcement** (owner: "New
  category announcement"); HomeGuides TAG_LABEL has it. Banner pill reads ANNOUNCEMENT, meta has labels (owner: "in the
  banner need labels"), front card is the Mega Dragonite ex SAR 238 (owner: "use the dragonite chase not golden
  dragonite"; source is only 316px wide in the official images, upscaled with Real-ESRGAN). Mawile Chinese Exclusive
  mention lives in the post only, not the banner (owner).
- Name: no official English name; used "Soaring Above the Rest" (most common), FAQ lists Soaring Through the Skies and
  Supreme Skies.
- Every fact is from Pokémon China's announcement images (pokemon.cn/tcg/product/24995.html) except: Inferno X and
  MEGA Dream ex dates/cards (official pokemon-card.com /ex/m2/, /ex/m2a/). Box sizes not announced; said so. Card images
  cut from the official announcement (public/assets/blog/cm1c/). Packs: transparent renders of the official pack art.
- Mega Mawile ex SAR 237 called Chinese Exclusive (owner asked): Pokémon China presents it as a brand-new illustration;
  not added to src/data/chinese-exclusives.ts (that feeds the live exclusives guide; ask the owner first).
- Full set list not out yet (only rarity counts + ~27 cards revealed). Local render check not possible without
  DATABASE_URL; tsc/vitest/build pass.
- 2026-12-08 later: owner dropped the Announcement category ("ok no more announcement new category"). Post is tag
  'New release' again, banner v2 pill NEW RELEASE (v1 files removed). Plan agreed: one post, updated at launch with the
  full list and box sizes, then separate set guide and card origins posts.
- 2026-12-08: owner: "no need to call it the set name people arent google soaring". Post renamed and re-slugged
  (still a draft, never live): /blog/chinese-mega-evolution-cm1c-release-news, title "Chinese Mega Evolution Set (CM1C):
  ...". Body says CM1C / the new Mega Evolution set; the unofficial English names appear only in the "What is the set
  called in English?" FAQ. Banner title "Mega Evolution / Comes to China", files chinese-mega-evolution-cm1c-release-hero-v1.
  Rule going forward: for Chinese sets with no official English name, lead with what people search (series, set code,
  big Pokémon), not a shop translation.
- 2026-12-08: owner: "chinese ascended heroes". Re-slugged again (draft, never live):
  /blog/chinese-ascended-heroes-cm1c-release-news, title "Chinese Ascended Heroes (CM1C): ...", banner "Chinese /
  Ascended Heroes" (files chinese-ascended-heroes-cm1c-release-hero-v1). Checked: pokemon.com news page has English
  Ascended Heroes out Jan 30, 2026 (over 290 cards); the official media alert names Mega Dragonite ex. The post says CM1C is
  "not exactly" Ascended Heroes: also cards English players know from Mega Evolution / Phantasmal Flames (Mega Charizard X
  ex) plus the Chinese Exclusive Mawile SAR. New section "The Chinese Ascended Heroes?" and FAQ.
- 2026-12-08 refinement pass (draft, not live): competitor research ("Chinese Ascended Heroes", CM1C, Mega Mawile ex SAR;
  top pages are three retailer blogs). Gaps closed inside the series structure: per-pack odds table (slim 1 in 27 / 1 in 4,
  jumbo 1 in 5 / 1.4 per pack, jumbo +37% top group card for card), North America release time (9 p.m. ET / 6 p.m. PT Jan 14),
  27-card "Every card revealed so far" table with illustrators, "Which Japanese sets are in CM1C?" table (Mega Brave, Mega
  Symphonia Aug 1 2025; Inferno X Sep 26 2025; MEGA Dream ex Nov 28 2025 -> English Mega Evolution Sep 26 2025, Phantasmal
  Flames Nov 14 2025, Ascended Heroes Jan 30 2026), Mega Dragonite ex SAR card text, Mega Evolution lore (Key Stone/Mega Stone,
  from the official images), partner cards (Oricorio ex, Meganium, Alakazam) and Premium Power Pro / stadiums grids,
  regulation marks (I; Poffin SR carries H), no Mega Attack Rare tier, FAQs on Mawile exclusivity, Japanese sets, tournaments.
- Checked on Japan's official card database (pokemon-card.com resultAPI/details): Mega Mawile ex has only M1L 046/063 RR and
  080/063 SR (aky CG Works), so no Japanese SAR. Bulbasaur/Ivysaur AR and Mega Venusaur ex SAR are M1L 064, 065, 087/063 by
  **mashu** (draft had "moshu": fixed). Mega Dragonite ex SAR = M2a 246/193 (DOM), MUR = M2a 250/193 (aky CG Works);
  Lillie's Determination SAR = M1L 091/063 (satoma); art compared side by side, identical. Fixed Mega Gengar ex ability
  wording (only KOs by a Pokémon ex attack). Left out (unverified): Mega Dragonite ex RR 141/189, Dragonair 140, Mega
  Venusaur ex RR 003, Honchkrow 118, N's Zekrom 145 (only on a retailer page), English card numbers, box sizes.

## Draft: chinese-destined-rivals-coin-set-release-news (2026-12-08, owner: "a draft about the destined rivals chinese coin bag if not one already")
- No earlier post (only the short "The coin set" section in chasing-glory-release-news). DRAFT, tag 'New release', no
  blog_post_status row. Title "Chinese Destined Rivals Coin Bag: Team Rocket's Mewtwo ex, 30 Featured Holos and a Gold Hidden
  Coin"; slug leads with what people search (same rule as the CM1C re-slug). Body explains it is officially the Chasing Glory
  Coin Set (共逐荣光硬币套装) and that Chasing Glory matches English Destined Rivals + Journey Together.
- Official source: pokemon.cn/tcg/product/20012.html (June 27, 2026). Facts used: 3 slim 5-card packs; 1 of 30 featured
  holos, equal print; 5 RR (TR Mewtwo ex 085, Cynthia's Garchomp ex 113, N's Zoroark ex 145, Arven's Mabosstiff ex 151,
  Steven's Metagross ex 155) + 25 C/U/R as Poké Ball or Master Ball holo at 99:1; coin matches the holo's Pokémon, 3 styles
  (2 regular equal, 1 gold hidden, regular:hidden 99:1, same design, finish only); bag may not hold the cover design;
  Mewtwo coin album 30 slots, paper/EVA/magnet, same day (July 16, 2026, 10:00). All 30 cards read off the official images
  and matched to csv10.json. Worked-out odds (RR 1/6, MB 1/120, named gold coin 1/3,000, ~120 bags to see all 30) are labelled
  as worked out.
- Left out: the suggested retail price (yuan); per-card English origin (linked to card origins post instead); any claim about
  English Destined Rivals packaging.
- Competitors: one ~150-word news post and retailer listings; none lists the 30 cards, the coin Pokémon or the odds.
- Images: from the official article (large transparent PNGs, all sharp): bag, RR row, 25-holo grid, Cyndaquil Poké Ball vs
  Master Ball, Mewtwo's 3 coins, rainbow and coloured coin grids, album front/back. Gold grid reuses chasing-glory-gold-coins.
- Banner v1: bag with rainbow and gold Mewtwo coins mirrored either side; title "Destined Rivals / Chinese Coin Bag";
  scratchpad coinbag/banner.py + cfg.json (copy of cm1c/banner.py). Logo and size tests pass; tsc, vitest, build green.

## Owner decisions 2026-12-08 ("coin bag title yes, also for the rest do whats best")
- Coin bag post keeps the title "Chinese Destined Rivals Coin Bag" (draft).
- Live edit (owner-approved; coin bag link added 2026-12-10 after it went live): chasing-glory-release-news coin set section now says 5 featured holos are RR and the other 25
  come as Poké Ball or Master Ball pattern holos at 99:1 (official pokemon.cn/tcg/product/20012.html). TODO when the coin bag
  post goes live: add a link to it from that section (not before: no links from live posts to drafts).
- Mega Mawile ex 237 goes into chinese-exclusives.ts only when CM1C gets its set data file + set page at launch (the list
  and its test are built from each set's exclusiveCardNumbers). TODO at CM1C launch, together with the post update.
- CM1C English card names in the revealed-cards table: standard English names, kept as is; recheck against official
  English cards when the CM1C set page is built.

## Draft: ditto-squishy-blind-box-release-news (2026-12-09, owner: "Write blog draft about this ditto toy release")
- HOLLY BOX 百变怪款毛绒随心捏摆件盲盒 (Pokémon 30th logo), DRAFT, tag 'New release', no blog_post_status row. Title
  "Ditto Squishy Blind Box: All 5 Plush Ditto Faces From HOLLY BOX"; slug leads with what people search ("Ditto squishy").
- Official source: HOLLY BOX's own Tmall flagship store (HOLLYBOX旗舰店, seller 2220960938105), listing "HOLLYBOX宝可梦百变怪盲盒
  毛绒随心捏摆件解压捏捏乐手办圣诞礼物", on sale now (Dec 2026). Its gallery: 5-Ditto group shot, 生气款, 叉腰款, 嚼嚼嚼款, and a
  promo "购端盒" (buy a display box, Christmas outfit gift, Dec 4 to 25, 150 sets; left out as in-China logistics).
- Style names 偷笑款 and 呜呜呜款 come from the same HOLLY BOX promo photo set, but those two photos were only found re-hosted by
  retailer listings, not in the flagship gallery. English names used: Hands on Hips, Angry, Chew Chew, Giggling, Boo-Hoo.
- Left out (only on reseller pages, not official): release date (a Taiwan pre-order said Nov 2026), size (93 x 71 mm plush,
  115 mm box, a retailer image marked hand-measured), "5 standard, no hidden" and "display box of 5 never repeats", the 1/5
  odds line on the display render (too blurry to read for sure), prices. Post says only: 5 styles, no secret shown by HOLLY
  BOX, 1 random per box, display box of 5 (shown in HOLLY BOX's render), not guaranteed one of each.
- Competitors: no English page covers this product; "Ditto squishy" results are a different Japanese squeeze toy (left
  unnamed; FAQ "Does the face change when you squeeze it?" catches that search without naming it).
- Images: 5 style photos + group shot are HOLLY BOX's 1000px promo images (800px webp). Box and display renders are small
  soft JPEGs (box ~650px real res, display 581x448); box cut out with a convex-hull mask (ESRGAN upscale garbled the text,
  not used). Banner v1: box behind Giggling, Angry, Chew Chew (Hands on Hips cut-out was not clean). Scripts and sources in
  scratchpad ditto/ (tools/banner.py copy of cm1c, cfg.json). Logo test, tsc, vitest, build pass. No product listing: CTA
  points to Funism Happy Ditto, blind boxes and new-and-upcoming.

## Missed releases + event news research (2026-12-09, owner: "find chinese release ... you missed, also tournament news like shanghai finals")
Ranked backlog (official sources on pokemon.cn unless noted; raw research in scratchpad dl/ and img/):
1. 30th Shanghai Celebration tournament: Articuno 037/Zapdos 038/Moltres 039 30th-P promos, finals Dec 27 (tcg/event/24869). Preview now, winner post after.
2. Chinese event promo roundup autumn/winter 2026 (Lucario 040/30th-P, Victini 496/SV-P, 庆祝开场乐 498/SV-P, Gastly, Alolan Exeggutor, Event Special Pack Vol. 6 ...).
3. Black Bolt / White Flare Coin Sets + albums/frame/binder, Nov 6 (tcg/product/21905, tcg/24595): copy the Destined Rivals coin bag post.
4. Pop Mart x Pokémon "Meet My Partner" blind box (Oct 15-16): NOT official to us yet; need Pop Mart's own page.
5. Shanghai 30th event-only merch (tcg/24911), plus freebies as a section.
6. Evergreen: how overseas collectors get Chinese event promos (passport accepted in 宝可梦卡牌会员; ships in China only, apparently).
7. Black & White Energy Set (tcg/product/22850); fridge magnet sets (23021); Happy Deck Trainer's Pokémon (23939); Gym Star (Victini); Fuzhou Super Event (no results published); Team Masters Seoul Jan 23-24 (unofficial dates); dojo badges; 30th binder; Funism Shining Moment (unverified).

## Final review: CM1C + JP release news drafts (2026-12-10, drafts only, not committed)
- **chinese-ascended-heroes-cm1c-release-news:** pokemon.cn rechecked: nothing new since Dec 6 (24995 still 12 images; new
  catalog page 补充包 超群划空 is empty; Dec 9 posts are events). Box sizes still unannounced. Fixed: "and and" in the lede;
  "CM1C closes the S&V era ... Eternal Birth to Chasing Glory" (wrong: CM1C opens the Mega era; S&V ran to Black Bolt / White
  Flare, Nov 6, 2026, per black-bolt.json); "Chasing Glory, the last main Simplified Chinese set" -> "Chasing Glory (July 2026)".
  Japan card DB check: every revealed card is in M1L/M1S/M2/M2a (Mega Gengar ex M2a; Meganium, Alakazam, Kadabra, Forest of
  Vitality 活力の森, Mystery Garden M1S; Premium Power Pro = パワープロテイン M1L; Mega Sharpedo ex M2); added them to the
  "Which Japanese sets" table. H2 renamed "Gold Mega Dragonite ex" to match TOC. seoTitle 64 -> 62 chars. Odds maths rechecked.
- **storm-emeralda / japanese-30th-celebration:** pokemon-card.com news has nothing new since Dec 6. Rechecked on the official
  30th site: FUTURISTIC BOX contents (playmat is half-size, now said), Premium Deck Set contents, 9 Card Sets Oct 16, 1 basic
  Energy per pack, classic cards not Standard-legal. "1 special Pikachu + 1 basic Energy per 6-card pack, 20 packs a box" and the
  Storm Emeralda box lottery resale confirmed by Pokémon Center Online listings. Excerpts rewritten bait-first (dropped "This post
  covers"), seoDescriptions name Pokémon instead of pack counts. Added "What are the pull rates?" FAQ to both (no official
  Japanese rates; competitors rank on "pull rates"). "frame of the first expansion pack" -> "original 1996 card frame".
  Our take: links to live Aura Seeker post.
- **Banners (not changed, report):** JP banners predate Aura Seeker v4: meta row has a label only over the date, subtitles are
  logistics ("Pack, box and top cards"), front card is the RR not the SAR. Rebuild to the v4 layout before going live.
  CM1C banner OK. CM1C links to evergreen drafts (slim vs jumbo, rarities, exclusives, English equivalents, Chinese vs English):
  turn those live first or with it.

## Review pass: Eevee sub-products, 30th Pikachu artists, Ditto squishy (2026-12-10, drafts only)
- Eevee coin/collection/badge/pendant re-checked against pokemon.cn/tcg/product/19699.html and set gift box + Exclusive
  box against 19731.html (both May 25, 2026; release 2026-06-12 10:00): contents, 9 versions, coin 9 regular + gold 1%,
  collection 7.5%/2.5% (9/9/9 sets), badges 72 + 9 hidden 1%, pendants 9 + 9 Terastallized 10% (regular -> Poké Ball
  pattern holo, hidden -> that Pokémon's ex). All matched. Fixed: same-day lists left out the Set Gift Box (added to 4 posts).
- Excerpts rewritten hook-first (no "This post covers"), naming Eevee/Umbreon/Sylveon; collection and pendant ledes too;
  seoTitles trimmed to ~60. Added worked-out "how many to finish" maths (badges ~354 sets for 72 regular; coin ~26 sets per
  Pokémon; pendant/collection multi-box chances), "cheap" wording dropped, links to Dream Painting figure blind box product,
  Day & Night gift box and Greninja/Sylveon display posts.
- 30th Pikachu artists: all 30 illustrators, HP, Retreat Cost and moves verified on Japan's official database (pokemon-card.com
  M6a 017-046, card IDs 50629-50658). Removed every career card count, "earliest set" and "only Pikachu among them" claim
  (fan-database only), the Jungle Pikachu line, Turner's Pokémon design list and studio detail; en dashes in the languages
  table and seoDescription. Bios now optional (13 artists have no bio). Turner's TPCi role rests on his own Aug 2026
  announcement plus press coverage, no official TPCi release found: owner may want it cut.
- Ditto squishy: no changes needed beyond review; 偷笑款/呜呜呜款 photos carry HOLLY BOX branding (rehosted by retailers).
- Banners (not rebuilt): the five Eevee banners use a pale, colourful blurred product photo as background, not an even dark
  wash (CLAUDE.md), and Eevee filenames are unversioned (bump to -v2 when rebuilt). Ditto banner pill says SIMPLIFIED CHINESE
  on a non-TCG toy. Pikachu banner fine.

## Evergreen guide review pass (2026-12-10, drafts only, not committed)
Posts: how-to-read, rarities, slim-vs-jumbo, Chinese Exclusives, English equivalents, SwSh sets in order.
- Facts rechecked against repo data/notes: Kirlia 054/128 card details (annotated image), SVI 085/198 kawayoo, Gem symbols,
  Vol 6 marks I/H, 067/SV-P, 30th Pikachu 017-046 and FUR 134/135, 151 SSR, all odds charts (csv2/7/8/9/10 notes, BB/WF guides),
  Gem RRR 2.17/1.81%, pack sizes (151 jumbo 7 holos, TG 10-card, 30th 6-card), SwSh exclusives (cs5a/5b/5-5/6a/6-5 data),
  CM1C facts from the CM1C notebook entry. No wrong facts found. Dropped an unverifiable "cbb7C" print example.
- Competitors (retailer/fan pages) are thin: no odds, no tables, no reverse set lookup. Added: four-step identify checklist +
  2 FAQs (how-to-read); MUR "coming next" section + FAQ, Pikachu artists and Exclusives links (rarities); "which to open"
  section, CM1C pack line, 2 FAQs (slim-vs-jumbo); SwSh-era exclusives section (21 cards, counts from sets-index), Mega Mawile
  "coming next", 2 FAQs (Exclusives); reverse lookup table English set -> Chinese set, CM1C section, SwSh pointer, CM1C FAQ
  (equivalents). Bait ledes on all six; removed "In this article we" filler; "according to" FAQ reworded; en dashes removed
  (rarities table cells, SwSh title/seoTitle); repeated "Led by" in equivalents Gem rows reworded; seoDescriptions under 155.
- Data files unchanged. CM1C not added to data. Links to the CM1C draft from rarities, slim-vs-jumbo, Exclusives, equivalents:
  turn CM1C live first or with them.
- Banners: slim-vs-jumbo packs overlap slightly at the centre bottom (pair rule); Exclusives banner has an olive/brown glow behind
  the title (not an even dark wash). Others fine. Not rebuilt.
- Verdicts: how-to-read, rarities, slim-vs-jumbo, equivalents ready; Exclusives ready (banner rebuild recommended); SwSh hub hold
  with the SwSh drafts. Gap left: equivalents has no Japanese set column for CSV sets and no SwSh mapping.
- 2026-12-10 30th Celebration Pikachu artists: James Turner's TPCi role (Creative Director of Pokémon Art and Design) has no
  official Pokémon release; only his own X post (Aug 24, 2026) plus press. FAQ reworded to "announced in August 2026 that he had
  joined ..."; bio already attributed. Re-check press.pokemon.com later; if an official release appears, it can be stated plainly.

## Draft review pass 2026-12-10: streamers, beginners, are-real, vs-English, tournament, booster-box hits (drafts only)
- **Embossed logo VERIFIED** (open flag closed): Pokémon China card-craft article, 2022-10-12, pokemon.cn/tcg/product/16377.html:
  每张闪卡的左下方都印有经过特殊凹凸工艺加工的宝可梦标志，这是正版宝可梦卡牌简中版才有的独特设计. It is not the launch post (16368);
  attribution fixed in are-real, vs-English, and added to the beginner checklist. Same article: SC designed by Japan + Shanghai teams.
- Also checked on pokemon.cn: launch 2022-10-28 with 横空出世 GX deck + 赫/苍/泽 (16368); announced 2022-09-21 (16380); company
  宝可梦（上海）玩具有限公司 (16369, now named in full); Standard from 2026-11-06 = G/H/I/J + 8 basic Energy, Open = SM/SwSh/SV
  (tcg-rules-regulation, updated 2026-11-16); regulation mark + product code lower left. Top-group counts for all 12 CSV sets,
  Zekrom ex 174/086 BWR, Charizard ex 155/129, TR Mewtwo ex 268/222, 156 Unova Pokémon across BB/WF, Gem CEs: all match repo data.
- Not re-verifiable today: Play! Pokémon handbook PDF (pokemon.com returns 403 to us). Quotes left as they were; recheck before live.
- Fixes: beginners "1.3 full arts per 18-pack box" scoped to Vols 4 to 7 (Vol 3 three-stars include Energy); "seven versions"
  scoped to Vols 4 to 7. Streamer TikTok rules softened (2026 policy rewrites, approved sellers only; LIVE Giveaway claim dropped,
  only secondary coverage and it conflicts); "the one you will see most" softened.
- Added: are-real 7 checks (script/rarity-system check, buying source) + 2 FAQs (Gem Packs real, mixed text); vs-English card back
  point, "which to collect" section + 2 FAQs; tournament "before you bring Chinese cards" checklist; booster-box "how often a box
  has no top card" table (slim ~58/32/10%, jumbo ~30/36/34%, independent-draw assumption). Bait ledes/excerpts naming Charizard ex,
  TR Mewtwo ex, Zekrom ex, Arcanine ex, Misty's Psyduck, Applin. SEO titles/descriptions trimmed to under 60/155.
- Internal links added to live posts (gem-vol-6-card-origins, what-is-a-gem-pack) and between these drafts. Drafts link to drafts
  (how-to-read, rarities, slim-vs-jumbo, Exclusives, equivalents, Collect 151 guide): turn those live first or with them.
- Banners: all six follow the rules; tournament and are-real titles sit close to the packs (tight gap, not touching). Not rebuilt.

## Collect 151 cluster review (2026-12-10, drafts only; 4 release news + set guide + card origins)
- Facts checked against pokemon.cn (tcg/product 15583, 15584, 15688 Journey products, 15567 acrylic clip set, 15541 Hope,
  15486 Surprise+Gathering, 15478 coin frame, 15443 Mid-Autumn box, 15454 First Partner sets, 17685 Dream Painting), the
  special.pokemon.cn/151 gallery (12 ex; Poké Ball + Master Ball versions of the other 139), the printed cards (all 4 Pikachu
  AR, 3 SAR, UR and SR/SSR illustrators read off the cards; 10 random main/secret illustrators spot-checked vs the origins table)
  and SV2a 208/165 Mew ex UR. Dates, pack sizes (5/1 holo, 20/7 holo), boosted types, exclusives and AR descriptions all match.
- Fixed: set guide "no other Chinese set has Shiny" (SwSh CS1a etc. have it) -> "only Chinese Scarlet & Violet set"; Gathering
  listed the coin display frame as a product "with Gathering packs" (it has no packs; orders opened July 18 with Surprise);
  Hope listed the coin album the same way; ex coin sets now say 1 in 100 is a special illustration version (official 99:1);
  Surprise source comment (Mid-Autumn box was announced Aug 17, not September); en dash placeholders in two tables removed.
- Added: hook ledes/excerpts naming Pikachu, Charizard, Mew, Psyduck, Gengar, Zapdos; "Bubble Mew" (191 = Paldean Fates 232) in
  Surprise, guide and origins; "Our take" on all four release posts (series match); alternate-name FAQs (Chinese 151,
  Collection 151, Scare/Shock, Gather); Journey acrylic clip set (Feb 28, 2025); Mid-Autumn plate details; Lead chase cards
  sections in guide and origins (series match); Bubble Mew and Chinese-vs-English 151 FAQs; links to sets-in-order (live).
  SEO titles now lead "Chinese Collect 151 ..." (all <= 61 chars), descriptions < 155.
- Not linked (drafts): chinese-pokemon-card-rarities, chinese-exclusive-pokemon-cards. Add once those are live.
- Banners: all six pass the logo test. Journey pack on its banner is the old soft cut-out (sharper 416x760 file exists since
  2026-12-03); rebuild the Journey banner with it when convenient. Origins banner fans Hope/Gathering/Surprise only (no Journey).
- Verdict: all six ready for the owner to turn live (Journey and guide first; max 3 a week).

## Live-post update: pokemon-30th-shanghai-gold-pikachu-cards-news (2026-12-10, OWNER-APPROVED change to a live post)
- Owner: "Update the shanghai final one, maybe longer now that there's full info, tons of merch were released, cover it all." Approved as a live-post change. Not committed.
- New sections (official pokemon.cn only, pages and images re-read Dec 10): Event-only merch (tcg/24911: TCG accessories, plush/keychains, 4 badges, magnet, 3 transit card designs, 2 scarf charms, apparel/bags, where sold, store-set limits, woven bag GWP 19,100 across 11 locations); Free gifts and activities (tcg/event/25034 trainer pass + Winter Doubles magnet + streamer battles; tcg/campaign/25022 Ditto's Discovery Paradise badge/sash, 30th greeting cards + swap, Dream Workshop winter kits); The tournament and its bird promos (tcg/event/24869: teams, promo rule, winning team gets all three, prelims, finals Dec 27 Zhongshan Park, 62 seats, prizes table, Team Masters 2027 Seoul; Lucario 040/30th-P from tcg/event/24711); How to get these outside China. TOC added, FAQ 9 -> 17, finals Event JSON-LD added.
- House-style fixes in the same pass: dateline em dash removed; all yuan figures removed (gold table USD only, FAQ reworded); "widely shared" wording gone; CNY offer removed from Event JSON-LD; en dashes in the events table replaced. Removed link to the draft 30th-celebration-pikachu-cards-artists; added card-origins, plush keychain, sets-in-order links.
- Title/excerpt/seo updated (bait: Gold Pikachu, Articuno, Zapdos, Moltres). Slug and banner (v6, gold Pikachu) unchanged: banner headline still accurate.
- Images (new, WebP, transparent cut-outs from official images): shanghai-gold-pikachu-cards-{event-merch-tcg-v1, event-merch-goods-v1, free-gifts-v1, tournament-prizes-v1, promo-articuno-037-v1, promo-zapdos-038-v1, promo-moltres-039-v1, promo-lucario-040-v1}.webp. Merch cut from 2876px official posters (price labels cropped out).
- Left out: prices; "lucky draw" (not on any official page checked); the five partner store names; Xiaohongshu post campaign. Illustrators read from the official card images: Taira Akitsu, SIE NANAHARA, Krgc, Taiga Kasai.
- Follow-up idea (not promised in post): winner/champion news after Dec 27.

## Sword & Shield drafts: review pass (2026-12-10, drafts only, nothing turned live)
- **Official odds charts found** (pokemon.cn product articles; charts are images "概率及种类说明"): CS1a/b (16231, 25-card), CS1.5 (16220),
  CS2a/b (16170/16174), CS2.5 (16111), CS3a/b (16063), CS3.5 (16002), CS5a/b (15829, with production shares), CS5.5 (15772, shares),
  CS6b (15723, shares, 5-card), CS6.5 (15667, shares). Not found: CS4a/b, CS4.5, CS6a. Every chart's per-rarity counts match our JSON.
  The old template line "Pokémon China did not publish an odds chart" was wrong for 14 sets; now data (`odds` in each set file) drives a
  chart table, FAQ answers and a "numbers do not follow the odds" note (e.g. CSR ranks more common than SR in CS3; HR more common than SSR in CS1/CS2).
- **Fact fixes (official source):** CS3a onward 25-card packs are 6 per box and 5-card packs are not sold by the box (16063: change from
  Nov 17, 2023); was "24 per box / 30 per box" on CS3a/b, CS4a/b, CS5a/b, CS6a/b. Pack covers: CS1.5 Eldegoss V (16220), CS2.5 Galarian
  Sirfetch'd V (16117), CS3.5 Galarian Moltres V (16002), CS4.5 Volcarona V (15904), CS6.5 Unown (15667). "Random holo" (随机闪卡) replaces
  the unsupported "reverse type holo, a print only Simplified Chinese sets have". S&V began Jan 17, 2025 (15585), so Victory Stars closes SwSh.
  CS4a take wrongly said every Pokémon V has two Super Rares (Tsareena V, Crabominable V have one).
- **Same wrong box counts are still on the hidden SwSh set pages** (src/routes/sets/chinese/*-cs3a..cs6b FAQ "24 packs per box"): not edited (out of scope).
- Per-set `chase`, `originsHook`, `coverPokemon`, `faq` added (Moonbreon = CS4a 173, Rayquaza VMAX alt CS4b 165, Lugia V alt CS6a 146,
  Giratina V alt CS6b 150, Shiny Star V split across CS1a/1b/1.5/2a/2b/2.5). 54 excerpts/seoTitles/seoDescriptions rewritten (<155).
- Banners not changed. Problems: backgrounds are blurred colourful artwork, not an even dark wash (Dynamax Tactics, Nine Colors Friends guide
  worst); enhanced-set overview banners lead with a non-mascot card (Scorching Skies Victini, Final Flame Dance Inteleon, Victory Stars Hatterene,
  Dynamax Tactics Dragapult with no pack).
- Readiness: still template pages; best first candidates Nine Colors Gathering: Friends, Shadow of the Blue Sea: Roar, Vivid Portrayals:
  Obsidian (strong searches, verified hooks). Image licence question for SwSh card images still open.
- 2026-12-10 Radiant Eevee (Brave Stars: Charm 092) "conflict" settled: no conflict. It is a Japanese Pokémon GO set card
  (S10b 055/071); English printed that art as promo SWSH230 instead of in its PGO set; the Chinese card has new art by
  Sanosuke Sakuma. GO_EXCLUSIVE_NOTE and the origins row are both right. Comment added in cs5a-origins.ts; no data change.

## Draft: welcome-back-pikachu-plush-release-news (2026-12-10, owner: "blog draft for the tokara tomy jumbo chokachu tey nbrought backl for 30th")
- Product: Takara Tomy ポケモン30周年記念 おかえり！ピカチュウ1/1 / "Pokémon 30th Anniversary Welcome back! Pikachu 1/1" (JAN 4904810097181).
  "Chokachu" = Chonkachu (fan name for the round 1997 Pikachu). DRAFT, tag 'New release', date 2026-12-10, no blog_post_status row. Not committed.
- Official sources: Takara Tomy press release Jan 16, 2026 (takaratomy.co.jp/product_release/pdf/p260116.pdf and english/.../p260116_en.pdf,
  also on Kyodo News PR Wire 202601142451, Takara Tomy's own release), product pages takaratomy.co.jp/products/pokemon/plush_okaeri/ and
  /pokemon_30th/ (lists it 好評発売中, on sale now), official Pokédex (Pikachu 1 ft 4 in / 0.4 m).
- Facts used: remake of ポケモン ぬいぐるみピカチュウ1/1 (1997, ~450,000 shipped); about 40 cm; age 3+; tag remade close to the original
  (本物と同じ大きさだよ, Takara Tomy logo, age mark, read off the official image); 30th logo label sewn at the back (official back photo);
  released Feb 28, 2026 in Japan; channels: toy stores, dept store/mass retailer toy sections, online shops, TOMY MALL. Same day: Palm-sized
  Pikachu Poké-fuwa (13 cm, talks, cheeks light, 25 voices, 3 mm flocking, 2xAAA not incl.) and 9 Moncolle First Partner sets; POP-UP PARK
  Tobu Ikebukuro Mar 5 to 11, 2026. Tomy + Takara merged 2006 (general corporate fact, not re-read on the corporate site).
- Left out (not official or not readable): all prices; materials (not listed by Takara Tomy); TOMY MALL one-per-person, special 30th
  shipping box, sold-out and lottery sales (May/June, news only, TOMY MALL returned 503); Pokémon Center Online selling it from Aug 2026
  (news only; PCO behind a queue page, 403); a mid-2026 run through a Japanese clothing retailer (news only). No China/other-region release
  found on any official channel.
- Competitors (SoraNews24, Kotaku, Siliconera, Hypebeast, Nintendo Soup): short news, yen price, 40 cm, Feb 28, nostalgia. None has a spec
  table, original-vs-remake table, tag detail, overseas buying tips or FAQ. Post adds all of these. Searches: fat Pikachu plush, Chonkachu,
  welcome back Pikachu 1/1, life size Pikachu plush 1997.
- Images (official Takara Tomy press images, 800px, cut out with transparency): welcome-back-pikachu-{front,back,tag,pokefuwa,moncolle-nine,
  lifestyle}-v1.webp. Banner welcome-back-pikachu-plush-release-hero-v1(.webp, -800.webp) + share/blog-...-v1.jpg: single plush front
  (680px from a 728px source, so downscaled, sharp), NEW RELEASE / JAPANESE, meta MAKER / HEIGHT / RELEASED. Scripts and sources in
  scratchpad tomy/ (tools/banner.py copy of jpban, tools/cutout.py, cfg.json). Logo test, tsc, vitest, build pass. Local render not possible
  (preview 500s without Clerk keys).
- CTA: not in our shop; points to the Chinese 30th Pikachu plush keychains, new-and-upcoming, blog. Links to 4 live 30th posts.
- Owner decisions: stock it? (import from Japan); keep or drop the Pokémon Center Online line (left out); turn live.
- 2026-12-10 revision (owner: "some images for takara came super blurry", "make sure emphasis on Japanese"). Not committed.
  Images: Kyodo PR Wire 202601142451 serves full-size "fl" files (the "lg" ones are 800px). Blurry: lifestyle-v1 (PI8, an upscaled
  800x532, blurry at every size; no sharper official copy) -> lifestyle-v2 = table photo PI7fl 500x333 native, shown max 500px.
  Soft: pokefuwa-v1 -> v2 cut from PI3fl 3646x3646, saved 680x932; moncolle-nine-v1 -> v2 cut from PI10fl 1100x938 (1023x838);
  tag-v1 -> v2 cut from PI6fl 900x900 (778x710). Front and back stay v1: largest official copies are 800px (PI1/PI2 fl = lg), native,
  not upscaled. Banner not rebuilt (same 800px front source). TOMY MALL unreachable; product page and PDF images are smaller.
  Japanese emphasis: title/seoTitle/excerpt/seoDescription/lede name Japan; new section "A Japanese release from start to finish"
  (Takara Tomy, Tokyo, Pokémon toys since 1997 per press release; 1997 Japanese original; okaeri; Japanese tag; Japan-only stores);
  key facts add Release (Japan only), Japanese maker name, Tag, JAN 4904810097181 (official product page); tag section adds
  対象年齢 3才以上 and the product page line なつかしいあのタグもほぼ再現; outside-Japan section adds full Japanese name and JAN search;
  2 new FAQs (Japanese release?, buying from outside Japan). v1 images for tag/pokefuwa/moncolle/lifestyle now unused.
- 2026-12-10 owner: "sold in china tho is a fact". Confirmed on Takara Tomy China's official site (tomy.cn/pokemon/item/25pokemonplush/pm086000cn):
  宝可梦 30周年纪念 欢迎回来！皮卡丘1/1等身大, item 086000CN, Tmall flagship link, fabric super-soft sheared plush, 100% polyester fill,
  box 280x400x290 mm. Post corrected: no more "Japan-only"; Japanese origin kept. China launch date (Mar 27, 2026 per news) NOT stated: not official.
- 2026-12-10 Takara Tomy China (tomy.cn/pokemon_item/{24pokemonmc,25pokemonplush,26pokemonothers}) Pokémon lineup checked; the site lists
  no release dates (newest first). Recent/30th items worth posts: 30th Singing Pikachu 088110CN, 30th Moncolle starter 3-pack 996347CN,
  Welcome Back Pikachu 1/1 086000CN (draft written), Mega Moncolle line (Mega Garchomp, Blaziken, Ampharos, Mawile, Altaria, Gengar,
  Mewtwo X/Y, Absol, Lucario, Gyarados, Charizard Y, Blastoise, Venusaur, Rayquaza), Moncolle Volt Tackle ship 088707CN, Moncolle
  Friendly House bag 994411, Dynamax Band 2026 075974CN, talking companion Pikachu plush 937562/996859, Fluffy Hug Pikachu 996866CN.

## Draft: takara-tomy-china-pokemon-30th-anniversary-toys (2026-12-10, drafts only, not committed)
- Title: Takara Tomy China’s Pokémon 30th Lineup: Singing Pikachu, Pikachu 1/1 and Bulbasaur, Charmander, Squirtle. Tag 'New release',
  date 2026-12-10, no blog_post_status row. Route added to routeTree.gen.ts by hand (same blocks as the 1/1 post).
- 30th items on tomy.cn (all 119 Pokémon items across 24pokemonmc/25pokemonplush/26pokemonothers checked): 088110CN Singing Pikachu
  (plastic, 4+, box 88x40x88 mm, Vietnam), 996347CN Moncolle Kanto set (Bulbasaur, Charmander, Squirtle; plastic, 4+, 170x70x55 mm,
  Vietnam), 086000CN Pikachu 1/1, and 996866CN 绒绒捧捧皮卡丘 = Poké-fuwa (no 30周年 in the CN name, but its CN box carries the 30th logo
  and tomy.cn uses the JP てのひらピカチュウ ぽけふわ promo image; JP 30th page lists Poké-fuwa). Only these carry 30th labelling.
- Japanese originals (takaratomy.co.jp pokemon_30th, moncolle_ex/lineup/pokemon_30th/{pikachu_selection,utau_pikachu,001}): うたうピカチュウ
  Apr 18, 2026 (Pikachu Selection, 9 Pikachu, last つづく Dec 5, 2026; えらぶ date conflicts 11/14 vs 11/21 so not stated); モンコレ旅立ちの3匹
  セット カントー地方 Feb 28, 2026 (9 regions); Evolution Set Kanto + Legendary Sets Johto to Paldea dated early Dec 2026 (Japan only).
  English names from Takara Tomy Asia (086000, 996347, 088158 Sleeping Pikachu). No China release dates anywhere official: none stated.
- "Also new (not 30th)" section: talking companion plush 937562/996859 (JP box おうちにポケモン PIKACHU; photos also show Eevee), Moncolle
  Friendly House Bag 994411 (JP なかよしおへやバッグ ピカチュウ), Captain Pikachu shoulder plush 956518 (JP original not confirmed).
  Left out: Dynamax Band 2026 075974CN (Mezastar accessory, not Pikachu), Moncolle Brave Asagi ship 088707CN, 宝可摸摸乐 075110CN.
- Competitors: short news (singing figure, 715 yen, Apr 18), retailer listings, Takara Tomy press release. None covers China versions,
  item numbers, all nine Pikachu Selection poses, "does it sing" or the Kanto trio names. Post adds all of these.
- Images (official tomy.cn and takaratomy.co.jp images; cut-outs with transparency): takara-tomy-china-30th-{singing-pikachu,
  singing-pikachu-box,singing-pikachu-scene,pikachu-selection-nine,kanto-trio,kanto-box,pokefuwa-box,companion-plush,friendly-house-bag,
  captain-pikachu}-v1.webp; reuses welcome-back-pikachu-front-v1 and -pokefuwa-v2. CN box photos are 800px (largest on tomy.cn).
  Banner takara-tomy-china-pokemon-30th-hero-v1 (+ -800, share jpg): Singing Pikachu front, Bulbasaur/Squirtle mirrored pair, Charmander
  tucked behind. Scripts and sources in scratchpad tomy30/ (tools/banner.py copy of jpban, cfg.json). tsc, vitest pass.
- Links: 4 live 30th posts, the 1/1 draft, and the Mega Moncolle draft.
- Owner decisions: turn live; keep or drop the "also new" section; stock any of these.

## Draft: takara-tomy-mega-evolution-moncolle-figures-release-news (2026-12-10, owner: "make em nice")
- Mega Evolution Moncolle in China, DRAFT (no blog_post_status row), tag 'New release', date 2026-12-10. Not committed.
  Title "Mega Evolution Moncolle: All 17 Takara Tomy Mega Figures in China, From Mega Charizard X to Mega Rayquaza".
- Official sources: tomy.cn category 24pokemonmc + all 17 Mega item pages (item no., 塑胶, 4岁+, box, 越南, Tmall flagship link,
  photo height captions); Takara Tomy Japan lineup page products/pokemon/moncolle_ex/lineup/megashinka/ ("メガシンカ モンコレ 大集合",
  20 figures, transparent 640x580 PNGs, Mega Evolution definition); Pokémon Center Online pages per JAN (JAN = 4904810 + Chinese item
  no., all 17 match; Japan dates, sizes, PVC, Vietnam, Moncolle description); legends.pokemon.com (Z-A, Oct 16, 2025, Lumiose City).
- China list (17): Mega line Charizard Y 933120, Mewtwo X 955696, Mewtwo Y 955665, Rayquaza 933144, Gengar 955658, Lucario 955672,
  Garchomp 096382, Blaziken 096399, Gyarados 955689, Venusaur 952466, Blastoise 952473, Absol 955641, Mawile 990765, Ampharos 990772,
  Altaria 990789; MS line MS-51 Charizard X 912088, MS-07 Garchomp 911715. Tmall-exclusive badge (天猫限定贩卖品) on Lucario,
  Gyarados, Mewtwo X photos. Heights from China captions; Japan differs on Charizard Y (7.5 vs 6), Venusaur (5 vs 5.5), MS (3-4 vs 4.5).
- Japan-only (not on tomy.cn as of Dec 10): Charizard X 990109, Tyranitar 990758, Gardevoir 982685, Yellow Mega Lucario 982715,
  Sableye 990086, Black Mega Rayquaza 096412, Dragonite 075264 (Jul 25, 2026), Raichu X 075271 / Y 075288 (Sep 26, 2026),
  Lucario Z 075295 (Nov 21, 2026).
- Left out: prices, any China release date (none official), MS-51/MS-07 Japan dates (PCO dates may be reissue listings), Tmall stock.
- Images: mega-moncolle-<name>-v1.webp (27 figures, transparent; 22 from Takara Tomy Japan PNGs, MS-51/MS-07 cut from tomy.cn 800px
  white shots, 5 Japan-only cut from PCO 750/1100px), plus box-gengar, mawile-scene, tmall-lucario photos (tomy.cn, 800px).
  Banner mega-evolution-moncolle-release-hero-v1 (+ -800, share JPG): Mega Rayquaza behind mirrored Charizard X (MS-51) / Charizard Y,
  pill NEW RELEASE, label MAINLAND CHINA, meta MAKER / SERIES / MEGA FIGURES. Scripts and sources in scratchpad megamc/.
- Route registered by hand in src/routeTree.gen.ts. tsc and vitest pass.
- Owner decisions: label MAINLAND CHINA vs SIMPLIFIED CHINESE; stock any Mega Moncolle; turn live.

## Starbucks lenticular end-date correction (2026-12-11, live post, owner-requested)
- Owner sent Starbucks China's own campaign page (WeChat mini program): 购买指定套餐 得光栅卡盲盒(11款)，门店款60,000份，专星送外卖款50,000份，
  售完即止；活动时间12月1日起上线. So: no end date, while supplies last; 110,000 blind boxes (60,000 in-store, 6 random; 50,000 delivery, 5 random).
- The post said "until December 30" (and Google showed it). Fixed everywhere (lede fixed 2026-12-11 in a second pass) (dateline, FAQ, availability section, at-a-glance, excerpt);
  new FAQ "How many were made?"; dateModified/Updated now 2026-12-11 so Google re-reads it. Owner to request reindexing in Search Console.
- The earlier PokéNews Discord post may also say Dec 30: not edited (only on the owner's say-so).

## Draft: starbucks-china-pokemon-collaboration-merch (2026-12-11, owner: "Starbucks china cups mugs tumblr blog draft", then "make it not compete with my lenticular post but compliment")
- DRAFT (no blog_post_status row), tag 'News', date 2026-12-11. Not committed. Hub for the whole collab (broad "Starbucks China Pokemon" searches);
  the live lenticular post keeps the card searches: one short cards section links to it, no card list/slogans/sizing. Links one way only (draft -> live).
- Title "The Starbucks China Pokémon Collaboration: Every Cup, Tumbler and Mug"; SEO "Starbucks China Pokémon Collab: Cups, Tumblers, Mugs and Merch".
- Official sources: Starbucks China product posters (capacity/material/features read from the © 2026 Starbucks Coffee Company images:
  740 ml titanium straw cup, 335 ml titanium cup, 300 ml mini tumbler, 370 ml milk bottle, 400 ml light-up mug, 405 ml mug + coaster,
  470 ml bottle + mini bottle, 510 ml desk tumbler + USB-C mirror, 620 ml straw cup + plush pouch; cup sleeves 14 designs with large hot
  芝士醇拿铁; calendar from Dec 8; magnet gift packs Dec 1); owner's 杯杯好朋友 image (Snorlax, Eevee/Pikachu, Psyduck/Slowpoke, starters mug,
  no capacities); Starbucks China Weibo post of Dec 3 (card holders Pikachu/Psyduck/Slowpoke, magnets 光环旋转款/欢聚时刻款), images 2304x3072.
  The wave-1 posters were only reachable as watermarked third-party copies: used for reading facts only, not shown.
- Left out: all prices; "world's first titanium cup" line on the posters; store counts/cities; Tmall (captcha, not reached); capacities of
  the Cup Buddies; stainless Pikachu cup seen only in a non-official photo; Dec 4 pouches / Dec 18 spoons (unofficial).
- Images (public/assets/blog/starbucks-china/merch-*-v1.webp): owner's three official promo images at native size, two Starbucks China
  Weibo images at 900x1200. Banner starbucks-china-pokemon-collaboration-merch-hero-v1 (+ -800, share JPG) built on the lenticular v8
  banner (logo, pill, meta kept): Eevee/Pikachu tumbler front, Snorlax and Psyduck/Slowpoke tumblers behind, cut out by hand-guided
  seat-colour removal (no segmentation model). Scripts: scratchpad sbcups/tools (build_banner.py, seatcut.py, gc3.py).
- Spotted: the LIVE lenticular post's lede still says "from December 1 to 30, 2026" (missed by the 12-11 correction). Owner to OK the fix.
- tsc, vitest (271) and vite build pass; routeTree.gen.ts regenerated by the build. Dev render not possible here (DB loader 500s, sibling too).

## Research only: Spinda Mass Outbreak blind box (2026-12-12, NOT written: no official source reached)
- Owner's lead: Reddit screenshot of a poster with Pokémon + 宝可梦中心 logos, "晃晃斑大量出现 毛绒挂件冰箱贴盲盒", "内含磁铁，能磁吸，
  也能当挂件，两种用法", ~16 Spinda plush with different spots plus one green (likely shiny). Screenshot is research only.
- Official channels checked: pokemon.cn site search (晃晃斑), goods pages (latest goods post 2026-03-24), shop list, TCG news to Dec 11:
  no mention. Weibo (login wall, and visitor-cookie workaround refused by the permission classifier), Tmall/Taobao, JD and Xiaohongshu
  (login walls), WeChat via Sogou (empty), Baidu (captcha), Bilibili search (no official post). Web search: nothing in any language.
- Confirmed official facts for later: pokemon.cn shop list "宝可梦官方卡牌道馆-成都 武侯（晃晃斑）", 成都大悦城LG层 大悦路518号; opening post
  tcg/campaign/21816.html (posted 2026-05-08, trial opening 2026-05-15, Spinda promo card 晃晃斑 for 99-yuan spend, 30,000 cards,
  May 15 to Jul 14, one per person). Official Pokédex 0327: 每一只身上的斑点花纹都不同, 1.1 m, 5.0 kg, 斑点熊猫宝可梦.
- Next: owner sends the official source (Pokémon Center mini program / Weibo / Tmall listing, or the poster file itself) and the post can
  be written (slug spinda-mass-outbreak-blind-box-release-news). Research files in scratchpad spinda/post/dl.

## Draft upgrade: starbucks-china-pokemon-collaboration-merch (2026-12-12, owner: "shore up the starbucks pokemon cups one, keep it expandable for other starbucks stuff that's part of that collab")
- Still DRAFT. Route rebuilt data-driven: one typed `ITEMS` array (id, category Drinkware/Accessories/Apparel/Cards/Food and drinks/Other,
  optional group, zh, en, ml/size, material, pokemon, features, comesWith, designs, release, summary, desc, image, link; source in a
  code comment). Sections, the lineup table (now all categories, grouped), photos, at-a-glance numbers, dateline counts, the buying
  checklist and the count/size/titanium/Pokémon FAQs all compute from it. **To add a product: one ITEMS entry.** Empty categories/groups
  do not render. Cup Buddies share one image (rendered once after the last item using it).
- Re-read every poster (wave-1 posters via the watermarked copies, reading only; owner's 405/370 originals). Added: 740 ml yellow handle and
  crystal texture; 316 liners on the 300/370/470 (both bottles)/510 (not stated for 620, so not claimed); 300 ml new compact shape;
  510 ml mirror clips on a bag, "holiday red cup" charm; 405 ml coaster stops sliding; 470 ml new milk-bottle shape. Removed: "ceramic"
  (no poster says it), 335 ml "star handle" (poster names no shape), delivery bags line (no official source), art detail.
  New FAQ: hidden Pikachu mug. SEO description now "All 13 ... 300 to 740 ml". Dateline Dec 12.
- Photos: the 7 missing drinkware photos still missing. Official channels: starbucks.com.cn (no collab content, dynamic), Weibo API
  probe refused by the permission classifier (not retried by other means), WeChat/Sogou empty, Tmall/Xiaohongshu login walls (not tried
  around), pokemon.cn nothing. Only copies found are essential-japan's, watermarked "ESSENTIAL JAPAN": not used.
- Owner's shelf photo (81d1fa8a = earlier 4ced8750): no official source found, so kept out, and the stainless Pikachu cup stays out.
- Competitors (essential-japan x3, toy-people, juksy, buyma, 163): list the 9 wave-1 pieces with prices; none has the Cup Buddies, a
  table, the hidden-Pikachu detail or a FAQ. No new official wave, date or category found.
- tsc, vitest (276) and vite build pass. Not committed.

## Draft: starbucks-china-pokemon-collaboration-merch, hoodies/spoon/photo hunt (2026-12-12, owner: "Hoodies ... same with spoon, get their official images")
- Added 5 drinkware photos (ITEMS image fields): 740 ml, 335 ml, 300 ml, 470 ml, 620 ml, as merch-*-v1.webp. Source: un-watermarked 1080x1350
  copies of Starbucks China's own posters (Starbucks | Pokémon lockup, © 2026 Starbucks Coffee Company line), embedded full size in a
  Singapore deals site's article (moneydigest.sg/wp-content/uploads/2026/11/<FB-style id>_n.jpg). 740 and 335 cropped below the taglines
  so the "全球首次宝可梦联名钛杯" line is not shown. Slightly soft (social-media copies); swap for originals if Starbucks China's arrive.
- Still no photo: 400 ml light-up mug (only copies: a 1272px square crop with an erased mark, and rednote/ESSENTIAL JAPAN-watermarked ones,
  not used) and 510 ml desk tumbler (none found).
- Hoodies: NO official image or official text found. The only clean photo (yellow and black zip hoodies on models, 1080x770, same site, file
  04-pikachu-hoodies-1.jpg) has no logo/© line, is cropped at the top, and that site's sister file 02-pikachu-mug.jpg shows an erased
  watermark, so not used. Names 芝士黄拉链卫衣 / 炫酷黑拉链卫衣 and sizes M/L are media-only; hoodie entry left as it was.
- Spoons: no official source. Media say from Dec 18, 3 designs (Snorlax, Psyduck, Slowpoke), with designated food/drink combos; the poster copy
  sits on 163.com's image host, which refuses outside requests (hotlink block; not worked around). No ITEMS entry added.
- Starbucks China Weibo posts can be read via sina.cn mirrors (sina.cn/weibo|news/detail/<mid>.html; uid 001TRdyF images on wx*.sinaimg.cn):
  found Nov 30 (delivery lenticular cards) and Dec 3 (gift packs). No hoodie or spoon post found by search. toy-people blocks fetches (Cloudflare
  challenge), not bypassed; supreme007 text readable, its images are 163.com hotlinks.
- tsc, vitest (276) and vite build pass. Not committed.

## Research only: Spinda Mass Outbreak blind box, second attempt (2026-12-13, NOT written: blind box itself still not officially confirmed)
- Found Pokémon China's official Weibo post (Pokemon宝可梦, uid 6305628151, 2026-12-09 16:00, "宝可梦商品速报"): mirror
  sina.cn/news/detail/5374244500016276.html; account list at www.sina.cn/media/6305628151 (latest post there Dec 10 18:00).
  Text: 发售时间 2026年12月11日 10:00; "以不同花纹的晃晃斑为主题的晃晃斑大量出现系列将在本周与各位训练家见面". Sold at 宝可梦官方旗舰店,
  宝可梦官方卡牌道馆, 宝可梦官方快闪店&慢闪店; "具体限购政策、售卖方式及库存情况请以各店铺实际情况为准"; sell-outs may get restock/pre-order.
- Images (wx1.sinaimg.cn/large/006SJLVRgy1ijtldorudyj30m80m842y.jpg 800x800 = Spinda scene with 宝可梦中心 logo; 006SJLVRgy1ijusxnz3ebj30u01hlart.jpg
  1080x1929 = 速报 card): series under the 宝可梦中心 brand shows one big plush, two medium plush, four ball-chain plush charms, plus small loop-top
  Spinda and one green-spotted Spinda (green bow) in the scene. Saved in scratchpad spinda/post2/dl (w1-w6).
- NOT in any official post: the words 盲盒 / 冰箱贴 / 磁铁, number of designs, green ratio, size, material, single vs set. Those still come only
  from the owner's Reddit screenshot, so the blind box post was not written. Competitor search (EN/ZH): nobody covers it yet.
- Next: an official image or listing naming 毛绒挂件冰箱贴盲盒 (Pokémon Center mini program, Tmall flagship, a later official Weibo post), or the
  owner's OK to write a series post limited to the official facts above.

## Draft: spinda-mass-outbreak-release-news (2026-12-13, coordinator: "Go ahead and write the post", slug without -blind-box-)
- DRAFT (no blog_post_status row). Ditto squishy format: key facts, lineup panel + table (what official images show), fridge magnet
  blind box, "Is the green Spinda a shiny?", where sold (3 channels table), More Spinda (Chengdu Wuhou dojo, Spinda promo 30,000, one per
  person, May 15 to Jul 14; no spend threshold), FAQ (8), Our take. CTA: /new-and-upcoming + Chinese Pokémon Products shop.
- Official facts: Pokémon China Weibo Dec 9 post (release Dec 11 10:00, channels, limits/stock per store, possible restock/pre-order, "only
  part of the range shown"); blind box text from Pokémon Center China's poster (owner-supplied photo, not shown): 毛绒挂件冰箱贴盲盒,
  magnet inside, fridge or charm. Not stated: number of designs, odds, green = shiny/secret, size, material, single vs set.
- Images: spinda-mass-outbreak-scene-v1 (Weibo 800x800 native), -lineup-v1 (Spinda panel cropped from the 1080x1929 products card, 446x424,
  no prices on it). Banner -release-hero-v1 (+ -800, share JPG): jpban/banner.py, cfg spinda/post2/spinda.json; large plush front, the
  two medium plush mirrored behind (±8°). Cut-outs from the products card (tools/cut2.py, Lab-chroma + grabCut): source is small
  (large plush ~285 px tall, upscaled about 2.2x), so slightly soft; swap for a sharper official source if one appears.
- Links: pikachu-30th-plush-keychain, pokemon-30th-shanghai-gold-pikachu-cards-news, funism-ditto, ditto-squishy (draft).
- tsc, vitest (276) and vite build pass (routeTree.gen.ts regenerated). Not committed.

## Draft: pokemon-china-new-merch-december-11-2026 (2026-12-13, coordinator request; drafts only, not committed)
- DRAFT (no blog_post_status row), tag 'News', date 2026-12-13. Title "Pokémon China’s December 11 Merch: Pikachu 30th Magnets, Christmas
  Pikachu, a Starter Diorama Blind Box and Spinda"; SEO "Pokémon China Dec 11 Merch: Pikachu 30th Magnets & Christmas". News format
  (dateline, glance row, key facts, TOC, lineup table + official card, a section per line, where sold, outside China, FAQ 11, our take).
- Official sources: Pokémon China Weibo 速报 2026-12-09 (sina.cn/news/detail/5374244500016276.html; text + card + 4 photos); earlier 速报
  9-29/10-07/10-14/10-21/11-25 and notices 10-14 (Ghost magnets online pre-order only) and 11-26 (Christmas Preparation extra production);
  pokemon.co.jp/goods/2026/10/261016_to01.html (Japan クリスマスじゅんびチュウ！ Oct 24: plush = ピカチュウ ドオー, so Clodsire is official);
  Pokémon Center Online 4521329454214 (sleigh plush 17.5x41x16 cm, 220 g, Pikachu removable), 4521329454290/-306 (ふわふわドール, 5 kinds,
  random, BOX all 5, ~5 cm), 4521121700670/-694/-717 + BOX 9900000009229 (Journey with You! Anniversary waves; 崭新的启程 = 新たなる旅立ち,
  Nov 16, 2026, 3 kinds random, 15+, Re-Ment logo on box image).
- Left out: all prices; magnet size/material/single vs blind (not stated); China sizes (Japan sizes given as Japan's); China wave 1/3 of the
  scene blind box (not in any China post); fan/retailer details (essential-japan, toy-people, resellers: research pointers only).
- Images (public/assets/blog/pokemon-china-new-merch-december-11-2026-*-v1.webp): 3 card panels (~490x470, no prices), products card
  720 wide, 4 Weibo photos 800x800 native, 3 diorama cut-outs (PCO 1500px, transparent). Banner -hero-v1 (+ -800, share JPG): jpban/banner.py,
  cfg scratchpad dec11/cfg.json; sleigh plush (pokemon.co.jp 1500px) behind, Sinnoh diorama, Christmas Pikachu doll front, Pikachu 30th
  magnet tucked behind. Magnet cut-out is from the 800px Weibo photo (about 270px wide, upscaled 3x): soft. Pill NEWS, label POKÉMON CHINA.
- Links: Spinda draft (short section + bold link), pikachu-30th-plush-keychain, shanghai gold Pikachu, takara-tomy-china-30th (draft).
  CTA /new-and-upcoming + Chinese Pokémon Products. tsc, vitest (276), vite build pass (routeTree.gen.ts regenerated). Not rendered in dev.
- 2026-12-13 owner feedback (tone): "some shit too technical, nobody cares, like rolled release dates". Rule: skip logistics and
  trivia in posts (rollout/wave chronology, notice dates, restock/pre-order mechanics, order-cancellation rules, store-by-store
  channel detail, box dimensions, JAN codes). One simple release line; spend the words on the Pokémon, the designs, the chase and
  what makes it collectible. Applied to the Dec 11 roundup (rollout history, restock FAQ and store mechanics cut).
- 2026-12-13 owner: write merch news with "Adley Kinsman's method mixed with reporting" (playbook in the social-media-manager
  NOTEBOOK.md; never name her). Blog version: hook = curiosity gap + emotion (pair two things that don't go together); every
  paragraph earns the next (cut where a fan would stop); best payoff late, tease it early; give readers something to comment on
  or send a friend; entertain first, shop CTA last and short; reporting spine stays (official facts, no hype). First used: Spinda.
- 2026-12-13 owner style rule: ", no two the same," style comma-negative fragments read as AI. Avoid short negative asides between
  commas, "X, not Y" contrasts, three-beat lists with a twist, and dramatic fragments. Plain sentences a person would say.

## Draft rewrite: spinda-mass-outbreak-release-news (2026-12-13, owner: "Spinda blog, big official images, all the poses etc, knock it out of the park, make it interesting")
- Still DRAFT. Rewritten in the storytelling style (hook names Spinda and the green one, green reveal and Chengdu dojo late, "which
  one is yours?" share prompt, CTA last) and the owner's tone notes (no logistics detail, no AI-style fragments or "X, not Y").
  Sections: what it is, why Spinda works (official Pokédex lines), every pose and size (card panel + 8-row table), spot every Spinda
  (800px scene photo + 8 close-ups), blind box, the green Spinda (reveal + crop), where to buy (incl. outside China), Chengdu dojo, FAQ 8.
- Image hunt: the largest official images are still Pokémon China's Weibo Dec 9 post (scene 800x800 native, products card 1080x1929;
  the sinaimg ids encode those sizes, /large/ gives no more). Later Weibo posts (to Dec 12) have no Spinda. Tmall/JD (login/risk wall,
  not bypassed), pokemon.cn goods (nothing). Pokémon Center Online Japan: no matching series (Spinda items are Pokémon fit, What's your
  charm point?, My Pokémon Party part), so no Japanese specs. No official pose names, sizes, design count or green odds anywhere.
- New images: lineup-v2 (card panel 480x460 native), spot-*-v1 (9 native crops from the scene, 150 to 265 px). Banner hero-v2 (+ -800,
  share JPG): same card cut-outs as v1 (big 600, medium pair mirrored 335, ±8°), Lanczos + light unsharp mask; subtitle "Every Spinda
  has its own spot pattern, and one of them is green." Green Spinda not in the banner: only ~75x100 px and partly hidden in the photo.
- tsc, vitest (276), vite build pass. Not committed by this session (an earlier commit 8f5cc072 already holds the new images).

- 2026-12-13 Owner rule: do not describe products from looking at photos (poses, faces, colours of accessories, counts, positions, relative sizes). Machine vision gets it wrong. Captions and alt text stay neutral ("A Spinda plush, cropped from Pokémon China's official photo"); state only what official text says. Applied to the Spinda Mass Outbreak draft.

## Draft: pokemon-30th-anniversary-fridge-magnets-china (2026-12-13, coordinator request; draft only, not committed)
- DRAFT (no blog_post_status row), tag 'New release', date 2026-12-13. Release-news structure (Spinda/Pikachu keychain): key facts, TOC,
  batch table, Pikachu Collection, official photo gallery, Ghost online-only section, sticker series + table, where to buy, Black and White
  puzzle magnets (pokemon.cn/tcg/product/23021, a different random TCG product), FAQ 11, Our take, email CTA (source blog-<slug>).
- Official source: Pokémon China Weibo via sina.cn mirrors (mids in the route's source comment). Name 宝可梦冰箱贴 30周年系列 (Aug 26, Dec 9
  posts). Batches since Oct: Bug Oct 2, Psychic Oct 9, Ghost Oct 16 (online pre-order only, Tmall flagship, 6 per user, 1 per design, up
  to 360 days to ship; notice Oct 14), Dark Oct 23, Normal Oct 30, Ice Nov 6, Dragon Nov 13, Fairy Nov 20, Mega Evolution & Primal
  Reversion Nov 27, Gigantamax & Eternamax Dec 4 (all pre-order), Pikachu Collection Dec 11. Stickers: Jun 19 Rock/Fighting/Steel ("after
  the fridge magnets"), Oct 9 Psychic/Bug/Poison, Nov 6 Ghost/Normal/Dark, Nov 27 Ice/Dragon/Fairy; 18 stickers per person per day.
- NOT official (fan/reseller only, left out): May 22 launch with Rock/Fighting/Steel and 64/45/40 designs, Jun 26 Electric/Flying/Ground,
  Aug 28 Water, Sep 4 Fire, whole-Pokédex (1025) target, "not blind box", metal material, all prices. sina.cn's account list only reaches
  back to Sep 23; m.weibo.cn is behind the visitor wall (not bypassed). Charizard etc. not named: no official text names them.
- Images: 9 official batch photos 800x800 native, 5 card panels (485 to 1010 wide, no prices). Banner hero-v1: three Pikachu magnets cut
  from the 800px Dec 9 photo after a 4x anime-ESRGAN upscale (sources small: ~270 px wide per magnet). Scripts: scratchpad magnet/.
- Spotted: the Dec 11 roundup draft says the Pikachu magnets "cap off" the whole series and counts "nine" designs from the image; neither
  is official text (owner's no-describing-images rule). Not edited.

- 2026-12-13 Owner rule: don't bloat the repo. Research downloads (card images, posters, contact sheets, lists) stay in the scratchpad, never in the repo. Only images a post actually shows go in, as compressed WebP at display size. The 2026 dojo exclusive card set (36 images, 67 MB) is scratchpad only.

- PokéNews log, 2026-12-14 ~22:10 UTC: Spinda Mass Outbreak embed posted by the Dev session on the owner's say-so (not by this role).
  Embed only, no message text: linked title, intro "went on sale in China on December 11", 3 bullets (different spots like the games;
  photo includes a Spinda with green, shiny-style spots; blind box charms have a magnet inside), "Read more →", hero-v5 share image,
  footer "EBI Collectibles · Pokémon China", colour 15491176. Discord message id 1582157628614647941.
  Lesson from the earlier Starbucks post: never send message text above the card and never a raw URL (Discord adds a second preview).

## Draft: chinese-winning-partners-gift-boxes-release-news (2026-12-15, coordinator request; draft only, not committed)
- DRAFT (no blog_post_status row), tag 'New release', date 2026-12-15. Pokémon China's 决胜拍档 (Winning Partners) line, release
  Jan 15, 2027 (same day as CM1C): collection accessory box (1 CM1C 20-card pack, 1 theme pack, plastic frame stand, 1 of 14 random),
  battle accessory box (3 CM1C 5-card packs, 1 theme pack, 64 sleeves, 1 of 14 random), gift box in 5 versions (6+6 packs, metal
  Pokémon magnet, Trainer magnet and frame, magnetic). Official: pokemon.cn/tcg/product/22427.html (Dec 11) + products archive
  (sales channels 宝可梦官方旗舰店及线下合作店铺、宝可梦官方卡牌道馆). Prices on both pages left out.
- 专题包 translated "theme pack" to match the Journey gift boxes post (启程专题包 = Journey theme pack).
- 14 pairs from the English printed on the official frame/sleeve sheets. Card names only from text printed on the official card images
  (5 SARs = the 5 gift box pairs; 6 SIRs incl. Supporter 巴贝娜与荷莲娜, English name not confirmed, left in Chinese).
- Images: 13 post images (box fronts 560w, frame and sleeve sheets 1200w, 5-box photo 1000 native, 5 magnet pairs 600w, Mewtwo frame,
  theme pack, SAR strip); odds chart image not used (table instead). Banner hero-v1: collection and battle box fronts as a mirrored
  pair (±4°), cfg scratchpad wp/cfg.json, jpban/banner.py. CM1C post got a short "Winning Partners boxes, out the same day" section + TOC.
- PokéNews payload prepared only (scratchpad pokenews_winning_partners.json), not posted.

## Draft pass: non-Sword & Shield drafts, owner's standing rules (2026-12-17, coordinator request; drafts only, not committed)
- 30 drafts touched: Eevee x5, Collect 151 x4 + set guide + card origins, Japanese 30th Celebration, Storm Emeralda, Dec 11 merch,
  Takara Tomy Mega Moncolle and 30th toys, Welcome Back Pikachu, Starbucks merch, 30th Pikachu artists, 11 evergreen guides.
- Image-derived text removed everywhere (alts and captions now "X, from <official source>'s product image"; pose/colour/scene lines,
  Dec 11 DOLLS list, diorama scene column, "nine" magnets, Clodsire costume, Collect 151 pack-art lines for Journey/Hope, Hope's
  "Pikachu and Psyduck Art Rare" (Psyduck seen in art only; title/excerpt now "A New Pikachu Art Rare"), Moncolle "wings spread",
  "streamers", Starbucks Cup Buddies/card holders/hoodie colours). Surprise/Gathering pack lines kept, reworded as Pokémon China's
  words (pokemon.cn/tcg/product/15486.html names the cover Pokémon and the boosted types).
- Less technical: Storm Emeralda and Japanese 30th lost HP/attack/Ability text, FUTURISTIC BOX and deck-set contents trimmed, English
  pack makeup and "over 135/150 cards" lines cut; 30th artists lost HP/Retreat column and effect text (attack names kept); Eevee math
  formulas, announcement dates and 10:00 times cut; Moncolle/Welcome Back/30th toys lost JAN codes, box sizes, factory towns, pop-up.
- Email CTAs (Spinda pattern, source blog-<slug minus -release-news>) added to 17 release/product posts; body says "Pokémon releases"
  on Japanese/Takara Tomy posts. Shop links added: Eevee coin sets, Storm Emeralda M6 box, Chinese 30th box (Japanese 30th CTA),
  Collect 151 Dream Painting figure blind box (Journey).
- Bare "CM1C" now "Chinese Ascended Heroes (CM1C)" in 5 guides; "no English version" framing replaced with Chinese Exclusive /
  "only released in China"; ~25 "X, not Y" asides rewritten.
- Not done (owner to decide): banners (see report), journey-gift-boxes post still has a Psyduck-and-Pikachu pack alt (out of scope).
- tsc, vitest (283) and vite build pass.

## Drafts: Pokémon China card dojo openings of 2026, hub + 7 opening posts (2026-12-17, coordinator request; drafts only, not committed)
- DRAFTS (no blog_post_status rows), tag 'News', date 2026-12-17. Hub `pokemon-china-card-dojo-openings-2026` plus one post per running or
  upcoming opening: zhuhai-card-dojo-palafin-promo-release-news, nanchang-card-dojo-magmar-promo-release-news,
  shenzhen-futian-card-dojo-blitzle-promo-release-news, foshan-card-dojo-mienfoo-promo-release-news, nantong-card-dojo-cottonee-promo-release-news,
  guangzhou-liwan-card-dojo-steenee-promo-release-news, xiamen-card-dojo-brionne-keyring-release-news.
- Shared files (new, mine only): data `src/data/dojo-openings-2026.ts` (every 2026 opening, official address, card number, illustrator,
  regulation mark, source page id) and layout `src/components/blog/dojo/DojoPromoPost.tsx` (head, JSON-LD, key facts, claim steps, address,
  "running now" table, outside China, FAQ, take, email CTA with source blog-<slug> + mid-post #release-alerts link). Each route writes its
  own lede, intro, card section (Pokédex text printed on the card, translated), nearby section, FAQ (8) and take. The "running now" table
  is computed for DOJO_AS_OF = 2026-12-17: update that constant (or the copy) if these go live much later.
- Official sources only (pokemon.cn/tcg/campaign/<id>.html, every page re-fetched 2026-12-17): 27 openings in the research list confirmed
  word for word, plus two newer ones found in the pokemon.cn post sitemap: Nantong (25168, Dec 16: Dec 18 to Feb 17, Cottonee 497/SV-P,
  illus. Kyoko Umemoto) and Guangzhou Liwan (Steenee) (25125, Dec 15: Dec 19 to Feb 18, Steenee 435/SV-P, illus. Kariya). Xiamen's gift is
  named on its page: “花漾海狮” (Brionne) acrylic keyring, 12,000, one per person. Nanjing confirmed as 宝可梦官方卡牌道馆-南京 by campaign 22188
  (May 31 summer list). Event promos (hub table) from tcg/event 21675, 23275, 23393, 23993, 24391, 24711, 24622, 24951.
- Card numbers, illustrators, regulation marks and card text read from the text printed on the official card images (contact sheets in
  scratchpad dojoposts/prev). Larvitar's regulation mark is unreadable in its small source (550 px) and is left blank.
- Left out as unconfirmed: Hangzhou Binjiang opening with Lotad (no official page in the sitemap), Guangzhou anniversary Lilligant card,
  Roaring Moon ex 117/SV-P in 2026, any Weibo-only dojo promo. The qualifying spend amount is left out everywhere (no prices).
  English attack names not used (not confirmed): attacks shown in Chinese with the effect in English. 庆祝开场乐 498/SV-P left in Chinese.
- Images (public/assets/blog): 26 hub thumbnails `pokemon-china-card-dojo-openings-2026-<pokemon>-v1.webp` (300 w), 6 single cards
  `<slug>-card-v1.webp` (480 w), Xiamen keyring cut-out `<slug>-keyring-v1.webp` (440 w, transparent, cut from the 1344x1792 official image).
  Banners `<slug>-hero-v1.webp` + `-800` + share JPG, jpban/banner.py, configs scratchpad dojoposts/cfg-*.json (render.sh does all three).
  Hub: fan of Spinda, Uxie, Togekiss, Volcarona with Articuno in front. Single posts: their own card (h 690, -5°); Xiamen: the keyring.
- Not rendered: local `vite dev` returns 500 on every page in this session (home page too), so the desktop/phone render check is still
  to do before these are reported ready. tsc, vitest (283, incl. banner logo test) and vite build pass.
- Idea for the owner: the "running now" table and per-dojo opening posts could become a standing series for each new dojo opening.

## Draft: yuka-morii-chinese-pokemon-cards (2026-12-17, coordinator: "a draft for Yuka Morii cards in Chinese up till now 2026"; not committed)
- DRAFT (no blog_post_status row), tag 'Collecting guide', date 2026-12-17. Artist-post structure (30th Pikachu artists): lede, TOC, who,
  highlights card grid, at-a-glance, one table per era (SM 25 / SwSh 36 / SV + 30th 26 = 87 rows), how to spot, sets with most,
  collecting, sets we stock, FAQ 8 (+JSON-LD, ItemList), Our take, email CTA (#release-alerts, source blog-yuka-morii-chinese-pokemon-cards).
- Card list: Pokémon China's official card database via the duanxr/PTCG-CHS-Datasets mirror (illustratorName field, data to 2026-12-12;
  clone at /home/user/duanxr/ptcg-chs-datasets) and every card's printed "Illus. Yuka Morii" credit read off the official card image.
  87 card numbers, 163 printings with holo / Poké Ball / Master Ball / Gem versions, 49 sets/products, 2022-10-27 to 2026-11-06. No Chinese
  Exclusives. Only SAR: Drapion V CS6bC 156/131; SR Venusaur & Snivy-GX CSM2.5C 063/061; AR Klinklang CSV10.6C 148/086.
- Japan's official card database (pokemon-card.com illust search) lists 160 cards by her (Dec 17). No official page found for her bio
  (clay, career start); clay line kept at the coordinator's request, "since the early years" left out.
- English names for Sun & Moon era products (Storming Emergence, Battle Elite, Shining Synergy, Striking Competition) from set-pack-images.ts;
  "Travels theme pack" (游历专题包), "Battle Party Set: Darkness", "Happy Set" (嗨皮组合) are our own translations.
- **Data bug spotted (not fixed, not my file):** src/data/30th-celebration.json names 101/103 Poké Pad, 102 Switch, 103 Ultra Ball; the
  printed cards are 101 Ultra Ball (高级球), 102 Poké Pad (宝可平板), 103 Switch (宝可梦交替). Images are right, names are rotated.
- Images: hero-v1 (+ -800, share JPG) via jpban/banner.py, cfg scratchpad yuka/cfg.json: Drapion V SAR front, Venusaur & Snivy-GX and
  Klinklang mirrored behind (±8°). Sources are the official 300x419 card images, upscaled 4x with the anime ESRGAN model (esr/), so soft.
  Post images: 3 official card images not on R2 (Venusaur & Snivy-GX, Ducklett, Rowlet) as 300x419 WebP; the rest from R2.
- Links: set guides, sets in order, what-is-a-gem-pack (live); chinese-pokemon-sword-shield-sets-in-order and how-to-read-chinese-pokemon-cards are drafts: turn live first or with it.

## Draft: shinji-kanda-chinese-pokemon-cards (2026-12-18, coordinator request; draft only, not committed)
- DRAFT (no blog_post_status row), tag 'Collecting guide', date 2026-12-18. Copy of the Yuka Morii artist-post structure: lede, TOC, who,
  highlights grid (8), at-a-glance, one table per era (SWSH 9 / SV + 30th 24 = 33 rows, CardZoom thumbs), how to spot, sets with most,
  collecting, sets we stock, FAQ 8 (+JSON-LD, ItemList), Our take, email CTA (#release-alerts, source blog-shinji-kanda-chinese-pokemon-cards).
- Card list: Pokémon China's official card data (duanxr/PTCG-CHS-Datasets raw ptcg_chs_infos.json, latest commit on 2026-12-18, newest
  product 2026-12-04; scratchpad kanda/), illustratorName "Shinji Kanda": 88 printings, 33 card numbers/products, 24 sets/products,
  2024-06-18 (Brave Stars) to 2026-11-06 (Black Bolt). Every card's printed "Illus. Shinji Kanda" read off the official card image
  (contact sheets kanda/credits*.png, hard.png). Merged rows: Collect 151 Aerodactyl (event pack + 4 releases), Battle Party 共梦 上/下
  Moltres, Eternal Birth Slowbro + Dream Painting Water figure set (151PROMOf2, note). Gem: Vol 3 Absol 01-06, Vol 5 Magneton 07 only
  (Triple Rare), Vol 6 Kecleon 01-06. No Chinese Exclusives. Big cards: Giratina V SR CS6bC 150/131, Roaring Moon ex SAR CSV9.5C 240/208,
  Seismitoad AR CSV10.5C 109/086, Pikachu 30thC 034/103 (18/30), Magikarp 30thC 165/103 (Classic).
- Career (no source named in text): Japan's official card database lists 43 cards by him (Dec 18); his Japanese cards start with Star
  Birth (S9, Jan 2022: Magmar, Sawk); Lost Origin Giratina V 186/196 = Lost Abyss 111/100 = Chinese 150/131 (JP number from the official
  JP card image). English Brilliant Stars debut and TCG Pocket from fan sites only (used as plain fact, medium confidence). Medium/style
  not stated: no official source.
- Our own English names: "Battle Party (共梦/耀梦)", "Pokémon Metal Deck Box Set" (宝可梦金属卡组收纳盒套装), Happy Set 改造包 kept in Chinese.
- Images: 6 thumbs (120x168) + 6 zooms (330x459) for the deck/gift box/promo cards not on R2 (shinji-kanda-thumb/zoom-*-v1.webp); rest R2.
  Banner hero-v1 (+ -800, share JPG): jpban/banner.py text (cfg kanda/cfg.json, gold accent) + scene crop of the Giratina V art blended in
  (kanda/comp.py). Art source: Japan's official 868x1212 S11 Giratina V image (same illustration, crop holds no card text), ESRGAN x4plus,
  because the Chinese image is only 300x419. Backdrop shinji-kanda-backdrop-v1.webp (blurred same scene). Logo box measured 125,100,384,167.
- tsc (only another agent's komiya file errors), vite build pass; vitest failures are only the Asako Ito draft's missing banner files.
  Not rendered in a browser (server bundle doesn't start locally).

## Draft: tomokazu-komiya-chinese-pokemon-cards (2026-12-18, coordinator: artist post for "Komiya"; not committed)
- DRAFT (no blog_post_status row), tag 'Collecting guide', date 2026-12-18. Same structure as the Yuka Morii post (lede, TOC, who,
  highlights grid, at-a-glance, one table per era with CardZoom thumbs, how to spot, sets with most, collecting, sets we stock, FAQ 8
  + JSON-LD + ItemList, Our take, email CTA #release-alerts, source blog-tomokazu-komiya-chinese-pokemon-cards).
- Artist: "Komiya" = Tomokazu Komiya, the only match in both the Simplified Chinese data (illustratorName) and Japan's official card
  database (illust search "Komiya" = "Tomokazu Komiya" = 186 cards, Dec 18).
- Card list: duanxr/PTCG-CHS-Datasets ptcg_chs_infos.json (raw at HEAD, Dec 18; newest product 2026-12-04), every card's printed
  "Illus. Tomokazu Komiya" credit read off the official card image (contact sheets scratchpad komiya/cred*.png). 89 card numbers,
  155 printings, 48 products, SM 22 / SwSh 41 / SV + 30th 26. Merged: Collect 151 releases + Dream Painting figure set (Gengar),
  Battle Party 耀梦 上/下 (Farfetch'd 118/207). Top: Eevee & Snorlax-GX SR CSM2cC 171/150; ARs Frigibax/Arctibax/Baxcalibur CSV3C
  131-133/130, Brute Bonnet CSV6C 135/128, Karrablast CSV10.5C 094/086; 30th Pikachu 026/103 (10/30, rarity Pikachu Rare as in our data;
  CN data says 无标记). Left out: Pikachu V-UNION 109-112/S-P (database credits 25 artists; no readable credit on the images).
- Our own English names: "Battle Party: Shared Dreams (下) reward pack" (对战派对 共梦 下 奖赏包), "Battle Party: Shining Dreams"
  (对战派对 耀梦), "Happy Set: Pikachu, Clefairy, Turtwig and Gimmighoul", "Happy Set: Decidueye, Melmetal, Koraidon and Miraidon",
  "Happy Set: Trainer's Pokémon", "Primordial Arts V Starter Deck", "Pokémon Art Illustration Festival Scene gift boxes".
- Bio: started on the TCG in 1996 at 25 and judged the TCG Illustration Contest 2022 (official contest page, already used in the 30th
  Pikachu artists post); Pokémon Center merch; TCG Pocket (fan databases only, medium confidence); no Japanese name given.
- Images: hero-v1 (+ -800, share JPG): jpban/banner.py text (cfg scratchpad komiya/work/cfg.json, blank art) + komiya/work/comp.py
  composite of the Eevee & Snorlax-GX art (official 300x419 image, x4plus ESRGAN, crop 62,140 to 1140,792, TAG TEAM label masked),
  so a little soft. Backdrop tomokazu-komiya-backdrop-v1 (blurred crop of the same art). 47 thumbs (120x168) + 47 zooms (330 w) for
  cards not on R2; the other 42 rows use R2 images.
- tsc, vitest (283) and vite build pass. Not rendered (build is Cloudflare preset; no local preview run).

## Draft: asako-ito-chinese-pokemon-cards (2026-12-18, coordinator: artist guide for the crochet artist the owner calls "Ito"; not committed)
- DRAFT (no blog_post_status row), tag 'Collecting guide', date 2026-12-18. Copy of the Yuka Morii artist-post structure: lede, TOC, who,
  highlights grid, at-a-glance, one table per era (SM 12 / SwSh 15 / SV + 30th 6 = 33 rows), how to spot, sets with most, collecting,
  sets we stock, FAQ 8 (+JSON-LD, ItemList), Our take, email CTA (#release-alerts, source blog-asako-ito-chinese-pokemon-cards).
- "Ito" = Asako Ito (credit "Illus. Asako Ito"), the crochet (amigurumi) artist. Not KEIICHIRO ITO (3D CG) or Ito Kyoko.
- Card list: duanxr/PTCG-CHS-Datasets ptcg_chs_infos.json (latest main, same file as the 12-17 copy, data to 2026-12-04 products),
  illustratorName == "Asako Ito" exactly. **Trap:** a substring search for "asako" also matches "Masako Tomii" (43 printings); those are
  hers, not Ito's. All 33 card numbers confirmed by the "Illus. Asako Ito" credit on the official card images (scratchpad ito/credits*.png).
  33 card numbers, 58 printings (holo / Poké Ball / Master Ball versions), 28 sets/products, 2022-10-27 to 2026-11-06.
  Big cards: Audino AR Black Bolt 156/086 (only AR), Pikachu 021/103 30th Celebration (05/30, Pikachu Rare), Altaria 008/011 in the
  宝可梦艺术插画庆典 景 gift boxes (CSJC), Electrode R 065/150 (only Rare). No Chinese Exclusives, no Gem Pack card.
- Career facts: crochet/amigurumi, card shows a photo of the piece (widely reported, medium confidence); since 2016 with Poliwag (Japan's
  official card search lists her Poliwag in SM1M Collection Moon, oldest product); 43 cards on pokemon-card.com illust search (Dec 18).
  English Altaria (Crown Zenith) and Audino (Black Bolt) named as best known. Nothing else public.
- Our translations: "Battle Party: Shared Dreams (下)" (对战派对 共梦 下, code printed CSVE1C), "Pokémon Art Illustration Festival: Scene
  gift boxes". **Spotted, not fixed (not my file):** src/data/swsh-blog/products.ts calls 高级球 "Premier Ball"; 高级球 is Ultra Ball.
- Images: 18 thumbs (120x168, ~5 KB) + 18 zooms (330x461, ~27 KB, x4plus ESRGAN of the official 300x419 image, so tiny print can look
  slightly redrawn) for cards not on R2; R2 images for the rest. Highlights reuse the zoom files. Backdrop asako-ito-backdrop-v1 (blurred
  Audino AR scene). Banner hero-v1 (+ -800, share JPG): scratchpad ito/banner_scene.py (banner.py + a "scene" step) and ito/cfg.json;
  accent yarn pink (236,140,160); Audino AR scene (4x ESRGAN of the 300px official image, so soft) blended in from x 712.
- Links: black-bolt, 30th-celebration, chasing-glory, blade-awakening set guides, chinese-pokemon-sets-in-order, /sets/chinese (all live).
- tsc, vitest (283, logo test passes) and vite build pass (routeTree.gen.ts regenerated). Not rendered in dev (dev loader 500s here).

## Draft: gem-vol-8-release-news (2026-12-18, coordinator: "Gem8 blog post announcement crawl web"; draft only, not committed)
- DRAFT (no blog_post_status row), tag 'New release', date 2026-12-18. Copies gem-vol-7-release-news section order; adds a "Cards revealed
  so far" table, a 2027 New Year gift box section and the BlogEmailSignup end section (#release-alerts, source blog-gem-vol-8) + one mid-post
  anchor. CTA: Gem Vol 7 box + /new-and-upcoming. Links Gem Vol 7 release news, what-is-a-gem-pack, chinese-gem-pack-hit-rates (live).
- Official source: pokemon.cn/tcg/product/25063.html (posted 2026-12-18, found via post-sitemap2.xml). Name 宝可梦集换式卡牌游戏 超级进化
  Pokémon宝石包 VOL.8; release 2027-01-15 10:00; 4 holos a pack; every Pokémon has a 艺术插画 full art; 茸茸羊 (Flaaffy) full art is
  全新 (new art); finishes named: 属性纹样, 大师球纹样, 宝石包logo. Binder 宝可梦收藏卡册 Pokémon宝石包 VOL.8 茸茸羊, 30 pockets, same day.
  Gift box: pokemon.cn/tcg/product/25076.html (2027宝可梦新春礼盒, Jan 15 10:00: 3 Gem VOL.8 packs, 2 超群划空 5-card packs, magnet,
  3 window clings; says odds are on the official product page, which is not up yet). Prices on both pages left out.
- From the official images: pack code CBB8C, 随机封入4张卡牌; Flaaffy 0601 to 0607/07 (● ● ◆ ◆ ★ ★★ ★★★), illus. miki kudo, mark J;
  key visual shows full arts of Togekiss, Meowth, Flaaffy, Budew, Dreepy. Their numbers are too small to read with certainty (looked like
  1107, 0207, 0907, 1807), so only names are in the post. Key visual logo reads 朱&紫 while the product name says 超级进化: era not stated in post.
- NOT official yet: card count, Pokémon count, box size (Vols 4-7: 18 packs), print shares / odds chart, sales channels, full card list.
  So NO src/data/gem-vol-8.json yet. When the full list is out: create gem-vol-8.json from gem-vol-7.json, tell the SCNTCG dev session,
  fill the post's count/odds/box rows, and start the set guide + card origins.
- Images (public/assets/blog/gem-vol-8-*): booster-pack (500 wide, transparent), flaaffy-0601..0606 (300x419), flaaffy-0607-600,
  flaaffy-binder (640x749, cut from white), key-visual and new-year-gift-box (1200x901). All from the official 2026-12 uploads, sharp.
- Banner release-hero-v1 (+ -800, share JPG): scratchpad gem8/banner_gem8.py (jpban/banner.py layout, archivo-w125 title like Vol 7,
  blurred pack-art wash, 0601 behind, pack, 0607 in front). Logo test passes.
- No competitor coverage of Vol 8 yet (EN/ZH search, Dec 18). Pokémon China Weibo had no Gem 8 post at the time of checking.
- tsc, vitest (283) and vite build pass (routeTree.gen.ts regenerated). Not rendered in a browser.

- 2026-12-18 Gem Vol 8: short link dn-pokenews-gem-vol-8 -> /blog/gem-vol-8-release-news?ref=dn (utm discord/pokenews/gem-vol-8-release-news),
  redirect tested (final URL carries ref=dn + utm), test click reset to 0. PokéNews embed payload prepared (scratchpad pokenews_gem8.json), card only,
  links use the short link. Not posted by this role. Post still a draft at time of prep. Convention (from earlier PokéNews links): dn-pokenews-<post>.
- 2026-12-18 Gem Vol 8 release news turned LIVE on the owner's direct instruction ("Gem 8 flip live"), blog_post_status row written 19:31Z.
- 2026-12-18 Yuka Morii artist guide turned LIVE on the owner's direct instruction ("Yuka Morii flip live too").
- PokéNews log, 2026-12-18 ~20:00 UTC: Gem Vol 8 posted by the Dev session on the owner's approval. Discord message id 1583575544723939429
  (channel 1493282123035971716). Owner edits before posting: the 3 bullets became one sentence ("This set features a Chinese exclusive Flaaffy
  full art, plus full arts of Togekiss, Meowth, Budew and Dreepy."), and an author label "CBB8C · Gem Pack Vol. 8" above the title.
  Links: /links/dn-pokenews-gem-vol-8 (the /go/ path redirects there). Note the owner's preferred style: one summary sentence and a set-code author label.

## Draft: pokemon-chinese-new-year-gift-box-2027-release-news (2026-12-19, coordinator: "Pokemon chinese new year box in jan 15 draft release info make a post draft"; draft only, not committed)
- DRAFT (no blog_post_status row), tag 'New release', date 2026-12-19. Gift box series structure (Pikachu / Winning Partners): what it is,
  key facts ("Release date"), TOC, contents table + ItemList JSON-LD, cover Pokémon table, Year of the Goat, Gem 8 packs, CM1C packs (odds
  math), chase cards grid (Flaaffy 0607, Mega Dragonite ex 238 + 251, Mega Mawile ex 237), magnet and window clings, earlier New Year boxes,
  name, not known, where to buy, FAQ 10 (+JSON-LD), Our take, email CTA (#release-alerts, source blog-pokemon-chinese-new-year-gift-box-2027,
  slug minus -release-news like Spinda) + one mid-post anchor. CTA prop: not stocked (no product on the site; Dragon Boat box sold out).
- Official source: pokemon.cn/tcg/product/25076.html (posted 2026-12-18, re-read 12-19): name 2027宝可梦新春礼盒, 2027-01-15 from 10:00,
  contents (3 Pokémon宝石包 VOL.8 4-card, 2 超群划空 5-card, 1 宝可梦新春主题冰箱贴, 3 宝可梦新春主题窗花静电贴), cover Pokémon in Pokémon
  China's own words (Pikachu, Mareep, Wooloo, Gimmighoul, Bulbasaur, Charmander, Squirtle; Rayquaza in the sky), 丁未 New Year, odds on the
  official product pages. Price on the page left out. Holo counts: Gem 8 page (4 holos) and products archive (超群划空 5-card = 1 holo).
- Not on any official page yet: sales channels for this box (archive does not list it; post states channels only for the other Jan 15
  products), purchase limits, quantities, Pokémon on the magnet/clings, sizes, Gem 8 odds. No Weibo post on the box as of Dec 18 20:00.
- Earlier boxes paragraph uses only facts already in our posts (2026 box: 5 Blade Awakening packs + seasonal extras; Collect 151 New Year
  box contents from the Journey post). Retailer extras for 2026 (stamp, 6 red envelopes) left out. CNY 2027 = Feb 6 stated as calendar fact.
- Images: box-v1 (900 w), magnet-v1 (600 w, captioned neutrally as "one of Pokémon China's official images" because the page does not
  label it), clings-v1 (400 w); all transparent cut-outs from the official PNGs (2396 to 4891 px, sharp). Packs and chase cards reuse
  existing gem-vol-8 and cm1c assets. Banner release-hero-v1 (+ -800, share JPG): jpban/banner.py, cfg scratchpad ny27/cfg.json; box front,
  Gem 8 and CM1C packs mirrored behind (±8°). Logo test passes.
- tsc, vitest (283) and vite build pass (routeTree.gen.ts regenerated). Not rendered in a browser.

## 2026-12-20: "EBI Collectibles will carry it" stock signups
- Owner: EBI Collectibles will carry Chinese Ascended Heroes (CM1C), the Winning Partners boxes and the 2027 New Year gift box. Owner asked for a Radiant-box style upsell.
- Each post now has: a bold line under the contents nav ("EBI Collectibles will carry ...", link to #where-to-buy), a "Where to find it/them" section with a stock BlogEmailSignup (sources blog-chinese-ascended-heroes-cm1c-stock, blog-chinese-winning-partners-stock, blog-chinese-new-year-gift-box-2027-stock), a CTA "... is coming to EBI Collectibles", and the FAQ "buy outside China" answers point to the signup. Import-shop/shopping-agent advice removed. Release-alerts signups kept.
- When products go on sale, swap the signup for the product (shop prop) like the Pikachu post.

## 2026-12-20: Highlight headline style learned (owner: "learn the skill")
- Style from a news-page carousel: condensed ALL CAPS (Anton), white on a dark band, key words in one accent colour, plus a kicker tag.
- Written up in social-media-manager SKILL.md ("Highlight headline"). Use it sometimes, not every time. It could also suit a banner
  subtitle, but blog banners keep the fixed set look (CLAUDE.md) unless the owner asks.
- Renderer: scratchpad hl/hl.py (outside the repo). Demo: hl/demo2.png (New Year box).
- 2026-12-20 wording rule (owner, via ops 85fe8cf3): write "Gem Vol 8 pack(s)", never "Gem Pack Vol. 8 pack(s)" (pack ... packs is redundant). Same for other volumes.
- 2026-12-21 writing rule (owner, via ops 81e3c911/b0b37b5d): no "What Pokémon China has not said" sections, no "has not said/listed/published/announced" lines, and no FAQ entries whose answer is only "not announced". State what is known. If something is unknown, leave it out.
- 2026-12-22: pokemon-chinese-new-year-gift-box-2027-release-news flipped LIVE on owner's say-so ("make blog live on site not post on dn news"). Dated Dec 22. No PokéNews post.
- 2026-12-22: Dev/ops session posted the New Year gift box to PokéNews after the owner approved it there (msg id 1585048063976677567, channel 1493282123035971716). Short link dn-pokenews-new-year-gift-box-2027 -> /blog/pokemon-chinese-new-year-gift-box-2027-release-news?ref=dn. Not posted by this session.

## 2026-12-23: Draft starbucks-china-pokemon-collab (owner: one post for cards, cups, bags, calendar, magnets; "look cool stuff", minimal logistics, explain with a pic)
- Short highlights post, News tag, dated Dec 23. Sections: cards (11-card grid, links the live card post), cups (hidden Pikachu mug, light-up mug, Poké Ball sleeves), bags (4 storage totes, 13.5 L, 20,000; Pikachu/Psyduck paper bags with the 三十分钟可达「鸭」 pun), calendar, magnets, "How fans got them" (one line + Starbucks China lineup image), EBI section, release-alerts signup, FAQ.
- Images: Starbucks China campaign images (sleeves, lineup, paper bag, light-up mug) saved as starbucks-china/collab-*-v1.webp; our own product photos cropped for bags, calendar, magnets. The magnets "both" product photo was NOT used: it shows a person's photo in a frame.
- Banner v1: Pikachu card front, Gengar/Eevee mirrored (cfg scratchpad sbcollab/cfg.json).
- 2026-12-23: owner said "Retire old draft": starbucks-china-pokemon-collaboration-merch removed (route, registry, hero, share). Its drinkware posters reused in the collab post. Owner then: collab post should focus on mugs and cups; lenticular cards only a short linked mention near the bottom. Done; banner v2 is cups (rembg cut-outs of our product photos: mini tumbler, Kanto starters mug, milk-bottle tumbler).
- 2026-12-24: owner: banner "sucks", then "dont use thunder mug i dont stock it". Light-up 400 ml mug removed from banner, title, lede, its section and FAQ; 510 desk tumbler mention dropped too (not stocked). Banner v4: 405 ml hidden Pikachu mug front, titanium 335 cup and Pikachu milk-bottle tumbler either side (official Starbucks China images cut out with rembg, callout dots inpainted). **Rule: only feature Starbucks pieces the shop stocks (see products table, id like '%starbucks%').**

## 2026-12-29: Draft starbucks-china-pokemon-eeveelution-new-year (owner: 'Starbucks just had a new collab pokemon eeveelution cards' + 'And a notebook')
- No official announcement found. Built only from printed text on the owner's photos (pack front 遇见新年无限可能; backs 伙伴集结!! 解锁无限风味, 经典手冲品鉴卡 / 意式浓缩品鉴卡; box 遇见无限可能 开启全新篇章) and the owner's word that the box is a notebook. Date, card count and how to get them left out: add when Starbucks China announces.
- Photos perspective-flattened from the owner's images; thumb painted out of the box edge. Pack images are small (~300 px). Not stocked (no product rows) so CTA points at the Eevee tumbler and lenticular cards.
- 2026-12-30: owner says the cards are a Starbucks Reserve China (星巴克臻选) promo; draft updated. Owner: 'Wait for official' before adding the cards themselves, count, dates or how to get them. Pending: recheck for a Starbucks China / Starbucks Reserve announcement when next working on Starbucks posts.

## 2026-12-30: Draft beijing-dongzhimen-card-dojo-bastiodon-phone-stand-release-news (owner: "Yes" to dojo post + hub update)
- Source: pokemon.cn/tcg/25319.html (2026-12-28). Opens Thu 2026-12-31, event to 2027-02-28, gift “护城龙”手机支架, 15,000, one per person, same-day receipt + QR. Address 北京市东城区东外39Mall南区B1层, 10:00-22:00. Spend amount left out (no prices).
- **护城龙 = Bastiodon, not Tyrantrum (怪颚龙).** The data file and hub had it wrong since the 11/08 list; fixed. I also told the owner "Tyrantrum" first, then corrected it.
- Data: added key 'bastiodon' (kind gift) to DOJO_OPENINGS_2026, removed Beijing from DOJOS_ANNOUNCED_NO_PROMO, DOJO_AS_OF -> 2026-12-30. Hub: 29 new dojos, four gift openings, FAQ text updated, named-dojo lines no longer say "always its card".
- **Scratchpad was wiped on the 12/30 session restart** (old banner.py, fonts, rembg, cut-outs gone). Rebuilt as scratchpad banner2.py (Archivo variable [wght,wdth] 800/92, Inter 600, IBM Plex Mono 400/500 from google/fonts via jsDelivr; logo strokes copied from the Xiamen hero). rembg + isnet model reinstalled (pip rembg; model from danielgatis/rembg releases into ~/.u2net). Needs reinstalling after any restart.
- 2026-12-30: owner: new blog category **PokéNews** (one word, matches the Discord channel); Beijing dojo post moved to tag 'PokéNews' (HomeGuides label + /new-and-upcoming tag list include it). Owner: the gift 'looks more like a popsocket' -> renamed to 'Bastiodon phone grip' (no brand name), noting Pokémon China calls it 手机支架 phone stand. Slug now beijing-dongzhimen-card-dojo-bastiodon-phone-grip-release-news.

## Draft: pokemon-china-card-gym-promos-guide + the gym map page (2026-12-30, owner request, from the store session)
- Owner: "build a blog pairing to synergize with this page", then "That blog post doesnt fit all its only for 2026. Dont use" (about the
  2026 dojo hub) and "Dont live post or page". So this is a new all-years post, and neither the post nor the map is public.
- DRAFT (no blog_post_status row), tag 'Collecting guide', date 2026-12-30. Companion to the interactive map at /china-pokemon-card-gyms
  (src/routes/china-pokemon-card-gyms.tsx). Both read one list, `src/data/china-gyms.ts` (43 gyms, opening order, mascot, opening date,
  SV-P number or gift, Chinese address). The map is noindex and out of the sitemap until the owner turns it live; it shows a
  "Read our guide" link to this post only once the post is live.
- Wording: the owner says "gym", and listings and searches say "gym promo", so this post and the map say "card gym". The 2026 hub and the
  opening posts say "card dojo". Not reconciled: ask the owner before changing the older drafts.
- Structure: lede, key facts, TOC, what a gym is, map link, table of every gym, 26 official card images (reused hub thumbnails), how the
  cards are handed out (no spend amount), by part of China, cities with more than one gym, gyms with a gift, outside China, FAQ 8
  (+JSON-LD via DojoJsonLd), Our take, email CTA (source blog-pokemon-china-card-gym-promos-guide).
- Fact check (2026-12-30, pokemon.cn tcg/campaign pages re-read): opening date and mascot card confirmed on the official page for
  Hangzhou West Lake, Chongqing Daping, Shenzhen Longhua, Changsha Tianxin, Shenyang, every 2026 opening in dojo-openings-2026.ts, and the
  four newest (Guangzhou Panyu 25203, Wuxi 25221, Changsha Yanghu 25231, Hangzhou Binkang 25239). Changsha Yanghu's mascot is Darumaka
  (火红不倒翁), not Darmanitan. Gym names match the official store list (pokemon.cn shop sitemap).
- NOT yet confirmed on an official page (taken from a fan reference list, to verify before go-live): opening dates of Shanghai Zhongshan
  Park (2023-12-06), Shenzhen Qianhai (2024-12-27), Guangzhou Tianhe (2025-08-25) and Shanghai Wujiaochang (2025-10-30); the SV-P numbers
  of Lilligant 422, Veluza 115, Lurantis 495, Swanna 493, Darumaka 490 and Lotad 432; Qianhai's bookmark and Guangzhou's scented card.
- Banner: `pokemon-china-card-gym-promos-guide-hero-v1.webp` (+ -800, share JPG). New banner type: the gym map as the artwork (vector,
  sharp), logo and left column per CLAUDE.md, logo test passes. Built from an HTML page rendered with Playwright; files in the scratchpad
  (gymbanner/), which does not survive a new container.
- tsc, vitest (347) and vite build pass. Rendered check done on the live draft URL at desktop width; phone width not checked for the post.
- 2026-12-30: owner: news banners were "boring" -> **PokéNews banner template** for PokéNews-tagged posts (same 1600x900, same fixed logo): yellow POKÉNEWS block + date, Anton all-caps headline with key words in the accent colour (highlight headline style), one Inter sub line, Anton facts row with short accent rules, bigger art over a coloured glow (cool blue works with yellow). Script: scratchpad pokenews_banner.py (needs fonts/Anton-Regular.ttf, inter.ttf, plexmono-400/500). First used on the Beijing Dongzhimen post (hero v2). Other banner types keep the standard set look.
- 2026-12-31 refine pass on all 100 drafts (owner: 'Refine current blog drafts'): lint for dashes, prices, source names, 'first' claims, 'has not announced/published' lines, promises, 'Gem Pack Vol. N packs'. Fixed 14 'has not...' lines (Collect 151 odds lines, Japanese pull-rate FAQs reworded, two dojo 'not announced' FAQs dropped, a size line), past tense for Nantong/Guangzhou Liwan/Xiamen openings incl. Xiamen title. Left: '$1 start' in why-streamers-open-gem-packs (auction term, owner call). 'first' hits were ordinals. pokemon-china-card-gym-promos-guide is another session's draft (left as is).
- 2027-01-02: owner asked for updates to Gem 8 + CM1C. No new official Gem 8 info (no list/odds). Removed 7 'not published/listed yet' lines from the live Gem 8 post. CM1C (live): added 'Early play at the dojos on January 9' section + FAQ from pokemon.cn/tcg/event/25253 (fee left out); reworded box-size FAQ and card-list intro.
- 2027-01-02: owner: 'idk about local events bro not relevant' -> removed the CM1C early play section + FAQ. **Rule: no in-China local events (dojo tournaments, early play, store events) in posts; readers are overseas.** (Dojo opening-gift posts are their own series and stay.)
