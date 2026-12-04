// ================================================================ みなとマート (walk-in konbini): sign readings and textures
// The store is built in 179-build-konbini.js; its goods in 1785-konbini-goods.js. All the packaging here is made up:
// no real brands, only the kind of thing a Japanese konbini sells, labelled in simple Japanese you can tap and read.
Object.assign(hint, {
  kbOnigiri: { ruby: [['おにぎり', ''], ['・', ''], ['お', ''], ['弁当', 'べんとう']], ro: 'onigiri, obentō', en: 'Rice balls and boxed lunches', zh: '饭团・便当' },
  kbPan: { ruby: [['パン', ''], ['・', ''], ['サンドイッチ', '']], ro: 'pan, sandoitchi', en: 'Bread and sandwiches', zh: '面包・三明治' },
  kbNomimono: { ruby: [['飲', 'の'], ['み', ''], ['物', 'もの']], ro: 'nomimono', en: 'Drinks', zh: '饮料' },
  kbOkashi: { ruby: [['お', ''], ['菓子', 'かし']], ro: 'okashi', en: 'Sweets and snacks', zh: '零食' },
  kbCupmen: { ruby: [['カップめん', '']], ro: 'kappu-men', en: 'Cup noodles', zh: '杯面' },
  kbNichiyo: { ruby: [['日用品', 'にちようひん']], ro: 'nichiyōhin', en: 'Everyday goods: tissues, batteries, toothbrushes…', zh: '日用品' },
  kbZasshi: { ruby: [['雑誌', 'ざっし']], ro: 'zasshi', en: 'Magazines', zh: '杂志' },
  kbAisu: { ruby: [['アイス', '']], ro: 'aisu', en: 'Ice cream', zh: '冰淇淋' },
  kbAjiVanilla: { ruby: [['バニラ', ''], ['味', 'あじ']], ro: 'banira aji', en: 'Vanilla flavour', zh: '香草味' },
  kbAjiIchigo: { ruby: [['いちご', ''], ['味', 'あじ']], ro: 'ichigo aji', en: 'Strawberry flavour', zh: '草莓味' },
  kbAjiMatcha: { ruby: [['まっちゃ', ''], ['味', 'あじ']], ro: 'maccha aji', en: 'Matcha (green tea) flavour', zh: '抹茶味' },
  kbAjiChoco: { ruby: [['チョコ', ''], ['味', 'あじ']], ro: 'choko aji', en: 'Chocolate flavour', zh: '巧克力味' },
  kbAjiSoda: { ruby: [['ソーダ', ''], ['味', 'あじ']], ro: 'sōda aji', en: 'Soda flavour', zh: '苏打味' },
  kbAjiMango: { ruby: [['マンゴー', ''], ['味', 'あじ']], ro: 'mangō aji', en: 'Mango flavour', zh: '芒果味' },
  kbAjiBars: { ruby: [['アイスバー', '']], ro: 'aisu bā', en: 'Ice-cream bars (boxes)', zh: '冰棍（盒装）' },
  kbReji: { ruby: [['レジ', '']], ro: 'reji', en: 'The register: pay here', zh: '收银台' },
  kbToire: { ruby: [['トイレ', '']], ro: 'toire', en: 'Toilet', zh: '厕所' },
  kbStaff: { ruby: [['関係者', 'かんけいしゃ'], ['以外', 'いがい'], ['立入禁止', 'たちいりきんし']], ro: 'kankeisha igai tachiiri kinshi', en: 'Staff only', zh: '非工作人员禁止入内' },
  kbHotSnack: { ruby: [['ホットスナック', '']], ro: 'hotto sunakku', en: 'Hot snacks: fried chicken, croquettes, steamed buns. Ask at the register', zh: '热食：炸鸡、可乐饼、肉包，在收银台点' },
  kbKaraage: { ruby: [['からあげ', ''], ['220', 'にひゃくにじゅう'], ['円', 'えん']], ro: 'karaage, nihyaku-nijū en', en: 'Japanese fried chicken, 220 yen', zh: '日式炸鸡，220日元' },
  kbNikuman: { ruby: [['肉', 'にく'], ['まん', ''], ['150', 'ひゃくごじゅう'], ['円', 'えん']], ro: 'nikuman, hyaku-gojū en', en: 'Steamed pork bun, 150 yen', zh: '肉包，150日元' },
  kbOden: { ruby: [['おでん', ''], ['はじめました', '']], ro: 'oden hajimemashita', en: 'We have started selling oden (a sign every konbini puts up when it gets cold)', zh: '关东煮开卖了' },
  kbCoffee: { ruby: [['いれたて', ''], ['コーヒー', ''], ['R', 'アール'], ['100', 'ひゃく'], ['円', 'えん']], ro: 'iretate kōhī, āru hyaku en', en: 'Freshly made coffee, regular 100 yen. Buy a cup at the register, then pour it yourself', zh: '现煮咖啡，中杯100日元。先在收银台买杯子，再自己接' },
  kbShinhatsubai: { ruby: [['新発売', 'しんはつばい']], ro: 'shinhatsubai', en: 'New! (just on sale)', zh: '新品上市' },
  kbOsusume: { ruby: [['おすすめ', '']], ro: 'osusume', en: 'Recommended', zh: '推荐' },
  kbKago: { ruby: [['かご', ''], ['を', ''], ['どうぞ', '']], ro: 'kago o dōzo', en: 'Please take a basket', zh: '请用购物篮' },
  kbJidoDoa: { ruby: [['自動', 'じどう'], ['ドア', '']], ro: 'jidō doa', en: 'Automatic door', zh: '自动门' },
});
AREA_BADGE.konbini = 'みなとマート<small>Konbini · convenience store · tap the signs to read them</small>';

