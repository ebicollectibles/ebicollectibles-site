// EBI social Reel renderer (rebuilt 2026-12-29 after the scratchpad copy was
// wiped; kept in the repo so it survives). Renders a Q&A Reel deck to
// 1080x1920 frames, then make.sh turns frames into an mp4.
//
// Usage: node render.cjs <deck.json> <outDir>
// deck.json:
// {
//   "name": "sb-tote-slowpoke",
//   "theme": { "acc": "#f5a3c7", "acc2": "#ffd9ea" },
//   "hook": { "html": "Starbucks China <span class=\"acc\">gave this bag away.</span>", "img": "products/xxx.webp", "w": 440, "size": 100 },
//   "beats": [ { "q": "Gave it away?", "a": "Free with a purchase.", "small": "Mainland China", "img": "products/xxx.webp", "w": 380 } ]
// }
// Image paths are relative to public/assets. Product photos on white are
// trimmed automatically (white border and the badge strip at the bottom).
// Product photos are never rotated (owner, 2026-12-24: "mugs leaning").
// The Chinese Exclusive guard runs on every deck before any frame is made.
const { chromium } = require('playwright')
const { execFileSync } = require('child_process')
const path = require('path')
const fs = require('fs')

const REPO = path.resolve(__dirname, '../../../..')
const ASSETS = path.join(REPO, 'public/assets')
const FONTS = path.join(REPO, 'public/fonts')
const guard = require(path.join(__dirname, '..', 'exclusive-guard.cjs'))
const u = (p) => 'file://' + p

function prepImage(rel, cacheDir) {
  if (/^https:\/\//.test(rel)) {
    // Card scans from our own R2 CDN (as listed in src/data/*.json and chinese-exclusives.ts).
    const raw = path.join(cacheDir, rel.replace(/[^a-z0-9.]+/gi, '_'))
    if (!fs.existsSync(raw)) execFileSync('curl', ['-sf', '-o', raw, rel])
    if (!/product-photo/.test(rel)) return raw
    rel = null
    var src = raw
  }
  if (rel !== null) var src = path.join(ASSETS, rel)
  if (!fs.existsSync(src)) throw new Error('Missing image ' + src)
  if (rel !== null && !rel.startsWith('products/')) return src
  const out = path.join(cacheDir, path.basename(src).replace(/\.\w+$/, '') + '-trim.png')
  if (!fs.existsSync(out)) {
    execFileSync('python3', ['-I', '-c', `
import sys
from PIL import Image, ImageChops
im=Image.open(sys.argv[1]).convert('RGB'); w,h=im.size
top=im.crop((0,0,w,int(h*0.86)))
d=ImageChops.difference(top,Image.new('RGB',top.size,(255,255,255))).convert('L').point(lambda v:255 if v>18 else 0)
top.crop(d.getbbox()).save(sys.argv[2])
`, src, out])
  }
  return out
}

const css = (t) => `
@font-face{font-family:Archivo;src:url(${u(FONTS + '/archivo-latin.woff2')}) format('woff2');font-weight:400 700}
@font-face{font-family:Plex;src:url(${u(FONTS + '/plexmono-500-latin.woff2')}) format('woff2');font-weight:500}
*{box-sizing:border-box;margin:0;padding:0}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;color:#f3f5f8;font-family:Archivo,sans-serif;--acc:${t.acc};--acc2:${t.acc2 || t.acc};
 background:radial-gradient(120% 60% at 50% 62%, ${t.acc}33 0%, rgba(0,0,0,0) 60%),linear-gradient(160deg,#18233a 0%,#121a28 45%,#0c121c 100%)}
.logo{position:absolute;left:84px;top:250px;height:46px}
.body{position:absolute;left:84px;right:84px;top:340px;bottom:440px;display:flex;flex-direction:column}
.mega{font-weight:700;letter-spacing:-.02em}
.acc{color:var(--acc)}
.hero{flex:1;display:flex;align-items:center;justify-content:center;min-height:0;margin-top:30px}
.ph{border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.08);max-height:100%;object-fit:contain}
.q{align-self:flex-start;background:#1c2638;border:1px solid rgba(255,255,255,.1);border-radius:26px;padding:24px 32px;font-size:64px;font-weight:700;line-height:1.12;max-width:88%}
.qs{align-self:flex-start;background:#1c2638;border-radius:20px;padding:10px 20px;font-size:30px;color:#aab4c3;font-weight:600}
.a{align-self:flex-end;background:var(--acc);color:#101826;border-radius:26px;padding:26px 32px;font-size:66px;font-weight:700;line-height:1.1;max-width:88%;margin-top:24px}
.a small{display:block;font-family:Plex;font-size:28px;font-weight:500;margin-top:12px;opacity:.85;letter-spacing:.02em}
`

