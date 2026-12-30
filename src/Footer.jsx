import Visitors from './Visitors.jsx'

export default function Footer({ children }) {
  return (
    <footer>
      {children}
      <h2 className="about">زەوینامە (<span dir="ltr">Zawinama</span>): لیستی زەوی فەرمانبەران</h2>
      <p>دروستکراوە لەلایەن <a href="https://basit.dev" rel="author"><bdi>Abdulbasit Salah</bdi></a></p>
      <Visitors />
      <a className="dev" href="https://basit.dev" target="_blank" rel="noopener">
        <span className="mark" aria-hidden="true"><i /><i /><i /><i /></span>
        <span>گەشەپێدەر</span>
        <b dir="ltr">basit.dev</b>
      </a>
    </footer>
  )
}
