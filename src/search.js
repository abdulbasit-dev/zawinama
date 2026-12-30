// Folds the spelling differences people actually type: ي/ی, ك/ک, ة/ە, ڕ/ر, spacing and digits.
export const normalize = (t) =>
  t.replace(/[٠-٩۰-۹]/g, (c) => c.charCodeAt(0) & 15)
    .replace(/[\u064B-\u065F\u0640\u200B-\u200F]/g, '')
    .replace(/[يىێئ]/g, 'ی').replace(/ك/g, 'ک').replace(/[أإآٱ]/g, 'ا')
    .replace(/[ةەھ]/g, 'ه').replace(/[ۆؤ]/g, 'و').replace(/ڕ/g, 'ر').replace(/ڵ/g, 'ل')
    .replace(/ی+/g, 'ی').replace(/و+/g, 'و').toLowerCase().trim()

export function prepare(data) {
  const people = data.r.map(([serial, name, m, plot, s, l = 0]) => ({ serial, name, m, plot, s, l, c: data.g?.[s] ?? 0, key: normalize(name).replace(/\s/g, '') }))
  // The published lists sometimes give one plot to two people. Keep both and mark them.
  const count = new Map()
  for (const p of people) count.set(`${p.s}-${p.plot}`, (count.get(`${p.s}-${p.plot}`) ?? 0) + 1)
  for (const p of people) p.shared = count.get(`${p.s}-${p.plot}`) > 1
  return { ministries: data.m, areas: data.s, lists: data.l ?? [''], cities: data.g ?? data.s.map(() => 0), people }
}

// city: '' for both governorates, 0 for Erbil, 1 for Sulaymaniyah.
export function search(people, query, ministry, area, city = '') {
  const q = normalize(query)
  const num = /^\d+$/.test(q) ? Number(q) : null
  // Sulaymaniyah plots are codes such as SZ6-1074 or FR-11538.
  const code = /^[a-z]{2}\d*-\d+$/.test(q) ? q : null
  const words = q.split(/\s+/).filter(Boolean)
  const joined = words.join('')
  if (num === null && code === null && joined.length < 2 && ministry === '' && area === '') return null
  const hits = people.filter((p) =>
    (ministry === '' || p.m === Number(ministry)) &&
    (area === '' || p.s === Number(area)) &&
    (city === '' || p.c === city) &&
    (code !== null ? String(p.plot).toLowerCase() === code : num !== null ? p.serial === num || p.plot === num : p.key.includes(joined) || words.every((w) => p.key.includes(w))))
  if (num === null && code === null && joined) hits.sort((a, b) => b.key.startsWith(joined) - a.key.startsWith(joined))
  return hits
}