// ---------------------------------------------------------------- the goods: one atlas of 8 × 8 package faces
// shape: what is drawn in the cell. bag (crimped top and bottom), box, cup (a noodle cup's side), bread (a clear bag with
// the bread inside), oni (an onigiri's face: rice, nori, a label), sand (a sandwich cut open), bento (a lunch from above),
// mag (a magazine cover), ice (an ice cream from above), sweet (a dessert pack).
const KB_GOODS = [
  // 0–9: bags of snacks
  { shape: 'bag', bg: '#F7D64A', band: '#C8322B', name: 'ポテチ', sub: 'うすしお', pic: ['#F2B84A', '#E8A33A'] },
  { shape: 'bag', bg: '#4FA35A', band: '#FFFFFF', name: 'ポテチ', sub: 'のりしお', pic: ['#F2C25A', '#2E6B34'] },
  { shape: 'bag', bg: '#D8433F', band: '#FFE27A', name: 'ポテチ', sub: 'コンソメ', pic: ['#F2B84A', '#E8A33A'] },
  { shape: 'bag', bg: '#F28C3A', band: '#FFFFFF', name: 'えびせん', sub: 'えび', pic: ['#F6C08A', '#E86F4A'] },
  { shape: 'bag', bg: '#F49AB8', band: '#FFFFFF', name: 'ポップコーン', sub: 'キャラメル', pic: ['#FFF2C8', '#E8C070'] },
  { shape: 'bag', bg: '#8A5A3A', band: '#F3E2C2', name: 'せんべい', sub: 'しょうゆ', pic: ['#C98A4A', '#6E4022'] },
  { shape: 'bag', bg: '#7A4FB0', band: '#FFFFFF', name: 'グミ', sub: 'ぶどう', pic: ['#B07AE0', '#5A2E90'] },
  { shape: 'bag', bg: '#FFB3C7', band: '#E8527A', name: 'グミ', sub: 'もも', pic: ['#FFD2DC', '#F08AA4'] },
  { shape: 'bag', bg: '#7EC8EA', band: '#FFFFFF', name: 'ラムネ', sub: 'ソーダ', pic: ['#FFFFFF', '#BFE6F6'] },
  { shape: 'bag', bg: '#24324F', band: '#F2C230', name: 'あられ', sub: 'のりまき', pic: ['#E8C070', '#1E2A22'] },
  // 10–19: boxes of sweets
  { shape: 'box', bg: '#5A2E1E', band: '#E2B23A', name: 'チョコ', sub: 'ミルク', pic: ['#7A4A2E', '#3A1E12'] },
  { shape: 'box', bg: '#F28AA8', band: '#FFFFFF', name: 'いちご', sub: 'チョコ', pic: ['#E8527A', '#FFFFFF'] },
  { shape: 'box', bg: '#3E6FB8', band: '#FFFFFF', name: 'クッキー', sub: 'バター', pic: ['#E8C070', '#C8963A'] },
  { shape: 'box', bg: '#F3E2C2', band: '#C8322B', name: 'ビスケット', sub: 'ミルク', pic: ['#E8C070', '#B8863A'] },
  { shape: 'box', bg: '#C8322B', band: '#FFFFFF', name: 'スティック', sub: 'チョコ', pic: ['#E8C070', '#5A2E1E'], sticks: true },
  { shape: 'box', bg: '#F2C230', band: '#8A4A1E', name: 'キャラメル', sub: '12つぶ', pic: ['#C8863A', '#8A4A1E'] },
  { shape: 'box', bg: '#3EA88A', band: '#FFFFFF', name: 'ガム', sub: 'ミント', pic: ['#BFF0E0', '#FFFFFF'] },
  { shape: 'box', bg: '#E8A33A', band: '#FFFFFF', name: 'のどあめ', sub: 'はちみつ', pic: ['#F6D26A', '#C8863A'] },
  { shape: 'box', bg: '#D9B98A', band: '#6E4022', name: 'ワッフル', sub: 'メープル', pic: ['#E8B060', '#B07A3A'] },
  { shape: 'box', bg: '#FFFFFF', band: '#E8527A', name: 'ドーナツ', sub: '4こ入り', pic: ['#F6C08A', '#F49AB8'] },
  // 20–27: cup noodles
  { shape: 'cup', bg: '#FFFFFF', band: '#D8433F', name: 'しょうゆ', sub: 'カップめん' },
  { shape: 'cup', bg: '#FFFFFF', band: '#2F6FB8', name: 'シーフード', sub: 'カップめん' },
  { shape: 'cup', bg: '#FFFFFF', band: '#E8A80A', name: 'カレー', sub: 'カップめん' },
  { shape: 'cup', bg: '#F3E2C2', band: '#E86F2A', name: 'きつね', sub: 'うどん' },
  { shape: 'cup', bg: '#E8F0E0', band: '#3E8A4A', name: 'たぬき', sub: 'そば' },
  { shape: 'cup', bg: '#FFF2E0', band: '#F28C3A', name: 'やきそば', sub: 'ソース' },
  { shape: 'cup', bg: '#F3E2C2', band: '#8A5A3A', name: 'みそ', sub: 'ラーメン' },
  { shape: 'cup', bg: '#222428', band: '#FFFFFF', name: 'とんこつ', sub: 'ラーメン' },
  // 28–33: bread in clear bags
  { shape: 'bread', bg: '#9ED36A', band: '#2E7A34', name: 'メロンパン', pic: ['#F2D37A', '#D9A84A'] },
  { shape: 'bread', bg: '#C8322B', band: '#FFFFFF', name: 'あんぱん', pic: ['#B8722E', '#8A4A1E'] },
  { shape: 'bread', bg: '#E8A80A', band: '#8A3A1E', name: 'カレーパン', pic: ['#C8863A', '#8A5A2A'] },
  { shape: 'bread', bg: '#3E6FB8', band: '#FFFFFF', name: '食パン', pic: ['#F6E6C0', '#D9A84A'], loaf: true },
  { shape: 'bread', bg: '#F2C230', band: '#8A4A1E', name: 'クリームパン', pic: ['#F2C25A', '#D9A040'] },
  { shape: 'bread', bg: '#F49AB8', band: '#FFFFFF', name: 'ロールケーキ', pic: ['#FFF0E8', '#F49AB8'], roll: true },
  // 34–41: everyday goods
  { shape: 'box', bg: '#BFE0F0', band: '#2F6FB8', name: 'ティッシュ', sub: '5こ', pic: ['#FFFFFF', '#DDEEF6'] },
  { shape: 'box', bg: '#222428', band: '#F2C230', name: 'でんち', sub: '4本', pic: ['#F2C230', '#C8322B'] },
  { shape: 'box', bg: '#FFFFFF', band: '#3EA8D8', name: 'はブラシ', sub: 'ふつう', pic: ['#3EA8D8', '#FFFFFF'] },
  { shape: 'box', bg: '#F4F6FA', band: '#7A9AC8', name: 'マスク', sub: '7まい', pic: ['#FFFFFF', '#C8D8EC'] },
  { shape: 'box', bg: '#3EB0A0', band: '#FFFFFF', name: 'せんざい', sub: 'つめかえ', pic: ['#BFF0E8', '#FFFFFF'] },
  { shape: 'box', bg: '#F28C3A', band: '#FFFFFF', name: 'ノート', sub: 'A5', pic: ['#FFFFFF', '#F6D2B0'] },
  { shape: 'box', bg: '#E8EEF4', band: '#222428', name: 'ボールペン', sub: '黒', pic: ['#222428', '#FFFFFF'] },
  { shape: 'box', bg: '#5A6A7A', band: '#FFFFFF', name: 'くつした', sub: '25cm', pic: ['#8A9AAA', '#3A4A5A'] },
  // 42–46: onigiri (the label colour tells the filling, as in real stores)
  { shape: 'oni', band: '#F08A6A', name: 'さけ' },
  { shape: 'oni', band: '#F2C230', name: 'ツナマヨ' },
  { shape: 'oni', band: '#D8433F', name: 'うめ' },
  { shape: 'oni', band: '#3E6A3A', name: 'こんぶ' },
  { shape: 'oni', band: '#E8527A', name: 'めんたいこ' },
  // 47–48: sandwiches, cut open
  { shape: 'sand', name: 'ミックスサンド', layers: ['#F2D24A', '#6FB84A', '#F2A0A0', '#E8473A'] },
  { shape: 'sand', name: 'たまごサンド', layers: ['#F6E08A', '#F2D24A', '#F6E08A'] },
  // 49–53: boxed lunches from above
  { shape: 'bento', name: 'まくのうち', items: ['#C98A4A', '#E8C040', '#6FB84A', '#F08A6A'] },
  { shape: 'bento', name: 'からあげべんとう', items: ['#B8722E', '#A8662A', '#6FB84A', '#F2C230'] },
  { shape: 'bento', name: 'のりべん', items: ['#1E2A22', '#D9A84A', '#B8722E', '#F2C230'] },
  { shape: 'bento', name: 'ナポリタン', items: ['#E86F3A', '#E86F3A', '#6FB84A', '#F2A0A0'], pasta: true },
  { shape: 'bento', name: 'サラダ', items: ['#6FB84A', '#8ACB5A', '#E8473A', '#F2C230'], salad: true },
  // 54–57: desserts and dairy
  { shape: 'sweet', bg: '#F2C25A', band: '#8A4A1E', name: 'プリン', pic: ['#F6D26A', '#8A4A1E'] },
  { shape: 'sweet', bg: '#FFF0E8', band: '#F49AB8', name: 'シュークリーム', pic: ['#E8B060', '#FFF6E0'] },
  { shape: 'sweet', bg: '#F6E6C0', band: '#8A5A2A', name: 'ホットケーキ', pic: ['#D9A04A', '#F2C230'] },
  { shape: 'sweet', bg: '#FFFFFF', band: '#3E8A4A', name: 'ヨーグルト', pic: ['#FFFFFF', '#E8527A'] },
  // 58–63: ice cream, from above
  { shape: 'ice', bg: '#F6E6C0', band: '#8A5A2A', name: 'バニラ' },
  { shape: 'ice', bg: '#F49AB8', band: '#C8322B', name: 'いちご' },
  { shape: 'ice', bg: '#8ACB9A', band: '#2E6B34', name: 'まっちゃ' },
  { shape: 'ice', bg: '#5A2E1E', band: '#E2B23A', name: 'チョコ' },
  { shape: 'ice', bg: '#7EC8EA', band: '#2F6FB8', name: 'ソーダ' },
  { shape: 'ice', bg: '#F2C230', band: '#E86F2A', name: 'マンゴー' },
];
// prices: each product always has the same price, picked from its atlas cell (goods) or drink number
const KB_PRICES = [88, 98, 108, 120, 128, 138, 150, 160, 178, 198, 140, 248, 110, 130, 170, 220];
const kbPriceOf = (cell, drink) => drink ? [3, 4, 2, 5, 13, 6, 1, 12][cell % 8] : (cell * 7 + 3) % 16;
// the ice-cream freezer's seven bins, left to right: the flavour card over each [text, hint, colour] (179)
const KB_ICE_FLAVOURS = [['バニラ味', 'kbAjiVanilla', '#8A5A2A'], ['いちご味', 'kbAjiIchigo', '#C8322B'], ['まっちゃ味', 'kbAjiMatcha', '#2E6B34'],
  ['チョコ味', 'kbAjiChoco', '#5A2E1E'], ['ソーダ味', 'kbAjiSoda', '#2F6FB8'], ['マンゴー味', 'kbAjiMango', '#E86F2A'], ['アイスバー', 'kbAjiBars', '#3A3E46']];
