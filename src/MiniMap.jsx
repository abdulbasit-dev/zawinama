import { useEffect, useState } from 'react'
import { TILE, loadMap, tileUrl } from './maps.js'

// A cut-out of the official drawing around one plot.
export default function MiniMap({ map, plot, href }) {
  const [spot, setSpot] = useState(null)
  useEffect(() => { loadMap(map).then((m) => setSpot(m.plots.get(plot) ?? null)).catch(() => setSpot(null)) }, [map, plot])

  const W = 560, H = 230
  const x = spot ? spot.c[0] - W / 2 : 0, y = spot ? spot.c[1] - H / 2 : 0
  const tiles = []
  if (spot)
    for (let tx = Math.max(0, Math.floor(x / TILE)); tx <= Math.floor((x + W) / TILE); tx++)
      for (let ty = Math.max(0, Math.floor(y / TILE)); ty <= Math.floor((y + H) / TILE); ty++) tiles.push([tx, ty])

  return (
    <a className="mini" href={href} aria-label={`زەوی ${plot} لەسەر نەخشە`}>
      {spot && (
        <svg viewBox={`${x} ${y} ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {tiles.map(([tx, ty]) => <image key={`${tx}_${ty}`} href={tileUrl(map, 5, tx, ty)} x={tx * TILE} y={ty * TILE} width={TILE} height={TILE} />)}
          <polygon points={spot.pts.join(' ')} />
        </svg>
      )}
      <span>بینینی لەسەر نەخشە</span>
    </a>
  )
}
