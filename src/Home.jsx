import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import Fields from './Fields.jsx'
import Footer from './Footer.jsx'
import Result from './Result.jsx'
import { COLORS } from './colors.js'
import { mapNumber } from './maps.js'
import { search } from './search.js'

const PAGE = 24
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
  const [limit, setLimit] = useState(PAGE)
  const deferred = useDeferredValue(query)

  useEffect(() => {
    try { sessionStorage.setItem(SAVED, JSON.stringify({ query, ministry, area, city })) } catch { /* private mode */ }
  }, [query, ministry, area, city])
  useEffect(() => setLimit(PAGE), [deferred, ministry, area, city])

  const hits = useMemo(() => data && search(data.people, deferred, ministry, area, city), [data, deferred, ministry, area, city])
  const areaCounts = useMemo(() => {
    const n = data ? data.areas.map(() => 0) : []
    data?.people.forEach((p) => n[p.s]++)
    return n
  }, [data])

  // The areas, and the number of names, of the chosen governorate.
  const shown = data ? data.areas.map((a, i) => [a, i]).filter(([, i]) => city === '' || data.cities[i] === city) : []
  const total = shown.reduce((n, [, i]) => n + areaCounts[i], 0)
  const chooseCity = (c) => { setCity(c); if (area !== '' && c !== '' && data?.cities[area] !== c) setArea('') }

  return (
    <>
      <header>
        <Fields pulse={hits ? hits.length + 1 : 0} />
        {nav}
        <div className="title">
          <h1>زەوینامە</h1>
          <p>ناوەکەت بنووسە و بزانە لە لیستی زەوی فەرمانبەراندا هەیت</p>
        </div>
      </header>

      <main>
        <div className="panel">
          <div className="cities" role="group" aria-label="پارێزگا">
            {CITIES.map(([c, label]) => <button type="button" key={label} aria-pressed={city === c} onClick={() => chooseCity(c)}>{label}</button>)}
          </div>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ناوی سیانی، یان ژمارەی زنجیرە" aria-label="گەڕان بە ناو" autoComplete="off" enterKeyHint="search" />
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
          {(query || ministry !== '' || area !== '' || city !== '') && (
            <button type="button" className="reset" onClick={() => { setQuery(''); setMinistry(''); setArea(''); setCity('') }}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6M4.5 10a8 8 0 1 1 .5 6" /></svg>
              سڕینەوەی گەڕان و فلتەرەکان
            </button>
          )}
        </div>

        <p className="status" aria-live="polite">
          {failed ? 'لیستەکە بارنەبوو. ئینتەرنێتەکەت بپشکنە.'
            : !data ? 'لیستەکە بار دەبێت…'
            : !hits ? `${total.toLocaleString('en')} ناو لە لیستەکەدایە`
            : hits.length ? `${hits.length.toLocaleString('en')} ئەنجام`
            : 'ناوەکە نەدۆزرایەوە. تەنها ناوی خۆت و باوکت بنووسە، یان فلتەرەکان لاببە.'}
        </p>
        {failed && <button className="again" onClick={load}>دووبارە هەوڵبدەرەوە</button>}

        <ul>
          {hits?.slice(0, limit).map((p, i) => (
            <Result key={`${p.l}-${p.s}-${p.serial}`} list={data.lists[p.l]} index={i} person={p} ministry={data.ministries[p.m]} area={data.areas[p.s]} map={mapNumber(data.areas[p.s])} />
          ))}
        </ul>
        {hits && limit < hits.length && <button className="again" onClick={() => setLimit(limit + PAGE)}>ناوی زیاتر پیشان بدە</button>}

        <a className="tell" href="/support" onClick={go && ((e) => { e.preventDefault(); go('support') })}><span>هەڵەیەکت بینی یان پێشنیارت هەیە؟</span><b>بۆم بنووسە</b></a>

        <Footer>
          <p>ماڵپەڕێکی نافەرمییە و هی هیچ دامەزراوەیەکی حکومی نییە. هەمیشە لە لیستی فەرمی دڵنیا ببەرەوە.</p>
          <p>نەدۆزینەوەی ناوەکەت مانای ئەوە نییە کە زەویت بۆ دەرنەچووە.</p>
        </Footer>
      </main>
    </>
  )
}
