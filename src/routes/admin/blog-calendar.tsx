import * as React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { AdminNav } from '~/components/AdminNav'
import { requireAdmin } from '~/server/admin-auth'
import { getBlogLiveMap } from '~/server/blog-status'
import { BLOG_POSTS, BLOG_SITE_URL, type BlogPostSummary } from '~/data/blog-posts'

// Every blog post on a month calendar, placed on its dated day, with its banner,
// its post type and whether it is live or a draft. Reads the live status from the
// database on every visit, so it always matches the blog admin switches.
export const Route = createFileRoute('/admin/blog-calendar')({
  beforeLoad: () => requireAdmin(),
  loader: () => getBlogLiveMap(),
  component: BlogCalendarPage,
})

const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const KIND_COLOR: Record<string, string> = {
  'Release news': '#e0464f',
  'Set guide': '#2f7de1',
  'Card origins': '#8a4fd8',
  Guide: '#0f9b8e',
  'Set overview': '#e08a1e',
  News: '#d6337a',
}
const LIVE = '#11804a'
const DRAFT = '#b86a00'

function kindOf(p: BlogPostSummary): string {
  if (p.slug.endsWith('-card-origins')) return 'Card origins'
  if (p.slug.endsWith('-set-guide')) return 'Set guide'
  return ({ 'New release': 'Release news', 'Collecting guide': 'Guide' } as Record<string, string>)[p.tag] ?? p.tag
}
const thumb = (p: BlogPostSummary) => p.heroImage.replace(/\.webp$/, '-800.webp')
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const fmt = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return `${MN[m - 1].slice(0, 3)} ${d}, ${y}`
}
const addMonth = (key: string, n: number) => {
  const [y, m] = key.split('-').map(Number)
  const d = new Date(y, m - 1 + n, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

type Row = BlogPostSummary & { live: boolean; liveAt?: string; kind: string }

const CSS = `
.bc{max-width:1400px;margin:0 auto;padding:32px 20px 80px;color:#14171c;font:15px/1.5 system-ui,sans-serif}
.bc h1{font-size:28px;margin:24px 0 4px}
.bc .sub{color:#5a6875;font-size:14px;margin:0 0 14px}
.bc .top{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between;margin-bottom:10px}
.bc .tog{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:999px;font-weight:600;font-size:15px;cursor:pointer;border:2px solid #d9dde2;background:#fff;color:#5a6875}
.bc .tog .sw{width:14px;height:14px;border-radius:4px}
.bc .tog.on.live{border-color:${LIVE};color:#14171c;background:#e7f4ec}
.bc .tog.on.draft{border-color:${DRAFT};border-style:dashed;color:#14171c;background:#fbf0df}
.bc .hint{font-size:13px;color:#5a6875;min-height:1.2em;margin-top:4px}
.bc .legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:#5a6875;margin:6px 0 14px}
.bc .legend span{display:inline-flex;align-items:center;gap:6px}
.bc .dot{width:10px;height:10px;border-radius:3px;display:inline-block}
.bc .strip{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(48px,1fr);gap:4px;overflow-x:auto;padding-bottom:6px}
.bc .mo{display:grid;grid-template-rows:90px auto;gap:4px;cursor:pointer;border:0;background:none;padding:4px 2px;border-radius:8px;color:#14171c;font:inherit}
.bc .mo:hover{background:#eef0f3}.bc .mo.cur{background:#e3ebfb}
.bc .bars{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:2px}
.bc .bars i{display:block;width:70%;border-radius:3px}
.bc .mo small{font-size:12px;line-height:1.2;text-align:center;color:#5a6875}.bc .mo small b{display:block;color:#14171c}
.bc .cal{background:#fff;border:1px solid #e2e5e9;border-radius:14px;overflow:hidden;margin-top:12px}
.bc .ch{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:1px solid #e2e5e9}
.bc .ch h2{font-size:26px;margin:0}.bc .ch .cnt{color:#5a6875;font-size:14px}
.bc .nav{display:flex;gap:8px}.bc .nav button{min-width:44px;min-height:44px;border-radius:10px;border:1px solid #d9dde2;background:#f6f7f9;font-size:20px;cursor:pointer}
.bc .dow,.bc .grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}
.bc .dow div{padding:8px 10px;font-size:13px;color:#5a6875;border-bottom:1px solid #e2e5e9}
.bc .day{min-height:130px;border-right:1px solid #e2e5e9;border-bottom:1px solid #e2e5e9;padding:6px;display:flex;flex-direction:column;gap:6px;min-width:0}
.bc .day:nth-child(7n){border-right:0}.bc .day.out{background:#f8f9fa}.bc .day.out .n{opacity:.4}
.bc .n{font-size:13px;font-weight:600;color:#5a6875}.bc .day.today .n span{background:#2b59c3;color:#fff;border-radius:999px;padding:0 7px}
.bc .post{display:block;width:100%;text-align:left;border:0;padding:0;background:none;cursor:pointer;color:#14171c;font:inherit}
.bc .th{position:relative;display:block;aspect-ratio:16/9;border-radius:7px;overflow:hidden;background:#e2e5e9}
.bc .th img{width:100%;height:100%;object-fit:cover;display:block}
.bc .post.live .th{outline:3px solid ${LIVE};outline-offset:-3px}
.bc .post.draft .th{outline:3px dashed ${DRAFT};outline-offset:-3px}.bc .post.draft .th img{filter:saturate(.55) brightness(.92)}
.bc .st{position:absolute;top:4px;right:4px;font:700 10px system-ui,sans-serif;padding:2px 6px;border-radius:5px;color:#fff}
.bc .post.live .st{background:${LIVE}}.bc .post.draft .st{background:${DRAFT}}
.bc .kc{display:flex;align-items:center;gap:5px;margin-top:4px;font-size:12px;font-weight:600;line-height:1.25}
.bc .kc i{width:8px;height:8px;border-radius:2px;flex:none}
.bc .pt{font-size:12px;line-height:1.3;color:#5a6875;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.bc .more{font-size:12px;font-weight:600;color:#2b59c3;background:none;border:0;padding:2px 0;cursor:pointer;text-align:left}
.bc .agenda{display:none}
.bc-ov{position:fixed;inset:0;background:rgba(8,10,14,.55);display:flex;align-items:center;justify-content:center;padding:16px;z-index:50}
.bc-dl{background:#fff;color:#14171c;border-radius:16px;max-width:560px;width:100%;max-height:90vh;overflow:auto}
.bc-dl img.hero{width:100%;display:block;aspect-ratio:16/9;object-fit:cover}
.bc-dl .body{padding:16px 18px 18px}.bc-dl h3{font-size:20px;line-height:1.25;margin:8px 0}
.bc-dl .chip{display:inline-block;font:600 12px system-ui,sans-serif;padding:3px 9px;border-radius:999px;background:#eef0f3;margin:0 6px 6px 0}
.bc-dl dl{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;font-size:14px;margin:12px 0}.bc-dl dt{color:#5a6875}.bc-dl dd{margin:0;overflow-wrap:anywhere}
.bc-dl .acts{display:flex;gap:10px;flex-wrap:wrap}
.bc-dl .acts a,.bc-dl .acts button{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:10px;font-weight:600;font-size:14px;text-decoration:none;cursor:pointer;border:1px solid #d9dde2;background:#fff;color:#14171c}
.bc-dl .acts a.primary{background:#14171c;color:#fff;border-color:#14171c}
.bc-dl .list{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
@media(max-width:760px){.bc .grid,.bc .dow{display:none}.bc .agenda{display:block}
.bc .ag{display:grid;grid-template-columns:56px 1fr;gap:10px;padding:12px 14px;border-bottom:1px solid #e2e5e9}
.bc .ag .dd{font-size:22px;font-weight:800;line-height:1}.bc .ag .dd small{display:block;font-size:12px;font-weight:500;color:#5a6875;margin-top:4px}
.bc .ag .ps{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}.bc .empty{padding:20px 14px;color:#5a6875}}
`

function BlogCalendarPage() {
  const live = Route.useLoaderData()
  const rows: Row[] = React.useMemo(
    () =>
      [...BLOG_POSTS]
        .sort((a, b) => (a.date < b.date ? -1 : 1))
        .map((p) => ({ ...p, live: p.slug in live, liveAt: live[p.slug], kind: kindOf(p) })),
    [live],
  )
  const [show, setShow] = React.useState({ live: true, draft: true })
  const [hint, setHint] = React.useState('')
  const today = ymd(new Date())
  const [cur, setCur] = React.useState(() => (rows.some((p) => p.date.startsWith(today.slice(0, 7))) ? today.slice(0, 7) : rows[rows.length - 1].date.slice(0, 7)))
  const [open, setOpen] = React.useState<{ post?: Row; day?: string } | null>(null)
  const stripRef = React.useRef<HTMLDivElement>(null)

  const vis = rows.filter((p) => (p.live ? show.live : show.draft))
  const liveN = rows.filter((p) => p.live).length

  const toggle = (k: 'live' | 'draft') => {
    const other = k === 'live' ? 'draft' : 'live'
    if (show[k] && !show[other]) return setHint('At least one stays on.')
    setHint('')
    setShow((s) => ({ ...s, [k]: !s[k] }))
  }

  const months: string[] = []
  for (let k = rows[0].date.slice(0, 7); k <= rows[rows.length - 1].date.slice(0, 7); k = addMonth(k, 1)) months.push(k)
  const mx = Math.max(1, ...months.map((k) => vis.filter((p) => p.date.startsWith(k)).length))

  React.useEffect(() => {
    stripRef.current?.querySelector('.cur')?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [cur])
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (open) return
      if (e.key === 'ArrowLeft') setCur((c) => addMonth(c, -1))
      if (e.key === 'ArrowRight') setCur((c) => addMonth(c, 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const [Y, M] = cur.split('-').map(Number)
  const first = new Date(Y, M - 1, 1)
  const start = new Date(first)
  start.setDate(1 - ((first.getDay() + 6) % 7))
  const inMonth = vis.filter((p) => p.date.startsWith(cur))
  const cells: { key: string; d: Date; out: boolean }[] = []
  for (let i = 0; i < 42; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const out = d.getMonth() !== M - 1
    if (i >= 35 && out && d.getDate() > 7) break
    cells.push({ key: ymd(d), d, out })
  }
  const days = [...new Set(inMonth.map((p) => p.date))].sort()

  const Card = ({ p }: { p: Row }) => (
    <button className={`post ${p.live ? 'live' : 'draft'}`} onClick={() => setOpen({ post: p })}>
      <span className="th">
        <img src={thumb(p)} alt="" loading="lazy" />
        <span className="st">{p.live ? 'LIVE' : 'DRAFT'}</span>
      </span>
      <span className="kc">
        <i style={{ background: KIND_COLOR[p.kind] ?? '#0f9b8e' }} />
        {p.kind}
      </span>
      <span className="pt">{p.title}</span>
    </button>
  )

  return (
    <section className="bc">
      <style>{CSS}</style>
      <AdminNav />
      <h1>Blog calendar</h1>
      <p className="sub">
        {rows.length} posts: {liveN} live, {rows.length - liveN} drafts. Each post sits on its dated day. Turn posts live or back to draft on the{' '}
        <Link to="/admin/blog">Blog</Link> page.
      </p>
      <div className="top">
        <div className="legend">
          {Object.entries(KIND_COLOR).map(([k, c]) => (
            <span key={k}>
              <i className="dot" style={{ background: c }} />
              {k}
            </span>
          ))}
        </div>
        <div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className={`tog live${show.live ? ' on' : ''}`} aria-pressed={show.live} onClick={() => toggle('live')}>
              <span className="sw" style={{ background: LIVE }} />
              Live <b>{liveN}</b>
            </button>
            <button className={`tog draft${show.draft ? ' on' : ''}`} aria-pressed={show.draft} onClick={() => toggle('draft')}>
              <span className="sw" style={{ border: `2px dashed ${DRAFT}` }} />
              Drafts <b>{rows.length - liveN}</b>
            </button>
          </div>
          <div className="hint">{hint}</div>
        </div>
      </div>

      <div className="strip" ref={stripRef} aria-label="Posts per month">
        {months.map((k) => {
          const l = vis.filter((p) => p.live && p.date.startsWith(k)).length
          const d = vis.filter((p) => !p.live && p.date.startsWith(k)).length
          const [y, m] = k.split('-')
          return (
            <button key={k} className={`mo${k === cur ? ' cur' : ''}`} onClick={() => setCur(k)} title={`${MN[+m - 1]} ${y}: ${l} live, ${d} drafts`}>
              <span className="bars">
                {d > 0 && (
                  <i style={{ height: (d / mx) * 80, background: `repeating-linear-gradient(45deg,${DRAFT} 0 4px,#f3d39f 4px 8px)` }} />
                )}
                {l > 0 && <i style={{ height: (l / mx) * 80, background: LIVE }} />}
              </span>
              <small>
                <b>{l + d || ''}</b>
                {MN[+m - 1].slice(0, 3)} {y.slice(2)}
              </small>
            </button>
          )
        })}
      </div>

      <div className="cal">
        <div className="ch">
          <div>
            <h2>
              {MN[M - 1]} {Y}
            </h2>
            <div className="cnt">
              {inMonth.length ? `${inMonth.filter((p) => p.live).length} live, ${inMonth.filter((p) => !p.live).length} drafts` : 'No posts this month'}
            </div>
          </div>
          <div className="nav">
            <button aria-label="Previous month" onClick={() => setCur(addMonth(cur, -1))}>
              ‹
            </button>
            <button aria-label="Next month" onClick={() => setCur(addMonth(cur, 1))}>
              ›
            </button>
          </div>
        </div>
        <div className="dow">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid">
          {cells.map(({ key, d, out }) => {
            const ps = vis.filter((p) => p.date === key)
            return (
              <div key={key} className={`day${out ? ' out' : ''}${key === today ? ' today' : ''}`}>
                <div className="n">
                  <span>{d.getDate()}</span>
                </div>
                {ps.slice(0, 2).map((p) => (
                  <Card key={p.slug} p={p} />
                ))}
                {ps.length > 2 && (
                  <button className="more" onClick={() => setOpen({ day: key })}>
                    +{ps.length - 2} more
                  </button>
                )}
              </div>
            )
          })}
        </div>
        <div className="agenda">
          {days.length ? (
            days.map((k) => {
              const [y, m, dd] = k.split('-').map(Number)
              const d = new Date(y, m - 1, dd)
              return (
                <div key={k} className="ag">
                  <div className="dd">
                    {dd}
                    <small>{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]}</small>
                  </div>
                  <div className="ps">
                    {inMonth
                      .filter((p) => p.date === k)
                      .map((p) => (
                        <Card key={p.slug} p={p} />
                      ))}
                  </div>
                </div>
              )
            })
          ) : (
            <div className="empty">No posts this month.</div>
          )}
        </div>
      </div>

      {open && (
        <div className="bc-ov" onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
          <div className="bc-dl" role="dialog" aria-modal="true">
            {open.post ? (
              <>
                <img className="hero" src={thumb(open.post)} alt="" />
                <div className="body">
                  <span className="chip" style={{ background: open.post.live ? LIVE : DRAFT, color: '#fff' }}>
                    {open.post.live ? 'Live' : 'Draft'}
                  </span>
                  <span className="chip" style={{ background: KIND_COLOR[open.post.kind] ?? '#0f9b8e', color: '#fff' }}>
                    {open.post.kind}
                  </span>
                  <h3>{open.post.title}</h3>
                  <p className="pt" style={{ WebkitLineClamp: 4, fontSize: 14 }}>
                    {open.post.excerpt}
                  </p>
                  <dl>
                    <dt>Dated</dt>
                    <dd>{fmt(open.post.date)}</dd>
                    <dt>Status</dt>
                    <dd>{open.post.live && open.post.liveAt ? `Live since ${fmt(open.post.liveAt)}` : 'Draft, hidden from readers'}</dd>
                    <dt>Address</dt>
                    <dd>{open.post.path}</dd>
                  </dl>
                  <div className="acts">
                    <a className="primary" href={`${BLOG_SITE_URL}${open.post.path}`} target="_blank" rel="noopener">
                      Open post
                    </a>
                    <Link to="/admin/blog">Go live or back to draft</Link>
                    <button onClick={() => setOpen(null)}>Close</button>
                  </div>
                </div>
              </>
            ) : (
              <div className="body">
                <h3>{fmt(open.day!)}</h3>
                <div className="list">
                  {vis
                    .filter((p) => p.date === open.day)
                    .map((p) => (
                      <Card key={p.slug} p={p} />
                    ))}
                </div>
                <div className="acts" style={{ marginTop: 14 }}>
                  <button onClick={() => setOpen(null)}>Close</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
