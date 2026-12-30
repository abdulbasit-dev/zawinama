import { useState } from 'react'
import MiniMap from './MiniMap.jsx'
import { COLORS } from './colors.js'
import { isPreview, mapUrl } from './maps.js'

export default function Result({ person, ministry, area, index, map, list }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  // The preview has no /maps page, so it links to the live site.
  const mapLink = isPreview ? { href: mapUrl(map, person.plot), target: '_blank', rel: 'noopener' } : { href: `/maps?map=${map}&plot=${person.plot}` }
  const color = COLORS[person.s % COLORS.length]
  // const target = person.plot % 35 // used by the plot diagram below

  const copy = async () => {
    const text = `${person.name}\n${ministry}\nکەرت: ${area}${list ? `\n${list}` : ''}\nژمارەی زەوی: ${person.plot}\nزنجیرە: ${person.serial}`
    try { await navigator.clipboard.writeText(text); setCopied(true) } catch { setCopied(false) }
  }

  return (
    <li className={open ? 'result open' : 'result'} style={{ '--c': color, animationDelay: `${(index % 24) * 45}ms` }}>
      <button className="row" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="stake"><small>زەوی</small><b className={String(person.plot).length > 5 ? 'code' : undefined} dir="ltr">{person.plot}</b></span>
        <span className="who">
          <strong>{person.name}</strong>
          <span>{ministry}</span>
          <em>{area}{list ? ` · ${list}` : ''}</em>
          {person.shared && <span className="warn">{person.l === 2 ? '⚠ ئەم زەوییە لە وەجبەی دووەمیشدا بۆ کەسێکی تر نووسراوە. قۆناغی چوارەم نوێترە.' : '⚠ لە لیستی نوێتردا (قۆناغی چوارەم) ئەم زەوییە بۆ کەسێکی تر نووسراوە.'}</span>}
        </span>
        <span className="chev" aria-hidden="true" />
      </button>
      {map > 0 && !open && <a className="onmap" {...mapLink}>بینینی زەوییەکە لەسەر نەخشە</a>}
      <div className="more" inert={!open}>
        <div>
          {/* Plot diagram hidden until real plot maps are available.
          <div className="plan" aria-hidden="true">
            {Array.from({ length: 35 }, (_, i) => <i key={i} className={i === target ? 'mine' : ''} style={{ '--d': `${i * 14}ms` }} />)}
          </div>
          <p className="hint">وێنەکە هێماییە، شوێنی ڕاستەقینەی زەوییەکە نییە.</p>
          */}
          {map > 0 && open && !isPreview && <MiniMap map={map} plot={person.plot} href={mapLink.href} />}
          <div className="meta">
            <span>زنجیرە {person.serial}</span>
            <button onClick={copy}>{copied ? 'کۆپی کرا' : 'کۆپیکردنی زانیارییەکان'}</button>
          </div>
        </div>
      </div>
    </li>
  )
}
