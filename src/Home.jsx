import { useEffect, useState } from 'react'
import { ask } from './api.js'
import Fields from './Fields.jsx'
import Footer from './Footer.jsx'
import Result from './Result.jsx'
import { COLORS } from './colors.js'
import { mapNumber } from './maps.js'
import { DEEPEST, PAGE } from './query.js'

const CITIES = [['', 'هەردووکیان'], [0, 'هەولێر'], [1, 'سلێمانی']]
const SAVED = 'zawinama-search'

// Keeps the search while the visitor looks at the map and comes back.
const saved = () => {
  try { return JSON.parse(sessionStorage.getItem(SAVED)) ?? {} } catch { return {} }
}

export default function Home({ data, failed, load, nav, go }) {
  const [query, setQuery] = useState(() => saved().query ?? '')
  const [ministry, setMinistry] = useState(() => saved().ministry ?? '')
  const [area, setArea] = useState(() => saved().area ?? '')
  const [city, setCity] = useState(() => saved().city ?? '')
  // found is null until something is asked for; { total, hits } after the server answers.
  const [found, setFound] = useState(null)
  const [busy, setBusy] = useState(false)
  const [lost, setLost] = useState(false)
  const [again, setAgain] = useState(0)
  const [filters, setFilters] = useState(() => [saved().ministry, saved().area, saved().city].some((v) => v !== undefined && v !== ''))
  const request = { query: query.trim(), ministry: ministry === '' ? '' : Number(ministry), area, city }
  const asked = request.query.length >= 2 || /^[0-9٠-٩۰-۹]+$/.test(request.query) || ministry !== '' || area !== ''

  useEffect(() => {
    try { sessionStorage.setItem(SAVED, JSON.stringify({ query, ministry, area, city })) } catch { /* private mode */ }
  }, [query, ministry, area, city])

  // Ask a moment after the typing stops, and drop answers that are no longer wanted.
  useEffect(() => {
    setLost(false)
    if (!asked) { setFound(null); setBusy(false); return }
    const stop = new AbortController()
    setBusy(true)
    const wait = setTimeout(() => {
      ask(request, stop.signal)
        .then((r) => { setFound(r.total === null ? null : r); setBusy(false) })
        .catch(() => { if (!stop.signal.aborted) { setLost(true); setBusy(false) } })
    }, 250)
    return () => { clearTimeout(wait); stop.abort() }
  }, [query, ministry, area, city, again])

  const more = () => {
    const from = found
    setBusy(true)
    ask({ ...request, offset: found.hits.length })
      .then((r) => { setFound((f) => (f === from ? { total: r.total, hits: [...f.hits, ...r.hits] } : f)); setBusy(false) })
      .catch(() => { setLost(true); setBusy(false) })
  }

  const hits = found?.hits
  const areaCounts = data?.counts ?? []

  // The areas, and the number of names, of the chosen governorate.
  const shown = data ? data.areas.map((a, i) => [a, i]).filter(([, i]) => city === '' || data.cities[i] === city) : []
  const total = shown.reduce((n, [, i]) => n + areaCounts[i], 0)
  const active = (ministry !== '') + (area !== '')
  const chosen = active + (city !== '')
  // Once someone is searching, the big title steps aside so the results sit higher.
  const compact = query.trim() !== '' || active > 0
  const chooseCity = (c) => { setCity(c); if (area !== '' && c !== '' && data?.cities[area] !== c) setArea('') }

  return (
    <>
      <header className={compact ? 'home compact' : 'home'}>
        <Fields pulse={found ? found.total + 1 : 0} />
        {nav}
        <div className="title">
          <h1>زەوینامە</h1>
          <p>ناوەکەت بنووسە و بزانە لە لیستی زەوی فەرمانبەراندا هەیت</p>
        </div>
      </header>

      <main>
        <div className="panel">
          <div className="searchrow">
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ناو یان ژمارەی زنجیرە" aria-label="گەڕان بە ناو" autoComplete="off" enterKeyHint="search" />
            <button type="button" className="filterbtn" aria-expanded={filters} aria-controls="filters" onClick={() => setFilters(!filters)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
              فلتەر
              {chosen > 0 && <b>{chosen}</b>}
            </button>
          </div>
          <div id="filters" hidden={!filters}>
            <div className="cities" role="group" aria-label="پارێزگا">
              {CITIES.map(([c, label]) => <button type="button" key={label} aria-pressed={city === c} onClick={() => chooseCity(c)}>{label}</button>)}
            </div>
            <select value={ministry} onChange={(e) => setMinistry(e.target.value)} aria-label="وەزارەت">
              <option value="">هەموو وەزارەتەکان</option>
              {data?.ministries.map((m, i) => <option key={m} value={i}>{m}</option>)}
            </select>
            <select className="area-select" value={area} onChange={(e) => setArea(e.target.value === '' ? '' : Number(e.target.value))} aria-label="کەرت">
              <option value="">هەموو کەرتەکان</option>
              {shown.map(([a, i]) => <option key={a} value={i}>{a} ({areaCounts[i].toLocaleString('en')})</option>)}
            </select>
            <div className="areas" role="group" aria-label="کەرت">
              {shown.map(([a, i]) => (
                <button key={a} aria-pressed={area === i} style={{ '--c': COLORS[i % COLORS.length] }} onClick={() => setArea(area === i ? '' : i)}>
                  {a}<small>{areaCounts[i].toLocaleString('en')}</small>
                </button>
              ))}
            </div>
          </div>
          {(query || ministry !== '' || area !== '' || city !== '') && (
            <button type="button" className="reset" onClick={() => { setQuery(''); setMinistry(''); setArea(''); setCity('') }}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6M4.5 10a8 8 0 1 1 .5 6" /></svg>
              سڕینەوەی گەڕان و فلتەرەکان
            </button>
          )}
        </div>

        <p className="status" aria-live="polite">
          {failed || lost ? 'لیستەکە بارنەبوو. ئینتەرنێتەکەت بپشکنە.'
            : !data ? 'لیستەکە بار دەبێت…'
            : busy && !found ? 'گەڕان…'
            : !found ? `${total.toLocaleString('en')} ناو لە لیستەکەدایە`
            : found.total ? `${found.total.toLocaleString('en')} ئەنجام`
            : 'ناوەکە نەدۆزرایەوە. تەنها ناوی خۆت و باوکت بنووسە، یان فلتەرەکان لاببە.'}
        </p>
        {(failed || lost) && <button className="again" onClick={failed ? load : () => setAgain((n) => n + 1)}>دووبارە هەوڵبدەرەوە</button>}

        {busy && !found && (
          <div className="waiting" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} />)}</div>
        )}
        <ul className={busy && found ? 'stale' : undefined}>
          {data && hits?.map((p, i) => (
            <Result key={`${p.l}-${p.s}-${p.serial}-${p.plot}`} index={i} person={p} ministry={data.ministries[p.m]} area={data.areas[p.s]} map={mapNumber(data.areas[p.s])} />
          ))}
        </ul>
        {found && hits.length < found.total && (hits.length < DEEPEST
          ? <button className="again" onClick={more} disabled={busy}>ناوی زیاتر پیشان بدە</button>
          : <p className="status">بۆ بینینی ئەوانی تر، ناوەکە وردتر بنووسە.</p>)}

        <a className="tell" href="/support" onClick={go && ((e) => { e.preventDefault(); go('support') })}><span>هەڵەیەکت بینی یان پێشنیارت هەیە؟</span><b>بۆم بنووسە</b></a>

        <Footer>
          <p>ماڵپەڕێکی نافەرمییە و هی هیچ دامەزراوەیەکی حکومی نییە. هەمیشە لە لیستی فەرمی دڵنیا ببەرەوە.</p>
          <p>نەدۆزینەوەی ناوەکەت مانای ئەوە نییە کە زەویت بۆ دەرنەچووە.</p>
        </Footer>
      </main>
    </>
  )
}
