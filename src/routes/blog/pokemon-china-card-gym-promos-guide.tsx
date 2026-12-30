import { createFileRoute, Link } from '@tanstack/react-router'
import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { Zh, zh } from '~/components/blog/Zh'
import { DojoJsonLd, dojoPostHead, type DojoFaq } from '~/components/blog/dojo/DojoPromoPost'
import { BLOG_POSTS } from '~/data/blog-posts'
import { CHINA_GYMS, gymLabel, gymsByCity, type ChinaGym } from '~/data/china-gyms'
import { SITE_URL } from '~/lib/gem-sets/constants'
import { getBlogPostStatus } from '~/server/blog-status'

const post = BLOG_POSTS.find((p) => p.slug === 'pokemon-china-card-gym-promos-guide')!

// The written companion to the interactive map at /china-pokemon-card-gyms: both read the same list,
// src/data/china-gyms.ts. Sources (research only, never named in the post): each gym's opening page on
// Pokémon China's site and its store list, checked 2026-12-30. The qualifying spend is left out on purpose.

const MAP_PATH = '/china-pokemon-card-gyms'
const TOTAL = CHINA_GYMS.length
const WITH_CARD = CHINA_GYMS.filter((g) => g.promoNumber)
const WITH_GIFT = CHINA_GYMS.filter((g) => !g.promoNumber)
const CITIES = gymsByCity()
const MULTI = CITIES.filter((c) => c.gyms.length > 1).sort((a, b) => b.gyms.length - a.gyms.length)
const FIRST = CHINA_GYMS[0]

// Official card images already on the site, by the Pokémon on the card.
const CARD_IMAGES = new Set(['articuno', 'beldum', 'blitzle', 'bronzong', 'chatot', 'cottonee', 'cramorant', 'klang', 'larvitar', 'magmar', 'mawile', 'mienfoo', 'nosepass', 'palafin', 'poliwhirl', 'shellder', 'slakoth', 'solrock', 'spinda', 'spritzee', 'staryu', 'steenee', 'surskit', 'togekiss', 'uxie', 'volcarona'])
const cardImage = (g: ChinaGym) => `${SITE_URL}/assets/blog/pokemon-china-card-dojo-openings-2026-${g.mascot.toLowerCase()}-v1.webp`
const PICTURED = WITH_CARD.filter((g) => CARD_IMAGES.has(g.mascot.toLowerCase()))

const AREAS: { label: string; provinces: string[] }[] = [
  { label: 'East', provinces: ['Shanghai', 'Jiangsu', 'Zhejiang', 'Anhui', 'Fujian', 'Jiangxi', 'Shandong'] },
  { label: 'South and Central', provinces: ['Guangdong', 'Hunan', 'Hubei'] },
  { label: 'North', provinces: ['Beijing', 'Tianjin'] },
  { label: 'Southwest', provinces: ['Sichuan', 'Chongqing'] },
  { label: 'Northeast', provinces: ['Liaoning', 'Heilongjiang'] },
  { label: 'Northwest', provinces: ['Shaanxi'] },
]

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
function longDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${MONTHS[m - 1]} ${d}, ${y}`
}
function shortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${MONTHS[m - 1].slice(0, 3)} ${d}, ${y}`
}
const card = (id: string) => {
  const g = CHINA_GYMS.find((x) => x.id === id)!
  return `${g.mascot} ${g.promoNumber}`
}

