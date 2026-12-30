import Footer from './Footer.jsx'

const QUESTIONS = [
  ['ناوەکەم نەدۆزرایەوە', 'تەنها ناوی خۆت و باوکت بنووسە. هەندێک ژمارەی زنجیرە (27988 تا 28419) لە فایلەکاندا نەبوون، بۆیە لە لیستی فەرمیش دڵنیا ببەرەوە.'],
  ['کێ لەم لیستەدایە؟', 'ئەو فەرمانبەرانەی ناویان لە لیستە بڵاوکراوەکانی هەولێر (لەگەڵ عەنکاوە، شەمامک، ڕزگاری و خەبات) و قۆناغی یەکەمی سلێمانیدا هەیە.'],
  ['نەخشەی کەرتەکەم نییە', 'ئێستا نەخشەی گرد عرق ١ و ٢، خەرابەدراو، دارەبەن، دارەتوو و سەیدان B دانراوە. ئەگەر نەخشەی سەیدان A، جەژنیکان، گردەچاڵ، بەرحوشتر یان شاکارت هەیە، لێرەوە پێمان بڵێ.'],
  ['ئایا ئەمە ماڵپەڕی حکومییە؟', 'نەخێر. ماڵپەڕێکی نافەرمییە و تەنها گەڕان لە لیستە بڵاوکراوەکان ئاسان دەکات.'],
]

// The same suggestion form as before; sending is done by basit.dev/suggest.js, loaded in support.html.
const KINDS = [['پێشنیار', '#f2b33d'], ['هەڵە لە لیستەکەدا', '#e4694a'], ['لیست یان نەخشەی نوێ', '#4f9fc4'], ['دەستخۆشی', '#49a86a']]

export default function Support({ nav }) {
  return (
    <div className="plain">
      <header className="slim">
        {nav}
        <h1>پشتگیری</h1>
      </header>
      <main>
        <form className="suggest" data-suggest="زەوینامە">
          <h2>پێشنیارت هەیە؟</h2>
          <p>هەڵەیەکت بینی یان بیرۆکەیەکت هەیە؟ بۆم بنووسە.</p>
          <div className="plots" role="group" aria-label="جۆری نامەکە">
            {KINDS.map(([k, c], i) => (
              <label key={k} style={{ '--c': c }}><input type="radio" name="kind" value={k} defaultChecked={!i} /><span>{k}</span></label>
            ))}
          </div>
          <textarea name="message" maxLength={1200} rows={4} placeholder="نامەکەت لێرە بنووسە" aria-label="نامەکەت" />
          <input name="name" maxLength={60} placeholder="ناوت (ئارەزوومەندانە)" aria-label="ناوت (ئارەزوومەندانە)" autoComplete="name" />
          <div className="send">
            <button type="button" data-send="whatsapp">ناردن بە واتسئاپ</button>
            <button type="button" data-send="gmail">ناردن بە ئیمەیڵ</button>
          </div>
          <p data-status="" role="status" />
        </form>

        <section className="faq">
          <h2>پرسیارە باوەکان</h2>
          {QUESTIONS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>
        <Footer />
      </main>
    </div>
  )
}
