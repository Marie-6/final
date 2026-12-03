// ================================================================ ラーメン 一番: sign readings and textures
// The walk-in ramen shop is built in 176-build-ramen-shop.js. Prices match the menu board outside (wafuFront in 120).
Object.assign(hint, {
  ichiban: { ruby: [['ラーメン', ''], ['一番', 'いちばん']], ro: 'rāmen ichiban', en: 'Ramen Ichiban (the shop\'s name: "number one")', zh: '拉面一番（店名："第一"）' },
  kenbaiki: { ruby: [['券売機', 'けんばいき']], ro: 'kenbaiki', en: 'Meal-ticket machine: buy a ticket here, then give it to the cook', zh: '餐券机：先在这里买餐券，再交给厨师' },
  shokken: { ruby: [['食券', 'しょっけん'], ['を', ''], ['お', ''], ['買', 'か'], ['い', ''], ['求', 'もと'], ['めください', '']], ro: 'shokken o okaimotome kudasai', en: 'Please buy a meal ticket first', zh: '请先购买餐券' },
  shoyuRamen: { ruby: [['醤油', 'しょうゆ'], ['ラーメン', ''], ['780', 'ななひゃくはちじゅう'], ['円', 'えん']], ro: 'shōyu rāmen, nanahyaku-hachijū en', en: 'Soy-sauce ramen, 780 yen', zh: '酱油拉面，780日元' },
  misoRamen: { ruby: [['味噌', 'みそ'], ['ラーメン', ''], ['850', 'はっぴゃくごじゅう'], ['円', 'えん']], ro: 'miso rāmen, happyaku-gojū en', en: 'Miso ramen, 850 yen', zh: '味噌拉面，850日元' },
  shioRamen: { ruby: [['塩', 'しお'], ['ラーメン', ''], ['780', 'ななひゃくはちじゅう'], ['円', 'えん']], ro: 'shio rāmen, nanahyaku-hachijū en', en: 'Salt ramen, 780 yen', zh: '盐味拉面，780日元' },
  tonkotsu: { ruby: [['とんこつラーメン', ''], ['880', 'はっぴゃくはちじゅう'], ['円', 'えん']], ro: 'tonkotsu rāmen, happyaku-hachijū en', en: 'Pork-bone broth ramen, 880 yen', zh: '豚骨拉面，880日元' },
  tsukemen: { ruby: [['つけ', ''], ['麺', 'めん'], ['880', 'はっぴゃくはちじゅう'], ['円', 'えん']], ro: 'tsukemen, happyaku-hachijū en', en: 'Dipping noodles, 880 yen', zh: '蘸面，880日元' },
  gyoza: { ruby: [['餃子', 'ぎょうざ'], ['380', 'さんびゃくはちじゅう'], ['円', 'えん']], ro: 'gyōza, sanbyaku-hachijū en', en: 'Gyoza (pan-fried dumplings), 380 yen', zh: '煎饺，380日元' },
  chahan: { ruby: [['チャーハン', ''], ['600', 'ろっぴゃく'], ['円', 'えん']], ro: 'chāhan, roppyaku en', en: 'Fried rice, 600 yen', zh: '炒饭，600日元' },
  raisu: { ruby: [['ライス', ''], ['150', 'ひゃくごじゅう'], ['円', 'えん']], ro: 'raisu, hyaku-gojū en', en: 'A bowl of rice, 150 yen', zh: '米饭，150日元' },
  kaedama: { ruby: [['替', 'か'], ['え', ''], ['玉', 'だま'], ['150', 'ひゃくごじゅう'], ['円', 'えん']], ro: 'kaedama, hyaku-gojū en', en: 'Kaedama: more noodles for the soup you have left, 150 yen', zh: '加面（用剩下的汤），150日元' },
  namaBiru: { ruby: [['生', 'なま'], ['ビール', ''], ['500', 'ごひゃく'], ['円', 'えん']], ro: 'nama bīru, gohyaku en', en: 'Draft beer, 500 yen', zh: '生啤酒，500日元' },
  osusumeMiso: { ruby: [['本日', 'ほんじつ'], ['の', ''], ['おすすめ', ''], ['味噌', 'みそ'], ['ラーメン', '']], ro: 'honjitsu no osusume: miso rāmen', en: "Today's special: miso ramen", zh: '今日推荐：味噌拉面' },
  waribashi: { ruby: [['割', 'わ'], ['り', ''], ['箸', 'ばし']], ro: 'waribashi', en: 'Disposable chopsticks: split them apart', zh: '一次性筷子' },
  rayu: { ruby: [['ラー', ''], ['油', 'ゆ']], ro: 'rāyu', en: 'Chili oil', zh: '辣油' },
  kosho: { ruby: [['こしょう', '']], ro: 'koshō', en: 'Pepper', zh: '胡椒' },
  karaage: { ruby: [['唐揚', 'からあ'], ['げ', ''], ['450', 'よんひゃくごじゅう'], ['円', 'えん']], ro: 'karaage, yonhyaku-gojū en', en: 'Fried chicken, 450 yen', zh: '日式炸鸡，450日元' },
  edamame: { ruby: [['枝豆', 'えだまめ'], ['300', 'さんびゃく'], ['円', 'えん']], ro: 'edamame, sanbyaku en', en: 'Boiled green soybeans, 300 yen', zh: '毛豆，300日元' },
  ajitama: { ruby: [['味玉', 'あじたま'], ['100', 'ひゃく'], ['円', 'えん']], ro: 'ajitama, hyaku en', en: 'Seasoned soft-boiled egg, 100 yen', zh: '溏心蛋，100日元' },
  menma: { ruby: [['メンマ', ''], ['150', 'ひゃくごじゅう'], ['円', 'えん']], ro: 'menma, hyaku-gojū en', en: 'Seasoned bamboo shoots, 150 yen', zh: '笋干，150日元' },
  hanRaisu: { ruby: [['半', 'はん'], ['ライス', ''], ['100', 'ひゃく'], ['円', 'えん']], ro: 'han-raisu, hyaku en', en: 'A half bowl of rice, 100 yen', zh: '半碗米饭，100日元' },
  oolong: { ruby: [['ウーロン', ''], ['茶', 'ちゃ'], ['250', 'にひゃくごじゅう'], ['円', 'えん']], ro: 'ūroncha, nihyaku-gojū en', en: 'Oolong tea, 250 yen', zh: '乌龙茶，250日元' },
  drink: { ruby: [['ドリンク', '']], ro: 'dorinku', en: 'Drinks', zh: '饮料' },
  fuji: { ruby: [['富士山', 'ふじさん']], ro: 'Fujisan', en: 'Mount Fuji', zh: '富士山' },
});