const FAQ: DojoFaq[] = [
  {
    q: 'What is a Pokémon China gym promo card?',
    a: `A promo card that one official Pokémon card gym in mainland China gives out around its opening. It shows the gym's mascot Pokémon, carries an SV-P promo number, and is handed out in person at that gym only. ${WITH_CARD.length} of the ${TOTAL} gyms have one.`,
  },
  {
    q: 'How many official Pokémon card gyms are there in China?',
    a: `${TOTAL}, in ${CITIES.length} cities. The first opened in Shanghai on ${longDate(FIRST.opened)}, and most of the rest opened in 2026.`,
  },
  {
    q: 'Which gym gave out which card?',
    a: `Each gym has its own. For example: ${card('beijing-xihongmen')} in Beijing Xihongmen, ${card('harbin')} in Harbin, ${card('nanjing')} in Nanjing, ${card('chongqing-chaotianmen')} in Chongqing Chaotianmen and ${card('beijing-zhongguancun')} in Beijing Zhongguancun. The table above lists every gym.`,
  },
  {
    q: 'How do you get a gym promo card?',
    a: 'During the gym’s opening event, make a single qualifying purchase at that gym, scan the event QR code, and show the paper receipt from the same day to the staff. They hand you the card on the spot. It is one per person, while stocks last.',
  },
  {
    q: 'Does every gym have a promo card?',
    a: `No. ${WITH_GIFT.length} gyms marked their opening with a gift: ${WITH_GIFT.map((g) => `${gymLabel(g).replace(' · ', ' ')} (${g.otherGifts.join(', ').toLowerCase()})`).join(', ')}.`,
  },
  {
    q: 'Why are some gyms named after a Pokémon?',
    a: 'Every gym has a mascot Pokémon on its logo beside Pikachu. In a city with more than one gym, Pokémon China adds the mascot to the gym’s name to tell them apart, such as 北京 西红门（大岩蛇）, the Beijing Xihongmen Onix gym.',
  },
  {
    q: 'Can I get gym promo cards from outside China?',
    a: 'Pokémon China only hands them out in person at the gym. From outside China, the options are a friend or a shopping agent who visits during the opening event, or the secondhand market.',
  },
  {
    q: 'Where can I see all the gyms on a map?',
    a: 'Our interactive China card gym map shows every gym, with its mascot, opening date, promo card and address, and a timeline of the openings in order.',
  },
]

export const Route = createFileRoute('/blog/pokemon-china-card-gym-promos-guide')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => dojoPostHead(post, loaderData),
  component: GymPromosGuidePost,
})

const TOC = [
  { id: 'what-is-a-gym', label: 'What is a Pokémon card gym?' },
  { id: 'map', label: 'See every gym on the map' },
  { id: 'every-gym', label: 'Every gym and its promo card' },
  { id: 'the-cards', label: 'What the cards look like' },
  { id: 'how-to-get', label: 'How the promo cards are handed out' },
  { id: 'by-region', label: 'Gyms by part of China' },
  { id: 'named-gyms', label: 'Cities with more than one gym' },
  { id: 'gifts', label: 'Gyms with a gift, not a card' },
  { id: 'outside-china', label: 'Getting them from outside China' },
  { id: 'faq', label: 'FAQ' },
]

