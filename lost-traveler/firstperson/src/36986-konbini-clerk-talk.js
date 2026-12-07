// ---------------------------------------------------------------- talk: the clerk (店員さん) at みなとマート's register
// With goods in your hands or basket you can also ask to pay for them (お会計: 36988-konbini-checkout.js).
// Ask for a 肉まん from the steamer (ありますか？ → how many?) or one of the hot snacks in the warmer beside the register.
// He fetches it (36987-konbini-clerk-3d.js walks him there), then the konbini routine from content/konbini.md:
// the point card (a yes/no question: はい is a gentle miss), the bag (+3円), and the price, said in kana only:
// you pick what you heard (the other two tickets swap the digits, ひゃくはちじゅう vs はちじゅう…). He hands it over and E eats it.
// Lines are made per order by kbOrder(), since every order has its own price; the voice harvest (3699) lists them all.
// fetch: 'warmer' | 'steamer' (narrator line, wait) sends him to the case; order: the item id; give: true hands it to you.
VOICES.tenin = 'fish-8fb06bac5bff4f51936abd2a36df1535'; BUILTIN_VOICE.tenin = { like: /otoya|hattori|ichiro|keita|male/i, pitch: 1.05 };   // 364-voice.js: a Fish Audio voice (lines saved as mp3s by tools/fetch-voices.mjs, or made by the voice helper)
TALK_ROLE.tenin = { en: 'clerk · みなとマート', zh: '店员 · みなとマート' };

