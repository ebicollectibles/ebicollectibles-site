import * as React from 'react'
import type { EbayListing, EbaySnapshot } from '~/server/ebay'

// Presentational pieces for one tracked item on /admin/price-tracker: the
// confidence read-out, stat tiles, a price strip chart, listing cards and
// the skipped-listing breakdown. Pure (props in, markup out) so it can be
// rendered on its own. eBay photos are shown live and never saved.
//
// Styling follows the storefront (src/styles/app.css, home-shop.css): ink
// headings, rust mono eyebrows, cream highlight, pill buttons. The CSS is
// TRACKER_CSS below, rendered once by the Watchlist.

// How an eBay link is written. The public page wraps this to add the
// owner's eBay Partner Network tracking; the admin page leaves links plain
// so the owner's own clicks are not counted.
export const EbayLinkContext = React.createContext<(url: string, tag?: string) => string>((url) => url)

const INK = '#131b28'
// Chart dots are the seller's flag; rust is the fallback when the country is unknown.
// Checked with the palette validator: colour-blind separation (dE 30) and
// contrast on white both pass. Ink is a neutral rather than a hue, which is
// fine for a two-way split that the flags on the cards also carry.
const INTL_COLOR = '#a85b2c'

export const TRACKER_CSS = `
.pt { color: #131b28; }
.pt *, .pt *::before, .pt *::after { box-sizing: border-box; }
.pt-eyebrow { font-family: 'IBM Plex Mono', monospace; font-size: 10.5px; letter-spacing: 0.14em; text-transform: uppercase; color: #a85b2c; }
.pt-panel { border: 1px solid #131b28; border-radius: 2px; background: #fff; margin-bottom: 28px; overflow: hidden; }
.pt-head { display: grid; grid-template-columns: auto minmax(0, 1fr) minmax(240px, 300px); grid-template-areas: 'art main price' 'art actions price'; column-gap: 20px; row-gap: 14px; align-items: center; padding: 20px; border-bottom: 1px solid #131b28; }
.pt-head--noart { grid-template-columns: minmax(0, 1fr) minmax(240px, 300px); grid-template-areas: 'main price' 'actions price'; }
.pt-art { grid-area: art; width: 96px; height: 134px; border-radius: 4px; object-fit: cover; box-shadow: 0 2px 10px rgba(19,27,40,.2); }
.pt-art-btn { grid-area: art; display: block; padding: 0; border: 0; background: none; border-radius: 4px; cursor: zoom-in; transition: transform .12s; }
.pt-art-btn:hover { transform: scale(1.04); }
.pt-art-btn .pt-art { display: block; }
.pt-zoom { cursor: zoom-out; }
.pt-zoom figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 12px; cursor: default; }
.pt-zoom figure img { display: block; height: min(78vh, 760px); max-width: calc(100vw - 40px); aspect-ratio: 63 / 88; object-fit: contain; border-radius: 14px; box-shadow: 0 24px 60px rgba(0,0,0,.5); }
.pt-zoom figcaption { color: #fff; font-size: 14.5px; font-weight: 600; text-align: center; }
.pt-zoom .pt-ql-x { position: fixed; top: 16px; right: 16px; }
.pt-headmain { grid-area: main; min-width: 0; align-self: end; }
.pt-title { font-size: 26px; letter-spacing: -0.02em; line-height: 1.1; font-weight: 700; margin: 6px 0 6px; }
.pt-sub { font-size: 13.5px; color: #3d4756; }
.pt-actions { grid-area: actions; display: flex; flex-wrap: wrap; gap: 8px; align-self: start; }
.pt-btn { display: inline-flex; align-items: center; height: 34px; padding: 0 14px; border: 1px solid #cfd4da; border-radius: 999px; background: #fff; color: #131b28; font: inherit; font-size: 13px; font-weight: 600; white-space: nowrap; text-decoration: none; cursor: pointer; transition: border-color .12s, background .12s; }
.pt-btn:hover { border-color: #131b28; }
.pt-btn:disabled { opacity: .55; cursor: default; }
.pt-btn--primary { background: #131b28; border-color: #131b28; color: #fff; }
.pt-btn--primary:hover { background: #24314a; }
.pt-btn .ext { margin-left: 6px; font-size: 12px; opacity: .7; }
.pt-stale { color: #a85b2c; font-weight: 600; }
.pt-btn--quiet { border-color: transparent; color: #3d4756; padding: 0 8px; }
.pt-btn--quiet:hover { border-color: transparent; color: #131b28; text-decoration: underline; }
.pt :focus-visible { outline: 2px solid #a85b2c; outline-offset: 2px; }
.pt-price { grid-area: price; align-self: stretch; min-height: 152px; background: #fffaf1; border: 1px solid #f0e3cc; border-radius: 2px; padding: 16px 20px; display: flex; flex-direction: column; justify-content: center; }
.pt-price-num { font-size: 46px; line-height: 1.05; letter-spacing: -0.02em; font-weight: 700; font-variant-numeric: tabular-nums; margin-top: 4px; }
.pt-price-note { font-size: 13px; margin-top: 8px; }
.pt-conf { display: inline-flex; align-items: center; gap: 7px; align-self: flex-start; margin-top: 10px; padding: 4px 11px; border-radius: 999px; border: 1px solid; font-size: 12.5px; font-weight: 600; }
.pt-conf i { width: 8px; height: 8px; border-radius: 50%; background: currentColor; }
.pt-conf--high { color: #2d5c4a; background: #eef6f2; border-color: #cfdcd6; }
.pt-conf--medium { color: #8a4a22; background: #fff; border-color: #f0e3cc; }
.pt-conf--low { color: #b3261e; background: #fff5f4; border-color: #f3c9c5; }
.pt-form { background: #fffaf1; border-bottom: 1px solid #f0e3cc; padding: 18px 20px; }
.pt-form-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px 18px; }
.pt-form-title { font-size: 17px; font-weight: 700; margin: 0 0 14px; }
.pt-form label { display: block; font-size: 13px; font-weight: 600; }
.pt-form input, .pt-form select { display: block; width: 100%; height: 38px; margin-top: 5px; padding: 0 10px; border: 1px solid #858e9a; border-radius: 2px; background: #fff; font: inherit; font-size: 14px; color: #131b28; }
.pt-help { display: block; font-size: 12.5px; font-weight: 400; color: #3d4756; margin-top: 4px; line-height: 1.35; }
.pt-form-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.pt-alert { margin: 0; padding: 12px 20px; font-size: 13.5px; border-bottom: 1px solid #e3e6ea; }
.pt-alert--error { color: #8f1d17; background: #fff5f4; }
.pt-alert--note { background: #fffaf1; }
.pt-body { padding: 20px; display: grid; gap: 22px; }
.pt-tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; }
.pt-tile { border: 1px solid #e3e6ea; border-radius: 2px; padding: 13px 15px; min-width: 0; }
.pt-tile-val { font-size: 21px; line-height: 1.15; font-weight: 700; margin-top: 6px; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.pt-tile-note { font-size: 12.5px; color: #3d4756; margin-top: 4px; line-height: 1.35; }
.pt-sechead > * { min-width: 0; }
.pt-sechead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 8px 16px; padding-bottom: 10px; border-bottom: 1px solid #131b28; margin-bottom: 14px; }
.pt-sechead h4 { font-size: 19px; letter-spacing: -0.01em; font-weight: 700; margin: 2px 0 0; }
.pt-sechead p { font-size: 13px; color: #3d4756; margin: 4px 0 0; }
.pt-seg { display: inline-flex; border: 1px solid #cfd4da; border-radius: 999px; overflow: hidden; }
.pt-seg button { height: 30px; padding: 0 13px; border: 0; background: #fff; color: #131b28; font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; }
.pt-seg button[aria-pressed="true"] { background: #131b28; color: #fff; }
.pt-chart { position: relative; }
.pt-chart--narrow { display: none; }
.pt-legend { display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: 12.5px; }
.pt-legend span { display: inline-flex; align-items: center; gap: 6px; }
.pt-tip { position: absolute; top: 6px; width: 260px; background: #131b28; color: #fff; border-radius: 4px; padding: 9px 11px; font-size: 12.5px; pointer-events: none; z-index: 2; box-shadow: 0 6px 18px rgba(19,27,40,.25); }
.pt-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(164px, 1fr)); gap: 12px; }
.pt-card { display: block; border: 1px solid #e3e6ea; border-radius: 2px; background: #fff; color: #131b28; text-decoration: none; overflow: hidden; transition: border-color .12s, transform .12s, box-shadow .12s; }
.pt-card:hover, .pt-card.is-hot { border-color: #131b28; transform: translateY(-2px); box-shadow: 0 8px 18px rgba(19,27,40,.12); }
.pt-card-img { aspect-ratio: 1 / 1; background: #f6f7f8; }
.pt-card-img img { width: 100%; height: 100%; object-fit: contain; display: block; }
.pt-card-body { padding: 10px 11px 11px; }
.pt-card-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.pt-card-price { font-size: 18px; font-weight: 700; font-variant-numeric: tabular-nums; }
.pt-card-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12.5px; margin-top: 7px; white-space: nowrap; }
.pt-card-ship { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.pt-card-offer { font-weight: 600; color: #a85b2c; }
.pt-card-note { font-size: 12px; margin-top: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pt-card-note s { color: #3d4756; }
.pt-down { color: #2d5c4a; font-weight: 600; }
.pt-up { color: #8f1d17; font-weight: 600; }
.pt-rank { flex: 0 0 auto; font-family: 'IBM Plex Mono', monospace; font-size: 11px; line-height: 1; padding: 3px 5px; border: 1px solid #cfd4da; border-radius: 3px; }
.pt-rank--top { background: #131b28; border-color: #131b28; color: #fff; }
.pt-flag { display: inline-flex; align-items: center; gap: 5px; font-family: 'IBM Plex Mono', monospace; font-size: 12px; line-height: 1; white-space: nowrap; }
.pt-flag img { display: block; border-radius: 2px; object-fit: cover; }
.pt-more { display: flex; justify-content: center; margin-top: 14px; }
.pt-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.pt-chip { display: inline-flex; align-items: center; gap: 7px; height: 32px; padding: 0 12px; border: 1px solid #cfd4da; border-radius: 999px; background: #fff; color: #131b28; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
.pt-chip:hover { border-color: #131b28; }
.pt-chip[aria-pressed="true"] { background: #131b28; border-color: #131b28; color: #fff; }
.pt-chip b { font-family: 'IBM Plex Mono', monospace; font-weight: 500; opacity: .8; }
.pt-skiplist { margin-top: 12px; border: 1px solid #e3e6ea; border-radius: 2px; max-height: 320px; overflow-y: auto; }
.pt-skiprow { display: flex; gap: 12px; align-items: baseline; padding: 8px 12px; border-bottom: 1px solid #e3e6ea; color: #131b28; text-decoration: none; font-size: 13px; }
.pt-skiprow:last-child { border-bottom: 0; }
.pt-skiprow:hover { background: #f6f7f8; }
.pt-skiprow .t { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pt-skiprow .n { flex: 0 0 44px; font-family: 'IBM Plex Mono', monospace; font-size: 11.5px; color: #3d4756; }
.pt-skiprow .p { flex: 0 0 auto; font-variant-numeric: tabular-nums; }
.pt-skiprow .w { flex: 0 0 auto; font-size: 12.5px; color: #3d4756; }
.pt-card { cursor: zoom-in; }
.pt-ql { position: fixed; inset: 0; z-index: 80; background: rgba(19,27,40,.66); display: flex; align-items: center; justify-content: center; padding: 20px; animation: pt-fade .14s ease; }
.pt-ql-box { position: relative; background: #fff; border-radius: 4px; width: min(940px, 100%); height: min(620px, calc(100vh - 40px)); display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(280px, .85fr); grid-template-rows: minmax(0, 1fr); overflow: hidden; box-shadow: 0 24px 60px rgba(19,27,40,.4); }
.pt-ql-img { position: relative; background: #f6f7f8; min-height: 0; }
.pt-ql-img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; display: block; }
.pt-ql-side { padding: 24px 22px 0; display: flex; flex-direction: column; gap: 12px; overflow-y: auto; min-width: 0; min-height: 0; }
.pt-ql-price { margin-top: 6px; font-size: 36px; line-height: 1.05; letter-spacing: -0.02em; font-weight: 700; font-variant-numeric: tabular-nums; }
.pt-ql-sub { font-size: 13px; color: #3d4756; margin-top: 4px; }
.pt-ql-title { font-size: 14.5px; line-height: 1.4; margin: 0; overflow-wrap: anywhere; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; min-height: calc(1.4em * 3); }
.pt-ql-desc { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
.pt-ql-rows { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 7px 14px; font-size: 13px; margin: 0; padding-top: 12px; border-top: 1px solid #e3e6ea; }
.pt-ql-rows dt { color: #3d4756; }
.pt-link { color: #131b28; text-decoration: underline; text-underline-offset: 2px; }
.pt-link:hover { color: #a85b2c; }
.pt-ql-rows dd { margin: 0; font-weight: 600; overflow-wrap: anywhere; }
.pt-ql-foot { position: sticky; bottom: 0; display: flex; flex-wrap: nowrap; align-items: center; gap: 8px; margin-top: auto; padding: 12px 0 18px; background: #fff; }
.pt-ql-count { font-family: 'IBM Plex Mono', monospace; font-size: 11.5px; color: #3d4756; margin-left: auto; }
.pt-ql-x { position: absolute; top: 10px; right: 10px; width: 34px; height: 34px; border-radius: 50%; border: 1px solid #cfd4da; background: #fff; color: #131b28; font-size: 18px; line-height: 1; cursor: pointer; }
.pt-ql-x:hover { border-color: #131b28; }
.pt-btn--icon { width: 34px; padding: 0; justify-content: center; }
.pt-btn--sm { height: 28px; padding: 0 11px; font-size: 12px; }
.pt-dot { display: inline-block; flex: 0 0 auto; width: 8px; height: 8px; border-radius: 50%; background: #cfd4da; }
.pt-dot--high { background: #3f7a63; }
.pt-dot--medium { background: #a85b2c; }
.pt-dot--low { background: #b3261e; }
.pt-home-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; margin: 0 0 14px; }
.pt-search { flex: 1 1 260px; max-width: 440px; height: 42px; padding: 0 16px 0 42px; border: 1px solid #858e9a; border-radius: 999px; font: inherit; font-size: 14.5px; color: #131b28; background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23131b28' stroke-width='1.8'%3E%3Ccircle cx='7' cy='7' r='5'/%3E%3Cpath d='M11 11l4 4'/%3E%3C/svg%3E") no-repeat 16px center; }
.pt-search:focus { border-color: #131b28; outline: none; box-shadow: 0 0 0 1px #131b28; }
.pt-select { height: 34px; padding: 0 10px; border: 1px solid #858e9a; border-radius: 999px; background: #fff; font: inherit; font-size: 13px; font-weight: 600; color: #131b28; }
.pt-home-sort { display: inline-flex; align-items: center; }
.pt-hero { background: #131b28; color: #fff; border-radius: 2px; padding: 34px 36px 32px; margin-bottom: 0; overflow: visible; position: relative; }
.pt-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 34px; }
.pt-hero-eyebrow { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 9px; font-family: 'IBM Plex Mono', monospace; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #f0c9a8; }
.pt-beta-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 14px; background: #a85b2c; color: #fff; padding: 12px 18px; margin-bottom: 14px; border-radius: 2px; font-size: 16px; line-height: 1.3; text-align: center; }
.pt-beta-bar strong { font-family: 'IBM Plex Mono', monospace; font-size: 15px; font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase; padding: 5px 12px; border: 2px solid #fff; border-radius: 999px; line-height: 1; }
.pt-beta-bar span { font-weight: 600; }
.pt-live { width: 8px; height: 8px; border-radius: 50%; background: #5fc59b; box-shadow: 0 0 0 0 rgba(95,197,155,.7); animation: pt-pulse 2s ease-out infinite; }
@keyframes pt-pulse { 0% { box-shadow: 0 0 0 0 rgba(95,197,155,.6); } 100% { box-shadow: 0 0 0 9px rgba(95,197,155,0); } }
.pt-hero h1 { font-size: 40px; line-height: 1.06; letter-spacing: -0.025em; font-weight: 700; margin: 14px 0 10px; max-width: 760px; color: #fff; }
.pt-hero > p { font-size: 15.5px; line-height: 1.5; color: #d5dae1; max-width: 640px; margin: 0 0 22px; }
.pt-hero-search { position: relative; display: flex; max-width: 680px; background: #fff; border-radius: 999px; padding: 5px; box-shadow: 0 10px 30px rgba(0,0,0,.25); }
.pt-hero-search input { flex: 1 1 auto; min-width: 0; height: 48px; border: 0; background: transparent url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' fill='none' stroke='%23131b28' stroke-width='2'%3E%3Ccircle cx='8' cy='8' r='6'/%3E%3Cpath d='M12.5 12.5L17 17'/%3E%3C/svg%3E") no-repeat 18px center; padding: 0 12px 0 48px; font: inherit; font-size: 16px; color: #131b28; border-radius: 999px; }
.pt-hero-search input:focus { outline: none; }
.pt-hero-search:focus-within { box-shadow: 0 0 0 3px #a85b2c, 0 10px 30px rgba(0,0,0,.25); }
.pt-hero-search button { flex: 0 0 auto; height: 48px; padding: 0 26px; border: 0; border-radius: 999px; background: #a85b2c; color: #fff; font: inherit; font-size: 15px; font-weight: 700; cursor: pointer; }
.pt-hero-search button:hover { background: #8f4b22; }
.pt-sug { position: absolute; z-index: 20; top: calc(100% + 8px); left: 0; right: 0; background: #fff; color: #131b28; border-radius: 6px; box-shadow: 0 18px 44px rgba(19,27,40,.35); overflow: hidden; }
.pt-sug a { display: flex; align-items: center; gap: 12px; padding: 9px 14px; color: #131b28; text-decoration: none; border-bottom: 1px solid #e3e6ea; }
.pt-sug a:last-child { border-bottom: 0; }
.pt-sug a:hover, .pt-sug a:focus { background: #fffaf1; }
.pt-sug img, .pt-sug .ph { flex: 0 0 auto; width: 34px; height: 47px; border-radius: 3px; object-fit: cover; background: #e3e6ea; }
.pt-sug span { display: flex; flex-direction: column; min-width: 0; flex: 1 1 auto; }
.pt-sug b { font-size: 15px; }
.pt-sug small { font-size: 12.5px; color: #3d4756; }
.pt-sug strong { font-size: 16px; font-variant-numeric: tabular-nums; }
.pt-sug-none { padding: 14px 16px; font-size: 14px; }
.pt-hero-quick { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; margin-top: 14px; font-size: 13px; color: #aab3bf; }
.pt-hero-quick a { color: #fff; text-decoration: none; padding: 4px 11px; border: 1px solid rgba(255,255,255,.28); border-radius: 999px; font-weight: 600; }
.pt-hero-quick a:hover, .pt-hero-quick a[aria-current] { background: #fff; color: #131b28; border-color: #fff; }
.pt-ticker { overflow: hidden; background: #fffaf1; border: 1px solid #f0e3cc; border-top: 0; margin-bottom: 30px; }
.pt-ticker-track { display: flex; width: max-content; animation: pt-marquee 70s linear infinite; }
.pt-ticker:hover .pt-ticker-track, .pt-ticker:focus-within .pt-ticker-track { animation-play-state: paused; }
.pt-ticker-set { display: flex; flex: 0 0 auto; }
@keyframes pt-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
.pt-lgrid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 12px; }
.pt-lcard { display: flex; flex-direction: column; border: 1px solid #e3e6ea; border-radius: 2px; background: #fff; overflow: hidden; min-width: 0; transition: border-color .12s, box-shadow .12s; }
.pt-lcard:hover { border-color: #131b28; box-shadow: 0 8px 18px rgba(19,27,40,.1); }
.pt-lcard-img { position: relative; display: block; flex: 0 0 auto; width: 100%; aspect-ratio: 1 / 1; overflow: hidden; background: #f6f7f8; }
.pt-lcard-img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; display: block; }
.pt-lcard-img img.art { object-fit: contain; padding: 14px; }
.pt-lcard-img .pt-badge { position: absolute; top: 8px; left: 8px; }
.pt-lcard-body { display: flex; flex-direction: column; gap: 5px; padding: 10px 11px 10px; flex: 1 1 auto; min-width: 0; }
.pt-lcard-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.pt-lcard-top b { font-size: 18px; font-variant-numeric: tabular-nums; }
.pt-lcard-name { font-size: 13.5px; font-weight: 700; color: #131b28; text-decoration: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pt-lcard-name:hover { text-decoration: underline; }
.pt-lcard-name small { font-family: 'IBM Plex Mono', monospace; font-size: 10.5px; font-weight: 400; color: #3d4756; margin-left: 4px; }
.pt-lcard-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12.5px; white-space: nowrap; }
.pt-lcard-meta > span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.pt-lcard-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 7px; border-top: 1px solid #e3e6ea; font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: #3d4756; }
.pt-lcard-foot a { font-family: Archivo, sans-serif; font-size: 12.5px; font-weight: 600; color: #131b28; text-decoration: none; }
.pt-lcard-foot a:hover { text-decoration: underline; }
.pt-ticker a { flex: 0 0 auto; display: grid; grid-template-columns: auto auto; column-gap: 12px; row-gap: 1px; align-items: baseline; padding: 11px 18px; border-right: 1px solid #f0e3cc; color: #131b28; text-decoration: none; }
.pt-ticker a:hover { background: #fff; }
.pt-ticker b { font-size: 13.5px; white-space: nowrap; }
.pt-ticker strong { font-size: 14.5px; font-variant-numeric: tabular-nums; text-align: right; }
.pt-ticker small { font-family: 'IBM Plex Mono', monospace; font-size: 10.5px; color: #3d4756; }
.pt-ticker em { font-style: normal; font-size: 11.5px; font-weight: 600; text-align: right; white-space: nowrap; }
.pt-ticker em.up, .pt-move.up { color: #2d5c4a; }
.pt-ticker em.down, .pt-move.down { color: #8f1d17; }
.pt-move { font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.pt-side .pt-group-head ~ .pt-group-head { margin-top: 26px; }
.pt-market { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 34px; align-items: start; margin-bottom: 36px; }
.pt-tape { list-style: none; margin: 0; padding: 0; border: 1px solid #e3e6ea; border-radius: 2px; }
.pt-tape-row { display: grid; grid-template-columns: minmax(0, 1fr) 190px 124px 70px 58px; align-items: center; gap: 12px; padding: 9px 14px; border-bottom: 1px solid #e3e6ea; }
.pt-tape-row:last-child { border-bottom: 0; }
.pt-tape-row:hover { background: #fafbfc; }
.pt-tape-main { display: flex; align-items: center; gap: 12px; min-width: 0; color: #131b28; text-decoration: none; }
.pt-tape-main img, .pt-tape-main .ph, .pt-rank-list img, .pt-rank-list .ph { flex: 0 0 auto; width: 32px; height: 45px; border-radius: 3px; object-fit: cover; background: #e3e6ea; box-shadow: 0 1px 4px rgba(19,27,40,.2); }
.pt-tape-name { display: flex; flex-direction: column; min-width: 0; }
.pt-tape-name b { font-size: 14.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pt-tape-main:hover b { text-decoration: underline; }
.pt-tape-name small, .pt-tape-price small { font-size: 12px; color: #3d4756; white-space: nowrap; }
.pt-tape-price { display: flex; flex-direction: column; align-items: flex-end; }
.pt-tape-price b { font-size: 15.5px; font-variant-numeric: tabular-nums; }
.pt-tape-when { font-family: 'IBM Plex Mono', monospace; font-size: 11.5px; color: #3d4756; text-align: right; white-space: nowrap; }
.pt-tape-ebay { font-size: 12.5px; font-weight: 600; color: #131b28; text-align: right; text-decoration: none; white-space: nowrap; }
.pt-tape-ebay:hover { text-decoration: underline; }
.pt-badge { justify-self: start; font-family: 'IBM Plex Mono', monospace; font-size: 10.5px; letter-spacing: 0.08em; text-transform: uppercase; line-height: 1; padding: 5px 7px; border-radius: 3px; border: 1px solid #cfd4da; color: #131b28; white-space: nowrap; }
.pt-badge--drop { background: #eef6f2; border-color: #cfdcd6; color: #2d5c4a; }
.pt-badge--rise { background: #fff5f4; border-color: #f3c9c5; color: #8f1d17; }
.pt-rank-list { list-style: none; margin: 0; padding: 0; }
.pt-rank-list a { display: flex; align-items: center; gap: 11px; padding: 8px 4px; border-bottom: 1px solid #e3e6ea; color: #131b28; text-decoration: none; }
.pt-rank-list a:hover { background: #fffaf1; }
.pt-rank-list .n { flex: 0 0 18px; font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: #a85b2c; }
.pt-rank-list .t { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; }
.pt-rank-list .t b { font-size: 14.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pt-rank-list .t small { font-size: 12px; color: #3d4756; }
.pt-rank-list strong { font-size: 15.5px; font-variant-numeric: tabular-nums; }
.pt-trust { margin-top: 18px; padding: 14px 16px; background: #fffaf1; border: 1px solid #f0e3cc; border-radius: 2px; }
.pt-trust p { font-size: 13px; line-height: 1.5; margin: 6px 0 0; }
.pt-setchips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
#pt-all { scroll-margin-top: 16px; }
.pt-hero-art { position: absolute; right: 56px; top: 30px; width: 330px; height: 250px; pointer-events: none; }
.pt-hero-art img { position: absolute; width: 150px; aspect-ratio: 63 / 88; object-fit: cover; border-radius: 7px; box-shadow: 0 14px 34px rgba(0,0,0,.5); }
.pt-hero-art .a0 { left: 90px; top: 0; z-index: 3; }
.pt-hero-art .a1 { left: 0; top: 26px; transform: rotate(-9deg); z-index: 2; }
.pt-hero-art .a2 { left: 180px; top: 26px; transform: rotate(9deg); z-index: 1; }
.pt-hero h1, .pt-hero > p, .pt-hero-quick { position: relative; z-index: 4; }
.pt-hero-search { z-index: 6; }
.pt-tape-tags { display: flex; align-items: center; gap: 8px; min-width: 0; }
.pt-vs { font-size: 12px; font-weight: 600; color: #3d4756; white-space: nowrap; }
.pt-vs.under { color: #2d5c4a; }
.pt-vs.over { color: #8f1d17; }
.pt-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0; margin-bottom: 36px; background: #fffaf1; border: 1px solid #f0e3cc; border-radius: 2px; }
.pt-steps > div { padding: 18px 22px; border-left: 1px solid #f0e3cc; }
.pt-steps > div:first-child { border-left: 0; }
.pt-steps p { font-size: 13.5px; line-height: 1.5; margin: 8px 0 0; }
.pt-home-status { font-size: 13px; color: #3d4756; }
.pt-sets { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 28px; }
.pt-set, .pt-mini { display: flex; align-items: center; gap: 11px; min-width: 0; padding: 10px 12px; border: 1px solid #e3e6ea; border-radius: 2px; background: #fff; color: #131b28; font: inherit; text-align: left; text-decoration: none; cursor: pointer; transition: border-color .12s; }
.pt-set:hover, .pt-mini:hover { border-color: #131b28; }
.pt-set[aria-pressed="true"] { border-color: #131b28; background: #fffaf1; box-shadow: inset 0 0 0 1px #131b28; }
.pt-set img, .pt-set .ph, .pt-mini img, .pt-mini .ph { flex: 0 0 auto; width: 40px; height: 56px; border-radius: 3px; object-fit: cover; background: #e3e6ea; box-shadow: 0 1px 5px rgba(19,27,40,.2); }
.pt-set > span:last-child, .pt-mini > span:last-child { display: flex; flex-direction: column; min-width: 0; }
.pt-set b, .pt-mini b { font-size: 14.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pt-set small, .pt-mini small { font-size: 12px; line-height: 1.35; color: #3d4756; white-space: nowrap; }
.pt-mini strong { font-size: 15px; font-variant-numeric: tabular-nums; margin-top: 2px; }
.pt-more-row { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 10px; }
.pt-group-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px 12px; }
.pt .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.pt-item-art { position: relative; }
.pt-item-rank { position: absolute; top: 8px; left: 8px; z-index: 1; font-family: 'IBM Plex Mono', monospace; font-size: 11px; line-height: 1; padding: 4px 6px; border-radius: 3px; background: #131b28; color: #fff; }
.pt-group { margin-bottom: 30px; }
.pt-group-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 8px; border-bottom: 1px solid #131b28; margin-bottom: 14px; }
.pt-group-head h2 { font-size: 19px; letter-spacing: -0.01em; font-weight: 700; margin: 0; }
.pt-group-head span { font-size: 12.5px; color: #3d4756; white-space: nowrap; }
.pt-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(176px, 1fr)); gap: 14px; }
.pt-item { display: flex; flex-direction: column; border: 1px solid #e3e6ea; border-radius: 2px; background: #fff; color: #131b28; text-decoration: none; overflow: hidden; transition: border-color .12s, transform .12s, box-shadow .12s; }
.pt-item:hover { border-color: #131b28; transform: translateY(-2px); box-shadow: 0 8px 18px rgba(19,27,40,.12); }
.pt-item-art { background: #f6f7f8; padding: 16px 16px 14px; display: flex; justify-content: center; }
.pt-item-art img, .pt-item-art .ph { display: block; width: 100%; max-width: 148px; aspect-ratio: 63 / 88; object-fit: cover; border-radius: 6px; box-shadow: 0 3px 12px rgba(19,27,40,.22); }
.pt-item-art .ph { background: #e3e6ea; box-shadow: none; }
.pt-item-body { display: flex; flex-direction: column; flex: 1 1 auto; padding: 12px 13px 13px; border-top: 1px solid #e3e6ea; }
.pt-item-name { font-size: 15px; font-weight: 700; line-height: 1.25; }
.pt-item-num { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: #3d4756; margin-top: 3px; }
.pt-item-price { font-size: 23px; font-weight: 700; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; margin-top: auto; padding-top: 10px; }
.pt-item-meta { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #3d4756; margin-top: 3px; min-height: 16px; white-space: nowrap; overflow: hidden; }
.pt-empty { border: 1px dashed #cfd4da; border-radius: 2px; padding: 34px 20px; text-align: center; font-size: 14.5px; }
.pt-crumbs { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 14px; }
.pt-crumbs-nav { display: flex; gap: 8px; }
.pt-panel { scroll-margin-top: 16px; }
.pt-notice { border: 1px solid #f0e3cc; background: #fffaf1; border-radius: 2px; padding: 12px 16px; font-size: 13.5px; margin: 12px 0 16px; }
.pt-notice code { font-family: 'IBM Plex Mono', monospace; font-size: 12.5px; }
.pt-input { height: 34px; padding: 0 10px; border: 1px solid #858e9a; border-radius: 2px; background: #fff; font: inherit; font-size: 13px; color: #131b28; }
@keyframes pt-fade { from { opacity: 0; } to { opacity: 1; } }
.pt-skel { background: linear-gradient(90deg, #eef0f2 25%, #e2e5e9 37%, #eef0f2 63%); background-size: 400% 100%; animation: pt-shimmer 1.3s ease infinite; border-radius: 2px; }
@keyframes pt-shimmer { 0% { background-position: 100% 0; } 100% { background-position: 0 0; } }
@media (prefers-reduced-motion: reduce) { .pt-ticker { overflow-x: auto; } .pt-ticker-track { animation: none; } .pt-ticker-set[aria-hidden] { display: none; } .pt-skel, .pt-ql, .pt-live { animation: none; } .pt-card, .pt-item, .pt-art-btn { transition: none; } .pt-card:hover, .pt-card.is-hot, .pt-item:hover { transform: none; } }
@media (max-width: 1080px) { .pt-hero-art { display: none; } .pt-market { grid-template-columns: 1fr; } }
@media (max-width: 760px) {
  .pt-head, .pt-head--noart { grid-template-columns: auto minmax(0, 1fr); grid-template-areas: 'art main' 'price price' 'actions actions'; padding: 16px; column-gap: 14px; }
  .pt-head--noart { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'main' 'price' 'actions'; }
  .pt-art { width: 64px; height: 89px; }
  .pt-headmain { align-self: center; }
  .pt-title { font-size: 20px; }
  .pt-price-num { font-size: 40px; }
  .pt-actions { display: grid; grid-template-columns: 1fr 1fr; }
  .pt-actions .pt-btn { justify-content: center; }
  .pt-actions .pt-btn--quiet { justify-content: center; }
  .pt-body { padding: 14px; gap: 18px; }
  .pt-tiles { grid-template-columns: 1fr 1fr; }
  .pt-tile-val { font-size: 18px; }
  .pt-tile { padding: 11px 12px; }
  .pt-cards { grid-template-columns: 1fr 1fr; gap: 10px; }
  .pt-skiprow .w { display: none; }
  .pt-form-grid { grid-template-columns: 1fr; }
  .pt-chart--wide { display: none; }
  .pt-chart--narrow { display: block; }
  .pt-sechead h4 { font-size: 17px; }
  .pt-card .pt-flag-code { display: none; }
  .pt-ql { padding: 0; align-items: flex-end; }
  .pt-ql.pt-zoom { align-items: center; padding: 16px; }
  .pt-zoom figure img { height: auto; width: min(100%, 420px); max-height: 80vh; }
  .pt-ql-box { grid-template-columns: 1fr; grid-template-rows: 42% minmax(0, 1fr); width: 100%; height: 90vh; height: 90dvh; border-radius: 10px 10px 0 0; }
  .pt-ql-side { padding: 14px 16px 0; gap: 9px; }
  .pt-ql-foot { padding: 10px 0 14px; }
  .pt-ql-price { font-size: 30px; }
  .pt-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
  .pt-item-art { padding: 12px; }
  .pt-item-price { font-size: 20px; }
  .pt-search { max-width: none; flex-basis: 100%; }
  .pt-beta-bar { margin-left: -16px; margin-right: -16px; border-radius: 0; font-size: 14.5px; padding: 11px 14px; }
  .pt-hero { padding: 22px 18px 22px; margin-left: -16px; margin-right: -16px; border-radius: 0; }
  .pt-hero h1 { font-size: 29px; }
  .pt-hero > p { font-size: 14.5px; }
  .pt-hero-search input { height: 44px; font-size: 16px; padding-left: 42px; background-position: 14px center; }
  .pt-hero-search button { height: 44px; padding: 0 16px; }
            .pt-ticker { margin-left: -16px; margin-right: -16px; border-left: 0; border-right: 0; margin-bottom: 24px; }
  .pt-lgrid { grid-template-columns: 1fr 1fr; gap: 10px; }
  .pt-lcard-top b { font-size: 16.5px; }
  .pt-market { grid-template-columns: 1fr; gap: 28px; }
  .pt-tape-row { grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: 'main price' 'badge when'; row-gap: 6px; padding: 10px 12px; }
  .pt-tape-main { grid-area: main; }
  .pt-tape-price { grid-area: price; }
  .pt-tape-tags { grid-area: badge; margin-left: 44px; }
  .pt-steps { grid-template-columns: 1fr; }
  .pt-steps > div { border-left: 0; border-top: 1px solid #f0e3cc; padding: 14px 16px; }
  .pt-steps > div:first-child { border-top: 0; }
  .pt-tape-when { grid-area: when; }
  .pt-tape-ebay { display: none; }
  .pt-setchips { flex-wrap: nowrap; overflow-x: auto; margin: 0 -16px 14px; padding: 0 16px 4px; scrollbar-width: none; }
  .pt-setchips .pt-chip { flex: 0 0 auto; }
  .pt-sets, .pt-grid.pt-grid--shelf { display: flex; overflow-x: auto; margin-left: -16px; margin-right: -16px; padding: 0 16px 6px; scrollbar-width: none; scroll-snap-type: x proximity; }
  .pt-sets > *, .pt-grid--shelf > * { flex: 0 0 auto; scroll-snap-align: start; }
  .pt-set { width: 150px; }
  .pt-grid--shelf > * { width: 158px; }
  .pt-more-row { grid-template-columns: 1fr 1fr; }
  .pt-group-head h2 { font-size: 17px; }
  .pt-crumbs-nav .pt-btn { padding: 0 11px; }
}
`

