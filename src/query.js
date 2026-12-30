// Everything the pages can ask of the list. It runs on the server (api/search.js), so a browser
// only ever receives the few names that match what was asked.
import { prepare, search } from './search.js'

export const PAGE = 24
export const DEEPEST = 480 // nobody scrolls further than this, and it stops the list being paged out whole
const SUGGEST = 12

const int = (v) => (Number.isInteger(v) && v >= 0 ? v : '')
const bare = ({ serial, name, m, plot, s, l, shared }) => ({ serial, name, m, plot, s, l, shared })

export function makeIndex(raw) {
  const data = prepare(raw)
  const counts = data.areas.map(() => 0)
  const byPlot = new Map()
  for (const p of data.people) {
    counts[p.s]++
    const key = `${p.s}-${p.plot}`
    byPlot.set(key, [...(byPlot.get(key) ?? []), p])
  }
  const meta = { ministries: data.ministries, areas: data.areas, cities: data.cities, counts }

  return (ask = {}) => {
    const area = int(ask.area)
    switch (ask.type) {
      case 'meta':
        return meta
      case 'taken': // which plots of an area have a name, without the names
        return { plots: [...new Set(data.people.filter((p) => p.s === area).map((p) => p.plot))] }
      case 'plot':
        return { owners: (byPlot.get(`${area}-${int(ask.plot)}`) ?? []).map(bare) }
      case 'suggest': { // names on the areas that have a map
        const q = String(ask.query ?? '').slice(0, 80)
        const on = new Set(Array.isArray(ask.areas) ? ask.areas : [])
        if (q.trim().length < 2) return { hits: [] }
        return { hits: (search(data.people, q, '', '') ?? []).filter((p) => on.has(p.s)).slice(0, SUGGEST).map(bare) }
      }
      default: {
        const city = ask.city === 0 || ask.city === 1 ? ask.city : ''
        const offset = Math.min(int(ask.offset) || 0, DEEPEST - PAGE)
        const found = search(data.people, String(ask.query ?? '').slice(0, 80), int(ask.ministry), area, city)
        if (!found) return { total: null, hits: [] }
        return { total: found.length, hits: found.slice(offset, offset + PAGE).map(bare) }
      }
    }
  }
}
