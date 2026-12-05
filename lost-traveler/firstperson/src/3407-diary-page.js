// ---------------------------------------------------------------- にっき diary: a second spread in the 手帳 (3405), behind an index tab
// Left page: today's entry, built from the log (3406-diary-log.js) as past-tense sentences with one blank each.
// Pick the right word for the blank and the line is written in; tap a written line to hear it. Flip back with ‹ › to earlier days.
// Right page: today at a glance (stamps, words, yen, people you met).
// Ending the day: after 佐藤さん's おやすみなさい and dinner (goal step 'diary', 36990), or any time with ?debug, an おやすみなさい button saves the page to localStorage 'diary' and starts a new one.
// (To clear old pages: localStorage.removeItem('diary'))
let DY_HIST = []; try { DY_HIST = JSON.parse(localStorage.getItem('diary') || '[]') || []; } catch (e) {}
let DY_FILL = {}, dyView = -1, dySaid = [];   // chosen word per line today; -1 = today's page, else an index into DY_HIST; what each shown line says
const dyR = s => s.replace(/\{([^|}]+)\|([^}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');   // {漢字|かんじ} → ruby
const dyK = s => s.replace(/\{([^|}]+)\|([^}]+)\}/g, '$2').replace(/％/g, '');        // → kana, for the voice
const dyV = (jp, ro, en, zh) => ({ jp, ro, en, zh });
const dyDate = d => `${d.getMonth() + 1}月${d.getDate()}日（${'日月火水木金土'[d.getDay()]}）`;
const DY_VERB = {
  tsuku: dyV('{着|つ}きました', 'tsukimashita', 'arrived', '到了'), aruku: dyV('{歩|ある}きました', 'arukimashita', 'walked', '走了'),
  au: dyV('{会|あ}いました', 'aimashita', 'met', '见到了'), kiku: dyV('{聞|き}きました', 'kikimashita', 'asked', '问了'),
  benkyo: dyV('{勉強|べんきょう}しました', 'benkyō shimashita', 'studied', '学了'), nomu: dyV('{飲|の}みました', 'nomimashita', 'drank', '喝了'),
  kau: dyV('{買|か}いました', 'kaimashita', 'bought', '买了'), taberu: dyV('{食|た}べました', 'tabemashita', 'ate', '吃了'), neru: dyV('{寝|ね}ました', 'nemashita', 'slept', '睡了'),
};
const DY_NUM = ['', '{一|ひと}つ', '{二|ふた}つ', '{三|みっ}つ', '{四|よっ}つ', '{五|いつ}つ', '{六|むっ}つ', '{七|なな}つ', '{八|やっ}つ', '{九|ここの}つ', '{十|とお}'];
const DY_NUM_RO = ['', 'hitotsu', 'futatsu', 'mittsu', 'yottsu', 'itsutsu', 'muttsu', 'nanatsu', 'yattsu', 'kokonotsu', 'tō'];
const DY_WHO = { tanaka: '{田中|たなか}{先生|せんせい}', barista: '{店員|てんいん}さん', ekiin: '{駅員|えきいん}さん', sato: '{佐藤|さとう}さん', shoten: '{本屋|ほんや}さん', shika: '{歯医者|はいしゃ}さん', kuraya: 'くらやの {人|ひと}' };
// one sentence: ％ is the blank, opts[0] is the right word (any: every word is right, e.g. how the day felt)
const dyS = (key, jp, ro, en, zh, opts, any) => ({ key, jp, ro, en, zh, opts, any });
function diaryLines() {
  const V = DY_VERB, has = (k, d) => DIARY_LOG.some(e => e.kind === k && (d === undefined || e.data === d)), out = [];
  out.push(DY_HIST.length === 0
    ? dyS('start', '{今日|きょう}、みなと{駅|えき}に ％。', 'Kyō, Minato-eki ni %.', 'Today I % at Minato Station.', '今天%港站。', [V.tsuku, V.nomu, V.neru])
    : dyS('start', '{今日|きょう}も {町|まち}を ％。', 'Kyō mo machi o %.', 'Today I % around town again.', '今天又在街上%。', [V.aruku, V.taberu, V.kau]));
  if (has('askway')) out.push(dyS('ekiin', '{駅員|えきいん}さんに {道|みち}を ％。', 'Ekiin-san ni michi o %.', 'I % the station staff the way.', '向站务员%路。', [V.kiku, V.taberu, V.neru]));
  if (has('met', 'tanaka')) out.push(dyS('tanaka', '{田中|たなか}{先生|せんせい}に ％。', 'Tanaka-sensei ni %.', 'I % Tanaka-sensei.', '%田中老师。', [V.au, V.kau, V.nomu]));
  if (has('class')) out.push(dyS('class', '{学校|がっこう}で {日本語|にほんご}を ％。', 'Gakkō de nihongo o %.', 'I % Japanese at school.', '在学校%日语。', [V.benkyo, V.nomu, V.kau]));
  const C = { hot: dyV('ホットコーヒー', 'hotto kōhī', 'a hot coffee', '热咖啡'), ice: dyV('アイスコーヒー', 'aisu kōhī', 'an iced coffee', '冰咖啡'), mizu: dyV('お{水|みず}', 'o-mizu', 'water', '水') };
  DIARY_LOG.filter(e => e.kind === 'order').forEach(e => out.push(dyS('order-' + e.data, 'カフェで ％を {頼|たの}みました。', 'Kafe de % o tanomimashita.', 'At the café I ordered %.', '在咖啡店点了%。',
    e.data === 'ice' ? [C.ice, C.hot, C.mizu] : [C.hot, C.ice, C.mizu])));
  if (has('met', 'sato')) out.push(dyS('sou', '％{荘|そう}に とまります。', '%-sō ni tomarimasu.', "I'm staying at %-sō.", '我住在%庄。', [dyV('さくら', 'sakura', 'Sakura', 'さくら'), dyV('さくま', 'sakuma', 'Sakuma', 'さくま'), dyV('くらや', 'kuraya', 'Kuraya', 'くらや')]));   // 3689
  const dk = Object.keys(DRINKS), dOpt = id => { const d = DRINKS[id]; return dyV(d.r.map(([k, r]) => r ? `{${k}|${r}}` : k).join(''), d.ro, d.en.toLowerCase(), d.zh); };
  DIARY_LOG.filter(e => e.kind === 'drink').slice(0, 2).forEach(e => {
    const i = dk.indexOf(e.data);
    out.push(dyS('drink-' + e.data, '{自動販売機|じどうはんばいき}で ％を {買|か}いました。', 'Jidō hanbaiki de % o kaimashita.', 'I bought % from a vending machine.', '在自动售货机买了%。',
      [dOpt(e.data), dOpt(dk[(i + 1) % dk.length]), dOpt(dk[(i + 3) % dk.length])]));
  });
  const w = diaryStats().words;
  if (w > 0) {
    const N = n => n > 10 ? dyV('たくさん', 'takusan', 'lots of words', '很多词') : dyV(DY_NUM[n], DY_NUM_RO[n], n === 1 ? '1 word' : n + ' words', n + '个词');
    out.push(dyS('words', '{看板|かんばん}で {言葉|ことば}を ％ {覚|おぼ}えました。', 'Kanban de kotoba o % oboemashita.', 'I learned % from signs.', '从招牌上学了%。',
      w > 10 ? [N(11), N(1), N(2)] : [N(w), N(w < 10 ? w + 1 : w - 2), N(w > 1 ? w - 1 : 3)]));
  }
  out.push(dyS('end', '{今日|きょう}は ％ {一日|いちにち}でした。', 'Kyō wa % ichinichi deshita.', 'Today was a % day.', '今天是%的一天。',
    [dyV('{楽|たの}しい', 'tanoshii', 'fun', '开心'), dyV('{疲|つか}れた', 'tsukareta', 'tiring', '累人'), dyV('{不思議|ふしぎ}な', 'fushigi na', 'strange', '奇妙')], true));
  return out;
}
// the sentence with word o, or with a blank (the translation still shows the right word, unless any word is right)
function dyFill(L, o) {
  const hint = o || (L.any ? null : L.opts[0]);
  return { jp: dyR(L.jp).replace('％', o ? `<span class="w">${dyR(o.jp)}</span>` : '<span class="gap">　</span>'),
    say: o ? dyK(L.jp.replace('％', o.jp)) : '', ro: o ? L.ro.replace('%', o.ro) : '',
    en: L.en.replace('%', hint ? hint.en : '___'), zh: L.zh.replace('%', hint ? hint.zh : '___') };
}
const dyOrder = L => { const n = L.opts.length, s = [...L.key].reduce((a, c) => a + c.charCodeAt(0), 0) % n; return L.opts.map((_, i) => (i + s) % n); };
(() => {
  const st = document.createElement('style');
  st.textContent = `
#nbk .book{width:min(860px,calc(100% - 30px));margin-right:30px}
#nbk.dy .pg:not(.dyp),#nbk:not(.dy) .dyp{display:none}
#nbk .tabs{position:absolute;top:84px;right:-30px;display:flex;flex-direction:column;gap:6px}
#nbk .tab{writing-mode:vertical-rl;padding:14px 6px;border:0;border-radius:0 8px 8px 0;background:#CFC6AE;color:rgba(29,43,74,.55);font:900 13px var(--font);letter-spacing:.2em;cursor:pointer;box-shadow:inset 6px 0 6px -4px rgba(29,43,74,.35)}
#nbk .tab:hover{background:#E2DAC4}
#nbk .tab .bl small{margin:0 2px 0 0;font-size:9.5px;letter-spacing:.06em}
#nbk .tab.on{background:var(--pg);color:var(--ink);box-shadow:2px 2px 0 rgba(5,10,20,.25)}
#nbk .dnav{margin-left:auto;display:flex;gap:4px}
#nbk .dnav button{width:28px;height:28px;border:0;border-radius:50%;background:rgba(29,43,74,.08);color:var(--ink);font:900 16px var(--font);cursor:pointer}
#nbk .dnav button:disabled{opacity:.3;cursor:default}
#nbk .dlines{display:flex;flex-direction:column;gap:8px}
#nbk .dln{display:block;width:100%;padding:0;border:0;background:none;text-align:left;color:var(--ink);font:inherit}
#nbk .dln > *{display:block}
#nbk .dln b{font:900 17px/2.3 var(--font)}
#nbk .dln b rt{font:700 11px var(--font);color:#4A5878}
#nbk .dln .ro{font:600 11px var(--font);color:#6E7A93}
#nbk .dln .tr{font:500 12px var(--font);color:#5A6782}
#nbk button.dln{cursor:pointer}
#nbk button.dln:hover b{color:#33466E}
#nbk .dln .w{display:inline;color:var(--ink);padding:0 3px;background:linear-gradient(transparent 58%,rgba(255,201,60,.6) 58%,rgba(255,201,60,.6) 92%,transparent 92%)}
#nbk .dln .gap{display:inline-block;min-width:4.5em;border-bottom:2px dashed rgba(29,43,74,.4)}
#nbk .dln.todo{opacity:.35}
#nbk .dln.now{padding:8px 12px 10px;margin:0 -12px;border-radius:12px;background:rgba(255,201,60,.16)}
#nbk .chips{display:flex !important;flex-wrap:wrap;gap:8px;margin-top:8px}
#nbk .chip{padding:4px 14px;border:0;border-radius:999px;background:#fff;color:var(--ink);font:900 15px/2.2 var(--font);cursor:pointer;box-shadow:0 2px 0 rgba(29,43,74,.18),inset 0 0 0 1.5px rgba(29,43,74,.15)}
#nbk .chip rt{font:700 10px var(--font);color:#4A5878}
#nbk .chip:hover{background:#FFF6D8}
#nbk .chip.no{animation:dyNo .35s;opacity:.35;pointer-events:none}
@keyframes dyNo{20%,60%{transform:translateX(-4px)}40%,80%{transform:translateX(4px)}}
#nbk .dtip{margin-top:auto;padding-top:14px}
#nbk .dstat{display:flex;flex-direction:column;gap:10px}
#nbk .dstat .row{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:12px;background:#fff;box-shadow:0 2px 0 rgba(29,43,74,.12),inset 0 0 0 1.5px rgba(29,43,74,.12)}
#nbk .dstat .row b{display:block;font:900 15px/1.9 var(--font)}
#nbk .dstat .row b rt{font:700 10px var(--font);color:#4A5878}
#nbk .dstat .row small{display:block;font:700 10px var(--font);letter-spacing:.1em;color:#6E7A93}
#nbk .dstat .v{margin-left:auto;font:700 15px ui-monospace,Menlo,monospace;color:var(--red);text-align:right}
#nbk .dstat .v.who{font:900 13px/1.9 var(--font);color:var(--ink)}
#nbk .dstat .v rt{font:700 10px var(--font)}
#nbk .dsleep{padding:8px 16px;border:0;border-radius:999px;background:var(--ink);color:#fff;font:900 14px var(--font);cursor:pointer}
#nbk .dsleep small{margin-left:6px;font:700 9px var(--font);letter-spacing:.12em;color:var(--sun)}
#dyNight{position:fixed;inset:0;z-index:40;display:grid;place-content:center;text-align:center;background:#0B1226;color:#fff;font-family:var(--font);opacity:0;pointer-events:none;transition:opacity .8s}
#dyNight.on{opacity:1;pointer-events:auto}
#dyNight b{font:900 34px var(--font);letter-spacing:.12em}
#dyNight small{display:block;margin-top:10px;font:600 14px var(--font);color:#C5D0E6}
@media (max-width:680px){#nbk .book{width:100%;margin-right:0}#nbk .tabs{position:static;flex-direction:row;margin-bottom:6px}#nbk .tab{writing-mode:horizontal-tb;padding:6px 14px;border-radius:8px}}`;
  document.head.appendChild(st);
  const book = nbkEl.querySelector('.book'), tabs = document.createElement('div');
  tabs.className = 'tabs';
  tabs.innerHTML = '<button type="button" class="tab on" data-tab="">' + uiBtnLabel('てちょう', 'Notebook', '手帐') + '</button><button type="button" class="tab" data-tab="dy">' + uiBtnLabel('にっき', 'Diary', '日记') + '</button>';
  book.prepend(tabs);
  book.insertAdjacentHTML('beforeend', `
<div class="pg l dyp"><div class="top"><span class="seal">${uiIcon('book', '#FFC93C', 15)}</span><div><b>にっき</b><br><span class="dday"></span></div><span class="dnav"><button type="button" class="dprev">‹</button><button type="button" class="dnext">›</button></span></div>
<div class="dlines"></div><p class="tip dtip"></p></div>
<div class="pg r dyp"><div class="top"><span class="seal">${uiIcon('flower', '#FFC93C', 15)}</span><div><b class="dsumh"></b><br><span class="dsum"></span></div></div>
<div class="dstat"></div>
<div class="ft"><span class="dsl"></span><button type="button" class="btn ticket x"><span class="tk"></span><span class="lb dlb"></span></button></div></div>`);
  const night = document.createElement('div'); night.id = 'dyNight';
  night.innerHTML = '<div><b>おやすみなさい</b><small class="dnt"></small></div>';
  document.body.appendChild(night);
})();
function diaryPaint() {
  if (!nbkEl.classList.contains('dy')) return;
  const en = lang === 'en', q = c => nbkEl.querySelector(c), past = dyView >= 0 ? DY_HIST[dyView] : null;
  const tr = s => (en ? `<span class="ro">${s.ro}</span>` : '') + `<span class="tr">${en ? s.en : s.zh}</span>`;
  const n = past ? dyView + 1 : DY_HIST.length + 1, date = past ? past.date : dyDate(new Date());
  q('.dday').textContent = en ? `DAY ${n} · ${date}` : `第${n}天 · ${date}`;
  q('.dnav').style.display = DY_HIST.length ? '' : 'none';
  q('.dprev').disabled = dyView === 0;
  q('.dnext').disabled = dyView < 0;
  // left page: the entry
  dySaid = [];
  const written = s => { dySaid.push(s.say); return `<button type="button" class="dln" data-say="${dySaid.length - 1}"><b>${s.jp}</b>${tr(s)}</button>`; };
  let html, left = 0;
  if (past) html = past.lines.map(written).join('');
  else html = diaryLines().map((L, i) => {
    if (DY_FILL[L.key] !== undefined) return written(dyFill(L, L.opts[DY_FILL[L.key]]));
    const s = dyFill(L, null);
    if (left++) return `<div class="dln todo"><b>${s.jp}</b></div>`;
    return `<div class="dln now"><b>${s.jp}</b><span class="tr">${en ? s.en : s.zh}</span><div class="chips">`
      + dyOrder(L).map(j => `<button type="button" class="chip" data-line="${i}" data-o="${j}">${dyR(L.opts[j].jp)}</button>`).join('') + '</div></div>';
  }).join('');
  q('.dlines').innerHTML = html;
  q('.dtip').innerHTML = past ? (en ? 'Tap a line to hear it.' : '点一句听发音。')
    : left ? (en ? "Pick the right word for each blank to write today's diary." : '为每个空格选对词，写下今天的日记。')
    : 'きょうの にっき、かけました！<br>' + (en ? "Today's page is written. Tap a line to hear it." : '今天的日记写好了。点一句听发音。');
  // right page: the day at a glance
  const S = past ? past.stats : diaryStats();
  q('.dsumh').textContent = past ? 'この日の まとめ' : 'きょうの まとめ';
  q('.dsum').textContent = en ? 'THE DAY AT A GLANCE' : '这一天的总结';
  const row = (jp, l, v, cls = '') => `<div class="row"><div><b>${dyR(jp)}</b><small>${l}</small></div><span class="v ${cls}">${v}</span></div>`;
  q('.dstat').innerHTML = row('{駅|えき}スタンプ', en ? 'STAMPS' : '印章', `× ${S.stamps}`)
    + row('ことば', en ? 'NEW WORDS' : '新词', `× ${S.words}`)
    + row('{使|つか}ったお{金|かね}', en ? 'YEN SPENT' : '花的钱', `${S.yen}円`)
    + row('{会|あ}った{人|ひと}', en ? 'PEOPLE YOU MET' : '遇见的人', S.met.length ? dyR(S.met.map(w => DY_WHO[w] || w).join('、')) : '—', 'who');
  q('.dsl').innerHTML = !past && (params.has('debug') || goalStep === goalAt('diary')) ? `<button type="button" class="dsleep">おやすみなさい${goalStep === goalAt('diary') ? '' : '<small>TEST</small>'}</button>` : '';
  q('.dlb').innerHTML = uiBtnLabel('とじる', 'Close', '合上');
}
function diaryTab(on) {
  nbkEl.classList.toggle('dy', on);
  nbkEl.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', (t.dataset.tab === 'dy') === on));
  if (on) { dyView = -1; diaryPaint(); }
}
function diaryOpen() { notebookOpen(); diaryTab(true); }   // for the end of the day, once sleeping exists
// TEST ONLY: end the day. The page is saved (blanks you left get the right word), and a new day's page starts.
function diaryEndDay() {
  const lines = diaryLines().map(L => { const s = dyFill(L, L.opts[DY_FILL[L.key] ?? 0]); return { jp: s.jp, say: s.say, ro: s.ro, en: s.en, zh: s.zh }; });
  DY_HIST.push({ date: dyDate(new Date()), lines, stats: diaryStats() });
  if (goalStep === goalAt('diary')) goalReach(goalAt('day1done'));   // 329: Day 1 complete
  try { localStorage.setItem('diary', JSON.stringify(DY_HIST)); } catch (e) {}
  DIARY_LOG = []; DY_FILL = {}; diaryDayStart();
  notebookClose();
  const night = document.getElementById('dyNight');
  night.querySelector('.dnt').textContent = lang === 'en' ? 'Oyasuminasai · Good night' : 'Oyasuminasai · 晚安';
  night.classList.add('on');
  speak('おやすみなさい', 'narr');
  setTimeout(() => newDayMorning(night), 2600);   // 3694: wake up in bed the next morning, 「N日目」
}
nbkEl.addEventListener('click', e => {
  const t = e.target.closest('.tab, .chip, button.dln, .dprev, .dnext, .dsleep');
  if (!t) return;
  if (t.matches('.tab')) return diaryTab(t.dataset.tab === 'dy');
  if (t.matches('.dprev')) { dyView = dyView < 0 ? DY_HIST.length - 1 : dyView - 1; return diaryPaint(); }
  if (t.matches('.dnext')) { dyView = dyView + 1 >= DY_HIST.length ? -1 : dyView + 1; return diaryPaint(); }
  if (t.matches('.dsleep')) return diaryEndDay();
  if (t.matches('.dln')) return speak(dySaid[+t.dataset.say], 'narr');
  const L = diaryLines()[+t.dataset.line], o = +t.dataset.o;
  if (!L) return;
  if (o !== 0 && !L.any) return t.classList.add('no');   // not this one: it shakes and fades
  DY_FILL[L.key] = o;
  stampPon();   // 3685-stamp-reward.js
  speak(dyFill(L, L.opts[o]).say, 'narr');
  diaryPaint();
});
