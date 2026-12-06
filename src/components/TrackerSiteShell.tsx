import * as React from 'react'
import { TRACKER_NAME } from '~/lib/tracker-site'

// Page frame for scntcg.com, the price tracker's own site. Deliberately
// shares nothing visible with the EBI Collectibles header and footer.
export function TrackerSiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="sc-site">
      <a href="#main-content" className="ebi-skip-link">
        Skip to main content
      </a>
      <header className="sc-header">
        <div className="sc-wrap sc-header-row">
          <a href="/" className="sc-brand" aria-label={`${TRACKER_NAME} home`}>
            <span className="sc-mark" aria-hidden="true">
              SC
            </span>
            <span className="sc-word">{TRACKER_NAME}</span>
          </a>
          <span className="sc-tag">Simplified Chinese Pokémon card prices</span>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="sc-main">
        {children}
      </main>
      <footer className="sc-footer">
        <div className="sc-wrap">
          <p>
            {TRACKER_NAME} tracks eBay Buy It Now prices for Simplified Chinese Pokémon cards. Prices are for reference only.
          </p>
          <p>
            Not affiliated with, endorsed or sponsored by Nintendo, The Pokémon Company, Pokémon China or eBay. Pokémon and its trademarks
            belong to their owners.
          </p>
          <p>© {new Date().getFullYear()} {TRACKER_NAME}</p>
        </div>
      </footer>
      <style>{CSS}</style>
    </div>
  )
}

const CSS = `
.sc-site { min-height: 100vh; display: flex; flex-direction: column; background: #ffffff; }
.sc-wrap { max-width: 1280px; margin: 0 auto; padding: 0 16px; }
.sc-header { background: #131b28; color: #f3f5f8; }
.sc-header-row { display: flex; align-items: center; gap: 16px; min-height: 56px; flex-wrap: wrap; }
.sc-brand { display: inline-flex; align-items: center; gap: 10px; color: #f3f5f8; text-decoration: none; }
.sc-mark { display: inline-grid; place-items: center; width: 30px; height: 30px; border-radius: 7px; background: #a85b2c; color: #fff; font: 700 13px/1 Archivo, Helvetica, sans-serif; letter-spacing: 0.02em; }
.sc-word { font: 700 19px/1 Archivo, Helvetica, sans-serif; letter-spacing: 0.06em; }
.sc-tag { font-size: 13px; color: #aeb7c4; }
.sc-main { flex: 1; padding-top: 8px; }
.sc-footer { border-top: 1px solid #e3e6ea; background: #f6f7f8; color: #5a6875; font-size: 12.5px; line-height: 1.6; padding: 20px 0 28px; }
.sc-footer p { margin: 0 0 6px; max-width: 900px; }
@media (max-width: 560px) { .sc-tag { display: none; } }
`