function GymPromosGuidePost() {
  const status = Route.useLoaderData()
  return (
    <>
      <DojoJsonLd post={post} faq={FAQ} liveAt={status.liveAt} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        lede={`Onix in Beijing, Articuno in Harbin, Togekiss in Nanjing, Volcarona in Chongqing: almost every official Pokémon card gym in China has a promo card of its own, given out only at that gym. Here is every gym, its mascot Pokémon, when it opened and the card it gave out, with a map of all ${TOTAL}.`}
        cta={{
          heading: 'Collecting Chinese Pokémon cards?',
          body: 'Gym promo cards are handed out in person at each gym. Explore the gyms on the map, or browse the Simplified Chinese Pokémon products we stock.',
          links: [
            { to: MAP_PATH, label: 'Open the gym map' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Chinese products', variant: 'ghost' },
          ],
        }}
      >
        <aside className="fact-box" aria-label="Pokémon China card gym promos key facts">
          <img src={`${SITE_URL}/assets/blog/pokemon-china-card-dojo-openings-2026-articuno-v1.webp`} alt="The Articuno 433/SV-P promo card from the Harbin gym" loading="lazy" width={300} height={419} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>Official card gyms</dt>
              <dd>
                {TOTAL}, in {CITIES.length} cities
              </dd>
              <dt>First gym</dt>
              <dd>
                {gymLabel(FIRST).replace(' · ', ' ')}, {longDate(FIRST.opened)}
              </dd>
              <dt>Gyms with a promo card</dt>
              <dd>{WITH_CARD.length}</dd>
              <dt>Gyms with a gift</dt>
              <dd>{WITH_GIFT.length}</dd>
              <dt>Card numbers</dt>
              <dd>SV-P promos, printed in Simplified Chinese</dd>
              <dt>How to get one</dt>
              <dd>A qualifying single purchase at the gym during its opening event, one per person</dd>
              <dt>Most gyms in one city</dt>
              <dd>
                {MULTI[0].city}, {MULTI[0].gyms.length}
              </dd>
            </dl>
          </div>
        </aside>

        <nav className="toc" aria-label="In this guide">
          <p className="toc-title">In this guide</p>
          <ol>
            {TOC.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`}>{t.label}</a>
              </li>
            ))}
          </ol>
        </nav>

        <h2 id="what-is-a-gym">What is a Pokémon card gym?</h2>
        <p>
          Pokémon makes official Pokémon cards in Simplified Chinese for mainland China, and has done since 2022. Pokémon China also runs its own card stores there, the official card gyms (<Zh>宝可梦官方卡牌道馆</Zh>). A gym sells
          Simplified Chinese cards and Pokémon merchandise, and it is a place to play: beginner classes, casual battles and gym tournaments.
        </p>
        <p>
          Every gym has a mascot Pokémon that shares its logo with Pikachu. When a gym opens, it usually gives out a promo card of that mascot for a limited time. The first gym opened in {FIRST.city} on {longDate(FIRST.opened)}. There are now{' '}
          {TOTAL}, from Harbin in the north to Zhuhai in the south.
        </p>

        <h2 id="map">See every gym on the map</h2>
        <p>
          We built an interactive map of all {TOTAL} gyms. Pick a marker to see a gym’s mascot, opening date, promo card and address, filter by part of China, or press play on the timeline to watch the gyms open one by one.
        </p>
        <p>
          <Link to={MAP_PATH}>Open the China card gym map</Link>
        </p>

        <h2 id="every-gym">Every gym and its promo card</h2>
        <p>
          The table lists every gym in the order it opened, with its mascot and the promo card or gift from its opening. Card numbers are the SV-P numbers printed on the cards.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-gyms" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-gyms" className="sr-only">
              Every official Pokémon card gym in mainland China, its mascot and its opening promo card or gift
            </caption>
            <thead>
              <tr>
                <th scope="col">No.</th>
                <th scope="col">Gym</th>
                <th scope="col">Opened</th>
                <th scope="col">Mascot</th>
                <th scope="col">Promo card or gift</th>
              </tr>
            </thead>
            <tbody>
              {CHINA_GYMS.map((g) => (
                <tr key={g.id}>
                  <td>{g.order}</td>
                  <th scope="row">
                    {gymLabel(g).replace(' · ', ' ')}
                    <br />
                    <small>{g.province}</small>
                  </th>
                  <td>{shortDate(g.opened)}</td>
                  <td>
                    {g.mascot}
                    <br />
                    <Zh>{g.mascotZh}</Zh>
                  </td>
                  <td>{g.promoNumber ? `${g.mascot} ${g.promoNumber}` : g.otherGifts.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {CHINA_GYMS.filter((g) => g.note).map((g) => (
          <p className="table-note" key={g.id}>
            {gymLabel(g).replace(' · ', ' ')}: {g.note}
          </p>
        ))}

        <h2 id="the-cards">What the cards look like</h2>
        <p>
          A gym promo is a regular Pokémon card of the gym’s mascot with two changes: the gym’s logo is stamped on the artwork, and the card carries a PROMO mark with an SV-P number. These are Pokémon China’s official images of {PICTURED.length}{' '}
          of them.
        </p>
        <ul className="card-grid cols-4">
          {PICTURED.map((g) => (
            <li key={g.id}>
              <figure>
                <img
                  src={cardImage(g)}
                  alt={`The ${g.mascot} ${g.promoNumber} promo card from the ${gymLabel(g).replace(' · ', ' ')} gym, official image`}
                  loading="lazy"
                  width={300}
                  height={419}
                  style={{ background: 'transparent', boxShadow: 'none' }}
                />
                <figcaption>
                  <strong>
                    {g.mascot} {g.promoNumber}
                  </strong>
                  {gymLabel(g).replace(' · ', ' ')}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p>
          Want to hear when the next gym opens? <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>

        <h2 id="how-to-get">How the promo cards are handed out</h2>
        <p>Pokémon China uses the same rule at each opening:</p>
        <ol>
          <li>
            Make a single purchase at the gym that meets the opening event’s spending threshold. Pokémon China calls it <Zh>单次消费</Zh>, one purchase in one go.
          </li>
          <li>Scan the event QR code in the gym.</li>
          <li>Show the paper receipt from that day to the staff. Only a receipt from the same day counts.</li>
          <li>Staff check it off and hand you the card on the spot.</li>
        </ol>
        <p>
          The card is never sold. It is one per person, and each opening has a fixed number of cards, handed out while stocks last. That makes every gym promo local in a way few Pokémon cards are: one Pokémon, one gym, one city, and only in
          person.
        </p>

        <h2 id="by-region">Gyms by part of China</h2>
        <p>Most gyms are in the east and the south, where the big coastal cities are.</p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-regions" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-regions" className="sr-only">
              Official Pokémon card gyms by part of China
            </caption>
            <thead>
              <tr>
                <th scope="col">Part of China</th>
                <th scope="col">Gyms</th>
                <th scope="col">Where</th>
              </tr>
            </thead>
            <tbody>
              {AREAS.map((a) => {
                const gyms = CHINA_GYMS.filter((g) => a.provinces.includes(g.province))
                const cities = gymsByCity(gyms)
                return (
                  <tr key={a.label}>
                    <th scope="row">{a.label}</th>
                    <td>{gyms.length}</td>
                    <td>{cities.map((c) => (c.gyms.length > 1 ? `${c.city} (${c.gyms.length})` : c.city)).join(', ')}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <h2 id="named-gyms">Cities with more than one gym</h2>
        <p>
          {MULTI.length} cities have more than one gym. There, Pokémon China adds each gym’s mascot to its name, so the card and the name on the door match.
        </p>
        <ul>
          {MULTI.map((c) => (
            <li key={c.city}>
              <strong>{c.city}:</strong> {c.gyms.map((g) => `${g.area} (${g.mascot})`).join(', ')}
            </li>
          ))}
        </ul>

        <h2 id="gifts">Gyms with a gift, not a card</h2>
        <p>
          {WITH_GIFT.length} gyms opened with a gift in place of a promo card:
        </p>
        <ul>
          {WITH_GIFT.map((g) => (
            <li key={g.id}>
              <strong>{gymLabel(g).replace(' · ', ' ')}</strong> ({g.mascot}), opened {longDate(g.opened)}: {g.otherGifts.join(', ').toLowerCase()}
            </li>
          ))}
        </ul>

        <h2 id="outside-china">Getting them from outside China</h2>
        <p>
          Gym promo cards are only handed out in person, at the gym, during its opening event. Pokémon China has not offered them any other way. From outside China, the options are a friend or a shopping agent who visits a gym during its
          event, or the secondhand market.
        </p>
        <p>If you buy one secondhand, check the SV-P number against the table above. Each gym’s card has its own number, and the gym’s logo should be stamped on the artwork.</p>

        <h2 id="faq">FAQ</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{zh(f.a)}</p>
            </details>
          ))}
        </div>

        <h2 id="our-take">Our take</h2>
        <p>
          Gym promos turn a map into a checklist. Each card points at one place, so a full set is a tour of China’s big cities, and the cities with several gyms make neat small sets of their own: four in Beijing, three each in Shanghai,
          Guangzhou, Shenzhen, Hangzhou and Wuhan. Onix, Articuno, Togekiss, Volcarona and Larvitar are the names most collectors start with.
        </p>

        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases and gym promos like these."
          source={`blog-${post.slug}`}
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}
