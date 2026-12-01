// ---------------------------------------------------------------- talk: けんた, a customer at カフェ みなと's window counter
// A university student having a coffee by the window (36898-cafe-guest-3d.js). An optional talk, outside the goal steps:
// small talk in a café: はじめてです, おいしいですよ, たのしみです, じゃあ、また.
VERBS.hanasu = VERBS.hanasu || { r: [['話', 'はな'], ['す', '']], ro: 'hanasu', en: 'Talk', zh: '说话' };
VOICES.guest = 'fish-92c556e1a13e4ac7add3d1a8665c3cb8';   // a Fish Audio voice: his lines are saved as mp3s by tools/fetch-voices.mjs
BUILTIN_VOICE.guest = { like: /otoya|hattori|ichiro|keita|male/i, pitch: 1.05 };
TALK_ROLE.guest = { en: 'customer · カフェ みなと', zh: '顾客 · カフェ みなと' };
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '#talk[data-who="guest"]{--who:#4F7A5A;--hair:#2B211C;--face-bg:#CFE0C9}' }));
const GUEST_TALK = {
  who: 'guest', name: 'けんたさん', again: 'again',
  lines: [
    { jp: 'あ、どうも。', ro: 'A, dōmo.', en: 'Oh, hi.', zh: '啊，你好。', face: 'smile', act: 'nod' },
    { id: 'first', jp: 'ここ、はじめてですか？', ro: 'Koko, hajimete desu ka?', en: 'Is this your first time here?', zh: '你是第一次来这里吗？',
      choices: [
        { jp: 'はい、はじめてです。', ro: 'Hai, hajimete desu.', en: "Yes, it's my first time.", zh: '是的，第一次来。', next: 'good',
          reward: { place: 'カフェ', jp: 'はじめてです', ro: 'Hajimete desu', en: "It's my first time", zh: '我是第一次' } },
        { jp: 'ごちそうさまでした。', ro: 'Gochisōsama deshita.', en: '(Said after a meal.)', zh: '我吃好了。', next: 'notyet', miss: true },
      ] },
    { id: 'notyet', jp: 'ははは、まだ なにも {飲|の}んで いませんよ。', ro: 'Hahaha, mada nani mo nonde imasen yo.', en: "Ha, you haven't had anything yet!", zh: '哈哈，你还什么都没喝呢。', face: 'smile', next: 'first' },
    { id: 'good', jp: 'ここの コーヒー、とても おいしいですよ。', ro: 'Koko no kōhī, totemo oishii desu yo.', en: 'The coffee here is really good.', zh: '这里的咖啡很好喝哦。', face: 'smile', act: 'nod',
      choices: [
        { jp: 'そうですか。たのしみです！', ro: 'Sō desu ka. Tanoshimi desu!', en: "Really? I'm looking forward to it!", zh: '是吗？好期待！', next: 'who',
          reward: { place: 'カフェ', jp: 'たのしみです', ro: 'Tanoshimi desu', en: "I'm looking forward to it", zh: '好期待' } },
        { jp: 'おいしくないです。', ro: 'Oishikunai desu.', en: "It's not good.", zh: '不好喝。', next: 'oops', miss: true },
      ] },
    { id: 'oops', jp: 'えっ？ まだ {飲|の}んで いないでしょう？', ro: 'E? Mada nonde inai deshō?', en: "Huh? You haven't even tried it yet, right?", zh: '诶？你还没喝过吧？', face: 'surprised', next: 'good' },
    { id: 'who', jp: 'ぼくは けんたです。この {近|ちか}くの {大学生|だいがくせい}です。', ro: 'Boku wa Kenta desu. Kono chikaku no daigakusei desu.', en: "I'm Kenta. I'm a university student nearby.", zh: '我是健太，是附近的大学生。', face: 'smile', introduce: true },
    { id: 'mata', jp: 'じゃあ、また。', ro: 'Jā, mata.', en: 'Well, see you.', zh: '那么，再见。', act: 'wave',
      choices: [
        { jp: 'はい、また。', ro: 'Hai, mata.', en: 'Yes, see you.', zh: '好的，再见。', next: 'end',
          reward: { place: 'カフェ', jp: 'じゃあ、また', ro: 'Jā, mata', en: 'See you', zh: '回头见' } },
        { jp: 'おはようございます。', ro: 'Ohayō gozaimasu.', en: 'Good morning.', zh: '早上好。', next: 'bye', miss: true },
      ] },
    { id: 'bye', jp: 'ははは、それは あいさつの はじめですよ。', ro: 'Hahaha, sore wa aisatsu no hajime desu yo.', en: "Ha, that's for saying hello, not goodbye!", zh: '哈哈，那是见面时说的哦。', face: 'smile', next: 'mata' },
    { id: 'end', jp: 'ええ、また ここで！', ro: 'Ee, mata koko de!', en: 'Yeah, see you here again!', zh: '嗯，下次在这里见！', face: 'smile', end: true },
    { id: 'again', jp: 'あ、また {会|あ}いましたね。ここの コーヒー、おいしいでしょう？', ro: 'A, mata aimashita ne. Koko no kōhī, oishii deshō?', en: "Oh, we meet again. The coffee here is good, right?", zh: '啊，又见面了。这里的咖啡很好喝吧？', face: 'smile', act: 'nod', end: true },
  ],
};
