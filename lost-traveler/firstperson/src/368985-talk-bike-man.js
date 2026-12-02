// ---------------------------------------------------------------- talk: やまださん, the man on the bike in the street
// A grey-haired man riding his ママチャリ up and down the street (36899-bike-man-3d.js). Walk up to him and press E: he
// stops and chats. An optional talk, outside the goal steps: こんにちは, どこへ いきますか, えきへ いきます, 気をつけて.
VERBS.hanasu = VERBS.hanasu || { r: [['話', 'はな'], ['す', '']], ro: 'hanasu', en: 'Talk', zh: '说话' };
VOICES.bikeman = 'fish-d738c70d206149e69f8e3b6fc8af9d96';   // a Fish Audio voice: his lines are saved as mp3s by tools/fetch-voices.mjs
BUILTIN_VOICE.bikeman = { like: /otoya|hattori|ichiro|keita|male/i, pitch: .85 };   // fallback if a line has no mp3
TALK_ROLE.bikeman = { en: 'man on a bike · みなと町', zh: '骑车的大叔 · 港町' };
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '#talk[data-who="bikeman"]{--who:#5E6E4A;--hair:#9A958F;--face-bg:#DCE3CF}' }));
const BIKE_PLACE = 'みち';
const BIKE_TALK = {
  who: 'bikeman', name: 'やまださん', again: 'again',
  lines: [
    { id: 'hi', jp: 'おっと！ こんにちは。', ro: 'Otto! Konnichiwa.', en: 'Whoa! Hello.', zh: '哎呀！你好。', face: 'surprised', act: 'nod',
      choices: [
        { jp: 'こんにちは。', ro: 'Konnichiwa.', en: 'Hello.', zh: '你好。', next: 'where',
          reward: { place: BIKE_PLACE, jp: 'こんにちは', ro: 'Konnichiwa', en: 'Hello', zh: '你好' } },
        { jp: 'いただきます。', ro: 'Itadakimasu.', en: '(Said before eating.)', zh: '我开动了。', next: 'nohi', miss: true },
      ] },
    { id: 'nohi', jp: 'ははは、ここは レストランじゃ ありませんよ。', ro: 'Hahaha, koko wa resutoran ja arimasen yo.', en: "Ha, this isn't a restaurant!", zh: '哈哈，这里可不是餐厅哦。', face: 'smile', next: 'hi' },
    { id: 'where', jp: 'どこへ {行|い}きますか？', ro: 'Doko e ikimasu ka?', en: 'Where are you going?', zh: '你要去哪里？', face: 'smile',
      choices: [
        { jp: '{駅|えき}へ {行|い}きます。', ro: 'Eki e ikimasu.', en: "I'm going to the station.", zh: '我去车站。', next: 'eki',
          reward: { place: BIKE_PLACE, jp: 'えきへ いきます', ro: 'Eki e ikimasu', en: "I'm going to the station", zh: '我去车站' } },
        { jp: '{自転車|じてんしゃ}です。', ro: 'Jitensha desu.', en: "It's a bicycle.", zh: '是自行车。', next: 'huh', miss: true },
      ] },
    { id: 'huh', jp: 'ええ、わたしの {自転車|じてんしゃ}ですよ。ははは。で、どこへ？', ro: 'Ee, watashi no jitensha desu yo. Hahaha. De, doko e?', en: "Yes, it's my bike. Ha! So, where to?", zh: '是啊，是我的自行车。哈哈。那你去哪儿？', face: 'smile', next: 'where' },
    { id: 'eki', jp: '{駅|えき}は あっちです。まっすぐですよ。', ro: 'Eki wa atchi desu. Massugu desu yo.', en: "The station is that way. Straight ahead.", zh: '车站在那边，一直走就到了。', act: 'point',
      choices: [
        { jp: 'ありがとうございます。', ro: 'Arigatō gozaimasu.', en: 'Thank you very much.', zh: '非常感谢。', next: 'who',
          reward: { place: BIKE_PLACE, jp: 'ありがとうございます', ro: 'Arigatō gozaimasu', en: 'Thank you very much', zh: '非常感谢' } },
        { jp: 'おやすみなさい。', ro: 'Oyasumi nasai.', en: 'Good night.', zh: '晚安。', next: 'night', miss: true },
      ] },
    { id: 'night', jp: 'ははは、まだ ねませんよ！', ro: 'Hahaha, mada nemasen yo!', en: "Ha, I'm not going to bed yet!", zh: '哈哈，我还不睡呢！', face: 'smile', next: 'eki' },
    { id: 'who', jp: 'わたしは やまだです。この {近|ちか}くに {住|す}んで います。', ro: 'Watashi wa Yamada desu. Kono chikaku ni sunde imasu.', en: "I'm Yamada. I live near here.", zh: '我叫山田，住在这附近。', face: 'smile', introduce: true },
    { id: 'mata', jp: 'じゃあ、{気|き}を つけて！', ro: 'Jā, ki o tsukete!', en: 'Well, take care!', zh: '那么，路上小心！', act: 'wave',
      choices: [
        { jp: 'はい、{気|き}を つけます。', ro: 'Hai, ki o tsukemasu.', en: 'Yes, I will.', zh: '好的，我会小心的。', next: 'end',
          reward: { place: BIKE_PLACE, jp: 'きを つけて', ro: 'Ki o tsukete', en: 'Take care', zh: '小心' } },
        { jp: 'おめでとうございます。', ro: 'Omedetō gozaimasu.', en: 'Congratulations.', zh: '恭喜。', next: 'oops', miss: true },
      ] },
    { id: 'oops', jp: 'えっ？ なにが おめでとう？ ははは。', ro: 'E? Nani ga omedetō? Hahaha.', en: 'Huh? Congratulations on what? Ha!', zh: '诶？恭喜什么？哈哈。', face: 'surprised', next: 'mata' },
    { id: 'end', jp: 'じゃあ、また！', ro: 'Jā, mata!', en: 'See you!', zh: '再见！', face: 'smile', end: true },
    { id: 'again', jp: 'やあ、また {会|あ}いましたね。{気|き}を つけて！', ro: 'Yā, mata aimashita ne. Ki o tsukete!', en: 'Hey, we meet again. Take care!', zh: '嘿，又见面了。路上小心！', face: 'smile', act: 'nod', end: true },
  ],
};
