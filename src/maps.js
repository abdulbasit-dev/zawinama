// Plot maps. Coordinates in plots.json are pixels of the full-size drawing, cut into 512px tiles (levels 0-5).
export const TILE = 512
export const mapNumber = (area) => Number(area?.match(/^گرد عرق (\d)/)?.[1]) || 0
export const areaName = (n) => `گرد عرق ${n}`
// Maps 1 and 2 have published names. The others are drawings only, until their draw is announced.
export const MAPS = [
  { id: 1, name: areaName(1), named: true },
  { id: 2, name: areaName(2), named: true },
  { id: 3, name: 'دارەتوو' },
  { id: 4, name: 'خەرابەدراو' },
  { id: 5, name: 'سەیدان ٢' },
  { id: 6, name: 'دارەبەن' },
]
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

const toSegment = ([x, y], [ax, ay], [bx, by]) => {
  const dx = bx - ax, dy = by - ay
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - ax - t * dx, y - ay - t * dy)
}

// Plots that share a side: two or more corners (or edge midpoints) within a boundary line's width.
const samples = (pts) => pts.flatMap((p, i) => {
  const q = pts[(i + 1) % pts.length]
  return [0, 0.25, 0.5, 0.75].map((t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t])
})
const touching = (a, b) => samples(a).filter((p) => b.some((s, i) => toSegment(p, s, b[(i + 1) % b.length]) < 16)).length

export function neighbours(plots, plot) {
  const me = plots.get(plot)
  if (!me) return []
  const out = []
  for (const [n, p] of plots) {
    if (n === plot || Math.hypot(p.c[0] - me.c[0], p.c[1] - me.c[1]) > 320) continue
    if (touching(me.pts, p.pts) >= 3 || touching(p.pts, me.pts) >= 3) out.push(n)
  }
  return out.sort((a, b) => a - b)
}
