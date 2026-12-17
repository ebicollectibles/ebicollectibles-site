// Shared layout for the 2026 Pokémon China card dojo opening posts (one post per dojo opening).
// Facts come from src/data/dojo-openings-2026.ts (official pokemon.cn opening pages). Each route
// supplies its own lede, card section, nearby section, FAQ and take, so every post says something
// of its own inside one shared structure.
import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { Zh, zh } from '~/components/blog/Zh'
import { BLOG_SITE_URL, blogSeoDescription, blogSeoTitle, blogShareImage, type BlogPostSummary } from '~/data/blog-posts'
import {
  DOJO_HUB_SLUG,
  DOJO_OPENINGS_2026,
  dojoCardThumb,
  dojoDate,
  dojoShortDate,
  type DojoOpening,
} from '~/data/dojo-openings-2026'
import { safeJsonLd } from '~/lib/gem-sets/head'
import blogCssUrl from '~/styles/blog.css?url'

/** The date these posts describe: what is running or about to start on this day. */
export const DOJO_AS_OF = '2026-12-17'

export interface DojoFaq {
  q: string
  a: string
}

export function dojoPostHead(post: BlogPostSummary, loaderData?: { live?: boolean; liveAt?: string | null } | null) {
  return {
    meta: [
      { title: blogSeoTitle(post) },
      { name: 'robots', content: loaderData?.live ? 'index, follow' : 'noindex, nofollow' },
      { name: 'description', content: blogSeoDescription(post) },
      { property: 'og:title', content: post.title },
      { property: 'og:description', content: post.excerpt },
      { property: 'og:image', content: blogShareImage(post) },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: post.heroAlt },
      { name: 'twitter:image', content: blogShareImage(post) },
      { name: 'twitter:image:alt', content: post.heroAlt },
      { property: 'article:published_time', content: post.date },
      ...(loaderData?.liveAt ? [{ property: 'article:modified_time', content: loaderData.liveAt.slice(0, 10) }] : []),
      { property: 'og:type', content: 'article' },
      { property: 'og:url', content: `${BLOG_SITE_URL}${post.path}` },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'stylesheet', href: blogCssUrl },
      { rel: 'canonical', href: `${BLOG_SITE_URL}${post.path}` },
    ],
  }
}

export function DojoJsonLd({ post, faq, liveAt }: { post: BlogPostSummary; faq: DojoFaq[]; liveAt?: string | null }) {
  const article = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: liveAt?.slice(0, 10) ?? post.date,
    image: post.heroImage,
    url: `${BLOG_SITE_URL}${post.path}`,
    mainEntityOfPage: `${BLOG_SITE_URL}${post.path}`,
    author: { '@type': 'Organization', name: 'EBI Collectibles', url: BLOG_SITE_URL },
    publisher: {
      '@type': 'Organization',
      name: 'EBI Collectibles',
      url: BLOG_SITE_URL,
      logo: { '@type': 'ImageObject', url: `${BLOG_SITE_URL}/assets/ebi-logo.jpg`, width: 240, height: 240 },
    },
  }
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(article) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqLd) }} />
    </>
  )
}

/** Opening gifts still running on DOJO_AS_OF, or starting after it. */
export function dojoRunningNow(exceptKey?: string): DojoOpening[] {
  return DOJO_OPENINGS_2026.filter((d) => d.until >= DOJO_AS_OF && d.key !== exceptKey)
}

