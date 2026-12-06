// ---------------------------------------------------------------- talk: やまださん, the man on the bike in the street
// A grey-haired man riding his ママチャリ up and down the street (36899-bike-man-3d.js). Walk up to him and press E: he
// stops and chats. An optional talk, outside the goal steps: everyday chat with a newcomer: はじめてですか, よろしく, the town's shops, ラーメンは すきですか, 気をつけて.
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
        { jp: 'こんにちは。', ro: 'Konnichiwa.', en: 'Hello.', zh: '你好。', next: 'new',
          reward: { place: BIKE_PLACE, jp: 'こんにちは', ro: 'Konnichiwa', en: 'Hello', zh: '你好' } },
        { jp: 'いただきます。', ro: 'Itadakimasu.', en: '(Said before eating.)', zh: '我开动了。', next: 'nohi', miss: true },
      ] },
    { id: 'nohi', jp: 'ははは、ここは レストランじゃ ありませんよ。', ro: 'Hahaha, koko wa resutoran ja arimasen yo.', en: "Ha, this isn't a restaurant!", zh: '哈哈，这里可不是餐厅哦。', face: 'smile', next: 'hi' },
    { id: 'new', jp: 'この {町|まち}は はじめてですか？', ro: 'Kono machi wa hajimete desu ka?', en: 'Is this your first time in this town?', zh: '你是第一次来这个镇吗？', face: 'smile',
      choices: [
        { jp: 'はい、はじめてです。', ro: 'Hai, hajimete desu.', en: "Yes, it's my first time.", zh: '是的，第一次来。', next: 'welcome',
          reward: { place: BIKE_PLACE, jp: 'はじめてです', ro: 'Hajimete desu', en: "It's my first time", zh: '第一次' } },
        { jp: 'はい、{元気|げんき}です。', ro: 'Hai, genki desu.', en: "Yes, I'm fine.", zh: '是的，我很好。', next: 'genki', miss: true },
      ] },
    { id: 'genki', jp: 'ははは、{元気|げんき}は いいですね。で、この {町|まち}は はじめて？', ro: 'Hahaha, genki wa ii desu ne. De, kono machi wa hajimete?', en: "Ha, glad you're well! So, first time in town?", zh: '哈哈，精神好就好。那，你是第一次来这里？', face: 'smile', next: 'new' },
    { id: 'welcome', jp: 'そうですか！ みなと{町|まち}へ ようこそ。わたしは やまだです。この {近|ちか}くに {住|す}んで います。', ro: 'Sō desu ka! Minato-machi e yōkoso. Watashi wa Yamada desu. Kono chikaku ni sunde imasu.', en: "Is that so! Welcome to Minato. I'm Yamada. I live near here.", zh: '是吗！欢迎来到港町。我叫山田，住在这附近。', face: 'smile', act: 'nod', introduce: true,
      choices: [
        { jp: 'よろしく おねがいします。', ro: 'Yoroshiku onegai shimasu.', en: 'Nice to meet you.', zh: '请多关照。', next: 'shops',
          reward: { place: BIKE_PLACE, jp: 'よろしく おねがいします', ro: 'Yoroshiku onegai shimasu', en: 'Nice to meet you', zh: '请多关照' } },
        { jp: 'ごちそうさまでした。', ro: 'Gochisōsama deshita.', en: '(Said after eating.)', zh: '我吃饱了。', next: 'gochi', miss: true },
      ] },
    { id: 'gochi', jp: 'えっ？ まだ なにも {食|た}べて いませんよ。ははは。', ro: 'E? Mada nani mo tabete imasen yo. Hahaha.', en: "Huh? We haven't eaten anything yet. Ha!", zh: '诶？还什么都没吃呢。哈哈。', face: 'surprised', next: 'welcome' },
    { id: 'shops', jp: 'この {町|まち}には コンビニも パン{屋|や}も ラーメン{屋|や}も ありますよ。', ro: "Kono machi ni wa konbini mo pan'ya mo rāmen'ya mo arimasu yo.", en: "This town has a convenience store, a bakery, a ramen shop, too.", zh: '这个镇上有便利店，有面包店，也有拉面店哦。', face: 'smile', act: 'point' },
    { id: 'ramen', jp: 'ラーメンは {好|す}きですか？', ro: 'Rāmen wa suki desu ka?', en: 'Do you like ramen?', zh: '你喜欢拉面吗？', face: 'smile',
      choices: [
        { jp: 'はい、{大好|だいす}きです。', ro: 'Hai, daisuki desu.', en: 'Yes, I love it.', zh: '是的，非常喜欢。', next: 'oishii',
          reward: { place: BIKE_PLACE, jp: 'だいすきです', ro: 'Daisuki desu', en: 'I love it', zh: '非常喜欢' } },
        { jp: 'ラーメンを ください。', ro: 'Rāmen o kudasai.', en: 'Ramen, please.', zh: '请给我拉面。', next: 'notshop', miss: true },
      ] },
    { id: 'notshop', jp: 'ははは、わたしは ラーメン{屋|や}じゃ ありませんよ！', ro: "Hahaha, watashi wa rāmen'ya ja arimasen yo!", en: "Ha, I'm not a ramen shop!", zh: '哈哈，我可不是拉面店！', face: 'smile', next: 'ramen' },
    { id: 'oishii', jp: 'わたしも！ ここの ラーメンは おいしいですよ。ぜひ {行|い}って ください。', ro: 'Watashi mo! Koko no rāmen wa oishii desu yo. Zehi itte kudasai.', en: 'Me too! The ramen here is good. You should go.', zh: '我也是！这里的拉面很好吃哦。一定要去尝尝。', face: 'smile', act: 'nod' },
    { id: 'mata', jp: 'じゃあ、{気|き}を つけて！', ro: 'Jā, ki o tsukete!', en: 'Well, take care!', zh: '那么，路上小心！', act: 'wave',
      choices: [
        { jp: 'はい、{気|き}を つけます。', ro: 'Hai, ki o tsukemasu.', en: 'Yes, I will.', zh: '好的，我会小心的。', next: 'end',
          reward: { place: BIKE_PLACE, jp: 'きを つけて', ro: 'Ki o tsukete', en: 'Take care', zh: '小心' } },
        { jp: 'おめでとうございます。', ro: 'Omedetō gozaimasu.', en: 'Congratulations.', zh: '恭喜。', next: 'oops', miss: true },
      ] },
    { id: 'oops', jp: 'えっ？ なにが おめでとう？ ははは。', ro: 'E? Nani ga omedetō? Hahaha.', en: 'Huh? Congratulations on what? Ha!', zh: '诶？恭喜什么？哈哈。', face: 'surprised', next: 'mata' },
    { id: 'end', jp: 'じゃあ、また！', ro: 'Jā, mata!', en: 'See you!', zh: '再见！', face: 'smile', end: true },
    { id: 'again', jp: 'やあ、また {会|あ}いましたね。ラーメン、{食|た}べましたか？', ro: 'Yā, mata aimashita ne. Rāmen, tabemashita ka?', en: 'Hey, we meet again. Have you had the ramen yet?', zh: '嘿，又见面了。拉面吃了吗？', face: 'smile', act: 'nod', end: true },
  ],
};
