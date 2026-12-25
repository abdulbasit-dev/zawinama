import { useState } from 'react'
import { COLORS } from './colors.js'

export default function Result({ person, ministry, area, index }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const color = COLORS[person.s % COLORS.length]
  // const target = person.plot % 35 // used by the plot diagram below

  const copy = async () => {
    const text = `${person.name}\n${ministry}\nکەرت: ${area}\nژمارەی زەوی: ${person.plot}\nزنجیرە: ${person.serial}`
    try { await navigator.clipboard.writeText(text); setCopied(true) } catch { setCopied(false) }
  }

  return (
    <li className={open ? 'result open' : 'result'} style={{ '--c': color, animationDelay: `${(index % 24) * 45}ms` }}>
      <button className="row" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="stake"><small>زەوی</small><b>{person.plot}</b></span>
        <span className="who">
          <strong>{person.name}</strong>
          <span>{ministry}</span>
          <em>{area}</em>
        </span>
        <span className="chev" aria-hidden="true" />
      </button>
      <div className="more" inert={!open}>
        <div>
          {/* Plot diagram hidden until real plot maps are available.
          <div className="plan" aria-hidden="true">
            {Array.from({ length: 35 }, (_, i) => <i key={i} className={i === target ? 'mine' : ''} style={{ '--d': `${i * 14}ms` }} />)}
          </div>
          <p className="hint">وێنەکە هێماییە، شوێنی ڕاستەقینەی زەوییەکە نییە.</p>
          */}
          <div className="meta">
            <span>زنجیرە {person.serial}</span>
            <button onClick={copy}>{copied ? 'کۆپی کرا' : 'کۆپیکردنی زانیارییەکان'}</button>
          </div>
        </div>
      </div>
    </li>
  )
}
