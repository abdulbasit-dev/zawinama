// The single-file preview has no server, so it answers from the data it carries.
let local
export async function ask(body, signal) {
  if (window.__DATA__) {
    local ??= import('./query.js').then((q) => q.makeIndex(window.__DATA__))
    return (await local)(body)
  }
  const res = await fetch('/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal })
  if (!res.ok) throw new Error(res.status)
  return res.json()
}