export const money = (n: number | null | undefined) =>
  n === null || n === undefined ? '—' : `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const isUS = (l: EbayListing) => (l.country ?? 'US') === 'US'
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

const COUNTRY_NAMES: Record<string, string> = {
  US: 'United States',
  CN: 'China',
  HK: 'Hong Kong',
  TW: 'Taiwan',
  JP: 'Japan',
  KR: 'South Korea',
  SG: 'Singapore',
  CA: 'Canada',
  GB: 'United Kingdom',
}
const shownCountry = (code: string | null): string | null => (code ? code.toUpperCase() : null)
const countryName = (code: string | null) => {
  const c = shownCountry(code)
  return c ? (COUNTRY_NAMES[c] ?? c) : 'Unknown'
}

// The seller's country as a real flag picture plus its two letters. Uses
// flag images rather than flag emoji, which Windows does not draw.
export function SellerFlag({ country, size = 18, code: showCode = true }: { country: string | null; size?: number; code?: boolean }) {
  if (!country || !/^[A-Za-z]{2}$/.test(country)) return <span>—</span>
  const code = shownCountry(country) as string
  return (
    <span className="pt-flag" title={`Seller in ${countryName(code)}`} role="img" aria-label={`Seller in ${countryName(code)}`}>
      <img
        src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
        alt=""
        width={size}
        height={Math.round(size * 0.75)}
        onError={(e) => {
          e.currentTarget.style.display = 'none'
        }}
      />
      {showCode && <span className="pt-flag-code">{code}</span>}
    </span>
  )
}

function median(values: number[]): number | null {
  if (values.length === 0) return null
  const s = [...values].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

// One plain read on how far to trust the price: enough listings, and do
// they agree with each other.
export type ConfidenceLevel = 'high' | 'medium' | 'low'
export function confidenceOf(snap: EbaySnapshot): { level: ConfidenceLevel; label: string; reason: string } {
  const n = snap.nClean
  const agree = snap.spread === 'tight' ? 'prices agree closely' : snap.spread === 'moderate' ? 'prices agree fairly well' : 'prices are scattered'
  if (n < 5) return { level: 'low', label: 'Low confidence', reason: `Only ${plural(n, 'listing')} matched` }
  if (n >= 10 && snap.spread !== 'wide') return { level: 'high', label: 'High confidence', reason: `${plural(n, 'listing')}, ${agree}` }
  return { level: 'medium', label: 'Medium confidence', reason: `${plural(n, 'listing')}, ${agree}` }
}

export function ConfidencePill({ snap }: { snap: EbaySnapshot }) {
  const c = confidenceOf(snap)
  return (
    <span className={`pt-conf pt-conf--${c.level}`} title={c.reason}>
      <i />
      {c.label}
    </span>
  )
}

function Tile({ label, value, note }: { label: string; value: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="pt-tile">
      <div className="pt-eyebrow">{label}</div>
      <div className="pt-tile-val">{value}</div>
      {note && <div className="pt-tile-note">{note}</div>}
    </div>
  )
}

// A seller's flag cropped to a circle, for the chart and its legend. Falls
// back to a plain dot when the country is unknown.
const flagSrc = (country: string | null) => (country && /^[A-Za-z]{2}$/.test(country) ? `https://flagcdn.com/w80/${(shownCountry(country) as string).toLowerCase()}.png` : null)
function FlagDot({ id, country, cx, cy, r, top }: { id: string; country: string | null; cx: number; cy: number; r: number; top?: boolean }) {
  const src = flagSrc(country)
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 2} fill="#fff" />
      {src ? (
        <>
          <clipPath id={id}>
            <circle cx={cx} cy={cy} r={r} />
          </clipPath>
          <image href={src} x={cx - r * 1.5} y={cy - r} width={r * 3} height={r * 2} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`} />
        </>
      ) : (
        <circle cx={cx} cy={cy} r={r} fill={INTL_COLOR} />
      )}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth={top ? 1.6 : 0.8} strokeOpacity={top ? 1 : 0.45} />
    </g>
  )
}

// --- Strip chart: one dot per counted listing along a price axis ---

function niceTicks(lo: number, hi: number, count = 5): number[] {
  const span = hi - lo || 1
  const raw = span / count
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const ticks: number[] = []
  for (let t = Math.ceil(lo / step) * step; t <= hi + 1e-9; t += step) ticks.push(Math.round(t * 100) / 100)
  return ticks
}

// One drawing of the chart at a given pixel width. It is drawn twice (wide
// and narrow) and CSS shows the one that fits, so text and dots stay a
// readable size on a phone instead of shrinking with the page.
function StripSvg({
  snap,
  width,
  className,
  hotId,
  onHot,
}: {
  snap: EbaySnapshot
  width: number
  className: string
  hotId?: string | null
  onHot?: (id: string | null) => void
}) {
  const ebay = React.useContext(EbayLinkContext)
  const narrow = width < 600
  const padX = narrow ? 18 : 28
  let axisY = narrow ? 128 : 96
  const hasRange = snap.p25 !== null && snap.p75 !== null
  const ls = snap.listings
  const lowest = snap.lowest as number
  const highest = snap.highest as number
  const pad = Math.max((highest - lowest) * 0.08, highest * 0.02, 0.5)
  const lo = Math.max(0, lowest - pad)
  const hi = highest + pad
  const x = (v: number) => padX + ((v - lo) / (hi - lo)) * (width - 2 * padX)

  // Stack dots that would overlap (simple beeswarm, upward from the axis).
  const placed: Array<{ l: EbayListing; cx: number; cy: number; r: number }> = []
  for (const l of [...ls].sort((a, b) => a.total - b.total)) {
    const r = l.weight > 1 ? 11 : 8
    const cx = x(l.total)
    let cy = axisY - 16
    while (placed.some((p) => Math.hypot(p.cx - cx, p.cy - cy) < p.r + r + 3)) cy -= 4
    placed.push({ l, cx, cy, r })
  }
  // A tall stack must not run into the market label: push the axis down to make room.
  const grow = Math.max(0, 34 - Math.min(...placed.map((p) => p.cy - p.r)))
  if (grow > 0) {
    axisY += grow
    for (const p of placed) p.cy += grow
  }
  const height = axisY + (hasRange ? 56 : 30)
  const mx = snap.market !== null ? x(snap.market) : null
  const hot = hotId ? placed.find((p) => p.l.itemId === hotId) : undefined
  const bandTop = 28

  return (
    <div className={`pt-chart ${className}`}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Counted listing prices, price plus shipping">
        {snap.p25 !== null && snap.p75 !== null && (
          <rect x={x(snap.p25)} y={bandTop} width={Math.max(2, x(snap.p75) - x(snap.p25))} height={axisY - bandTop} fill="#f0e3cc" rx={2} />
        )}
        <line x1={padX} x2={width - padX} y1={axisY} y2={axisY} stroke="#cfd4da" strokeWidth={1} />
        {niceTicks(lo, hi, narrow ? 4 : 5).map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={axisY} y2={axisY + 5} stroke="#cfd4da" strokeWidth={1} />
            <text x={x(t)} y={axisY + 21} textAnchor="middle" fontSize={13} fill={INK} style={{ fontVariantNumeric: 'tabular-nums' }}>
              ${t % 1 === 0 ? t : t.toFixed(2)}
            </text>
          </g>
        ))}
        {snap.p25 !== null && snap.p75 !== null && (
          <g>
            <line x1={x(snap.p25)} x2={x(snap.p75)} y1={axisY + 33} y2={axisY + 33} stroke="#a85b2c" strokeWidth={2} />
            <line x1={x(snap.p25)} x2={x(snap.p25)} y1={axisY + 29} y2={axisY + 37} stroke="#a85b2c" strokeWidth={2} />
            <line x1={x(snap.p75)} x2={x(snap.p75)} y1={axisY + 29} y2={axisY + 37} stroke="#a85b2c" strokeWidth={2} />
            <text
              x={Math.min(Math.max((x(snap.p25) + x(snap.p75)) / 2, 112), width - 112)}
              y={axisY + 51}
              textAnchor="middle"
              fontSize={12.5}
              fontWeight={600}
              fill="#8a4a22"
            >
              Typical range {money(snap.p25)} to {money(snap.p75)}
            </text>
          </g>
        )}
        {mx !== null && (
          <g>
            <line x1={mx} x2={mx} y1={22} y2={axisY} stroke={INK} strokeWidth={2} />
            <text x={Math.min(Math.max(mx, 62), width - 62)} y={15} textAnchor="middle" fontSize={14} fontWeight={700} fill={INK}>
              Market {money(snap.market)}
            </text>
          </g>
        )}
        {placed.map(({ l, cx, cy, r }) => (
          <a key={l.itemId} href={ebay(l.url, 'pt-chart')} target="_blank" rel="noreferrer" onMouseEnter={() => onHot?.(l.itemId)} onMouseLeave={() => onHot?.(null)}>
            <circle cx={cx} cy={cy} r={r + 6} fill="transparent" />
            {hotId === l.itemId && <circle cx={cx} cy={cy} r={r + 5} fill="none" stroke="#a85b2c" strokeWidth={2} />}
            <FlagDot id={`f${width}-${l.itemId.replace(/[^a-zA-Z0-9]/g, '')}`} country={l.country} cx={cx} cy={cy} r={r} top={l.weight > 1} />
          </a>
        ))}
      </svg>
      {hot && (
        <div className="pt-tip" style={{ left: `clamp(0px, calc(${(hot.cx / width) * 100}% - 130px), calc(100% - 260px))` }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>
            {money(hot.l.total)} <span style={{ fontWeight: 400, opacity: 0.8 }}>· #{hot.l.rank} on eBay</span>
          </div>
          <div style={{ opacity: 0.9, margin: '3px 0' }}>{hot.l.title.slice(0, 90)}</div>
          <div style={{ opacity: 0.8 }}>
            {hot.l.seller ?? 'Seller'}
            {hot.l.sellerFeedback ? ` (${hot.l.sellerFeedback}%)` : ''} · {countryName(hot.l.country)}
          </div>
        </div>
      )}
    </div>
  )
}

export function PriceStrip({ snap, hotId, onHot }: { snap: EbaySnapshot; hotId?: string | null; onHot?: (id: string | null) => void }) {
  if (snap.listings.length < 5 || snap.lowest === null || snap.highest === null) return null
  // Sellers' countries, most common first.
  const tally = new Map<string, number>()
  for (const l of snap.listings) {
    const c = shownCountry(l.country)
    if (c) tally.set(c, (tally.get(c) ?? 0) + 1)
  }
  const countries = [...tally.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c).slice(0, 5)
  return (
    <section>
      <div className="pt-sechead">
        <div>
          <div className="pt-eyebrow">Price spread</div>
          <h4>Where the counted listings sit</h4>
        </div>
        <div className="pt-legend">
          {countries.map((c) => (
            <span key={c}>
              <svg width="18" height="18" aria-hidden="true">
                <FlagDot id={`lg-${c}`} country={c} cx={9} cy={9} r={7} />
              </svg>
              {countryName(c)}
            </span>
          ))}
          <span>
            <svg width="26" height="26" aria-hidden="true">
              <circle cx="13" cy="13" r="11" fill="#fff" stroke={INK} strokeWidth="1.6" />
            </svg>
            Bigger: eBay top 10
          </span>
        </div>
      </div>
      <StripSvg snap={snap} width={1000} className="pt-chart--wide" hotId={hotId} onHot={onHot} />
      <StripSvg snap={snap} width={380} className="pt-chart--narrow" hotId={hotId} onHot={onHot} />
    </section>
  )
}

// --- What we remember about a listing from earlier checks ---

const DAY = 864e5
const shortDay = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
function seenFor(iso: string, nowMs: number): string {
  const days = Math.floor((nowMs - new Date(iso).getTime()) / DAY)
  return days < 1 ? 'today' : days === 1 ? '1 day' : `${days} days`
}
// A price move worth showing: seen in the last week and not back where it was.
function recentChange(l: EbayListing, nowMs: number): { was: number; down: boolean } | null {
  if (l.prevTotal === null || l.prevTotal === undefined || !l.priceChangedAt) return null
  if (nowMs - new Date(l.priceChangedAt).getTime() > 7 * DAY || l.prevTotal === l.total) return null
  return { was: l.prevTotal, down: l.total < l.prevTotal }
}

export function ListingNote({ l, now }: { l: EbayListing; now: number }) {
  const ch = recentChange(l, now)
  if (ch)
    return (
      <div className="pt-card-note">
        <span className={ch.down ? 'pt-down' : 'pt-up'}>{ch.down ? '↓' : '↑'}</span> was <s>{money(ch.was)}</s>
      </div>
    )
  if (l.firstSeenAt && now - new Date(l.firstSeenAt).getTime() >= DAY) return <div className="pt-card-note" style={{ color: '#3d4756' }}>Listed {seenFor(l.firstSeenAt, now)}+</div>
  return null
}

// --- Quick look: a bigger live photo of one listing, without leaving the page ---

// eBay photo addresses carry their size (s-l225). Ask for the large one.
export const largePhoto = (url: string) => url.replace(/\/s-l\d+\./, '/s-l1600.')

export function QuickLook({
  listings,
  index,
  onIndex,
  onClose,
}: {
  listings: EbayListing[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
}) {
  const ebay = React.useContext(EbayLinkContext)
  const l = listings[index]
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const n = listings.length
  React.useEffect(() => {
    closeRef.current?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') onIndex((index + 1) % n)
      else if (e.key === 'ArrowLeft') onIndex((index - 1 + n) % n)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, n, onIndex, onClose])
  if (!l) return null
  return (
    <div className="pt-ql" role="dialog" aria-modal="true" aria-label={`Listing ${index + 1} of ${n}`} onClick={onClose}>
      <div className="pt-ql-box" onClick={(e) => e.stopPropagation()}>
        <div className="pt-ql-img">
          {l.imageUrl && (
            <img
              key={l.itemId}
              src={largePhoto(l.imageUrl)}
              alt={l.title}
              referrerPolicy="no-referrer"
              onError={(e) => {
                if (l.imageUrl && e.currentTarget.src !== l.imageUrl) e.currentTarget.src = l.imageUrl
              }}
            />
          )}
        </div>
        <div className="pt-ql-side">
          <div>
            <div className="pt-eyebrow">#{l.rank} on eBay{l.weight > 1 ? ' · counts double' : ''}</div>
            <div className="pt-ql-price">{money(l.total)}</div>
            <div className="pt-ql-sub">
              {l.shipping === null ? `${money(l.price)}, shipping not shown` : l.shipping === 0 ? 'Free shipping' : `${money(l.price)} + ${money(l.shipping)} shipping`}
              {l.bestOffer && <span className="pt-card-offer"> · takes offers</span>}
            </div>
          </div>
          <p className="pt-ql-title">{l.title}</p>
          {l.description && <p className="pt-ql-sub pt-ql-desc" style={{ margin: 0 }}>{l.description.slice(0, 260)}</p>}
          <dl className="pt-ql-rows">
            <dt>Seller</dt>
            <dd>
              {l.seller ? (
                <a className="pt-link" href={ebay(`https://www.ebay.com/usr/${encodeURIComponent(l.seller)}`, 'pt-seller')} target="_blank" rel="noreferrer">
                  {l.seller}
                  <span aria-hidden="true"> ↗</span>
                </a>
              ) : (
                'Not shown'
              )}
              {l.sellerFeedback ? ` (${l.sellerFeedback}% positive)` : ''}
            </dd>
            <dt>Ships from</dt>
            <dd>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <SellerFlag country={l.country} code={false} />
                {countryName(l.country)}
              </span>
            </dd>
            {l.condition && (
              <>
                <dt>Condition</dt>
                <dd>{l.condition}</dd>
              </>
            )}
            {l.firstSeenAt && (
              <>
                <dt>First seen</dt>
                <dd>{`${shortDay(l.firstSeenAt)} (${seenFor(l.firstSeenAt, Date.now())})`}</dd>
              </>
            )}
            {recentChange(l, Date.now()) && (
              <>
                <dt>Price change</dt>
                <dd>
                  Was {money(l.prevTotal)}, changed {shortDay(l.priceChangedAt as string)}
                </dd>
              </>
            )}
            <dt>eBay item</dt>
            <dd style={{ fontFamily: "'IBM Plex Mono', monospace", fontWeight: 400 }}>{l.itemId.match(/\d{9,}/)?.[0] ?? l.itemId}</dd>
          </dl>
          <div className="pt-ql-foot">
            <a className="pt-btn pt-btn--primary" href={ebay(l.url, 'pt-listing')} target="_blank" rel="noreferrer">
              Open on eBay
              <span className="ext" aria-hidden="true">↗</span>
            </a>
            {n > 1 && (
              <>
                <button className="pt-btn pt-btn--icon" aria-label="Previous listing" onClick={() => onIndex((index - 1 + n) % n)}>
                  ←
                </button>
                <button className="pt-btn pt-btn--icon" aria-label="Next listing" onClick={() => onIndex((index + 1) % n)}>
                  →
                </button>
              </>
            )}
            <span className="pt-ql-count">
              {index + 1} of {n}
            </span>
          </div>
        </div>
        <button ref={closeRef} className="pt-ql-x" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </div>
    </div>
  )
}

