import { useState } from 'react'
import Footer from './Footer.jsx'

// [question, answer, optional link to the page that solves it]
const QUESTIONS = [
  ['ناوەکەم نەدۆزرایەوە', 'تەنها ناوی خۆت و باوکت بنووسە. هەندێک ژمارەی زنجیرە (27988 تا 28419) لە فایلەکاندا نەبوون، بۆیە لە لیستی فەرمیش دڵنیا ببەرەوە. نەدۆزینەوەی ناوەکەت مانای ئەوە نییە کە زەویت بۆ دەرنەچووە.', ['home', '/', 'دووبارە بگەڕێ']],
  ['ناو یان زانیارییەکەم هەڵە نووسراوە', 'زانیارییەکان لە لیستە بڵاوکراوەکانەوە وەرگیراون. لە خوارەوە پێمان بڵێ تا لەگەڵ فایلەکە بەراوردی بکەین. بۆ گۆڕانکاریی فەرمی پەیوەندی بە شارەوانییەوە بکە.'],
  ['دەڵێت زەوییەکەم بۆ کەسێکی تریش نووسراوە', 'لە لیستە بڵاوکراوەکان خۆیاندا هەمان پارچە بۆ دوو کەس نووسراوە. پێش هەر هەنگاوێک لە شارەوانی دڵنیا ببەرەوە.'],
  ['کێ لەم لیستەدایە؟', 'ئەو فەرمانبەرانەی ناویان لە لیستە بڵاوکراوەکانی هەولێر (لەگەڵ عەنکاوە، شەمامک، ڕزگاری و خەبات) و قۆناغی یەکەمی سلێمانیدا هەیە.'],
  ['نەخشەی کەرتەکەم نییە', 'ئێستا نەخشەی گرد عرق ١ و ٢، خەرابەدراو، دارەبەن، دارەتوو و سەیدان B دانراوە. ئەگەر نەخشەی سەیدان A، جەژنیکان، گردەچاڵ، بەرحوشتر یان شاکارت هەیە، لە خوارەوە پێمان بڵێ.', ['maps', '/maps', 'نەخشەکان ببینە']],
  ['ئایا ئەمە ماڵپەڕی حکومییە؟', 'نەخێر. ماڵپەڕێکی نافەرمییە و تەنها گەڕان لە لیستە بڵاوکراوەکان ئاسان دەکات.'],
]

// The same suggestion form as before; sending is done by basit.dev/suggest.js, loaded in support.html.
// [kind, colour, what to write]
const KINDS = [
  ['پێشنیار', '#f2b33d', 'بیرۆکەکەت چییە؟'],
  ['هەڵە لە لیستەکەدا', '#e4694a', 'ناوی تەواو، کەرت و ژمارەی زەوی، و هەڵەکە چییە'],
  ['لیست یان نەخشەی نوێ', '#4f9fc4', 'کام لیست یان نەخشە؟ ئەگەر لینکت هەیە لێرە دایبنێ'],
  ['دەستخۆشی', '#49a86a', 'نامەکەت لێرە بنووسە'],
]

export default function Support({ nav, go }) {
  const [kind, setKind] = useState(0)
  return (
    <div className="plain help">
      <header className="slim">
        {nav}
        <h1>پشتگیری</h1>
        <p>وەڵامەکە لێرە بدۆزەرەوە، یان نامەیەکم بۆ بنێرە.</p>
      </header>
      <main>
        <section className="faq">
          <h2>پرسیارە باوەکان</h2>
          <div>
            {QUESTIONS.map(([q, a, link]) => (
              <details key={q} name="faq">
                <summary>{q}</summary>
                <p>{a}</p>
                {link && <a href={link[1]} onClick={go && ((e) => { e.preventDefault(); go(link[0]) })}>{link[2]}</a>}
              </details>
            ))}
          </div>
        </section>

        <form className="suggest" data-suggest="زەوینامە" onReset={() => setKind(0)}>
          <h2>وەڵامەکەت نەدۆزییەوە؟</h2>
          <fieldset className="plots">
            <legend>نامەکەت دەربارەی چییە؟</legend>
            {KINDS.map(([k, c], i) => (
              <label key={k} style={{ '--c': c }}><input type="radio" name="kind" value={k} defaultChecked={!i} onChange={() => setKind(i)} /><span>{k}</span></label>
            ))}
          </fieldset>
          <textarea name="message" maxLength={1200} rows={4} placeholder={KINDS[kind][2]} aria-label="نامەکەت" />
          <input name="name" maxLength={60} placeholder="ناوت (ئارەزوومەندانە)" aria-label="ناوت (ئارەزوومەندانە)" autoComplete="name" />
          <div className="send">
            <button type="button" data-send="whatsapp">ناردن بە واتسئاپ</button>
            <button type="button" data-send="gmail">ناردن بە ئیمەیڵ</button>
          </div>
          <p data-status="" role="status" />
        </form>
        <Footer />
      </main>
    </div>
  )
}
