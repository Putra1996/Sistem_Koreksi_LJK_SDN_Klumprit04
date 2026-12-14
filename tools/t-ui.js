const boot = require('./harness');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const btn = (d, re) => Array.from(d.querySelectorAll('button')).find((b) => re.test(txt(b)));
const setVal = (w, el, v) => {
  el.focus();
  const proto = el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
  el.dispatchEvent(new w.Event('input', { bubbles: true }));
};
const answerInput = (d) => d.querySelector('input[placeholder*="Rentetan"]');
const card = (d, n) => Array.from(d.querySelectorAll('div')).filter((el) => {
  const t = txt(el);
  return el.querySelectorAll('button').length >= 6 && t.startsWith('No. ' + n + 'A') && t.length < 40;
})[0];
(async () => {
  const w = await boot();
  const d = w.document, root = d.getElementById('root');
  click(w, btn(d, /^🗝 Kunci Jawaban$/)); await wait(400);
  setVal(w, d.querySelector('textarea'), 'A B CD E B'); await wait(300);
  // per-number strip
  const strip = txt(root).match(/Per nomor:([\s\S]{0,120})/);
  console.log('strip:', strip ? strip[1].trim().slice(0, 70) : 'missing');
  // board toggle
  const tl = btn(d, /klik huruf per nomor/);
  click(w, tl); await wait(300);
  console.log('board open:', !!btn(d, /Sembunyikan papan/));
  const boardCards = Array.from(d.querySelectorAll('div')).filter((el) => /^No\. \d+A ?B ?C ?D ?E ?(kosong)?$/.test(txt(el)));
  console.log('board cards:', boardCards.length, boardCards[2] && txt(boardCards[2]));
  if (!boardCards.length) {
    const dump = Array.from(d.querySelectorAll('div')).map(txt).filter((t) => /^No\. /.test(t) && t.length < 40);
    console.log('no-columns sample:', dump.slice(0, 6));
    console.log('has papan text:', /papan pilih/.test(txt(root)));
  }
  // click C then D on number 3 (already CD) -> toggling C removes it
  const c3 = boardCards[2];
  if (!c3) { console.log('skip board clicks'); }
  const letters = (n) => Array.from(n.querySelectorAll('button')).map(txt);
  if (c3) { console.log('card3 buttons:', letters(c3)); click(w, c3.querySelectorAll('button')[0]); await wait(250); }
  console.log('after clicking A on no.3:', JSON.stringify(d.querySelector('textarea').value));
  // scoring page: multi mode + click two letters on one number
  click(w, btn(d, /Koreksi & Nilai/)); await wait(500);
  const tog = btn(d, /Aktifkan Multi Jawaban/);
  console.log('toggle found:', !!tog);
  if (tog) { click(w, tog); await wait(300); }
  console.log('toggle now:', btn(d, /Multi Jawaban: AKTIF/) ? 'ON' : 'OFF');
  const c4 = card(d, 4);
  console.log('card4:', c4 && txt(c4).slice(0, 18));
  if (!c4) { const s = Array.from(d.querySelectorAll('div')).map(txt).filter((t) => /^No\. 4/.test(t) && t.length < 30); console.log('no4 sample:', s.slice(0,4)); return; }
  const b4 = c4.querySelectorAll('button');
  click(w, b4[4]); await wait(200); // E
  click(w, Array.from(card(d, 4).querySelectorAll('button'))[3]); await wait(250); // D
  console.log('answer input:', JSON.stringify(answerInput(d).value));
  console.log('BENAR:', (txt(root).match(/BENAR\s*(\d+)/) || [])[1]);
})();
