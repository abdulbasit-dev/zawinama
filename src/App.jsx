import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import Fields from './Fields.jsx'
import Result from './Result.jsx'
import Visitors from './Visitors.jsx'
import { COLORS } from './colors.js'
import { prepare, search } from './search.js'

const PAGE = 24

export default function App() {
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [ministry, setMinistry] = useState('')
  const [area, setArea] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const deferred = useDeferredValue(query)

  const load = () => {
    setFailed(false)
    ;(window.__DATA__ ? Promise.resolve(window.__DATA__) : fetch('/data.json').then((r) => (r.ok ? r.json() : Promise.reject()))).then((d) => setData(prepare(d))).catch(() => setFailed(true))
  }
  useEffect(load, [])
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

        <p className="note">
          <b>تێبینی:</b> ئەم لیستە تەنها ئەو فەرمانبەرانە دەگرێتەوە کە کارتی زانیارییان سەنتەری شارە (سەرۆکایەتی شارەوانی هەولێر). ئەوانەی کارتی زانیارییان دەوروبەری هەولێر و قەزا و ناحیەکانە، سەر بە بەڕێوەبەرایەتی گشتی شارەوانییەکانی هەولێرن.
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
            <Result key={p.serial} index={i} person={p} ministry={data.ministries[p.m]} area={data.areas[p.s]} />
          ))}
        </ul>
        {hits && limit < hits.length && <button className="again" onClick={() => setLimit(limit + PAGE)}>ناوی زیاتر پیشان بدە</button>}

        <a className="tell" href="/suggest"><span>هەڵەیەکت بینی یان پێشنیارت هەیە؟</span><b>بۆم بنووسە</b></a>

        <footer>
          <p>ماڵپەڕێکی نافەرمییە و هی هیچ دامەزراوەیەکی حکومی نییە. هەمیشە لە لیستی فەرمی دڵنیا ببەرەوە.</p>
          <p>هەندێک ژمارەی زنجیرە (27988 تا 28419) لە فایلەکاندا نەبوون. نەدۆزینەوەی ناوەکەت مانای ئەوە نییە کە زەویت بۆ دەرنەچووە.</p>
          <h2 className="about">زەوینامە (<span dir="ltr">Zawinama</span>): لیستی زەوی فەرمانبەران</h2>
          <p>دروستکراوە لەلایەن <a href="https://basit.dev" rel="author"><bdi>Abdulbasit Salah</bdi></a></p>
          <Visitors />
          <a className="dev" href="https://basit.dev" target="_blank" rel="noopener">
            <span className="mark" aria-hidden="true"><i /><i /><i /><i /></span>
            <span>گەشەپێدەر</span>
            <b dir="ltr">basit.dev</b>
          </a>
        </footer>
      </main>
    </>
  )
}
