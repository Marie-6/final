// ---------------------------------------------------------------- talk: a passer-by on the café side of the street
// An older woman strolling on the sidewalk by カフェ みなと (36896-walker-3d.js). An optional talk, outside the goal steps:
// you ask the way: すみません、駅はどこですか？ She points to みなと駅 (まっすぐ), and you thank her: ありがとうございます / どういたしまして.
// point: true on a line turns her toward the station while she points, then back to you.
VOICES.walker = 'fish-c0b2549b3ee140e588d262e2be43158d';   // a Fish Audio voice: her lines are saved as mp3s by tools/fetch-voices.mjs
BUILTIN_VOICE.walker = { like: /kyoko|o-ren|nanami|ayumi|haruka|female/i, pitch: .9 };
TALK_ROLE.walker = { en: 'passer-by · みなと町', zh: '路人 · みなと町' };
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '#talk[data-who="walker"]{--who:#8A5A7A;--hair:#B9B6B0;--face-bg:#E3CFDC}' }));
const WALKER_TALK = {
  who: 'walker', name: 'おばあさん', again: 'again',
  lines: [
    { id: 'ask', jp: 'はい、なんでしょう？', ro: 'Hai, nan deshō?', en: 'Yes, can I help you?', zh: '是的，有什么事吗？', face: 'smile', introduce: true,
      choices: [
        { jp: 'すみません、{駅|えき}は どこですか？', ro: 'Sumimasen, eki wa doko desu ka?', en: 'Excuse me, where is the station?', zh: '不好意思，车站在哪里？', next: 'eki',
          reward: { place: 'みなと町', jp: '〜はどこですか', ro: '~ wa doko desu ka', en: 'Where is ~?', zh: '~在哪里？' } },
        { jp: 'ありがとうございます。', ro: 'Arigatō gozaimasu.', en: 'Thank you.', zh: '谢谢。', next: 'notyet', miss: true },
      ] },
    { id: 'notyet', jp: 'あら？ まだ なにも して いませんよ。', ro: 'Ara? Mada nani mo shite imasen yo.', en: "Oh? I haven't done anything yet!", zh: '哎呀？我还什么都没做呢。', face: 'surprised', next: 'ask' },
    { id: 'eki', jp: 'みなと{駅|えき}ですか？ あっちですよ。', ro: 'Minato-eki desu ka? Atchi desu yo.', en: 'Minato Station? It\'s that way.', zh: '港站吗？在那边哦。', act: 'point', point: true },
    { id: 'go', jp: 'この {道|みち}を まっすぐ {行|い}って ください。', ro: 'Kono michi o massugu itte kudasai.', en: 'Go straight down this street.', zh: '沿着这条路一直走。', act: 'point', point: true },
    { id: 'ok', jp: 'わかりましたか？', ro: 'Wakarimashita ka?', en: 'Did you get that?', zh: '明白了吗？', face: 'smile',
      choices: [
        { jp: 'はい。ありがとうございます。', ro: 'Hai. Arigatō gozaimasu.', en: 'Yes. Thank you very much.', zh: '明白了，谢谢您。', next: 'bye',
          reward: { place: 'みなと町', jp: 'ありがとうございます', ro: 'Arigatō gozaimasu', en: 'Thank you very much', zh: '谢谢您' } },
        { jp: 'すみません、もう いちど おねがいします。', ro: 'Sumimasen, mō ichido onegaishimasu.', en: 'Sorry, once more please.', zh: '不好意思，请再说一遍。', next: 'once' },
      ] },
    { id: 'once', jp: 'まっすぐ ですよ。{駅|えき}は あっちです。', ro: 'Massugu desu yo. Eki wa atchi desu.', en: "Straight ahead. The station is that way.", zh: '一直走哦。车站在那边。', act: 'point', point: true, next: 'ok' },
    { id: 'bye', jp: 'いいえ、どういたしまして。{気|き}をつけてね。', ro: 'Iie, dō itashimashite. Ki o tsukete ne.', en: "You're welcome. Take care!", zh: '不客气。路上小心哦。', face: 'smile', act: 'bow', end: true },
    { id: 'again', jp: 'あら、また {会|あ}いましたね。{駅|えき}は あっちですよ。', ro: 'Ara, mata aimashita ne. Eki wa atchi desu yo.', en: 'Oh, we meet again. The station is that way.', zh: '哎呀，又见面了。车站在那边哦。', face: 'smile', act: 'point', point: true, end: true },
  ],
};
