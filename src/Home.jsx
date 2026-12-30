import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import Fields from './Fields.jsx'
import Footer from './Footer.jsx'
import Result from './Result.jsx'
import { COLORS } from './colors.js'
import { mapNumber } from './maps.js'
import { search } from './search.js'

const PAGE = 24
const SAVED = 'zawinama-search'

// Keeps the search while the visitor looks at the map and comes back.
const saved = () => {
  try { return JSON.parse(sessionStorage.getItem(SAVED)) ?? {} } catch { return {} }
}

export default function Home({ data, failed, load, nav, go }) {
  const [query, setQuery] = useState(() => saved().query ?? '')
  const [ministry, setMinistry] = useState(() => saved().ministry ?? '')
  const [area, setArea] = useState(() => saved().area ?? '')
  const [limit, setLimit] = useState(PAGE)
  const deferred = useDeferredValue(query)

  useEffect(() => {
    try { sessionStorage.setItem(SAVED, JSON.stringify({ query, ministry, area })) } catch { /* private mode */ }
  }, [query, ministry, area])
  useEffect(() => setLimit(PAGE), [deferred, ministry, area])

  const hits = useMemo(() => data && search(data.people, deferred, ministry, area), [data, deferred, ministry, area])
  const areaCounts = useMemo(() => {
    const n = data ? data.areas.map(() => 0) : []
    data?.people.forEach((p) => n[p.s]++)
    return n
  }, [data])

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
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ناوی سیانی، یان ژمارەی زنجیرە" aria-label="گەڕان بە ناو" autoComplete="off" enterKeyHint="search" />
          <select value={ministry} onChange={(e) => setMinistry(e.target.value)} aria-label="وەزارەت">
            <option value="">هەموو وەزارەتەکان</option>
            {data?.ministries.map((m, i) => <option key={m} value={i}>{m}</option>)}
          </select>
          <select className="area-select" value={area} onChange={(e) => setArea(e.target.value === '' ? '' : Number(e.target.value))} aria-label="کەرت">
            <option value="">هەموو کەرتەکان</option>
            {data?.areas.map((a, i) => <option key={a} value={i}>{a} ({areaCounts[i].toLocaleString('en')})</option>)}
          </select>
          <div className="areas" role="group" aria-label="کەرت">
            {data?.areas.map((a, i) => (
              <button key={a} aria-pressed={area === i} style={{ '--c': COLORS[i % COLORS.length] }} onClick={() => setArea(area === i ? '' : i)}>
                {a}<small>{areaCounts[i].toLocaleString('en')}</small>
              </button>
            ))}
          </div>
        </div>

        <a className="maps" href="/maps" onClick={go && ((e) => { e.preventDefault(); go('maps') })}>
          <strong>نوێ: نەخشەی کەرتەکان</strong>
          <span>گرد عرق ١ و ٢، خەرابەدراو، دارەبەن، دارەتوو، سەیدان B</span>
        </a>

        <p className="note">
          <b>تێبینی:</b> جگە لە لیستی دارەتوو، لیستی فەرمانبەران تەنها ئەوانە دەگرێتەوە کە کارتی زانیارییان سەنتەری شارە (سەرۆکایەتی شارەوانی هەولێر). ئەوانەی کارتی زانیارییان دەوروبەری هەولێر و قەزا و ناحیەکانە، سەر بە بەڕێوەبەرایەتی گشتی شارەوانییەکانی هەولێرن.
        </p>

        <p className="status" aria-live="polite">
          {failed ? 'لیستەکە بارنەبوو. ئینتەرنێتەکەت بپشکنە.'
            : !data ? 'لیستەکە بار دەبێت…'
            : !hits ? `${data.people.length.toLocaleString('en')} ناو لە لیستەکەدایە`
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
          <p>هەندێک ژمارەی زنجیرە (27988 تا 28419) لە فایلەکانی لیستە کۆنەکەدا نەبوون. نەدۆزینەوەی ناوەکەت مانای ئەوە نییە کە زەویت بۆ دەرنەچووە.</p>
        </Footer>
      </main>
    </>
  )
}