let _ramenTex;
function ramenTex() {
  if (_ramenTex) return _ramenTex;
  const T = {};
  // wood boards with grain (horizontal boards, or vertical with horiz = false)
  const grain = (base, w, h, planks, horiz = true) => canvasTex(w, h, (g, W, Hh) => {
    const size = (horiz ? Hh : W) / planks;
    for (let i = 0; i < planks; i++) {
      g.fillStyle = shade(base, .86 + rand() * .24);
      horiz ? g.fillRect(0, i * size, W, size) : g.fillRect(i * size, 0, size, Hh);
      for (let k = 0; k < 12; k++) {
        g.strokeStyle = `rgba(${rand() < .5 ? '0,0,0' : '255,236,210'},${.04 + rand() * .06})`; g.lineWidth = 1 + rand();
        g.beginPath(); const o = i * size + rand() * size;
        if (horiz) { g.moveTo(0, o); for (let x = 0; x <= W; x += 16) g.lineTo(x, o + Math.sin(x * .03 + k) * 2); }
        else { g.moveTo(o, 0); for (let y = 0; y <= Hh; y += 16) g.lineTo(o + Math.sin(y * .03 + k) * 2, y); }
        g.stroke();
      }
      g.fillStyle = 'rgba(20,10,5,.45)'; horiz ? g.fillRect(0, i * size, W, 1.5) : g.fillRect(i * size, 0, 1.5, Hh);
    }
  }, [1, 1]);
  T.hinoki = grain('#D9B887', 512, 128, 3);          // light counter top
  T.slats = grain('#7A4E30', 256, 128, 8, false);     // counter front, vertical slats
  T.ceiling = grain('#9A6A44', 256, 256, 6);
  T.wainscot = grain('#5A3A26', 256, 128, 6, false);
  T.darkGrain = grain('#4A2E1E', 256, 64, 2);
  // terracotta floor tiles
  T.floor = canvasTex(256, 256, (g, W) => {
    g.fillStyle = '#3A2A22'; g.fillRect(0, 0, W, W);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = shade('#8A4A34', .82 + rand() * .22); g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); g.fillStyle = 'rgba(255,220,190,.05)'; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 6); }
  }, [1, 1]);
  // white kitchen tiles
  T.kTile = canvasTex(128, 128, (g, W) => {
    g.fillStyle = '#B8BDBB'; g.fillRect(0, 0, W, W);
    for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) { g.fillStyle = shade('#F2F3EF', .96 + rand() * .05); g.fillRect(i * 64 + (j % 2) * 32 + 1.5, j * 32 + 1.5, 61, 29); }
  }, [1, 1]);
  // a hanging wooden menu tag (木札): the dish written down it, the price at the foot
  T.tag = (name, price, paper) => canvasTex(96, 288, (g, W, Hh) => {           // paper: a paper strip (短冊) instead of wood
    g.fillStyle = paper ? '#FBF6EA' : '#E6CB98'; g.fillRect(0, 0, W, Hh);
    if (paper) { g.fillStyle = '#C8322B'; g.fillRect(0, 0, W, 8); }
    for (let k = 0; k < (paper ? 0 : 10); k++) { g.strokeStyle = `rgba(120,80,40,${.06 + rand() * .06})`; g.lineWidth = 1 + rand(); g.beginPath(); const o = rand() * W; g.moveTo(o, 0); g.bezierCurveTo(o + 6, Hh * .3, o - 6, Hh * .7, o + 3, Hh); g.stroke(); }
    const chars = [...name], step = Math.min(44, (Hh - 92) / chars.length);
    g.fillStyle = '#231A14'; g.font = `600 ${step * .92}px "Klee One"`; g.textAlign = 'center'; g.textBaseline = 'middle';
    chars.forEach((c, i) => g.fillText(c, W / 2, 20 + step * (i + .5)));
    g.fillStyle = '#B8322B'; g.font = '900 22px "Zen Maru Gothic"'; g.fillText(price, W / 2, Hh - 28);
  });
  // paper lantern (提灯): body colour, black rims, ribs, the text twice round
  T.lantern = (text, body, ink) => canvasTex(256, 128, (g, W, Hh) => {
    g.fillStyle = body; g.fillRect(0, 0, W, Hh);
    g.strokeStyle = 'rgba(0,0,0,.13)'; g.lineWidth = 1.5; for (let y = 8; y < Hh; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = '#1E1A18'; g.fillRect(0, 0, W, 9); g.fillRect(0, Hh - 9, W, 9);
    const chars = [...text], step = Math.min(30, (Hh - 30) / chars.length);
    g.fillStyle = ink; g.font = `900 ${step * .95}px "Klee One"`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const cx of [W * .25, W * .75]) chars.forEach((c, i) => g.fillText(c, cx, Hh / 2 + (i - (chars.length - 1) / 2) * step));
  });
  // the ticket machine's face: header, twelve buttons, the money slots
  T.kenbaiki = canvasTex(264, 440, (g, W, Hh) => {
    g.fillStyle = '#E9ECEF'; g.fillRect(0, 0, W, Hh);
    g.fillStyle = '#1D2B4A'; g.fillRect(0, 0, W, 56);
    canvasText(g, '食券', W / 2 - 44, 29, 30, '#FFFFFF'); canvasText(g, 'しょっけん', W / 2 + 46, 30, 17, '#F2C230', 700);
    const items = [['醤油ラーメン', '780', '#D8433F'], ['味噌ラーメン', '850', '#D8433F'], ['塩ラーメン', '780', '#D8433F'],
                   ['とんこつ', '880', '#D8433F'], ['つけ麺', '880', '#D8433F'], ['替え玉', '150', '#E8873A'],
                   ['餃子', '380', '#3C8D5D'], ['チャーハン', '600', '#3C8D5D'], ['ライス', '150', '#3C8D5D'],
                   ['大盛り', '100', '#2F6FB8'], ['味玉', '100', '#2F6FB8'], ['生ビール', '500', '#C9A030']];
    items.forEach(([name, p, c], i) => {
      const bx = 10 + (i % 3) * 83, by = 68 + Math.floor(i / 3) * 62;
      g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.roundRect(bx + 2, by + 3, 78, 54, 8); g.fill();
      g.fillStyle = c; g.beginPath(); g.roundRect(bx, by, 78, 54, 8); g.fill();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(bx + 4, by + 3, 70, 10);
      canvasText(g, name, bx + 39, by + 20, 15, '#FFFFFF', 900, 'center', 70);
      canvasText(g, p + '円', bx + 39, by + 41, 15, '#FFF6D8', 700);
      g.fillStyle = '#9FE09A'; g.beginPath(); g.arc(bx + 70, by + 46, 3, 0, 7); g.fill();     // the little "lit" lamp
    });
    // the money side: coin slot, note slot, change
    g.fillStyle = '#C9CED4'; g.fillRect(0, 322, W, Hh - 322);
    g.fillStyle = '#2A2E36'; g.fillRect(28, 344, 46, 8); g.fillRect(118, 340, 124, 14);
    canvasText(g, '硬貨', 51, 370, 14, '#2A2E36', 700); canvasText(g, '紙幣', 180, 372, 14, '#2A2E36', 700);
    g.fillStyle = '#111'; g.fillRect(150, 392, 90, 34); g.fillStyle = '#7FE07A'; g.font = '700 18px monospace'; g.textAlign = 'right'; g.fillText('0', 232, 410);
    canvasText(g, 'おつり', 70, 412, 14, '#2A2E36', 700);
  });
  // a sliding door panel (引き戸): dark frame, frosted panes, a wooden kickboard, the recessed pull
  T.door = canvasTex(128, 272, (g, W, Hh) => {
    g.fillStyle = '#3E2A1E'; g.fillRect(0, 0, W, Hh);
    const kick = Hh * .76;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) {
      const x = 10 + i * 56, y = 10 + j * ((kick - 14) / 4), w = 52, h = (kick - 14) / 4 - 4;
      const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, '#F4EEDF'); gr.addColorStop(1, '#E2D8C2'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    }
    g.fillStyle = '#6E4A30'; g.fillRect(10, kick, W - 20, Hh - kick - 10);
    g.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 18; x < W - 12; x += 14) g.fillRect(x, kick + 4, 2, Hh - kick - 18);
    g.fillStyle = '#1A120C'; g.beginPath(); g.ellipse(W - 22, Hh * .5, 5, 14, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(22, Hh * .5, 5, 14, 0, 0, 7); g.fill();
  });
  // indigo noren for the kitchen doorway: waves (青海波) and the shop's name
  T.noren = canvasTex(256, 192, (g, W, Hh) => {
    g.fillStyle = '#24365C'; g.fillRect(0, 0, W, Hh);
    g.strokeStyle = 'rgba(244,240,230,.85)'; g.lineWidth = 2;
    for (let row = 0; row < 4; row++) for (let x = -20 + (row % 2) * 16; x < W + 32; x += 32) { const y = Hh - row * 14; for (const r of [15, 10, 5]) { g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.stroke(); } }
    g.fillStyle = '#F4F0E6'; g.font = '900 62px "Klee One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('一番', W / 2, Hh * .36);
    g.fillStyle = 'rgba(0,0,0,.35)'; for (const x of [W / 3, 2 * W / 3]) g.fillRect(x - 1.5, 14, 3, Hh);
  });
  // posters: Mount Fuji, a draft-beer ad, today's special on a blackboard
  T.fuji = canvasTex(192, 256, (g, W, Hh) => {
    const sky = g.createLinearGradient(0, 0, 0, Hh); sky.addColorStop(0, '#F6E3C0'); sky.addColorStop(1, '#F0C9A0'); g.fillStyle = sky; g.fillRect(0, 0, W, Hh);
    g.fillStyle = '#D8433F'; g.beginPath(); g.arc(W * .7, Hh * .26, 26, 0, 7); g.fill();
    g.fillStyle = '#3E5E8A'; g.beginPath(); g.moveTo(-10, Hh * .78); g.lineTo(W * .5, Hh * .34); g.lineTo(W + 10, Hh * .78); g.fill();
    g.fillStyle = '#F7F5EE'; g.beginPath(); g.moveTo(W * .37, Hh * .46); g.lineTo(W * .5, Hh * .34); g.lineTo(W * .63, Hh * .46); g.lineTo(W * .57, Hh * .44); g.lineTo(W * .52, Hh * .48); g.lineTo(W * .46, Hh * .44); g.fill();
    g.fillStyle = '#2C4A70'; g.fillRect(0, Hh * .78, W, Hh * .22);
    g.strokeStyle = '#F7F5EE'; g.lineWidth = 2; for (let x = 0; x < W; x += 22) { g.beginPath(); g.arc(x, Hh * .86, 10, Math.PI, 0); g.stroke(); }
    g.fillStyle = '#231A14'; g.font = '600 30px "Klee One"'; g.textAlign = 'center'; [...'富士山'].forEach((c, i) => g.fillText(c, 22, 40 + i * 32));
  });
  T.beer = canvasTex(192, 256, (g, W, Hh) => {
    g.fillStyle = '#B8322B'; g.fillRect(0, 0, W, Hh);
    g.fillStyle = 'rgba(255,255,255,.1)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(W / 2, Hh * .45); g.arc(W / 2, Hh * .45, W, i * Math.PI / 6, i * Math.PI / 6 + .2); g.fill(); }
    g.fillStyle = '#E8A92E'; g.fillRect(W * .32, Hh * .3, W * .36, Hh * .38);
    g.fillStyle = '#FFF8EA'; g.beginPath(); g.ellipse(W / 2, Hh * .3, W * .2, 16, 0, 0, 7); g.fill();
    g.strokeStyle = '#FFF8EA'; g.lineWidth = 6; g.beginPath(); g.arc(W * .7, Hh * .48, 18, -Math.PI / 2, Math.PI / 2); g.stroke();
    canvasText(g, '生ビール', W / 2, Hh * .79, 34, '#FFFFFF');
    canvasText(g, '500円', W / 2, Hh * .91, 24, '#F2C230');
  });
  T.osusume = canvasTex(256, 192, (g, W, Hh) => {
    g.fillStyle = '#2E3B32'; g.fillRect(0, 0, W, Hh);
    g.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 40; i++) g.fillRect(rand() * W, rand() * Hh, 30, 2);
    canvasText(g, '本日のおすすめ', W / 2, 30, 26, '#F4E7B0', 600);
    canvasText(g, '味噌ラーメン', W / 2 + 26, 92, 30, '#FFFFFF', 600);
    canvasText(g, '850円', W / 2 + 26, 142, 28, '#F2A3A0', 600);
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.beginPath(); g.arc(46, 108, 26, 0, Math.PI); g.stroke(); g.beginPath(); g.moveTo(18, 108); g.lineTo(74, 108); g.stroke();
    for (const dx of [-8, 4, 14]) { g.beginPath(); g.moveTo(46 + dx, 98); g.bezierCurveTo(40 + dx, 88, 54 + dx, 82, 46 + dx, 72); g.stroke(); }
  });
  // a ramen bowl's outside: white, red rim, the 雷紋 (thunder spiral) band
  T.bowl = canvasTex(512, 64, (g, W, Hh) => {
    g.fillStyle = '#FBF8F1'; g.fillRect(0, 0, W, Hh);
    g.fillStyle = '#B8322B'; g.fillRect(0, 0, W, 6);
    g.strokeStyle = '#B8322B'; g.lineWidth = 3;
    for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x + 4, 38); g.lineTo(x + 4, 14); g.lineTo(x + 28, 14); g.lineTo(x + 28, 34); g.lineTo(x + 12, 34); g.lineTo(x + 12, 22); g.lineTo(x + 20, 22); g.lineTo(x + 20, 28); g.stroke(); }
    g.fillRect(0, 42, W, 3);
  });
  // soup seen from above, with noodles and green onion; one per broth
  T.broth = {};
  for (const [k, c] of [['shoyu', '#8E5426'], ['miso', '#BE8438'], ['tonkotsu', '#E6D6B4']]) T.broth[k] = canvasTex(192, 192, (g, W) => {
    g.fillStyle = c; g.fillRect(0, 0, W, W);
    g.strokeStyle = '#F1DC9A'; g.lineWidth = 4;
    for (let i = 0; i < 26; i++) { g.beginPath(); const y = 40 + rand() * 110; g.moveTo(30, y); g.bezierCurveTo(70, y - 22 + rand() * 44, 120, y - 22 + rand() * 44, 160, y + rand() * 10); g.stroke(); }
    for (let i = 0; i < 30; i++) { g.fillStyle = rand() < .5 ? '#5FA13A' : '#9CCB5E'; g.beginPath(); g.arc(50 + rand() * 90, 50 + rand() * 90, 3 + rand() * 3, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,200,80,.35)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(rand() * W, rand() * W, 1.5 + rand() * 3, 0, 7); g.fill(); }
  });
  T.naruto = canvasTex(64, 64, (g, W) => {
    g.fillStyle = '#FBF6F0'; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill();
    g.strokeStyle = '#E2708A'; g.lineWidth = 4; g.beginPath(); for (let a = 0; a < 14; a += .2) { const r = a * 1.9; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.stroke();
  });
  return _ramenTex = T;
}
AREA_BADGE.ramen = 'ラーメン 一番<small>Ramen shop · rāmen-ya · tap the menu tags to read them</small>';