// what is on sale at the register (prices as on the ホットスナック sign and the 肉まん card, 178-konbini-textures.js)
const KB_HOT = [
  { id: 'niku', jp: '{肉|にく}まん', ro: 'nikuman', en: 'steamed meat bun', zh: '肉包', yen: 150, at: 'steamer' },
  { id: 'karaage', jp: 'からあげ', ro: 'karaage', en: 'fried chicken', zh: '炸鸡块', yen: 220, at: 'warmer' },
  { id: 'korokke', jp: 'コロッケ', ro: 'korokke', en: 'croquette', zh: '可乐饼', yen: 120, at: 'warmer' },
  { id: 'furanku', jp: 'フランク', ro: 'furanku', en: 'frankfurter', zh: '法兰克福香肠', yen: 180, at: 'warmer' },
  { id: 'takoyaki', jp: 'たこやき', ro: 'takoyaki', en: 'takoyaki', zh: '章鱼烧', yen: 300, at: 'warmer' },
  { id: 'burger', jp: 'ハンバーガー', ro: 'hanbāgā', en: 'hamburger', zh: '汉堡', yen: 280, at: 'warmer' },
];
// a price read out in kana and romaji (up to 9999円: the checkout's totals, 36988)
function kbYenSay(n) {
  const S = ['', 'せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'ろくせん', 'ななせん', 'はっせん', 'きゅうせん'];
  const SR = ['', 'sen', 'nisen', 'sanzen', 'yonsen', 'gosen', 'rokusen', 'nanasen', 'hassen', 'kyūsen'];
  const th = Math.floor(n / 1000) % 10;
  const H = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
  const HR = ['', 'hyaku', 'nihyaku', 'sanbyaku', 'yonhyaku', 'gohyaku', 'roppyaku', 'nanahyaku', 'happyaku', 'kyūhyaku'];
  const D = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'], DR = ['', 'ichi', 'ni', 'san', 'yon', 'go', 'roku', 'nana', 'hachi', 'kyū'];
  const h = Math.floor(n / 100) % 10, t = Math.floor(n / 10) % 10, o = n % 10;
  const kana = S[th] + H[h] + (t ? (t > 1 ? D[t] : '') + 'じゅう' : '') + (o === 4 ? 'よ' : D[o]);
  const ro = [SR[th], HR[h], t ? (t > 1 ? DR[t] : '') + 'jū' : '', o === 4 ? 'yo' : DR[o]].filter(Boolean).join('-');
  return { kana, ro };
}
// two wrong amounts that sound alike: the digits swapped round (180 → 108, 810), or ten times more or less (300 → 30, 3000)
function kbYenDecoys(n) {
  const s = String(n), out = new Set();
  const perm = (a, p = '') => a.length ? a.forEach((c, i) => perm([...a.slice(0, i), ...a.slice(i + 1)], p + c)) : p[0] !== '0' && +p !== n && out.add(+p);
  perm([...s]);
  const list = [...out].sort((a, b) => Math.abs(a - n) - Math.abs(b - n)).slice(0, 2);
  for (const x of [n * 10, n % 10 === 0 ? n / 10 : n + 10]) if (list.length < 2 && !list.includes(x)) list.push(x);
  return list;
}
const kbNum = (n, k) => k === 2 ? { jp: 'おふたつ', ro: 'o-futatsu', en: 'two', zh: '两个' } : { jp: 'おひとつ', ro: 'o-hitotsu', en: 'one', zh: '一个' };

// one order: X is the item, k how many. He fetches it, asks about the point card and the bag, then says the price
function kbOrder(it, k = 1) {
  const X = it.id + k, base = it.yen * k, cnt = kbNum(it, k);
  const lines = [
    { id: 'c_' + X, order: it.id, n: k, jp: `${it.jp} ${cnt.jp}ですね。{少々|しょうしょう} お{待|ま}ちください。`, ro: `${it.ro[0].toUpperCase() + it.ro.slice(1)} ${cnt.ro} desu ne. Shōshō omachi kudasai.`,
      en: `${k === 2 ? 'Two' : 'One'} ${it.en}${k === 2 ? 's' : ''}. Just a moment, please.`, zh: `${cnt.zh}${it.zh}是吧。请稍等。`, act: 'nod' },
    { id: 'f_' + X, by: 'narr', jp: '……', ro: '', en: it.at === 'steamer' ? '(He takes it out of the steamer with tongs.)' : '(He takes it out of the warm case.)', zh: it.at === 'steamer' ? '（他用夹子从蒸笼里取出来。）' : '（他从保温柜里取出来。）', fetch: it.at, wait: true },
    { id: 'p_' + X, jp: 'ポイントカードは お{持|も}ちですか？', ro: 'Pointo kādo wa o-mochi desu ka?', en: 'Do you have a point card?', zh: '您有积分卡吗？',
      choices: [
        { jp: 'いいえ、ありません。', ro: 'Iie, arimasen.', en: "No, I don't.", zh: '没有。', next: 'b_' + X },
        { jp: 'はい。', ro: 'Hai.', en: 'Yes.', zh: '有。', next: 'pm_' + X, miss: true },
      ] },
    { id: 'pm_' + X, jp: 'では、カードを どうぞ。', ro: 'Dewa, kādo o dōzo.', en: 'Then, your card please.', zh: '那请出示卡片。', act: 'offer' },
    { by: 'narr', jp: '（ポイントカードは {持|も}っていない…）', ro: '(Pointo kādo wa motte inai…)', en: "(You don't have a point card! It's a yes/no question: answer いいえ.)", zh: '（你没有积分卡！这是是非题：回答いいえ。）', next: 'p_' + X },
    { id: 'b_' + X, jp: '{袋|ふくろ}は ご{利用|りよう}ですか？', ro: 'Fukuro wa go-riyō desu ka?', en: 'Would you like a bag?', zh: '需要袋子吗？',
      choices: [
        { jp: 'はい、お{願|ねが}いします。', ro: 'Hai, onegaishimasu.', en: 'Yes, please.', zh: '要，麻烦了。', next: 'y1_' + X },
        { jp: 'いいえ、{大丈夫|だいじょうぶ}です。', ro: 'Iie, daijōbu desu.', en: "No, I'm fine.", zh: '不用了。', next: 'y0_' + X,
          reward: { place: 'コンビニ', jp: '大丈夫です', ro: 'Daijōbu desu', en: "I'm fine (no, thank you)", zh: '不用了' } },
      ] },
  ];
  for (const bag of [1, 0]) {
    const n = base + bag * 3, say = kbYenSay(n), Y = bag + '_' + X;
    const amt = { jp: `{${n}|${say.kana}}{円|えん}`, ro: `${say.ro} en` };
    // the tickets: what you heard, in digits (the right one sits in a different place for each price)
    const opts = [n, ...kbYenDecoys(n)], r = n % 3;
    const order = [opts[(3 - r) % 3], opts[(4 - r) % 3], opts[(5 - r) % 3]];
    lines.push(
      { id: 'y' + Y, jp: `${say.kana}{円|えん}です。`, ro: '', en: bag ? "(With the bag, that's… how much? Listen!)" : "(That's… how much? Listen!)", zh: bag ? '（加上袋子，一共多少钱？仔细听！）' : '（一共多少钱？仔细听！）',
        choices: order.map(v => ({ jp: `${v}{円|えん}ですね。`, ro: `${v} en desu ne.`, en: `${v} yen, right?`, zh: `${v}日元，对吧？`, next: (v === n ? 'pay' : 'fix') + Y, miss: v !== n })) },
      { id: 'fix' + Y, jp: `あ、いえ、${amt.jp}です。`, ro: `A, ie, ${amt.ro} desu.`, en: `Oh, no: it's ${n} yen.`, zh: `啊，不是，是${n}日元。`, act: 'nod', next: 'pay' + Y },
      { id: 'pay' + Y, by: 'narr', jp: `（${amt.jp}を はらう）`, ro: `(${amt.ro} o harau)`, en: `(You pay ${n} yen.)`, zh: `（你付了${n}日元。）`, pay: n, next: 'chodo' },
    );
  }
  return lines;
}

VERBS.hanasu = VERBS.hanasu || { r: [['話', 'はな'], ['す', '']], ro: 'hanasu', en: 'Talk', zh: '说话' };
const KONBINI_CLERK_TALK = {
  who: 'tenin', name: '店員さん',
  lines: [
    { jp: 'いらっしゃいませ！', ro: 'Irasshaimase!', en: 'Welcome!', zh: '欢迎光临！', face: 'smile', act: 'bow', introduce: true,
      choices: [
        { jp: 'すみません、{肉|にく}まん ありますか？', ro: 'Sumimasen, nikuman arimasu ka?', en: 'Excuse me, do you have steamed meat buns?', zh: '请问，有肉包吗？', next: 'niku',
          reward: { place: 'コンビニ', jp: '肉まんありますか', ro: 'Nikuman arimasu ka', en: 'Do you have meat buns?', zh: '有肉包吗？' } },
        { jp: 'ホットスナックを ください。', ro: 'Hotto sunakku o kudasai.', en: 'A hot snack, please.', zh: '请给我热食。', next: 'snack' },
        { jp: 'いいえ、{大丈夫|だいじょうぶ}です。', ro: 'Iie, daijōbu desu.', en: "No, I'm fine.", zh: '不用了。', next: 'later' },
      ] },
    { id: 'later', jp: 'はい、ごゆっくり どうぞ。', ro: 'Hai, go-yukkuri dōzo.', en: 'Sure, take your time.', zh: '好的，您慢慢看。', face: 'smile', act: 'nod', end: true },
    { id: 'niku', jp: 'はい、ございます！ おいくつですか？', ro: 'Hai, gozaimasu! O-ikutsu desu ka?', en: 'Yes, we do! How many?', zh: '有的！要几个？', face: 'smile', act: 'nod',
      choices: [
        { jp: 'ひとつ ください。', ro: 'Hitotsu kudasai.', en: 'One, please.', zh: '请给我一个。', next: 'c_niku1' },
        { jp: 'ふたつ ください。', ro: 'Futatsu kudasai.', en: 'Two, please.', zh: '请给我两个。', next: 'c_niku2' },
      ] },
    { id: 'snack', jp: 'はい、どれに なさいますか？', ro: 'Hai, dore ni nasaimasu ka?', en: 'Sure, which one would you like?', zh: '好的，您要哪个？', act: 'point',
      choices: KB_HOT.slice(1).map(it => ({ jp: `${it.jp}を ください。`, ro: `${it.ro[0].toUpperCase() + it.ro.slice(1)} o kudasai.`, en: `The ${it.en}, please.`, zh: `请给我${it.zh}。`, next: 'c_' + it.id + '1' })) },
    { id: 'chodo', jp: 'ちょうど いただきます。', ro: 'Chōdo itadakimasu.', en: 'Exact change, thank you.', zh: '正好，收您钱了。', act: 'nod' },
    { jp: 'お{待|ま}たせしました。どうぞ！', ro: 'Omatase shimashita. Dōzo!', en: 'Sorry to keep you waiting. Here you go!', zh: '让您久等了。请拿好！', face: 'smile', act: 'offer', give: true },
    { id: 'bye', jp: 'ありがとうございました！ また お{越|こ}しくださいませ。', ro: 'Arigatō gozaimashita! Mata okoshi kudasaimase.', en: 'Thank you very much! Please come again.', zh: '非常感谢！欢迎再次光临。', face: 'smile', act: 'bow', end: true },
    ...kbOrder(KB_HOT[0], 1), ...kbOrder(KB_HOT[0], 2),
    ...KB_HOT.slice(1).flatMap(it => kbOrder(it, 1)),
  ],
};
