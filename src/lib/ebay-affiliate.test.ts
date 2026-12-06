import { describe, expect, it } from 'vitest'
import { epnLink } from './ebay-affiliate'

describe('epnLink', () => {
  it('adds the tracking parameters and keeps what the link already had', () => {
    const out = new URL(epnLink('https://www.ebay.com/itm/407356767919?hash=item5ed85afeaf', 'pt-listing'))
    expect(out.pathname).toBe('/itm/407356767919')
    expect(out.searchParams.get('hash')).toBe('item5ed85afeaf')
    expect(Object.fromEntries(out.searchParams)).toMatchObject({
      mkevt: '1', mkcid: '1', mkrid: '711-53200-19255-0', campid: '5339273012', toolid: '10001', customid: 'pt-listing',
    })
  })
  it('works on search and profile links and does not double up', () => {
    const once = epnLink('https://www.ebay.com/sch/i.html?_nkw=ponyta+gem&LH_BIN=1', 'pt-search')
    expect(epnLink(once, 'pt-search')).toBe(once)
    expect(epnLink('https://www.ebay.com/usr/xilanstock')).toContain('campid=5339273012')
  })
  it('leaves other sites and broken links alone', () => {
    expect(epnLink('https://example.com/itm/1')).toBe('https://example.com/itm/1')
    expect(epnLink('not a url')).toBe('not a url')
  })
})