export function DojoRunningTable({ exceptKey, caption }: { exceptKey?: string; caption: string }) {
  const rows = dojoRunningNow(exceptKey)
  return (
    <div className="table-scroll" role="group" aria-labelledby={`tbl-running-${exceptKey ?? 'all'}`} tabIndex={0}>
      <table className="data-table">
        <caption id={`tbl-running-${exceptKey ?? 'all'}`} className="sr-only">
          {caption}
        </caption>
        <thead>
          <tr>
            <th scope="col">Dojo</th>
            <th scope="col">Opening gift</th>
            <th scope="col">Dates</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((d) => (
            <tr key={d.key}>
              <th scope="row">
                {d.dojo}
                <br />
                <small>{d.province}</small>
              </th>
              <td>
                {d.post ? <Link to={`/blog/${d.post}` as never}>{d.item}</Link> : d.item}
                {d.number ? ` ${d.number}` : ''}
              </td>
              <td>
                {d.from > DOJO_AS_OF ? 'From ' : ''}
                {dojoShortDate(d.from)} to {dojoShortDate(d.until, true)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function DojoClaimSteps({ d }: { d: DojoOpening }) {
  const thing = d.kind === 'card' ? `the ${d.item} card` : `the ${d.item}`
  return (
    <ol>
      <li>
        Make a single purchase at the {d.dojo} dojo that meets the opening event’s spending threshold. Pokémon China
        calls it <Zh>单次消费</Zh>, one purchase in one go, so two small receipts do not add up.
      </li>
      <li>Scan the event QR code in the dojo.</li>
      <li>
        Show the paper receipt from that day to the staff. Only a receipt from the same day counts (
        <Zh>仅当日消费凭证有效</Zh>).
      </li>
      <li>Staff check it off and hand you {thing} on the spot.</li>
    </ol>
  )
}

interface Props {
  post: BlogPostSummary
  d: DojoOpening
  liveAt?: string | null
  lede: string
  /** 'What is happening' section body. */
  intro: React.ReactNode
  /** Heading and body of the section about the card or gift itself. */
  itemHeading: string
  item: React.ReactNode
  /** Main image of the card or gift. */
  image: { src: string; alt: string; caption: string; width: number; height: number; maxWidth: number }
  /** Image for the key facts box. */
  factImage: { src: string; alt: string; width: number; height: number }
  /** 'Other dojo gifts running now' section body, shown above the shared table. */
  nearby: React.ReactNode
  faq: DojoFaq[]
  take: React.ReactNode
}

export function DojoPromoPost({ post, d, liveAt, lede, intro, itemHeading, item, image, factImage, nearby, faq, take }: Props) {
  const toc = [
    { id: 'what-is-happening', label: 'What is happening' },
    { id: 'the-item', label: itemHeading },
    { id: 'how-to-get-it', label: 'How to get it' },
    { id: 'where', label: 'Where the dojo is' },
    { id: 'running-now', label: 'Other dojo gifts running now' },
    { id: 'outside-china', label: 'From outside China' },
    { id: 'faq', label: 'FAQ' },
  ]
  const started = d.from <= DOJO_AS_OF
  return (
    <>
      <DojoJsonLd post={post} faq={faq} liveAt={liveAt} />
      <BlogPostLayout
        updated={liveAt}
        wide
        post={post}
        lede={lede}
        cta={{
          heading: 'Collecting Chinese Pokémon cards?',
          body: 'Dojo opening gifts are handed out in person at the dojo. See what is coming next, or browse the Simplified Chinese Pokémon products we stock.',
          links: [
            { to: '/new-and-upcoming', label: 'New and upcoming' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Chinese products', variant: 'ghost' },
          ],
        }}
      >
        <h2 id="what-is-happening">What is happening</h2>
        {intro}

        <aside className="fact-box" aria-label={`${d.dojo} dojo opening key facts`}>
          <img src={factImage.src} alt={factImage.alt} loading="lazy" width={factImage.width} height={factImage.height} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Dojo</dt>
              <dd>
                {d.dojo}
                <br />
                <Zh>{d.zh}</Zh>
              </dd>
              <dt>City</dt>
              <dd>
                {d.city}, {d.province}
              </dd>
              <dt>Opening event</dt>
              <dd>
                {dojoDate(d.from)} to {dojoDate(d.until)}
              </dd>
              <dt>{d.kind === 'card' ? 'Promo card' : 'Opening gift'}</dt>
              <dd>
                {d.item}
                {d.number ? ` ${d.number}` : ''} (<Zh>{d.itemZh}</Zh>)
              </dd>
              {d.illustrator ? (
                <>
                  <dt>Illustrator</dt>
                  <dd>{d.illustrator}</dd>
                </>
              ) : null}
              <dt>How many</dt>
              <dd>{d.quantity}, while stocks last</dd>
              <dt>Limit</dt>
              <dd>One per person</dd>
              <dt>How to get it</dt>
              <dd>A qualifying single purchase at the dojo on the day</dd>
            </dl>
          </div>
        </aside>

        <nav className="toc" aria-label="In this guide">
          <p className="toc-title">In this guide</p>
          <ol>
            {toc.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`}>{t.label}</a>
              </li>
            ))}
          </ol>
        </nav>

        <h2 id="the-item">{itemHeading}</h2>
        <figure className="news-photo" style={{ maxWidth: image.maxWidth }}>
          <img
            src={image.src}
            alt={image.alt}
            loading="lazy"
            width={image.width}
            height={image.height}
            style={{ background: 'transparent', boxShadow: 'none' }}
          />
          <figcaption>{image.caption}</figcaption>
        </figure>
        {item}

        <h2 id="how-to-get-it">How to get it</h2>
        <p>
          The opening gift is not sold. Pokémon China gives it to customers who spend at the dojo during the opening event,
          and its rule has four steps:
        </p>
        <DojoClaimSteps d={d} />
        <p>
          It is one per person (<Zh>每位用户仅能领取1{d.kind === 'card' ? '张' : '个'}</Zh>), and Pokémon China warns that anyone who
          claims twice may be barred from its future card events. There are {d.quantity} in total, handed out while stocks last,
          so the event can end before {dojoDate(d.until)} if they run out.
          {started ? '' : ` The event starts on ${dojoDate(d.from)}.`}
        </p>
        <p>
          Want to hear when the next dojo opens? <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>

        <h2 id="where">Where the dojo is</h2>
        <p>Pokémon China gives the dojo’s address as:</p>
        <p>
          <Zh>{d.address}</Zh>
        </p>
        <p>
          That is in {d.city}, {d.province}. Pokémon China says crowds can be large in the opening weeks, and the dojo may limit how
          many people are inside at once.
        </p>

        <h2 id="running-now">Other dojo gifts running now</h2>
        {nearby}
        <DojoRunningTable exceptKey={d.key} caption={`Pokémon China dojo opening gifts running as of ${dojoDate(DOJO_AS_OF)}, besides ${d.dojo}`} />
        <p>
          Every 2026 opening, with all the promo cards and where each dojo is, is in our{' '}
          <Link to={`/blog/${DOJO_HUB_SLUG}` as never}>guide to Pokémon China’s 2026 card dojo openings</Link>.
        </p>

        <h2 id="outside-china">Getting one from outside China</h2>
        <p>
          The {d.kind === 'card' ? 'card' : 'gift'} is only handed out in person at the {d.dojo} dojo, and Pokémon China has not
          announced any other way to get it. From outside China, the options are a friend or a shopping agent who visits the dojo
          during the event, or the secondhand market once collectors start to trade them. If you buy one secondhand, check
          {d.number ? ` the number (${d.number}) and` : ''} that it matches the official image on this page.
        </p>

        <h2 id="faq">FAQ</h2>
        <div className="faq">
          {faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{zh(f.a)}</p>
            </details>
          ))}
        </div>

        <h2 id="our-take">Our take</h2>
        {take}

        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases and dojo promos like this one."
          source={`blog-${post.slug}`}
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}

export { dojoCardThumb }

export interface DojoCardRow {
  label: string
  value: React.ReactNode
}

/** Details printed on the card, read from Pokémon China's official card image. */
export function DojoCardDetails({ id, caption, rows }: { id: string; caption: string; rows: DojoCardRow[] }) {
  return (
    <div className="table-scroll" role="group" aria-labelledby={id} tabIndex={0}>
      <table className="data-table">
        <caption id={id} className="sr-only">
          {caption}
        </caption>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row">{r.label}</th>
              <td>{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