// --- Listing cards ---

const shipText = (l: EbayListing, short = false) =>
  l.shipping === null ? (short ? 'Ship ?' : 'Shipping not shown') : l.shipping === 0 ? (short ? 'Free ship' : 'Free shipping') : `${money(l.shipping)} ${short ? 'ship' : 'shipping'}`

export function ListingCards({ snap, hotId, onHot }: { snap: EbaySnapshot; hotId?: string | null; onHot?: (id: string | null) => void }) {
  const [sort, setSort] = React.useState<'ebay' | 'price'>('ebay')
  const [showAll, setShowAll] = React.useState(false)
  const [look, setLook] = React.useState<number | null>(null)
  const ebay = React.useContext(EbayLinkContext)
  const noteNow = new Date(snap.fetchedAt).getTime()
  if (snap.listings.length === 0) return null
  const ordered = sort === 'ebay' ? snap.listings : [...snap.listings].sort((a, b) => a.total - b.total)
  const FIRST = 12
  const visible = showAll ? ordered : ordered.slice(0, FIRST)
  return (
    <section>
      <div className="pt-sechead">
        <div>
          <div className="pt-eyebrow">Counted listings</div>
          <h4>{plural(snap.nClean, 'listing')} behind the price</h4>
          <p>
            Prices include shipping. Dark numbers are eBay&apos;s top 10 and count double. Click a card for a closer look.
          </p>
        </div>
        <div className="pt-seg" role="group" aria-label="Sort the listings">
          <button aria-pressed={sort === 'ebay'} onClick={() => setSort('ebay')}>
            eBay order
          </button>
          <button aria-pressed={sort === 'price'} onClick={() => setSort('price')}>
            Lowest price
          </button>
        </div>
      </div>
      <div className="pt-cards">
        {visible.map((l, i) => (
          <a
            key={l.itemId}
            onClick={(e) => {
              // Plain click opens the closer look; ctrl/cmd/middle click still goes to eBay.
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
              e.preventDefault()
              setLook(i)
            }}
            href={ebay(l.url, 'pt-listing')}
            target="_blank"
            rel="noreferrer"
            className={`pt-card${hotId === l.itemId ? ' is-hot' : ''}`}
            title={`${l.title}\n${l.seller ?? ''}${l.sellerFeedback ? ` (${l.sellerFeedback}% feedback)` : ''}`}
            onMouseEnter={() => onHot?.(l.itemId)}
            onMouseLeave={() => onHot?.(null)}
          >
            <div className="pt-card-img">{l.imageUrl && <img src={l.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" />}</div>
            <div className="pt-card-body">
              <div className="pt-card-top">
                <span className="pt-card-price">{money(l.total)}</span>
                <span className={`pt-rank${l.weight > 1 ? ' pt-rank--top' : ''}`}>#{l.rank}</span>
              </div>
              <div className="pt-card-meta">
                <span className="pt-card-ship">
                  {shipText(l, l.bestOffer)}
                  {l.bestOffer && <span className="pt-card-offer"> · offers</span>}
                </span>
                <SellerFlag country={l.country} />
              </div>
              <ListingNote l={l} now={noteNow} />
            </div>
          </a>
        ))}
      </div>
      {ordered.length > FIRST && (
        <div className="pt-more">
          <button className="pt-btn" onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Show fewer' : `Show all ${ordered.length} listings`}
          </button>
        </div>
      )}
      {look !== null && <QuickLook listings={ordered} index={Math.min(look, ordered.length - 1)} onIndex={setLook} onClose={() => setLook(null)} />}
    </section>
  )
}

// --- Skipped listings, grouped by reason ---

export function reasonGroup(reason: string): string {
  if (reason.startsWith('Title has')) return 'Leave-out word in title'
  if (reason.startsWith('Title is missing')) return 'Not this exact item'
  if (reason.startsWith('Seller is outside')) return 'Seller outside the US and China'
  if (reason.startsWith('A different card number')) return 'A different card number'
  if (reason.startsWith('A different card')) return 'A different card'
  for (const g of ['Sealed product, not the single card', 'Not a genuine card', 'Different language version', 'Damaged or played copy', 'The card is not included', 'Not from this set', 'More than one item', 'Graded card'])
    if (reason.startsWith(g)) return g
  if (reason.startsWith('Same seller')) return 'Same seller again'
  if (reason.startsWith('Multi-option')) return 'Multi-option listing'
  if (reason.startsWith('Title says more') || reason.startsWith('Description says more')) return 'More than one item'
  if (reason.startsWith('Description says graded') || reason.startsWith('Title says graded')) return 'Graded card'
  if (reason.startsWith('Seller feedback') || reason.startsWith('New seller') || reason.startsWith('Brand new seller')) return 'Seller not trusted'
  return reason
}

export function SkippedBreakdown({ snap }: { snap: EbaySnapshot }) {
  const ebay = React.useContext(EbayLinkContext)
  const groups = new Map<string, typeof snap.skipped>()
  for (const s of snap.skipped) {
    const g = reasonGroup(s.reason)
    groups.set(g, [...(groups.get(g) ?? []), s])
  }
  const sorted = [...groups.entries()].sort((a, b) => b[1].length - a[1].length)
  // When too few listings matched, open the biggest group straight away:
  // that is where a too-strict search shows up.
  const [open, setOpen] = React.useState<string | null>(snap.nClean < 5 ? (sorted[0]?.[0] ?? null) : null)
  if (snap.skipped.length === 0) return null
  return (
    <section>
      <div className="pt-sechead">
        <div>
          <div className="pt-eyebrow">Left out</div>
          <h4>{plural(snap.skipped.length, 'listing')} skipped</h4>
          <p>Pick a reason to see what was passed over. If a good listing is in here, the search words need loosening.</p>
        </div>
      </div>
      <div className="pt-chips">
        {sorted.map(([g, rows]) => (
          <button key={g} className="pt-chip" aria-pressed={open === g} onClick={() => setOpen(open === g ? null : g)}>
            {g} <b>{rows.length}</b>
          </button>
        ))}
      </div>
      {open && (
        <div className="pt-skiplist">
          {(groups.get(open) ?? []).map((s) => (
            <a key={`${s.rank}-${s.reason}`} className="pt-skiprow" href={ebay(s.url, 'pt-skipped')} target="_blank" rel="noreferrer">
              <span className="n">#{s.rank}</span>
              <span className="t">{s.title}</span>
              <span className="p">{money(s.total)}</span>
              <span className="w">{s.reason}</span>
            </a>
          ))}
        </div>
      )}
    </section>
  )
}

// --- Loading placeholder with the same shape as the real thing ---

export function InsightSkeleton() {
  return (
    <div className="pt-body" aria-busy="true" aria-label="Checking eBay">
      <div className="pt-tiles">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="pt-tile">
            <div className="pt-skel" style={{ height: 10, width: '55%' }} />
            <div className="pt-skel" style={{ height: 22, width: '70%', marginTop: 10 }} />
            <div className="pt-skel" style={{ height: 10, width: '85%', marginTop: 10 }} />
          </div>
        ))}
      </div>
      <div className="pt-skel" style={{ height: 120 }} />
      <div className="pt-cards">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="pt-card" style={{ pointerEvents: 'none' }}>
            <div className="pt-skel" style={{ aspectRatio: '1 / 1' }} />
            <div className="pt-card-body">
              <div className="pt-skel" style={{ height: 18, width: '60%' }} />
              <div className="pt-skel" style={{ height: 11, width: '85%', marginTop: 9 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// --- The whole insight block for one snapshot ---

export function PriceInsight({ snap }: { snap: EbaySnapshot }) {
  const [hotId, setHotId] = React.useState<string | null>(null)
  const us = snap.listings.filter(isUS)
  const intl = snap.listings.filter((l) => !isUS(l))
  const usMed = median(us.map((l) => l.total))
  const intlMed = median(intl.map((l) => l.total))
  const offers = snap.listings.filter((l) => l.bestOffer).length

  return (
    <div className="pt-body">
      <div className="pt-tiles">
        <Tile label="Lowest price" value={money(snap.lowest)} note="Cheapest trusted Buy It Now, with shipping" />
        <Tile label="Typical range" value={`${money(snap.p25)} to ${money(snap.p75)}`} note="The middle half of listings" />
        <Tile
          label="Listings counted"
          value={snap.nClean}
          note={`${snap.skipped.length} skipped${offers ? ` · ${offers} take offers` : ''}`}
        />
        <Tile
          label="Sellers"
          value={intl.length === 0 ? 'All US' : us.length === 0 ? 'All overseas' : `${us.length} US · ${intl.length} overseas`}
          note={
            intl.length === 0
              ? 'No overseas sellers in the count'
              : us.length === 0
                ? 'No US sellers in the count'
                : `Typical US ${money(usMed)} · overseas ${money(intlMed)}`
          }
        />
      </div>
      <PriceStrip snap={snap} hotId={hotId} onHot={setHotId} />
      <ListingCards snap={snap} hotId={hotId} onHot={setHotId} />
      <SkippedBreakdown snap={snap} />
    </div>
  )
}