// the magazines on the rack by the window (their own small atlas, 4 × 2)
const KB_MAGS = [
  { bg: '#E8527A', name: 'まんが', sub: '週刊', face: '#F6D2B8' }, { bg: '#2F6FB8', name: 'たび', sub: '日本の夏', face: '#8ACB9A' },
  { bg: '#F2C230', name: 'りょうり', sub: 'かんたん', face: '#E86F3A' }, { bg: '#FFFFFF', name: 'ファッション', sub: '秋', face: '#F6D2B8' },
  { bg: '#3EA88A', name: 'ゲーム', sub: '新作', face: '#7A4FB0' }, { bg: '#C8322B', name: 'スポーツ', sub: 'やきゅう', face: '#F6D2B8' },
  { bg: '#24324F', name: 'くるま', sub: '2027', face: '#BFC3C9' }, { bg: '#F49AB8', name: 'ねこ', sub: 'かわいい', face: '#F2C25A' },
];
// the drinks: bottles, cans and cartons, drawn on a see-through atlas (8 × 2 cells, each twice as tall as wide)
const KB_DRINKS = [
  { kind: 'pet', liquid: '#9CC86A', cap: '#2E7A34', label: '#FFFFFF', name: 'お茶', ink: '#2E7A34' },
  { kind: 'pet', liquid: '#B8DA8A', cap: '#E8F0E0', label: '#F6F1E6', name: 'さくら', ink: '#C0466A', round: true },
  { kind: 'pet', liquid: '#E8F4FA', cap: '#2F6FB8', label: '#2F6FB8', name: 'みず', ink: '#FFFFFF' },
  { kind: 'pet', liquid: '#B8763A', cap: '#6E4022', label: '#F3E2C2', name: 'ほうじ茶', ink: '#6E4022' },
  { kind: 'pet', liquid: '#C8863A', cap: '#C8322B', label: '#F2C230', name: 'むぎ茶', ink: '#8A3A1E' },
  { kind: 'pet', liquid: '#DDEEFA', cap: '#FFFFFF', label: '#3E8AD8', name: 'イオン', ink: '#FFFFFF' },
  { kind: 'pet', liquid: '#CFEFC0', cap: '#3E9C4A', label: '#3E9C4A', name: 'ソーダ', ink: '#FFFFFF' },
  { kind: 'pet', liquid: '#F2A030', cap: '#F28C3A', label: '#FFFFFF', name: 'オレンジ', ink: '#E86F2A' },
  { kind: 'pet', liquid: '#E6CDA8', cap: '#8A5A2A', label: '#F6EEE0', name: 'ミルクティー', ink: '#8A5A2A' },
  { kind: 'can', body: '#2A2420', band: '#E2B23A', name: 'コーヒー', ink: '#E2B23A' },
  { kind: 'can', body: '#E2C25A', band: '#FFFFFF', name: 'ビール', ink: '#8A3A1E' },
  { kind: 'can', body: '#1E1E24', band: '#7AE05A', name: 'パワー', ink: '#7AE05A' },
  { kind: 'carton', body: '#FFFFFF', band: '#2F6FB8', name: '牛乳', ink: '#2F6FB8' },
  { kind: 'carton', body: '#FFE0E8', band: '#E8527A', name: 'いちごミルク', ink: '#E8527A' },
  { kind: 'carton', body: '#E8D2B0', band: '#6E4022', name: 'コーヒー牛乳', ink: '#6E4022' },
  { kind: 'small', body: '#FFFFFF', band: '#3E8AD8', name: 'のむヨーグルト', ink: '#3E8AD8' },
];