const words = (s) => s.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length
// Word-timed pacing (owner asked for slower pacing): Q = max(2.0, w/3.5+0.6), A = max(3.0, w/3.5+1.4)
const qDur = (s) => Math.max(2.0, words(s) / 3.5 + 0.6)
const aDur = (s) => Math.max(3.0, words(s) / 3.5 + 1.4)

;(async () => {
  const [deckPath, outDir] = process.argv.slice(2)
  const deck = JSON.parse(fs.readFileSync(deckPath, 'utf8'))
  fs.mkdirSync(outDir, { recursive: true })
  const cache = path.join(outDir, '_img'); fs.mkdirSync(cache, { recursive: true })
  // img may be a path/URL, or { "compare": [standardCard, starbucksCard] } for a true-scale
  // size comparison (63 x 88 mm vs 68 x 95 mm; w is the standard card width in px).
  const img = (rel, w) => {
    if (rel && rel.compare) {
      const [std, sb] = rel.compare
      const k = w / 315
      const lab = (t, accent) => `<div style="font-family:Archivo;font-weight:700;font-size:${Math.round(32 * k)}px;margin-top:16px;text-align:center;${accent ? 'color:var(--acc)' : 'opacity:.85'}">${t}</div>`
      return `<div style="display:flex;gap:${Math.round(36 * k)}px;align-items:flex-end;justify-content:center">
        <div><img class="ph" src="${u(prepImage(std, cache))}" style="width:${Math.round(315 * k)}px;border-radius:12px">${lab('Pokémon card<br>63 × 88 mm')}</div>
        <div><img class="ph" src="${u(prepImage(sb, cache))}" style="width:${Math.round(340 * k)}px;border-radius:14px">${lab('Starbucks China<br>68 × 95 mm', true)}</div></div>`
    }
    return `<img class="ph" src="${u(prepImage(rel, cache))}" style="width:${w}px">`
  }

  const slides = []
  const durs = []
  slides.push(`<div class="mega" style="font-size:${deck.hook.size || 100}px;line-height:1.02">${deck.hook.html}</div><div class="hero">${img(deck.hook.img, deck.hook.w || 520)}</div>`)
  durs.push(Math.max(3.0, words(deck.hook.html) / 3.5 + 0.8))
  for (const b of deck.beats) {
    const big = Math.round((b.w || 400) * 1.12)
    slides.push(`<div class="q">${b.q}</div><div class="hero">${img(b.img, big)}</div>`)
    durs.push(qDur(b.q))
    const ans = b.a + (b.small ? `<small>${b.small}</small>` : '')
    slides.push(`<div class="qs">${b.q}</div><div class="a">${ans}</div><div class="hero">${img(b.img, b.w || 400)}</div>`)
    durs.push(aDur(b.a + ' ' + (b.small || '')))
  }
  // Card-only guard (product photos are ignored by the guard; card scans are checked).
  guard.check(deck.name, slides)
  const exData = fs.readFileSync(path.join(REPO, 'src/data/chinese-exclusives.ts'), 'utf8')
  const claimRe = /Chinese Exclusive|only released in China|the chase of|the top one|the top card/i
  const urlsUsed = (b) => JSON.stringify(b).match(/https:[^"]+\/Cards\/[^"]+/g) || []
  const slideSrc = [deck.hook, ...deck.beats.flatMap((b) => [b, b])]
  slides.forEach((html, i) => {
    if (!claimRe.test(html.replace(/<[^>]+>/g, ' '))) return
    for (const url of urlsUsed(slideSrc[i])) {
      if (!exData.includes(url)) throw new Error(`EXCLUSIVE GUARD: "${deck.name}" slide ${i + 1} makes a claim next to ${url}, which is not in src/data/chinese-exclusives.ts. Do not post this.`)
    }
  })

  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } })
  let overflow = false
  for (let i = 0; i < slides.length; i++) {
    const hf = path.join(outDir, '_slide.html')
    fs.writeFileSync(hf, `<!doctype html><meta charset="utf-8"><style>${css(deck.theme)}</style><div class="s"><img class="logo" src="${u(path.join(__dirname, 'logo-white.png'))}"><div class="body">${slides[i]}</div></div>`)
    await page.goto(u(hf), { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)
    const over = await page.evaluate(() => { const b = document.querySelector('.body'); return b.scrollHeight > b.clientHeight + 2 })
    if (over) { overflow = true; console.log('OVERFLOW slide', i + 1) }
    await page.locator('.s').screenshot({ path: path.join(outDir, String(i + 1).padStart(2, '0') + '.png') })
  }
  await browser.close()
  fs.writeFileSync(path.join(outDir, 'durs.txt'), durs.map((d) => d.toFixed(1)).join(' '))
  console.log(overflow ? 'DONE WITH OVERFLOW' : 'DONE', slides.length, 'slides')
})().catch((e) => { console.error(e.message); process.exit(1) })
