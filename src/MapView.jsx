import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useCallback, useEffect, useRef, useState } from 'react'
import { MAPS, areaName, inside, loadMap, mapNumber, mapUrl } from './maps.js'
import { ask } from './api.js'

const at = ([x, y]) => L.latLng(-y / 32, x / 32) // level 5 is one screen pixel per drawing pixel
const shape = (pts) => pts.map(at)
const WHOLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>'

// /maps?map=1&plot=1000 opens a map on that plot, so it can be shared.
const fromUrl = () => {
  const q = new URLSearchParams(location.search)
  const map = Number(q.get('map'))
  return { map: MAPS.some((m) => m.id === map) ? map : 1, plot: Number(q.get('plot')) || 0 }
}

const GROUPS = [['named', 'ناویان دەرچووە'], ['none', 'هێشتا ناوەکان بار نەکراون، بەو نزیکانە ئەپلۆد دەکرێن']]

export default function MapView({ data, nav }) {
  const [{ map, plot }, setShown] = useState(fromUrl)
  const { areas, ministries = [] } = data ?? {}
  const onChange = useCallback((map, plot) => {
    history.replaceState(null, '', `?map=${map}${plot ? `&plot=${plot}` : ''}`)
    setShown({ map, plot })
  }, [])
  const box = useRef(null)
  const leaf = useRef(null)
  const marks = useRef(null)
  const [drawing, setDrawing] = useState(null)
  const [failed, setFailed] = useState(false)
  const [typed, setTyped] = useState('')
  const [missing, setMissing] = useState('')
  const [copied, setCopied] = useState(false)

  const { name, group } = MAPS.find((m) => m.id === map)
  const named = group === 'named'
  const area = areas?.indexOf(name) ?? -1
  // Which plots have a name, and, for the tapped one, whose it is.
  const [taken, setTaken] = useState([])
  const [owned, setOwned] = useState(null)
  useEffect(() => {
    let gone = false
    setTaken([])
    if (named && area >= 0) ask({ type: 'taken', area }).then((r) => !gone && setTaken(r.plots)).catch(() => {})
    return () => { gone = true }
  }, [area, named])
  useEffect(() => {
    let gone = false
    if (named && area >= 0 && plot) ask({ type: 'plot', area, plot }).then((r) => !gone && setOwned({ area, plot, owners: r.owners })).catch(() => !gone && setOwned({ area, plot, owners: [], lost: true }))
    return () => { gone = true }
  }, [area, plot, named])
  const answer = owned && owned.area === area && owned.plot === plot ? owned : null
  const found = answer?.owners ?? []

  // One Leaflet map per drawing.
  useEffect(() => {
    let gone = false
    setDrawing(null); setFailed(false); setMissing('')
    loadMap(map).then((d) => {
      if (gone) return
      const bounds = L.latLngBounds(at([0, d.h]), at([d.w, 0]))
      const m = L.map(box.current, { crs: L.CRS.Simple, zoomSnap: 0.25, minZoom: -1, maxZoom: 6.5, zoomControl: false, attributionControl: false, maxBounds: bounds.pad(0.5) })
      L.control.zoom({ position: 'topright' }).addTo(m)
      L.tileLayer(`/map/${map}/{z}/{x}_{y}.webp`, { tileSize: 512, minZoom: -1, minNativeZoom: 0, maxNativeZoom: 5, maxZoom: 6.5, bounds, noWrap: true }).addTo(m)
      // Open on the plots themselves, not on the empty margins of the drawing.
      const home = L.latLngBounds([...d.plots.values()].map((s) => at(s.c))).pad(0.04)
      m.fitBounds(home)
      // A wide drawing on an upright phone would be a thin strip, so zoom until it fills the height,
      // centred sideways on a plot from the middle of the list.
      const { x, y } = m.getSize()
      if (y > x) {
        const spots = [...d.plots.entries()].sort((a, b) => a[0] - b[0])
        const zoom = Math.min(m.getBoundsZoom(home, true), m.getZoom() + 2)
        m.setView([home.getCenter().lat, at(spots[spots.length >> 1][1].c).lng], zoom, { animate: false })
      }
      const whole = L.control({ position: 'topright' })
      whole.onAdd = () => {
        const b = L.DomUtil.create('button', 'leaflet-bar whole')
        b.type = 'button'
        b.title = 'هەموو نەخشەکە'
        b.setAttribute('aria-label', b.title)
        b.innerHTML = WHOLE
        L.DomEvent.disableClickPropagation(b)
        L.DomEvent.on(b, 'click', () => m.flyToBounds(home, { duration: 0.8 }))
        return b
      }
      whole.addTo(m)
      Object.assign(m.createPane('named').style, { zIndex: 350, mixBlendMode: 'multiply' }) // under the selected plot, numbers stay readable
      marks.current = L.layerGroup().addTo(m)
      // The info sheet comes and goes under the map, so tell Leaflet when its box changes size.
      const fit = new ResizeObserver(() => m.invalidateSize({ pan: false }))
      fit.observe(box.current)
      m.on('unload', () => fit.disconnect())
      leaf.current = m
      setDrawing(d)
    }).catch(() => !gone && setFailed(true))
    return () => { gone = true; leaf.current?.remove(); leaf.current = null }
  }, [map])

  // Tint every plot that has a name, so they can be told apart without tapping.
  useEffect(() => {
    const m = leaf.current
    if (!m || !drawing || !taken.length) return
    const renderer = L.canvas({ pane: 'named', padding: 0.5 })
    const layer = L.layerGroup().addTo(m)
    for (const n of taken) {
      const spot = drawing.plots.get(n)
      if (spot) L.polygon(shape(spot.pts), { renderer, pane: 'named', stroke: false, fillColor: '#4ade80', fillOpacity: 1, smoothFactor: 0, interactive: false }).addTo(layer)
    }
    return () => { layer.remove(); renderer.remove() }
  }, [drawing, taken])

  // Keep the chosen area in sight in the sideways list.
  useEffect(() => {
    document.querySelector('.picker [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [map])

  // Tap any plot to see whose it is.
  useEffect(() => {
    const m = leaf.current
    if (!m || !drawing) return
    const tap = (e) => {
      const p = [e.latlng.lng * 32, -e.latlng.lat * 32]
      for (const [n, s] of drawing.plots)
        if (Math.abs(s.c[0] - p[0]) < 250 && Math.abs(s.c[1] - p[1]) < 250 && inside(p, s.pts)) return onChange(map, n)
    }
    m.on('click', tap)
    return () => m.off('click', tap)
  }, [drawing, map, onChange])

  // Highlight the plot and fly to it.
  useEffect(() => {
    const m = leaf.current
    if (!m || !drawing) return
    marks.current.clearLayers()
    setCopied(false)
    const spot = drawing.plots.get(plot)
    if (!spot) return
    L.polygon(shape(spot.pts), { className: 'mine', interactive: false }).addTo(marks.current)
    L.marker(at(spot.c), { interactive: false, icon: L.divIcon({ className: 'pin', html: `<i></i><b>${plot}</b>`, iconSize: [0, 0] }) }).addTo(marks.current)
    const zoom = 5
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    // Keep the plot above the info sheet.
    const centre = m.unproject(m.project(at(spot.c), zoom).add([0, m.getSize().y * 0.12]), zoom)
    if (still) m.setView(centre, zoom)
    else {
      const timer = setTimeout(() => m.flyTo(centre, zoom, { duration: m.getZoom() > 3 ? 0.9 : 2.2 }), 450)
      return () => clearTimeout(timer)
    }
  }, [drawing, plot])

  const digits = typed.trim().replace(/[٠-٩۰-۹]/g, (c) => c.charCodeAt(0) & 15)
  const isNumber = /^\d+$/.test(digits)
  // Name suggestions come from every area that has a map.
  const [suggested, setSuggested] = useState({ for: '', hits: [] })
  useEffect(() => {
    const query = typed.trim()
    if (!areas || isNumber || query.length < 2) return
    const stop = new AbortController()
    const wait = setTimeout(() => {
      const mapped = areas.map((a, i) => [a, i]).filter(([a]) => mapNumber(a)).map(([, i]) => i)
      ask({ type: 'suggest', query, areas: mapped }, stop.signal).then((r) => setSuggested({ for: query, hits: r.hits })).catch(() => {})
    }, 250)
    return () => { clearTimeout(wait); stop.abort() }
  }, [areas, typed, isNumber])
  const matches = suggested.for === typed.trim() ? suggested.hits : []

  const pick = (p) => { setTyped(''); setMissing(''); document.activeElement?.blur(); onChange(mapNumber(areas[p.s]), p.plot) }
  const go = (e) => {
    e.preventDefault()
    if (!isNumber) return matches[0] && pick(matches[0])
    const n = Number(digits)
    if (drawing?.plots.has(n)) { setMissing(''); setTyped(''); document.activeElement?.blur(); onChange(map, n) }
    else setMissing(digits)
  }

  const share = async () => {
    const url = mapUrl(map, plot)
    const text = `${found.length ? found.map((p) => p.name).join('، ') + ' — ' : ''}زەوی ${plot}، ${name}`
    try {
      if (navigator.share) await navigator.share({ title: 'زەوینامە', text, url })
      else { await navigator.clipboard.writeText(`${text}\n${url}`); setCopied(true) }
    } catch { /* closed the share menu */ }
  }

  const shownGroups = GROUPS.filter(([id]) => MAPS.some((m) => m.group === id))

  return (
    <div className="mappage">
      <div className="bar">
        {nav}
        <form onSubmit={go}>
          <input type="search" value={typed} onChange={(e) => { setTyped(e.target.value); setMissing('') }} enterKeyHint="search" placeholder="ناو یان ژمارەی زەوی" aria-label="ناو یان ژمارەی زەوی" autoComplete="off" />
          {typed.trim().length >= 2 && !isNumber && (
            <div className="found">
              {matches.map((p) => <button type="button" key={`${p.l}-${p.s}-${p.serial}`} onClick={() => pick(p)}><span>{p.name}</span><b>{areas[p.s]}، زەوی {p.plot}</b></button>)}
              {suggested.for === typed.trim() && !matches.length && <p>ئەم ناوە لە کەرتەکانی سەر نەخشەدا نییە</p>}
            </div>
          )}
        </form>
      </div>
      <div className="picker">
        {shownGroups.map(([id, label]) => (
          <div key={id} role="group" aria-label={label}>
            {shownGroups.length > 1 && <span>{label}</span>}
            {MAPS.filter((m) => m.group === id).map((m) => <button key={m.id} aria-pressed={map === m.id} onClick={() => onChange(m.id, 0)}>{m.name}</button>)}
          </div>
        ))}
      </div>
      <div className="stage">
        <div className="canvas" ref={box} dir="ltr" />
        {drawing && taken.length > 0 && <p className="legend"><i />ناوی هەیە</p>}
      </div>
      {!drawing && <p className="loading">{failed ? 'نەخشەکە بارنەبوو. ئینتەرنێتەکەت بپشکنە.' : 'نەخشەکە بار دەبێت…'}</p>}
      {missing && <p className="toast" role="status">زەوی {missing} لەسەر ئەم نەخشەیە نەدۆزرایەوە</p>}
      <div className="sheet" aria-live="polite">
        {!plot ? !named && <p className="tip">{`هێشتا ناوەکانی ${name} بڵاونەکراونەتەوە. دەتوانیت بە ژمارەی زەوی بگەڕێیت.`}</p> : (
          <>
            <div className="who">
              <span className="num"><small>زەوی</small><b>{plot}</b></span>
              <span>
                {found.length ? found.map((p) => (
                  <span key={`${p.l}-${p.serial}`} className="owner">
                    <strong>{p.name}</strong>
                    <em>{ministries[p.m]}{found.length > 1 && p.l === 2 ? ' (نوێتر)' : ''}</em>
                  </span>
                )) : (
                  <>
                    <strong>{!named ? 'هێشتا ناوی بۆ دەرنەچووە' : !answer ? 'گەڕان…' : answer.lost ? 'زانیاری بارنەبوو. ئینتەرنێتەکەت بپشکنە.' : 'لەم لیستەدا بەناوی کەس نییە'}</strong>
                    <em>{name}</em>
                  </>
                )}
              </span>
              <button onClick={share}>{copied ? 'کۆپی کرا' : 'ناردن'}</button>
            </div>
            {found.length > 1 && <p className="warn">⚠ لە لیستە فەرمییەکاندا ئەم زەوییە بۆ دوو کەس نووسراوە. تکایە لە شارەوانی دڵنیا ببەرەوە.</p>}
          </>
        )}
        {plot > 0 && <p className="fine">شوێنەکە لە نەخشەی کەرتەکەوە وەرگیراوە. بۆ دڵنیابوون سەردانی شارەوانی بکە.</p>}
      </div>
    </div>
  )
}
