// ---------------------------------------------------------------- talk: the おばあさん, a neighbour on her daily round
// An older woman of みなと町 (36896-walker-3d.js): in the morning she shops at the konbini (368965), later she strolls the
// café-side sidewalk. An optional talk, outside the goal steps: everyday small talk, different from やまださん's (368985):
// the greeting for the time of day (おはようございます / こんにちは / こんばんは, set by walkerTalk() as the talk starts;
// or just say さようなら and it ends), the cold (さむいですね), her morning shopping, what you had for breakfast
// (〜を たべました; nothing at all, and she gives you a 肉まん to eat), and また あした.
// No wrong answers: every reply is a fine thing to say.
VOICES.walker = 'fish-c0b2549b3ee140e588d262e2be43158d';   // a Fish Audio voice: her lines are saved as mp3s by tools/fetch-voices.mjs
BUILTIN_VOICE.walker = { like: /kyoko|o-ren|nanami|ayumi|haruka|female/i, pitch: .9 };
TALK_ROLE.walker = { en: 'passer-by · みなと町', zh: '路人 · みなと町' };
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '#talk[data-who="walker"]{--who:#8A5A7A;--hair:#B9B6B0;--face-bg:#E3CFDC}' }));
const WALKER_TALK = {
  who: 'walker', name: 'おばあさん', again: 'again',
  lines: [
    { id: 'hi', jp: '', ro: '', en: '', zh: '', face: 'smile', act: 'bow', introduce: true, choices: [] },   // filled in by walkerTalk()
    { id: 'sayonara', jp: 'はい、さようなら。', ro: 'Hai, sayōnara.', en: 'Goodbye, then.', zh: '好，再见。', face: 'smile', act: 'bow', end: true },
    { id: 'samui', jp: 'きょうは さむいですね。', ro: 'Kyō wa samui desu ne.', en: "It's cold today, isn't it?", zh: '今天真冷啊。',
      choices: [
        { jp: 'そうですね。さむいですね。', ro: 'Sō desu ne. Samui desu ne.', en: "It is. It's cold, isn't it?", zh: '是啊，真冷啊。', next: 'kaimono',
          reward: { place: 'みなと町', jp: 'さむいですね', ro: 'Samui desu ne', en: "It's cold, isn't it?", zh: '真冷啊' } },
        { jp: 'わたしは だいじょうぶです。', ro: 'Watashi wa daijōbu desu.', en: "I'm fine with it.", zh: '我还好。', next: 'wakai',
          reward: { place: 'みなと町', jp: 'だいじょうぶです', ro: 'Daijōbu desu', en: "I'm fine / It's OK", zh: '没关系／我没事' } },
      ] },
    { id: 'wakai', jp: 'ふふふ、わかいですね。', ro: 'Fufufu, wakai desu ne.', en: "Hehe, you're young!", zh: '呵呵，年轻真好。', face: 'smile', next: 'kaimono' },
    { id: 'kaimono', jp: 'わたしは {毎朝|まいあさ} コンビニで かいものを します。', ro: 'Watashi wa maiasa konbini de kaimono o shimasu.', en: 'Every morning I do my shopping at the konbini.', zh: '我每天早上在便利店买东西。' },
    { id: 'asagohan', jp: 'あなたは {朝|あさ}ごはんに なにを {食|た}べましたか？', ro: 'Anata wa asagohan ni nani o tabemashita ka?', en: 'What did you have for breakfast?', zh: '你早饭吃了什么？', face: 'smile',
      choices: [
        { jp: 'パンを {食|た}べました。', ro: 'Pan o tabemashita.', en: 'I had bread.', zh: '我吃了面包。', next: 'pan',
          reward: { place: 'みなと町', jp: '〜を たべました', ro: '~ o tabemashita', en: 'I ate ~', zh: '我吃了~' } },
        { jp: 'おにぎりを {食|た}べました。', ro: 'Onigiri o tabemashita.', en: 'I had onigiri.', zh: '我吃了饭团。', next: 'onaji',
          reward: { place: 'みなと町', jp: '〜を たべました', ro: '~ o tabemashita', en: 'I ate ~', zh: '我吃了~' } },
        { jp: 'なにも {食|た}べませんでした。', ro: 'Nani mo tabemasen deshita.', en: "I didn't eat anything.", zh: '我什么都没吃。', next: 'ee',
          reward: { place: 'みなと町', jp: 'なにも たべませんでした', ro: 'Nani mo tabemasen deshita', en: "I didn't eat anything", zh: '什么都没吃' } },
      ] },
    { id: 'pan', jp: 'パン、いいですね。わたしは いつも おにぎりです。', ro: 'Pan, ii desu ne. Watashi wa itsumo onigiri desu.', en: "Bread, that's nice. I always have onigiri.", zh: '面包，不错呢。我总是吃饭团。', face: 'smile', next: 'mata' },
    { id: 'onaji', jp: 'あら、わたしと おなじ！ おにぎりは おいしいですね。', ro: 'Ara, watashi to onaji! Onigiri wa oishii desu ne.', en: 'Oh, same as me! Onigiri are delicious.', zh: '哎呀，和我一样！饭团真好吃。', face: 'smile', next: 'mata' },
    // nothing at all: she's shocked, and hands you a 肉まん (give: 36896 puts it in your hands, to eat with E, 36987)
    { id: 'ee', jp: 'えっ！ なにも？ だめですよ！', ro: 'E! Nani mo? Dame desu yo!', en: "What! Nothing? That won't do!", zh: '诶！什么都没吃？那可不行！', face: 'surprised' },
    { id: 'niku', jp: 'はい、{肉|にく}まん。どうぞ {食|た}べて ください。', ro: 'Hai, nikuman. Dōzo tabete kudasai.', en: 'Here, a nikuman. Please, eat it.', zh: '给，肉包子。请吃吧。', face: 'smile', act: 'offer', give: 'niku',
      choices: [
        { jp: 'ありがとうございます！ いただきます。', ro: 'Arigatō gozaimasu! Itadakimasu.', en: "Thank you so much! I'll have it.", zh: '非常感谢！我开动了。', next: 'mata',
          reward: { place: 'みなと町', jp: 'いただきます', ro: 'Itadakimasu', en: '(said before eating)', zh: '我开动了' } },
        { jp: 'すみません。ありがとうございます。', ro: 'Sumimasen. Arigatō gozaimasu.', en: "Oh, I'm sorry. Thank you.", zh: '不好意思，谢谢您。', next: 'mata',
          reward: { place: 'みなと町', jp: 'すみません', ro: 'Sumimasen', en: 'Sorry / Thank you (for the trouble)', zh: '不好意思' } },
      ] },
    { id: 'mata', jp: 'じゃあ、また あした。', ro: 'Jā, mata ashita.', en: 'Well then, see you tomorrow.', zh: '那么，明天见。', act: 'wave',
      choices: [
        { jp: 'はい、また あした。', ro: 'Hai, mata ashita.', en: 'Yes, see you tomorrow.', zh: '好的，明天见。', next: 'bye',
          reward: { place: 'みなと町', jp: 'また あした', ro: 'Mata ashita', en: 'See you tomorrow', zh: '明天见' } },
        { jp: 'さようなら。', ro: 'Sayōnara.', en: 'Goodbye.', zh: '再见。', next: 'bye',
          reward: { place: 'みなと町', jp: 'さようなら', ro: 'Sayōnara', en: 'Goodbye', zh: '再见' } },
      ] },
    { id: 'bye', jp: '{気|き}を つけてね。', ro: 'Ki o tsukete ne.', en: 'Take care.', zh: '路上小心哦。', face: 'smile', act: 'bow', end: true },
    { id: 'again', jp: 'あら、また {会|あ}いましたね。ふふふ。', ro: 'Ara, mata aimashita ne. Fufufu.', en: 'Oh, we meet again. Hehe.', zh: '哎呀，又见面了。呵呵。', face: 'smile', act: 'bow', end: true },
  ],
};
// the greeting for the time of day (280 `current`): hers and yours
const WALKER_HI = {
  asa: { jp: 'おはようございます', ro: 'Ohayō gozaimasu', en: 'Good morning', zh: '早上好' },
  hiru: { jp: 'こんにちは', ro: 'Konnichiwa', en: 'Hello', zh: '你好' },
  yoru: { jp: 'こんばんは', ro: 'Konbanwa', en: 'Good evening', zh: '晚上好' },
};
function walkerTalk(t = current) {   // the script for this time of day (the voice harvest, 3699, lists all three)
  const g = WALKER_HI[t] || WALKER_HI.hiru;
  const hi = { ...WALKER_TALK.lines[0], jp: `あら、${g.jp}。`, ro: `Ara, ${g.ro.toLowerCase()}.`, en: `Oh, ${g.en.toLowerCase()}.`, zh: `哎呀，${g.zh}。`,
    choices: [
      { jp: `${g.jp}。`, ro: `${g.ro}.`, en: `${g.en}.`, zh: `${g.zh}。`, next: 'samui', reward: { place: 'みなと町', ...g } },
      { jp: 'さようなら。', ro: 'Sayōnara.', en: 'Goodbye.', zh: '再见。', next: 'sayonara' },   // ends the talk
    ] };
  return { ...WALKER_TALK, lines: [hi, ...WALKER_TALK.lines.slice(1)] };
}