// every glyph drawn below, loaded before the textures are painted (and painted again if the font comes in late)
const KB_GLYPHS = JSON.stringify([KB_GOODS, KB_MAGS, KB_DRINKS]) + 'みなとマートおにぎり・お弁当パンサンドイッチ飲み物お菓子カップめん日用品雑誌アイスレジトイレ関係者以外立入禁止ホットスナックからあげ肉まんコロッケフランクおでんはじめました大根たまごいれたてコーヒーRL新発売おすすめかごをどうぞ自動ドア温めますか円0123456789%増量タバコ番号でお伝えください年齢確認ATM24時間営業中ポイントカードWi-Fiマルチコピー味バー';
let kbFontsReady = false;
const kbFonts = Promise.race([
  Promise.all(['900', '700'].map(w => document.fonts.load(`${w} 64px "Zen Maru Gothic"`, KB_GLYPHS))),
  new Promise(r => setTimeout(r, 6000)),
]).then(() => { kbFontsReady = true; });
// a canvas texture that paints itself again once the konbini's glyphs have loaded
function kbTex(w, h, draw, repeat) {
  const t = canvasTex(w, h, draw, repeat);
  if (!kbFontsReady) kbFonts.then(() => { const c = t.image, g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height); t.needsUpdate = true; });
  return t;
}

