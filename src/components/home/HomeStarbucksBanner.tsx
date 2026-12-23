import { Link } from '@tanstack/react-router'
import { hasStarbucksRange, type Product } from '~/lib/products'

// The Pokemon x Starbucks range, promoted near the top of the homepage
// (components/home/HomeV2.tsx). The button opens the shop filtered to the
// range by its shared name. Hidden when the catalog has no Starbucks
// listing. The four photos are 4:5 crops of the product photos, saved
// under public/assets/home at 480px and 240px wide.

/** What the shop search matches: every listing in the range starts with it. */
export const STARBUCKS_SHOP_QUERY = 'Pokemon x Starbucks'

const PHOTOS = [
  { file: 'starbucks-snorlax-tumbler', alt: 'Pikachu and Snorlax travel tumbler with a blue lid' },
  { file: 'starbucks-pikachu-bottle', alt: 'Yellow Pikachu bottle tumbler with a charm' },
  { file: 'starbucks-first-partners-bottle', alt: 'First Partners insulated bottle with a character strap' },
  { file: 'starbucks-tote-bags', alt: 'Psyduck, Snorlax, Gengar and Slowpoke storage tote bags' },
]

export function HomeStarbucksBanner({ products }: { products: Product[] }) {
  if (!hasStarbucksRange(products)) return null
  return (
    <section className="hp2-sbx" aria-labelledby="hp2-sbx-h">
      <div className="hp2-wrap">
        <div className="hp2-sbx-panel">
          <div className="hp2-sbx-copy">
            {/* The official co-brand lockup, cropped from a campaign picture on its own flat background. */}
            <span className="hp2-sbx-lockup">
              <img src="/assets/home/starbucks-pokemon-lockup.webp" alt="Starbucks and Pokémon collaboration logos" width={609} height={95} decoding="async" />
            </span>
            <div className="hp2-sbx-eyebrow">Starbucks China collaboration</div>
            <h2 id="hp2-sbx-h" aria-label="Pokemon x Starbucks">
              Pokemon <span className="hp2-sbx-x">×</span> Starbucks
            </h2>
            <p>Tumblers, mugs, tote bags, fridge magnets and lenticular cards from the Starbucks China range.</p>
            <Link to="/shop" search={{ q: STARBUCKS_SHOP_QUERY } as never} className="hp2-sbx-cta">
              Shop the collection <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ul className="hp2-sbx-photos">
            {PHOTOS.map((p) => (
              <li key={p.file}>
                <img
                  src={`/assets/home/${p.file}.webp`}
                  srcSet={`/assets/home/${p.file}-240.webp 240w, /assets/home/${p.file}.webp 480w`}
                  sizes="(max-width: 1000px) 22vw, 160px"
                  alt={p.alt}
                  width={480}
                  height={600}
                  decoding="async"
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
