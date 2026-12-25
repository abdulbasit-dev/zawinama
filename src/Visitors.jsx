import { useEffect, useState } from 'react'

// Unique browsers, stored in Supabase. The publishable key is meant to be public.
const URL = 'https://uoatvgzqfilcijpsttdl.supabase.co/rest/v1/rpc/visit'
const KEY = 'sb_publishable_LFPZ8Oqd7k-xoWqX1RkxYw_0kRafHPn'

export default function Visitors() {
  const [count, setCount] = useState(null)

  useEffect(() => {
    // Only the real site counts, so local runs and previews don't inflate it.
    if (location.hostname !== 'zawinama.basit.dev') return
    try {
      let id = localStorage.getItem('zawinama-visitor')
      if (!id) localStorage.setItem('zawinama-visitor', (id = crypto.randomUUID()))
      fetch(URL, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ vid: id }) })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then(setCount)
        .catch(() => {})
    } catch {
      // Storage blocked: show nothing rather than count the same person every time.
    }
  }, [])

  if (count === null) return null
  return <p className="visitors">ژمارەی سەردانکەران: <b>{count.toLocaleString('en')}</b></p>
}
