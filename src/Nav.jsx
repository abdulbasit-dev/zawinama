export const PAGES = [
  ['home', '/', 'سەرەکی'],
  ['maps', '/maps', 'نەخشەکان'],
  ['support', '/support', 'پشتگیری'],
]

const ICONS = {
  home: 'M4 11l8-7 8 7M6.5 9.5V20h11V9.5',
  maps: 'M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5zM9 4v13.5M15 6.5V20',
  support: 'M4 5h16v11H11l-5 4v-4H4zM8 10.5h8',
}

export default function Nav({ page, go }) {
  return (
    <nav className="nav" aria-label="پەڕەکان">
      {PAGES.map(([id, href, label]) => (
        <a key={id} href={href} aria-current={page === id ? 'page' : undefined} onClick={go && ((e) => { e.preventDefault(); go(id) })}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[id]} /></svg>
          {label}
        </a>
      ))}
    </nav>
  )
}
