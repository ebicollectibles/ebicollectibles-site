import { createFileRoute, Link } from '@tanstack/react-router'
import { BlogEmailSignup } from '~/components/blog/BlogEmailSignup'
import { BlogPostLayout } from '~/components/blog/BlogPostLayout'
import { Zh, zh } from '~/components/blog/Zh'
import { DOJO_AS_OF, DojoJsonLd, DojoRunningTable, dojoPostHead, type DojoFaq } from '~/components/blog/dojo/DojoPromoPost'
import { BLOG_POSTS } from '~/data/blog-posts'
import {
  DOJO_OPENINGS_2026,
  DOJO_OPENINGS_CARRIED_INTO_2026,
  DOJOS_ANNOUNCED_NO_PROMO,
  dojoCardThumb,
  dojoDate,
  dojoShortDate,
  type DojoRegion,
} from '~/data/dojo-openings-2026'
import { getBlogPostStatus } from '~/server/blog-status'

const post = BLOG_POSTS.find((p) => p.slug === 'pokemon-china-card-dojo-openings-2026')!

// Sources (research only, never named in the post): Pokémon China's opening page for each dojo on pokemon.cn
// (tcg/campaign/<id>.html, ids in src/data/dojo-openings-2026.ts), checked 2026-12-17; upcoming dojo lists
// pokemon.cn/tcg/campaign/22188.html (2026-05-31, summer dojos incl. Nanjing) and 24665.html (2026-11-08);
// dojo event promos pokemon.cn/tcg/event/21675, 23275, 23393, 23993, 24391, 24711, 24622 and 24951.html.
// Card names, numbers and illustrators are the text printed on the official card images.
// Left out as unconfirmed (no official page): a Hangzhou Binjiang opening with Lotad, a Guangzhou anniversary
// Lilligant card. No prices: the qualifying spend is left out on purpose.

const CARDS = DOJO_OPENINGS_2026.filter((d) => d.kind === 'card')
const GIFTS = DOJO_OPENINGS_2026.filter((d) => d.kind === 'gift')
const NEW_OPENINGS = DOJO_OPENINGS_2026.filter((d) => !d.reopening)

const REGIONS: { key: DojoRegion; label: string }[] = [
  { key: 'North', label: 'North and Northeast China' },
  { key: 'East', label: 'East China' },
  { key: 'Central', label: 'Central China' },
  { key: 'South', label: 'South China (Guangdong)' },
  { key: 'Southwest', label: 'Southwest China' },
  { key: 'Northwest', label: 'Northwest China' },
]

const EVENT_PROMOS = [
  { card: 'Charizard ex (Special Illustration Rare)', zh: '喷火龙ex', number: '353/SV-P', event: 'Victory Friday, season 2', how: 'Winner of each event', when: 'Fridays, Apr 24 to Jul 24' },
  { card: 'Pikachu', zh: '皮卡丘', number: '001/M-P', event: '2026 Worlds celebration events', how: 'Winner of each event, plus a draw among the other players', when: 'Aug 7 to Sep 6' },
  { card: 'Gengar ex (Special Illustration Rare)', zh: '耿鬼ex', number: '421/SV-P', event: 'Victory Friday, season 3', how: 'Winner of each event', when: 'Fridays, Aug 21 to Nov 20' },
  { card: 'Victini', zh: '比克提尼', number: '034/30th-P', event: 'Day and Night Celebration, day mission', how: 'Play 10 daytime dojo events across October and November', when: 'Oct to Nov' },
  { card: 'Zeraora', zh: '捷拉奥拉', number: '035/30th-P', event: 'Day and Night Celebration, night mission', how: 'Play 10 evening dojo events across October and November', when: 'Oct to Nov' },
  { card: 'Gastly', zh: '鬼斯', number: '420/SV-P', event: 'Gastly Mystery Night', how: 'Winner of each event, plus a draw among the other players', when: 'Oct 26 to Nov 25' },
  { card: 'Lucario', zh: '路卡利欧', number: '040/30th-P', event: 'Lucario mission', how: 'Win a game with a Lucario or Fighting Energy deck at a qualifying event', when: 'Nov 13 to Nov 27' },
  { card: 'Victini (Special Illustration Rare)', zh: '比克提尼', number: '496/SV-P', event: '2026 Gym Star selection events', how: 'Winner of each selection event', when: 'Nov 14 to Nov 22' },
  { card: '庆祝开场乐', zh: '庆祝开场乐', number: '498/SV-P', event: '2026 play reward', how: 'Play qualifying events in 6 different months of 2026', when: 'Claim Jan 5 to Mar 31, 2027' },
]

