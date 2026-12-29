// Our own design. The sending code is shared by all projects: https://www.basit.dev/suggest.js
const KINDS = [['پێشنیار', '#f2b33d'], ['هەڵە لە لیستەکەدا', '#e4694a'], ['پرسیار', '#4f9fc4'], ['دەستخۆشی', '#49a86a']]

export default function Suggest() {
  return (
    <main className="solo">
      <a className="home" href="/">زەوینامە</a>
      <form className="suggest" data-suggest="زەوینامە">
        <h1>پێشنیارت هەیە؟</h1>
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
      <a className="back" href="/">گەڕانەوە بۆ گەڕان لە لیستەکە</a>
    </main>
  )
}
