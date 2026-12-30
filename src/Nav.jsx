export const PAGES = [
  ['home', '/', 'سەرەکی'],
  ['maps', '/maps', 'نەخشەکان'],
  ['support', '/support', 'پشتگیری'],
]

export default function Nav({ page, go }) {
  return (
    <nav className="nav" aria-label="پەڕەکان">
      {PAGES.map(([id, href, label]) => (
        <a key={id} href={href} aria-current={page === id ? 'page' : undefined} onClick={go && ((e) => { e.preventDefault(); go(id) })}>{label}</a>
      ))}
    </nav>
  )
}