const FAQ: DojoFaq[] = [
  {
    q: 'How many Pokémon card dojos opened in China in 2026?',
    a: 'Pokémon China opened 29 new official card dojos in 2026, counting Nantong (December 18), Xiamen and Guangzhou Liwan (December 19) and Beijing Dongzhimen (December 31), and reopened its Shanghai Zhongshan Park dojo after a refit in January.',
  },
  {
    q: 'What promo card does each dojo give?',
    a: 'Each opening has its own card. The 2026 cards run from Cramorant 170/SV-P (Shanghai Zhongshan Park) to Cottonee 497/SV-P (Nantong), and include Articuno 433/SV-P (Harbin), Togekiss 367/SV-P (Nanjing), Volcarona 425/SV-P (Chongqing Chaotianmen), Uxie 244/SV-P (Ningbo) and Spinda 243/SV-P (Chengdu). The full list is in the table above.',
  },
  {
    q: 'How do you get a Pokémon China dojo promo card?',
    a: 'During the opening event, make a single qualifying purchase at that dojo, scan the event QR code, and show the paper receipt from the same day to the staff. They hand you the card on the spot. It is one per person, while stocks last.',
  },
  {
    q: 'How many of each dojo promo card are made?',
    a: 'Every 2026 opening card was made in a run of 30,000. The gifts differ: Wenzhou made 15,000 bookmarks and Xiamen 12,000 keyrings.',
  },
  {
    q: 'Does every new dojo give a promo card?',
    a: 'No. In 2026, Xi’an ran a stamp rally for opening sticky notes and a damage counter box, Wenzhou gave a wooden bookmark, and Xiamen gives a Brionne acrylic keyring.',
  },
  {
    q: 'Which dojo promos can I still get?',
    a: 'As of December 30, 2026: Blitzle in Shenzhen Futian (to January 7, 2027), Mienfoo in Foshan (to January 13), Palafin in Zhuhai and Magmar in Nanchang (to February 4), Cottonee in Nantong (to February 17), Steenee in Guangzhou Liwan and the Brionne keyring in Xiamen (to February 18), and the Bastiodon phone stand in Beijing Dongzhimen (December 31 to February 28).',
  },
  {
    q: 'Which Pokémon card dojos are opening next?',
    a: 'Pokémon China has listed a Wuxi dojo, a Changsha dojo named after Darmanitan and a Guangzhou dojo named after Lurantis, with no opening dates or promos announced yet. The Beijing dojo from the same list, named after Bastiodon, opens in Dongzhimen on December 31, 2026.',
  },
  {
    q: 'Why are some dojos named after a Pokémon?',
    a: 'In cities with more than one dojo, Pokémon China adds a Pokémon to each dojo’s name, such as 深圳 福田（斑斑马）, the Shenzhen Futian Blitzle dojo. Every dojo named after a Pokémon in 2026 gave out something with that Pokémon on it when it opened: its card, or for Beijing Dongzhimen, a Bastiodon phone stand.',
  },
  {
    q: 'What is a Pokémon official card dojo?',
    a: 'A Pokémon card store run by Pokémon China (宝可梦官方卡牌道馆), often called a gym in English. Dojos sell Simplified Chinese Pokémon cards, run organised play, Gym Star selection events and beginner classes, and give out promo cards at their openings and events.',
  },
  {
    q: 'Can I get dojo promo cards from outside China?',
    a: 'Pokémon China only hands them out in person at the dojo. From outside China, the options are a friend or a shopping agent who visits during the opening event, or the secondhand market.',
  },
]

export const Route = createFileRoute('/blog/pokemon-china-card-dojo-openings-2026')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => dojoPostHead(post, loaderData),
  component: DojoOpenings2026Post,
})

const TOC = [
  { id: 'what-is-a-dojo', label: 'What is a Pokémon card dojo?' },
  { id: 'every-opening', label: 'Every 2026 opening and its promo' },
  { id: 'the-cards', label: 'All 26 opening cards' },
  { id: 'how-to-get', label: 'How the promo cards are handed out' },
  { id: 'running-now', label: 'Still running now' },
  { id: 'named-dojos', label: 'Dojos named after a Pokémon' },
  { id: 'gifts', label: 'Dojos with a gift instead of a card' },
  { id: 'by-region', label: 'Every 2026 dojo by region' },
  { id: 'coming-next', label: 'Dojos coming next' },
  { id: 'event-promos', label: 'Promos from dojo events in 2026' },
  { id: 'outside-china', label: 'Getting them from outside China' },
  { id: 'faq', label: 'FAQ' },
]

