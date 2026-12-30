import { readFileSync } from 'node:fs'
import { makeIndex } from '../src/query.js'

const answer = makeIndex(JSON.parse(readFileSync(new URL('../data/data.json', import.meta.url), 'utf8')))

// A light brake on scripts that hammer the search. It is per server instance and generous,
// because many phone users share one address.
const LIMIT = 240
const hits = new Map()
function tooMany(ip) {
  const now = Date.now()
  if (hits.size > 5000) hits.clear()
  const seen = hits.get(ip)
  if (!seen || now - seen.from > 60_000) return hits.set(ip, { from: now, n: 1 }), false
  return ++seen.n > LIMIT
}

const reply = (res, status, body) => {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Robots-Tag', 'noindex')
  res.end(JSON.stringify(body))
}

async function read(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  let text = ''
  for await (const chunk of req) {
    text += chunk
    if (text.length > 4000) throw new Error('too big')
  }
  return JSON.parse(text)
}

// POST, so that the names people search for never end up in addresses or logs.
export default async function handler(req, res) {
  if (req.method !== 'POST') return reply(res, 405, { error: 'method' })
  if (tooMany(String(req.headers['x-forwarded-for'] ?? req.socket?.remoteAddress ?? '').split(',')[0])) return reply(res, 429, { error: 'slow down' })
  let ask
  try { ask = await read(req) } catch { return reply(res, 400, { error: 'body' }) }
  if (!ask || typeof ask !== 'object') return reply(res, 400, { error: 'body' })
  reply(res, 200, answer(ask))
}