// ---------------------------------------------------------------- small painters
function kbRound(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
function kbDots(g, cx, cy, rw, rh, cols, n, r) {        // a heap of round things (chips, candies, karaage) in a little oval
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, k = Math.sqrt((i + .5) / n);
    g.fillStyle = cols[i % cols.length]; g.beginPath(); g.ellipse(cx + Math.cos(a) * rw * k, cy + Math.sin(a) * rh * k, r, r * .8, a, 0, 7); g.fill();
  }
}
function kbShine(g, x, y, w, h) {                       // a soft plastic gloss down the left side
  const gr = g.createLinearGradient(x, 0, x + w, 0);
  gr.addColorStop(0, 'rgba(255,255,255,.0)'); gr.addColorStop(.18, 'rgba(255,255,255,.35)'); gr.addColorStop(.3, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.12)');
  g.fillStyle = gr; g.fillRect(x, y, w, h);
}
// one package face in the cell at (x, y), s pixels wide
function kbPaintGood(g, o, x, y, s) {
  g.save(); g.translate(x, y);
  const T = (t, ty, size, color, wt = 900, mw = s * .86) => canvasText(g, t, s / 2, ty, size, color, wt, 'center', mw);
  if (o.shape === 'bag' || o.shape === 'box' || o.shape === 'sweet') {
    g.fillStyle = o.bg; g.fillRect(0, 0, s, s);
    if (o.shape === 'bag') {   // crimped seals at the top and bottom
      g.fillStyle = shade(o.bg, .8); g.fillRect(0, 0, s, 9); g.fillRect(0, s - 9, s, 9);
      g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < s; i += 6) { g.fillRect(i, 0, 2, 9); g.fillRect(i, s - 9, 2, 9); }
    }
    g.fillStyle = o.band; g.fillRect(0, s * .14, s, s * .07);
    T(o.name, s * .36, s * .2, o.band === '#FFFFFF' ? '#FFFFFF' : o.band);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1;
    if (o.sticks) for (let i = 0; i < 7; i++) { g.fillStyle = o.pic[0]; g.fillRect(s * .22 + i * 11, s * .52, 6, s * .34); g.fillStyle = o.pic[1]; g.fillRect(s * .22 + i * 11, s * .52, 6, s * .2); }
    else kbDots(g, s * .5, s * .7, s * .26, s * .12, o.pic, 14, s * .085);
    g.fillStyle = 'rgba(255,255,255,.92)'; kbRound(g, s * .56, s * .47, s * .4, s * .14, 8); g.fill();
    canvasText(g, o.sub, s * .76, s * .54, s * .1, '#3A2A22', 700, 'center', s * .36);
    if (o.shape === 'sweet') { g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, 0, s, s * .1); }
    kbShine(g, 0, 0, s, s);
  } else if (o.shape === 'cup') {
    g.fillStyle = o.bg; g.fillRect(0, 0, s, s);
    g.fillStyle = o.band; g.fillRect(0, 0, s, s * .16); g.fillRect(0, s * .84, s, s * .16);
    for (let i = 0; i < s; i += 10) { g.fillStyle = shade(o.band, 1.15); g.fillRect(i, s * .16, 5, 4); }
    T(o.name, s * .44, s * .2, o.band);
    T(o.sub, s * .68, s * .11, o.bg === '#222428' ? '#FFFFFF' : '#3A2A22', 700);
    kbShine(g, 0, 0, s, s);
  } else if (o.shape === 'bread') {
    g.fillStyle = '#F4F6F8'; g.fillRect(0, 0, s, s);
    g.fillStyle = o.pic[1]; g.beginPath();
    if (o.loaf) { kbRound(g, s * .14, s * .3, s * .72, s * .58, 18); g.fill(); g.fillStyle = o.pic[0]; kbRound(g, s * .2, s * .4, s * .6, s * .44, 10); g.fill(); }
    else if (o.roll) { g.ellipse(s / 2, s * .62, s * .38, s * .26, 0, 0, 7); g.fill(); g.strokeStyle = o.pic[1]; g.lineWidth = 6; g.fillStyle = o.pic[0]; g.beginPath(); g.ellipse(s / 2, s * .62, s * .3, s * .19, 0, 0, 7); g.fill(); g.beginPath(); for (let a = 0; a < 14; a += .2) { const r = a * 1.6; g.lineTo(s / 2 + Math.cos(a) * r, s * .62 + Math.sin(a) * r * .65); } g.stroke(); }
    else { g.ellipse(s / 2, s * .62, s * .38, s * .28, 0, 0, 7); g.fill(); g.fillStyle = o.pic[0]; g.beginPath(); g.ellipse(s / 2, s * .58, s * .33, s * .22, 0, 0, 7); g.fill();
      if (o.name === 'メロンパン') { g.strokeStyle = o.pic[1]; g.lineWidth = 2; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(s / 2 + k * 12 - 30, s * .4); g.lineTo(s / 2 + k * 12 + 30, s * .78); g.stroke(); g.beginPath(); g.moveTo(s / 2 + k * 12 + 30, s * .4); g.lineTo(s / 2 + k * 12 - 30, s * .78); g.stroke(); } } }
    g.fillStyle = o.bg; kbRound(g, s * .08, s * .06, s * .84, s * .26, 10); g.fill();
    canvasText(g, o.name, s / 2, s * .19, s * .15, o.band, 900, 'center', s * .78);
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(s * .06, 0, s * .1, s);
  } else if (o.shape === 'oni') {   // rice, a nori band below, a coloured label with the filling's name
    g.fillStyle = '#F6F3EA'; g.fillRect(0, 0, s, s);
    g.fillStyle = 'rgba(200,196,180,.5)'; for (let i = 0; i < 160; i++) g.fillRect((i * 37) % s, (i * 53) % (s * .6), 3, 2);
    g.fillStyle = '#1E2A22'; g.fillRect(s * .22, s * .55, s * .56, s * .45);
    g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < s; i += 9) g.fillRect(s * .22, s * .55 + (i % 40), s * .56, 1);
    g.fillStyle = o.band; kbRound(g, s * .18, s * .4, s * .64, s * .2, 8); g.fill();
    canvasText(g, o.name, s / 2, s * .5, s * .12, '#FFFFFF', 900, 'center', s * .58);
    g.fillStyle = '#C8322B'; g.fillRect(s * .47, 0, s * .06, s * .4);   // the pull-tab strip
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 0, s, s * .05);
  } else if (o.shape === 'sand') {   // white bread, the filling in layers
    g.fillStyle = '#F4EEDC'; g.fillRect(0, 0, s, s);
    const n = o.layers.length, top = s * .2, bot = s * .86;
    o.layers.forEach((c, i) => { g.fillStyle = c; g.fillRect(s * .1, top + (bot - top) * i / n, s * .8, (bot - top) / n + 1); });
    g.fillStyle = '#E8D2A8'; g.fillRect(s * .1, top - 6, s * .8, 6); g.fillRect(s * .1, bot, s * .8, 6);
    g.fillStyle = '#FFFFFF'; kbRound(g, s * .14, s * .03, s * .72, s * .15, 6); g.fill();
    canvasText(g, o.name, s / 2, s * .1, s * .09, '#C8322B', 900, 'center', s * .66);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 0, s * .12, s);
  } else if (o.shape === 'bento') {   // a black tray, rice with a pickled plum, the side dishes, a label on the clear lid
    g.fillStyle = '#1E1E22'; g.fillRect(0, 0, s, s);
    g.fillStyle = o.pasta || o.salad ? o.items[0] : '#F8F6F0'; g.fillRect(s * .06, s * .06, s * .5, s * .88);
    if (o.pasta) { g.strokeStyle = '#F2A050'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(s * .3 + (i % 5) * 4, s * .5 + (i % 7) * 3, 10 + i % 9, i, i + 2); g.stroke(); } }
    else if (o.salad) kbDots(g, s * .31, s * .5, s * .2, s * .38, o.items, 30, 9);
    else { g.fillStyle = 'rgba(200,196,180,.6)'; for (let i = 0; i < 80; i++) g.fillRect(s * .08 + (i * 13) % (s * .46), s * .08 + (i * 29) % (s * .84), 3, 2); g.fillStyle = '#C8322B'; g.beginPath(); g.arc(s * .31, s * .5, 7, 0, 7); g.fill(); }
    if (o.name === 'のりべん') { g.fillStyle = '#1E2A22'; g.fillRect(s * .06, s * .06, s * .5, s * .88); }
    g.fillStyle = '#2A2A30'; g.fillRect(s * .58, s * .06, s * .36, s * .88);
    kbDots(g, s * .76, s * .3, s * .12, s * .16, o.items.slice(0, 2), 9, 11);
    kbDots(g, s * .76, s * .72, s * .12, s * .14, o.items.slice(2), 8, 9);
    g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, 0, s, s * .5);
    g.fillStyle = '#FFFFFF'; kbRound(g, s * .1, s * .76, s * .62, s * .16, 6); g.fill();
    canvasText(g, o.name, s * .41, s * .84, s * .09, '#C8322B', 900, 'center', s * .56);
  } else if (o.shape === 'ice') {   // a round cup from above
    g.fillStyle = '#E8EEF2'; g.fillRect(0, 0, s, s);
    g.fillStyle = o.band; g.beginPath(); g.arc(s / 2, s / 2, s * .46, 0, 7); g.fill();
    g.fillStyle = o.bg; g.beginPath(); g.arc(s / 2, s / 2, s * .4, 0, 7); g.fill();
    canvasText(g, o.name, s / 2, s / 2, s * .15, o.bg === '#5A2E1E' ? '#FFFFFF' : o.band, 900, 'center', s * .66);
    g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(s * .36, s * .3, s * .14, s * .06, -.6, 0, 7); g.fill();
  }
  g.restore();
}
function kbPaintMag(g, o, x, y, w, h) {
  g.save(); g.translate(x, y);
  g.fillStyle = o.bg; g.fillRect(0, 0, w, h);
  const ink = o.bg === '#FFFFFF' || o.bg === '#F2C230' ? '#C8322B' : '#FFFFFF';
  canvasText(g, o.name, w / 2, h * .12, w * .2, ink, 900, 'center', w * .9);
  g.fillStyle = o.face; g.beginPath(); g.ellipse(w / 2, h * .58, w * .3, h * .26, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(0,0,0,.65)'; g.beginPath(); g.ellipse(w / 2, h * .42, w * .3, h * .12, 0, Math.PI, 0); g.fill();   // hair
  g.fillStyle = '#2A2420'; for (const sx of [-1, 1]) g.fillRect(w / 2 + sx * w * .1 - 3, h * .56, 6, 8);
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(w * .06, h * .84, w * .5, h * .1);
  canvasText(g, o.sub, w * .31, h * .89, w * .1, '#2A2420', 700, 'center', w * .46);
  canvasText(g, '500円', w * .8, h * .9, w * .09, ink, 900, 'center');
  g.restore();
}
function kbPaintDrink(g, o, x, y, w, h) {
  g.save(); g.translate(x, y);
  if (o.kind === 'pet') {
    const bw = w * (o.round ? .62 : .56), bx = (w - bw) / 2, top = h * .12;
    g.fillStyle = o.cap; kbRound(g, w / 2 - w * .12, 0, w * .24, h * .07, 3); g.fill();
    g.fillStyle = o.liquid; g.beginPath(); g.moveTo(w / 2 - w * .1, h * .07); g.lineTo(w / 2 + w * .1, h * .07);
    g.quadraticCurveTo(bx + bw, top, bx + bw, h * .3); g.lineTo(bx + bw, h * .96); g.quadraticCurveTo(w / 2, h, bx, h * .96); g.lineTo(bx, h * .3); g.quadraticCurveTo(bx, top, w / 2 - w * .1, h * .07); g.fill();
    g.fillStyle = o.label; g.fillRect(bx, h * .42, bw, h * .3);
    canvasText(g, o.name, w / 2, h * .57, w * .2, o.ink, 900, 'center', bw * .9);
    g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(bx + bw * .14, h * .16, bw * .1, h * .76);
  } else if (o.kind === 'can') {
    const bw = w * .6, bx = (w - bw) / 2, top = h * .42;
    g.fillStyle = '#C9CED4'; g.fillRect(bx + 3, top - 6, bw - 6, 8);
    g.fillStyle = o.body; g.fillRect(bx, top, bw, h - top - 4);
    g.fillStyle = o.band; g.fillRect(bx, top + (h - top) * .3, bw, (h - top) * .3);
    canvasText(g, o.name, w / 2, top + (h - top) * .45, w * .15, o.body, 900, 'center', bw * .9);
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(bx + bw * .12, top, bw * .1, h - top - 4);
  } else if (o.kind === 'carton') {
    const bw = w * .7, bx = (w - bw) / 2, top = h * .22;
    g.fillStyle = shade(o.body, .9); g.beginPath(); g.moveTo(bx, top); g.lineTo(w / 2, top - h * .1); g.lineTo(bx + bw, top); g.fill();
    g.fillStyle = o.body; g.fillRect(bx, top, bw, h - top);
    g.fillStyle = o.band; g.fillRect(bx, top + 4, bw, h * .12);
    canvasText(g, o.name, w / 2, h * .62, o.name.length > 3 ? w * .13 : w * .3, o.ink, 900, 'center', bw * .9);
    g.fillStyle = o.band; g.fillRect(bx, h * .86, bw, h * .1);
  } else {   // a small round bottle
    const bw = w * .5, bx = (w - bw) / 2, top = h * .5;
    g.fillStyle = o.band; g.fillRect(w / 2 - w * .12, top - h * .06, w * .24, h * .06);
    g.fillStyle = o.body; kbRound(g, bx, top, bw, h - top, 12); g.fill();
    g.fillStyle = o.band; g.fillRect(bx, top + (h - top) * .3, bw, (h - top) * .36);
    canvasText(g, o.name.slice(-4), w / 2, top + (h - top) * .48, w * .12, '#FFFFFF', 900, 'center', bw * .9);
  }
  g.restore();
}

// ---------------------------------------------------------------- the textures, made once on first use
let _kbTex = null;
function konbiniTex() {
  if (_kbTex) return _kbTex;
  const T = _kbTex = {};
  // the goods atlas, and its see-through twin for drinks
  T.goods = kbTex(1024, 1024, (g, w) => { const s = w / 8; KB_GOODS.forEach((o, i) => kbPaintGood(g, o, (i % 8) * s, Math.floor(i / 8) * s, s)); });
  T.drinks = kbTex(1024, 512, (g, w, h) => { const cw = w / 8, ch = h / 2; KB_DRINKS.forEach((o, i) => kbPaintDrink(g, o, (i % 8) * cw + 4, Math.floor(i / 8) * ch + 4, cw - 8, ch - 8)); });
  T.mags = kbTex(512, 352, (g, w, h) => { const cw = w / 4, ch = h / 2; KB_MAGS.forEach((o, i) => kbPaintMag(g, o, (i % 4) * cw + 2, Math.floor(i / 4) * ch + 2, cw - 4, ch - 4)); });
  // the floor: big cream and pale grey tiles in a checker, a fine grout line, a little polish
  T.floor = canvasTex(256, 256, (g, w, h) => {
    for (let i = 0; i < 4; i++) { g.fillStyle = (i % 2) ^ (i >> 1) ? '#D4D7D2' : '#EFEBDF'; g.fillRect((i % 2) * w / 2, (i >> 1) * h / 2, w / 2, h / 2); }
    speckle(g, w, h, .025, 900);
    g.fillStyle = 'rgba(120,120,110,.35)'; for (const p of [0, w / 2]) { g.fillRect(p, 0, 2, h); g.fillRect(0, p, w, 2); }
  }, [1, 1]);
  // the ceiling: white panels on a thin grid
  T.ceiling = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#F4F5F2'; g.fillRect(0, 0, w, h); speckle(g, w, h, .03, 300); g.fillStyle = '#C9CCC8'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h); }, [1, 1]);
  // the price tags: one tag per product, centred under its run of packages (1785 kbTag); 4 × 4 atlas, one price per cell
  T.tags = canvasTex(512, 216, (g, w, h) => {
    const cw = w / 4, ch = h / 4;
    KB_PRICES.forEach((p, i) => {
      const x = (i % 4) * cw, y = Math.floor(i / 4) * ch;
      g.fillStyle = i % 3 ? '#FFF4A8' : '#FFFFFF'; g.fillRect(x + 2, y + 2, cw - 4, ch - 4);
      g.strokeStyle = '#D0C27A'; g.lineWidth = 3; g.strokeRect(x + 3, y + 3, cw - 6, ch - 6);
      canvasText(g, p + '円', x + cw / 2, y + ch / 2 + 1, ch * .52, '#C8322B', 900, 'center', cw * .84);
    });
  }, [1, 1]);
  // (old repeating strip, no longer used on the shelves)
  T.price = canvasTex(512, 32, (g, w, h) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.fillStyle = '#E8EAEC'; g.fillRect(0, h - 4, w, 4);
    const prices = [98, 128, 150, 138, 178, 108, 198, 120, 160, 248, 88, 140];
    for (let i = 0; i < 8; i++) {
      const x = i * 64 + 6; g.fillStyle = i % 3 ? '#FFF4A8' : '#FFFFFF'; g.fillRect(x, 4, 52, h - 10); g.strokeStyle = '#D0C27A'; g.lineWidth = 1; g.strokeRect(x, 4, 52, h - 10);
      canvasText(g, prices[i % prices.length] + '円', x + 26, h / 2 - 1, 15, '#C8322B', 900, 'center', 48);
    }
  }, [1, 1]);
  // the cigarette wall behind the counter: rows of small packs, each with its number (you ask for it by number)
  T.tabako = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#2A2C30'; g.fillRect(0, 0, w, h);
    const cols = ['#F4F4F2', '#2F6FB8', '#C8322B', '#1E1E24', '#E2B23A', '#3E8A4A', '#8AA8C8', '#F2F0E8'];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) {
      const x = 6 + c * 42, y = 6 + r * 62, k = (r * 12 + c) * 7 % cols.length;
      g.fillStyle = cols[k]; g.fillRect(x, y, 34, 42); g.fillStyle = cols[(k + 3) % cols.length]; g.fillRect(x, y + 12, 34, 8);
      g.fillStyle = '#FFFFFF'; g.fillRect(x, y + 45, 34, 12); canvasText(g, String(r * 12 + c + 1), x + 17, y + 51, 11, '#222', 900);
    }
  });
  // the hot-snack menu on the warmer, and the self-serve coffee sign
  T.hotMenu = kbTex(512, 160, (g, w, h) => {
    g.fillStyle = '#C8322B'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFF8EC'; g.fillRect(6, 44, w - 12, h - 50);
    canvasText(g, 'ホットスナック', w / 2, 23, 30, '#FFFFFF', 900);
    [['からあげ', '220円'], ['肉まん', '150円'], ['コロッケ', '120円'], ['フランク', '180円']].forEach(([n, p], i) => {
      const x = 16 + (i % 2) * (w / 2), y = 72 + Math.floor(i / 2) * 44;
      canvasText(g, n, x, y, 26, '#3A2A22', 900, 'left'); canvasText(g, p, x + w / 2 - 40, y, 24, '#C8322B', 900, 'right');
    });
  });
  T.coffee = kbTex(256, 160, (g, w, h) => {
    g.fillStyle = '#3A2418'; g.fillRect(0, 0, w, h);
    canvasText(g, 'いれたて', w / 2, 28, 26, '#F2D7A8', 700); canvasText(g, 'コーヒー', w / 2, 66, 40, '#FFFFFF', 900);
    canvasText(g, 'R 100円', w * .27, 122, 26, '#F2D7A8', 900); canvasText(g, 'L 180円', w * .73, 122, 26, '#F2D7A8', 900);
  });
  // posters: おでん はじめました (every konbini's sign that winter is coming), and a new melon-pan
  T.oden = kbTex(256, 352, (g, w, h) => {
    g.fillStyle = '#FFF6E0'; g.fillRect(0, 0, w, h); g.fillStyle = '#C8322B'; g.fillRect(0, 0, w, 70);
    canvasText(g, 'おでん', w / 2, 38, 50, '#FFFFFF', 900);
    g.fillStyle = '#E8B060'; g.beginPath(); g.ellipse(w / 2, 190, 100, 70, 0, 0, 7); g.fill();
    g.fillStyle = '#F2E6C8'; g.beginPath(); g.ellipse(w / 2 - 40, 180, 30, 24, 0, 0, 7); g.fill();       // daikon
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(w / 2 + 30, 175, 24, 18, 0, 0, 7); g.fill();        // an egg
    g.fillStyle = '#8A8A90'; g.beginPath(); g.moveTo(w / 2 - 10, 230); g.lineTo(w / 2 + 40, 230); g.lineTo(w / 2 + 15, 200); g.fill();   // konnyaku
    canvasText(g, 'はじめました', w / 2, 290, 34, '#C8322B', 900);
    canvasText(g, '大根 たまご 100円', w / 2, 330, 20, '#3A2A22', 700);
  });
  T.melon = kbTex(256, 352, (g, w, h) => {
    g.fillStyle = '#E8F6D8'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#E8473A'; g.beginPath(); g.arc(56, 56, 44, 0, 7); g.fill(); canvasText(g, '新発売', 56, 58, 24, '#FFFFFF', 900);
    g.fillStyle = '#D9A84A'; g.beginPath(); g.ellipse(w / 2, 190, 92, 70, 0, 0, 7); g.fill();
    g.fillStyle = '#F2D37A'; g.beginPath(); g.ellipse(w / 2, 182, 84, 60, 0, 0, 7); g.fill();
    g.strokeStyle = '#D9A84A'; g.lineWidth = 3; for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(w / 2 + k * 20 - 50, 130); g.lineTo(w / 2 + k * 20 + 50, 240); g.stroke(); }
    canvasText(g, 'メロンパン', w / 2, 296, 38, '#2E7A34', 900); canvasText(g, '130円', w / 2, 332, 26, '#C8322B', 900);
  });
  T.wifi = kbTex(256, 96, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.fillStyle = '#1F8F5A'; g.fillRect(0, 0, 12, h); canvasText(g, 'Wi-Fi', 80, h / 2, 34, '#1F8F5A', 900); canvasText(g, 'ポイントカード', 180, h / 2, 20, '#3A2A22', 700, 'center', 140); });
  return T;
}
