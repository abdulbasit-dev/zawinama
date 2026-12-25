import { useMemo } from 'react'
import { COLORS } from './colors.js'

// The hero: a patchwork of plots seen from above. Plots rise into place, and ripple on each new search.
export default function Fields({ pulse }) {
  const plots = useMemo(() => {
    const out = []
    for (let y = 0; y < 5; y++) {
      let x = 0, i = 0
      while (x < 24) {
        const w = Math.min(24 - x, 2 + ((x * 7 + y * 5 + i) % 3))
        out.push({ x, y, w, c: COLORS[(i * 2 + y * 3) % COLORS.length], d: (x + y * 2) * 28 })
        x += w; i++
      }
    }
    return out
  }, [])
  return (
    <svg className="fields" viewBox="0 0 240 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {plots.map((p) => (
        <g key={`${p.x}-${p.y}-${pulse}`} className={pulse ? 'plot ripple' : 'plot'} style={{ animationDelay: `${pulse ? p.d / 3 : p.d}ms` }}>
          <rect x={p.x * 10 + 0.8} y={p.y * 20 + 0.8} width={p.w * 10 - 1.6} height="18.4" rx="1.5" fill={p.c} />
          {Array.from({ length: 4 }, (_, k) => (
            <path key={k} d={`M${p.x * 10 + 3} ${p.y * 20 + 5 + k * 3.6}h${p.w * 10 - 6}`} />
          ))}
        </g>
      ))}
    </svg>
  )
}