function GiftCell({ d }: { d: (typeof DOJO_OPENINGS_2026)[number] }) {
  const label = (
    <>
      {d.item}
      {d.number ? ` ${d.number}` : ''}
    </>
  )
  return (
    <>
      {d.post ? <Link to={`/blog/${d.post}` as never}>{label}</Link> : label}
      <br />
      <Zh>{d.itemZh}</Zh>
    </>
  )
}

function DojoOpenings2026Post() {
  const status = Route.useLoaderData()
  return (
    <>
      <DojoJsonLd post={post} faq={FAQ} liveAt={status.liveAt} />
      <BlogPostLayout
        updated={status.liveAt}
        wide
        post={post}
        lede="Articuno in Harbin, Togekiss in Nanjing, Volcarona in Chongqing, Spinda in Chengdu: every Pokémon card dojo that Pokémon China opened in 2026 came with a promo card of its own. Here is each opening, its card and number, how the cards were handed out, which ones you can still get, and the dojos coming next."
        cta={{
          heading: 'Collecting Chinese Pokémon cards?',
          body: 'Dojo promo cards are handed out in person at each dojo. See what is coming next, or browse the Simplified Chinese Pokémon products we stock.',
          links: [
            { to: '/new-and-upcoming', label: 'New and upcoming' },
            { to: '/shop', search: { category: 'Chinese Pokémon Products' }, label: 'All Chinese products', variant: 'ghost' },
          ],
        }}
      >
        <aside className="fact-box" aria-label="Pokémon China card dojo openings 2026 key facts">
          <img src={dojoCardThumb('articuno')} alt="The Articuno 433/SV-P promo card from the Harbin dojo" loading="lazy" width={300} height={419} />
          <div>
            <p className="fact-box-title">Key facts</p>
            <dl>
              <dt>New dojos in 2026</dt>
              <dd>{NEW_OPENINGS.length}, four of them opening from December 18 to 31</dd>
              <dt>Reopened</dt>
              <dd>Shanghai Zhongshan Park (Cramorant), January 25</dd>
              <dt>Opening promo cards</dt>
              <dd>{CARDS.length}, from Cramorant 170/SV-P to Cottonee 497/SV-P</dd>
              <dt>Copies of each card</dt>
              <dd>30,000</dd>
              <dt>Gifts instead of a card</dt>
              <dd>Xi’an, Wenzhou, Xiamen</dd>
              <dt>How to get one</dt>
              <dd>A qualifying single purchase at the dojo on the day, one per person</dd>
              <dt>Still running</dt>
              <dd>Blitzle, Mienfoo, Palafin, Magmar, Cottonee, Steenee and the Xiamen keyring</dd>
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

        <h2 id="what-is-a-dojo">What is a Pokémon card dojo?</h2>
        <p>
          Pokémon makes official Pokémon cards in Simplified Chinese for mainland China, and has done since 2022. Pokémon China
          also runs its own card stores there, which it calls official card dojos (<Zh>宝可梦官方卡牌道馆</Zh>). In English they are
          often called gyms. A dojo sells Simplified Chinese cards and products, runs organised play, Gym Star selection events and
          beginner classes, and has a free drawing corner where visitors design their own card.
        </p>
        <p>
          Every new dojo opens with an event that runs for about two months, and most of those events come with a promo card made
          for that dojo alone. Pokémon China opened {NEW_OPENINGS.length} new dojos in 2026, from Beijing and Harbin in the north to
          Zhuhai in the south, and gave out {CARDS.length} different opening cards.
        </p>

        <h2 id="every-opening">Every 2026 opening and its promo</h2>
        <p>
          The table lists every dojo whose opening event began in 2026, in date order, with the card or gift Pokémon China gave out
          and the illustrator printed on each card. Every card was made in a run of 30,000. Click a card with a link for our post
          about that opening.
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-openings" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-openings" className="sr-only">
              Every Pokémon China official card dojo opening of 2026 and its opening gift
            </caption>
            <thead>
              <tr>
                <th scope="col">Opened</th>
                <th scope="col">Dojo</th>
                <th scope="col">Promo card or gift</th>
                <th scope="col">Illustrator</th>
                <th scope="col">Event ends</th>
              </tr>
            </thead>
            <tbody>
              {DOJO_OPENINGS_2026.map((d) => (
                <tr key={d.key}>
                  <td>{dojoShortDate(d.from)}</td>
                  <th scope="row">
                    {d.dojo}
                    {d.reopening ? ' (reopening)' : ''}
                    <br />
                    <small>{d.province}</small>
                  </th>
                  <td>
                    <GiftCell d={d} />
                  </td>
                  <td>{d.illustrator ?? ''}</td>
                  <td>{dojoShortDate(d.until, true)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">
          Three opening events that began in December 2025 also ran into 2026: Shenzhen Longhua (Charjabug 169/SV-P, to January 4),
          Changsha (Scovillain 122/SV-P) and Shenyang (Eiscue 121/SV-P), both to February 19.
        </p>

        <h2 id="the-cards">All 26 opening cards</h2>
        <p>
          These are Pokémon China’s official images of every 2026 opening card, in date order. Each one is printed PROMO with an
          SV-P number.
        </p>
        <ul className="card-grid cols-4">
          {CARDS.map((d) => (
            <li key={d.key}>
              <figure>
                <img
                  src={dojoCardThumb(d.key)}
                  alt={`The ${d.item} ${d.number} promo card from the ${d.dojo} dojo, official image`}
                  loading="lazy"
                  width={300}
                  height={419}
                  style={{ background: 'transparent', boxShadow: 'none' }}
                />
                <figcaption>
                  <strong>
                    {d.item} {d.number}
                  </strong>
                  {d.dojo}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p>
          Want to hear when the next dojo opens? <a href="#release-alerts">Get email alerts for new releases</a>.
        </p>

        <h2 id="how-to-get">How the promo cards are handed out</h2>
        <p>Every 2026 opening card page from Pokémon China uses the same rule:</p>
        <ol>
          <li>
            Make a single purchase at the dojo that meets the opening event’s spending threshold. Pokémon China calls it{' '}
            <Zh>单次消费</Zh>, one purchase in one go.
          </li>
          <li>Scan the event QR code in the dojo.</li>
          <li>
            Show the paper receipt from that day to the staff. Only a receipt from the same day counts (<Zh>仅当日消费凭证有效</Zh>).
          </li>
          <li>Staff check it off and hand you the card on the spot.</li>
        </ol>
        <p>
          The card is never sold. It is one per person, and since the summer openings Pokémon China has added a warning that anyone
          who claims twice may be barred from its future card events. There are 30,000 cards per opening, handed out while stocks
          last, so an event can end before its last day if they run out.
        </p>

        <h2 id="running-now">Still running now</h2>
        <p>
          As of {dojoDate(DOJO_AS_OF)}, these opening gifts are still being handed out or about to start. Four of them are in
          Guangdong, and from December 19 to January 7 all four overlap.
        </p>
        <DojoRunningTable caption={`Pokémon China dojo opening gifts running as of ${dojoDate(DOJO_AS_OF)}`} />

        <h2 id="named-dojos">Dojos named after a Pokémon</h2>
        <p>
          When a city has more than one dojo, Pokémon China adds a Pokémon to each one’s name, such as <Zh>北京 中关村（幼基拉斯）</Zh>,
          the Beijing Zhongguancun Larvitar dojo. Every dojo named after a Pokémon that opened in 2026 gave out that Pokémon, almost always on its card:
        </p>
        <ul>
          {DOJO_OPENINGS_2026.filter((d) => d.dojo.includes('(')).map((d) => (
            <li key={d.key}>
              {d.dojo}: <GiftCellInline d={d} />
            </li>
          ))}
        </ul>
        <p>
          Chengdu’s dojo in Wuhou district carries Spinda’s name in Pokémon China’s store list, and its opening card was Spinda
          243/SV-P. Spinda has since had a plush series of its own, covered in our post on{' '}
          <Link to="/blog/spinda-mass-outbreak-release-news">Spinda Mass Outbreak</Link>, which is sold at the dojos too.
        </p>

        <h2 id="gifts">Dojos with a gift instead of a card</h2>
        <p>Four 2026 openings gave something other than a promo card:</p>
        <ul>
          {GIFTS.map((d) => (
            <li key={d.key}>
              <strong>{d.dojo}</strong> ({dojoShortDate(d.from)} to {dojoShortDate(d.until, true)}):{' '}
              {d.post ? <Link to={`/blog/${d.post}` as never}>{d.item}</Link> : d.item} (<Zh>{d.itemZh}</Zh>), {d.quantity}.
            </li>
          ))}
        </ul>
        <p>
          Xi’an’s stamp rally gave stamps for a qualifying purchase, for playing or learning at the dojo, and for sharing a drawing
          from the dojo’s drawing corner. Two stamps earned the sticky notes and seven the damage counter box.
        </p>

        <h2 id="by-region">Every 2026 dojo by region</h2>
        <p>Here is where the 2026 dojos are, grouped by region, with each one’s opening gift.</p>
        {REGIONS.map((r) => {
          const list = DOJO_OPENINGS_2026.filter((d) => d.region === r.key)
          return (
            <div key={r.key}>
              <h3>{r.label}</h3>
              <ul>
                {list.map((d) => (
                  <li key={d.key}>
                    <strong>
                      {d.city}, {d.province}
                    </strong>
                    : {d.dojo} dojo, <GiftCellInline d={d} />
                  </li>
                ))}
              </ul>
            </div>
          )
        })}

        <h2 id="coming-next">Dojos coming next</h2>
        <p>
          In November 2026 Pokémon China listed nine dojos it was preparing. Five of them have since announced their openings
          (Nanchang, Zhuhai, Nantong, Xiamen and Guangzhou Liwan). The other four have no opening date or promo yet:
        </p>
        <ul>
          {DOJOS_ANNOUNCED_NO_PROMO.map((d) => (
            <li key={d.dojo}>
              {d.dojo} (<Zh>{d.zh}</Zh>)
            </li>
          ))}
        </ul>
        <p>Pokémon China says the order of that list is not the order the dojos will open in.</p>

        <h2 id="event-promos">Promos from dojo events in 2026</h2>
        <p>
          Opening cards are not the only dojo promos. Pokémon China also gives cards at organised play events, which run at the
          official dojos and at participating stores. These were the 2026 ones:
        </p>
        <div className="table-scroll" role="group" aria-labelledby="tbl-events" tabIndex={0}>
          <table className="data-table">
            <caption id="tbl-events" className="sr-only">
              Pokémon China dojo event promo cards of 2026
            </caption>
            <thead>
              <tr>
                <th scope="col">Card</th>
                <th scope="col">Number</th>
                <th scope="col">Event</th>
                <th scope="col">How it was given</th>
                <th scope="col">When</th>
              </tr>
            </thead>
            <tbody>
              {EVENT_PROMOS.map((e) => (
                <tr key={e.number}>
                  <th scope="row">
                    {e.card === e.zh ? <Zh>{e.zh}</Zh> : e.card}
                    {e.card === e.zh ? null : (
                      <>
                        <br />
                        <Zh>{e.zh}</Zh>
                      </>
                    )}
                  </th>
                  <td>{e.number}</td>
                  <td>{e.event}</td>
                  <td>{e.how}</td>
                  <td>{e.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">
          The Day and Night Celebration made 75,000 each of Victini and Zeraora. The mission cards are claimed with a voucher in
          Pokémon China’s card app.
        </p>

        <h2 id="outside-china">Getting them from outside China</h2>
        <p>
          Dojo opening cards are only handed out in person, at the dojo, during its opening event. Pokémon China has not offered them
          any other way. From outside China, the options are a friend or a shopping agent who visits a dojo during its event, or the
          secondhand market once collectors start to trade them.
        </p>
        <p>
          If you buy one secondhand, check the number against the table above: every 2026 opening card has its own SV-P number, and
          the illustrator printed on the card should match too.
        </p>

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
          The dojo promos are some of the most local Pokémon cards being made right now: one Pokémon, one dojo, one city, and only
          in person. The named dojos make the best sets, since the card matches the name on the door, and Articuno, Volcarona and
          Togekiss are the big Pokémon of the year’s run. With Blitzle, Mienfoo, Palafin and Steenee overlapping in Guangdong this
          winter, a trip around the Pearl River Delta can pick up four in a few weeks.
        </p>

        <h2 id="release-alerts">New release alerts</h2>
        <BlogEmailSignup
          heading="Get email alerts for new releases"
          body="Leave your email and we will let you know about new Pokémon China releases and dojo promos like these."
          source={`blog-${post.slug}`}
          doneText="You're on the list."
        />
      </BlogPostLayout>
    </>
  )
}

function GiftCellInline({ d }: { d: (typeof DOJO_OPENINGS_2026)[number] }) {
  const label = `${d.item}${d.number ? ` ${d.number}` : ''}`
  return d.post ? <Link to={`/blog/${d.post}` as never}>{label}</Link> : <>{label}</>
}
