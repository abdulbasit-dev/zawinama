// Plot maps. Coordinates in plots.json are pixels of the full-size drawing, cut into 512px tiles (levels 0-5).
export const TILE = 512
export const areaName = (n) => `گرد عرق ${n}`
// group: 'named' once the names are loaded, 'none' while waiting for them.
export const MAPS = [
  { id: 1, name: areaName(1), group: 'named' },
  { id: 2, name: areaName(2), group: 'named' },
  { id: 4, name: 'خەرابەدراو', group: 'named' },
  { id: 6, name: 'دارەبەن', group: 'named' },
  { id: 3, name: 'دارەتوو', group: 'named' },
  { id: 5, name: 'سەیدان B', group: 'named' },
]
// The map that carries the names of this area, or 0.
export const mapNumber = (area) => MAPS.find((m) => m.group === 'named' && m.name === area)?.id ?? 0
export const isPreview = typeof window !== 'undefined' && !!window.__DATA__ // the single-file preview has no tiles
export const mapUrl = (n, plot) => `https://zawinama.basit.dev/?map=${n}${plot ? `&plot=${plot}` : ''}`
export const tileUrl = (n, z, x, y) => `/map/${n}/${z}/${x}_${y}.webp`

const cache = {}
export const loadMap = (n) =>
  (cache[n] ??= fetch(`/map/${n}/plots.json`)
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then(({ w, h, plots }) => {
      const out = new Map()
      for (const [plot, flat] of Object.entries(plots)) {
        const pts = []
        for (let i = 0; i < flat.length; i += 2) pts.push([flat[i], flat[i + 1]])
        const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0])
        out.set(Number(plot), { pts, c })
      }
      return { w, h, plots: out }
    })
    .catch((e) => { delete cache[n]; throw e }))

export function inside([x, y], pts) {
  let hit = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[j]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit
  }
  return hit
}
