import { Suspense, lazy, useEffect, useState } from 'react'
import Home from './Home.jsx'
import Nav from './Nav.jsx'
import Support from './Support.jsx'
import { isPreview, mapUrl } from './maps.js'
import { prepare } from './search.js'

const MapsPage = lazy(() => import('./MapView.jsx'))

// Three real pages (/, /maps, /support). The single-file preview has no server, so it switches in place.
const current = () => location.pathname.match(/^\/(maps|support)(\.html)?\/?$/)?.[1] ?? 'home'

export default function App() {
  const [page, setPage] = useState(current)
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)
  const go = isPreview ? (id) => { setPage(id); scrollTo(0, 0) } : undefined

  const load = () => {
    setFailed(false)
    ;(window.__DATA__ ? Promise.resolve(window.__DATA__) : fetch('/data.json').then((r) => (r.ok ? r.json() : Promise.reject()))).then((d) => setData(prepare(d))).catch(() => setFailed(true))
  }
  useEffect(load, [])

  if (page === 'support') return <Support nav={<Nav page={page} go={go} />} go={go} />
  if (page === 'maps') {
    const nav = <Nav page={page} go={go} />
    if (isPreview)
      return (
        <div className="plain">
          <header className="slim">{nav}<h1>نەخشەکان</h1></header>
          <main><p className="note">نەخشەکان تەنها لە ماڵپەڕە ڕاستەقینەکەدا دەکرێنەوە: <a href={mapUrl(1)} target="_blank" rel="noopener">zawinama.basit.dev/maps</a></p></main>
        </div>
      )
    return <Suspense fallback={nav}><MapsPage data={data} nav={nav} /></Suspense>
  }
  return <Home data={data} failed={failed} load={load} nav={<Nav page={page} go={go} />} go={go} />
}
