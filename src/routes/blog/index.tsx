import { createFileRoute, Link } from '@tanstack/react-router'
import blogCssUrl from '~/styles/blog.css?url'
import { BLOG_POSTS, BLOG_SITE_URL } from '~/data/blog-posts'
import { safeJsonLd } from '~/lib/gem-sets/head'
import { getBlogListState } from '~/server/blog-status'

export const Route = createFileRoute('/blog/')({
  loader: () => getBlogListState(),
  head: ({ loaderData }) => ({
    meta: [
      { title: 'Pokémon News & Guides | EBI Collectibles' },
      // Indexable once at least one post is live (see /admin/blog).
      { name: 'robots', content: loaderData && Object.keys(loaderData.live).length > 0 ? 'index, follow' : 'noindex, nofollow' },
      {
        name: 'description',
        content: 'Release posts and collecting guides for Simplified Chinese Pokémon TCG sets and Pokémon figures.',
      },
      { property: 'og:title', content: 'News & Guides | EBI Collectibles' },
      {
        property: 'og:description',
        content: 'Release coverage and collecting guides for Simplified Chinese Pokémon TCG sets.',
      },
      { property: 'og:url', content: `${BLOG_SITE_URL}/blog` },
      { property: 'og:image', content: `${BLOG_SITE_URL}/assets/share/blog.jpg` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: 'Three Simplified Chinese Pokémon cards fanned beside the words News & Guides' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'stylesheet', href: blogCssUrl },
      { rel: 'canonical', href: `${BLOG_SITE_URL}/blog` },
    ],
  }),
  component: BlogIndexPage,
})

function BlogIndexPage() {
  const { live } = Route.useLoaderData()
  // Everyone, admin included, sees only live posts. Drafts are managed at /admin/blog.
  const posts = [...BLOG_POSTS].filter((p) => p.slug in live).sort((a, b) => (a.date < b.date ? 1 : -1))
  const livePosts = posts.filter((p) => p.slug in live)

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'EBI Collectibles News',
    url: `${BLOG_SITE_URL}/blog`,
    blogPost: livePosts.map((p) => ({
      '@type': 'BlogPosting',
      headline: p.title,
      datePublished: p.date,
      dateModified: live[p.slug]?.slice(0, 10) ?? p.date,
      url: `${BLOG_SITE_URL}${p.path}`,
      image: p.heroImage,
    })),
  }

  return (
    <div className="ebi-blog">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(itemListJsonLd) }} />
      <section className="hero">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">News</span>
          </nav>
          <div className="eyebrow">
            <span className="dot" />
            EBI Collectibles
          </div>
          <h1>News &amp; Guides</h1>
          <p className="lede">
            New Simplified Chinese Pokémon TCG releases, the chase cards in each set, and which English cards their art comes from.
          </p>
        </div>
      </section>
      <div className="wrap page-main">
        {posts.length === 0 && <p className="lede" style={{ padding: '24px 0 48px' }}>New posts are on the way. Check back soon.</p>}
        <ul className="post-grid">
          {posts.map((p) => (
            <li key={p.slug}>
            <Link className="post-card" to={p.path}>
              <div className="post-card-art">
                {/* Decorative here: the card's title, tag and excerpt follow
                    as text, and the whole card is one link. The banner's
                    full description (heroAlt) is on the post itself. */}
                <img src={p.heroImage} alt={p.heroAlt || `Banner for ${p.title}`} loading="lazy" width={400} height={250} />
              </div>
              <div className="post-card-body">
                <span className="post-card-date">
                  <span className="post-card-kind">{p.tag}</span>
                  <span aria-hidden="true"> · </span>
                  <time dateTime={p.date}>
                    {new Date(`${p.date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}
                  </time>
                </span>
                <h2 className="post-card-title">{p.title}</h2>
                <p className="post-card-excerpt">{p.excerpt}</p>
                <span className="post-card-link">
                  Read more <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
