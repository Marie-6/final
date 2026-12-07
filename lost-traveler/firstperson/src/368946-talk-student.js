// ---------------------------------------------------------------- talk: ディエゴ, a student in the 初級クラス
// He sits at a back-row desk of the classroom (368947-student-3d.js), sleepy, his homework half done. An optional talk,
// outside the goal steps: everyday small talk between classmates, different from ミンジュ's introductions (36893):
// the greeting for the time of day (set by studentTalk() as the talk starts; or just say さようなら and it ends),
// homework (〜を しましたか / まだです), being sleepy (ねむいです), hobbies (しゅみは 〜です), and lunch together (〜ませんか).
// No wrong answers: every reply is a fine thing to say.
VOICES.student = 'fish-b82a75af6b744d6c8c217cb7d1f4ca2f';   // a Fish Audio voice: his lines are saved as mp3s by tools/fetch-voices.mjs
VOICE_RATE.student = .9;   // 364: a touch slower
BUILTIN_VOICE.student = { like: /otoya|hattori|ichiro|keita|male/i, pitch: 1.12 };   // 364-voice.js
TALK_ROLE.student = { en: 'classmate · 初級クラス', zh: '同学 · 初級クラス' };
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '#talk[data-who="student"]{--who:#C2703D;--hair:#2B1D16;--face-bg:#F0D2B8}' }));
const STUDENT_PLACE = '初級クラス';
const STUDENT_TALK = {
  who: 'student', name: 'ディエゴさん', again: 'again',
  lines: [
    { id: 'hi', jp: '', ro: '', en: '', zh: '', face: 'smile', act: 'wave', choices: [] },   // filled in by studentTalk()
    { id: 'sayonara', jp: 'あ、はい。さようなら。', ro: 'A, hai. Sayōnara.', en: 'Oh, OK. Bye.', zh: '啊，好。再见。', act: 'wave', end: true },
    { id: 'who', jp: 'ぼくは ディエゴです。メキシコから {来|き}ました。', ro: 'Boku wa Diego desu. Mekishiko kara kimashita.', en: "I'm Diego. I came from Mexico.", zh: '我是迭戈，从墨西哥来。', face: 'smile', introduce: true },
    { id: 'shukudai', jp: '%NAME%さん、{宿題|しゅくだい}を しましたか？', ro: '%RO%-san, shukudai o shimashita ka?', en: 'Did you do the homework, %RO%?', zh: '%RO%，你做作业了吗？',
      choices: [
        { jp: 'はい、しました。', ro: 'Hai, shimashita.', en: 'Yes, I did.', zh: '做了。', next: 'sugoi',
          reward: { place: STUDENT_PLACE, jp: '〜を しましたか', ro: '~ o shimashita ka', en: 'Did you do ~?', zh: '你做了~吗' } },
        { jp: 'いいえ、まだです。', ro: 'Iie, mada desu.', en: 'No, not yet.', zh: '还没有。', next: 'boku',
          reward: { place: STUDENT_PLACE, jp: 'まだです', ro: 'Mada desu', en: 'Not yet', zh: '还没有' } },
      ] },
    { id: 'sugoi', jp: 'えっ、すごい！ ぼくは まだ はんぶんです…', ro: 'E, sugoi! Boku wa mada hanbun desu…', en: "Whoa, amazing! I'm only halfway…", zh: '诶，好厉害！我才做了一半……', face: 'surprised', next: 'nemui' },
    { id: 'boku', jp: 'よかった、ぼくも まだです！ いっしょに がんばりましょう。', ro: 'Yokatta, boku mo mada desu! Issho ni ganbarimashō.', en: "Phew, me neither! Let's work on it together.", zh: '太好了，我也还没做！一起加油吧。', face: 'smile', act: 'nod', next: 'nemui' },
    { id: 'nemui', jp: 'ふあ… ねむいです。きのう おそく {寝|ね}ました。', ro: 'Fua… Nemui desu. Kinō osoku nemashita.', en: 'Yawn… I\'m sleepy. I went to bed late yesterday.', zh: '哈……好困。昨天睡得很晚。',
      choices: [
        { jp: 'だいじょうぶですか？', ro: 'Daijōbu desu ka?', en: 'Are you OK?', zh: '你没事吧？', next: 'coffee',
          reward: { place: STUDENT_PLACE, jp: 'だいじょうぶですか', ro: 'Daijōbu desu ka', en: 'Are you OK?', zh: '你没事吧' } },
        { jp: 'わたしも ねむいです。', ro: 'Watashi mo nemui desu.', en: "I'm sleepy too.", zh: '我也很困。', next: 'onaji',
          reward: { place: STUDENT_PLACE, jp: 'ねむいです', ro: 'Nemui desu', en: "I'm sleepy", zh: '好困' } },
      ] },
    { id: 'coffee', jp: 'はい、だいじょうぶです。あとで コーヒーを {飲|の}みます。', ro: 'Hai, daijōbu desu. Ato de kōhī o nomimasu.', en: "Yeah, I'm fine. I'll have a coffee later.", zh: '嗯，没事。等下喝杯咖啡。', face: 'smile', next: 'shumi' },
    { id: 'onaji', jp: 'ははは、おなじですね。', ro: 'Hahaha, onaji desu ne.', en: 'Haha, same here.', zh: '哈哈，一样呢。', face: 'smile', next: 'shumi' },
    { id: 'shumi', jp: '%NAME%さんの しゅみは なんですか？', ro: '%RO%-san no shumi wa nan desu ka?', en: 'What are your hobbies, %RO%?', zh: '%RO%，你的爱好是什么？',
      choices: [
        { jp: 'サッカーです。', ro: 'Sakkā desu.', en: 'Soccer.', zh: '足球。', next: 'soccer',
          reward: { place: STUDENT_PLACE, jp: 'しゅみは 〜です', ro: 'Shumi wa ~ desu', en: 'My hobby is ~', zh: '我的爱好是~' } },
        { jp: 'おんがくです。', ro: 'Ongaku desu.', en: 'Music.', zh: '音乐。', next: 'music',
          reward: { place: STUDENT_PLACE, jp: 'しゅみは 〜です', ro: 'Shumi wa ~ desu', en: 'My hobby is ~', zh: '我的爱好是~' } },
        { jp: 'りょうりです。', ro: 'Ryōri desu.', en: 'Cooking.', zh: '做饭。', next: 'ryori',
          reward: { place: STUDENT_PLACE, jp: 'しゅみは 〜です', ro: 'Shumi wa ~ desu', en: 'My hobby is ~', zh: '我的爱好是~' } },
      ] },
    { id: 'soccer', jp: 'ほんとう？ ぼくも サッカーが {好|す}きです！', ro: 'Hontō? Boku mo sakkā ga suki desu!', en: 'Really? I like soccer too!', zh: '真的？我也喜欢足球！', face: 'surprised', act: 'nod', next: 'hiru' },
    { id: 'music', jp: 'いいですね。ぼくは ギターを ひきます。', ro: 'Ii desu ne. Boku wa gitā o hikimasu.', en: 'Nice. I play the guitar.', zh: '不错呢。我弹吉他。', face: 'smile', next: 'hiru' },
    { id: 'ryori', jp: 'すごい！ ぼくは りょうりが へたです。', ro: 'Sugoi! Boku wa ryōri ga heta desu.', en: "Cool! I'm bad at cooking.", zh: '好厉害！我不太会做饭。', face: 'smile', next: 'hiru' },
    { id: 'hiru', jp: 'あとで いっしょに {昼|ひる}ごはんを {食|た}べませんか？', ro: 'Ato de issho ni hirugohan o tabemasen ka?', en: 'Want to have lunch together later?', zh: '等下一起吃午饭吧？', face: 'smile',
      choices: [
        { jp: 'いいですね！', ro: 'Ii desu ne!', en: 'Sounds good!', zh: '好啊！', next: 'yatta',
          reward: { place: STUDENT_PLACE, jp: '〜ませんか', ro: '~ masen ka', en: "Won't you ~? / Shall we ~?", zh: '要不要一起~' } },
        { jp: 'すみません、ちょっと…', ro: 'Sumimasen, chotto…', en: "Sorry, I can't today…", zh: '不好意思，今天有点……', next: 'kondo',
          reward: { place: STUDENT_PLACE, jp: 'すみません、ちょっと…', ro: 'Sumimasen, chotto…', en: '(a polite way to say no)', zh: '不好意思，有点……（委婉拒绝）' } },
      ] },
    // yes: 368947 sees this line and keeps the promise (studentLunchOn): after the café, the goal sign sends you back to him (329 'lunch')
    { id: 'yatta', jp: 'やった！ じゃあ、{教室|きょうしつ}で {待|ま}って います。', ro: 'Yatta! Jā, kyōshitsu de matte imasu.', en: "Yes! I'll wait for you in the classroom, then.", zh: '太好了！那我在教室等你。', face: 'smile', act: 'wave', end: true },
    { id: 'kondo', jp: 'そうですか。じゃあ、また こんど。', ro: 'Sō desu ka. Jā, mata kondo.', en: 'I see. Next time, then.', zh: '这样啊。那下次吧。', face: 'smile', act: 'nod', end: true },
    // too late for lunch (the café is done): his last question becomes a goodbye (studentTalk)
    { id: 'jaa', jp: 'じゃあ、また あとで。', ro: 'Jā, mata ato de.', en: 'Well, see you later.', zh: '那待会儿见。', face: 'smile', act: 'wave', end: true },
    // after lunch together (368947 keeps 'student:ate' in talkMet): next time, yakitori
    { id: 'againAte', jp: 'あ、%NAME%さん！ ランチ、たのしかったですね。こんどは やきとりを {食|た}べに {行|い}きましょう！', ro: 'A, %RO%-san! Ranchi, tanoshikatta desu ne. Kondo wa yakitori o tabe ni ikimashō!', en: "Oh, %RO%! That was a fun lunch. Next time, let's go eat yakitori!", zh: '啊，%RO%！午饭吃得真开心。下次一起去吃烤鸡肉串吧！', face: 'smile', act: 'wave', end: true },
    { id: 'againLunch', jp: 'あ、%NAME%さん！ あとで いっしょに {昼|ひる}ごはんを {食|た}べましょうね。', ro: 'A, %RO%-san! Ato de issho ni hirugohan o tabemashō ne.', en: "Oh, %RO%! Let's have lunch together later.", zh: '啊，%RO%！等下一起吃午饭吧。', face: 'smile', act: 'wave', end: true },
    { id: 'again', jp: 'あ、%NAME%さん。{宿題|しゅくだい}、むずかしいですね…', ro: 'A, %RO%-san. Shukudai, muzukashii desu ne…', en: 'Oh, %RO%. The homework is hard, huh…', zh: '啊，%RO%。作业好难啊……', face: 'smile', act: 'wave', end: true },
  ],
};
// the greeting for the time of day (280 `current`): his, a little casual, and yours
const STUDENT_HI = {
  asa: { jp: 'おはようございます', ro: 'Ohayō gozaimasu', en: 'Good morning', zh: '早上好' },
  hiru: { jp: 'こんにちは', ro: 'Konnichiwa', en: 'Hello', zh: '你好' },
  yoru: { jp: 'こんばんは', ro: 'Konbanwa', en: 'Good evening', zh: '晚上好' },
};
function studentTalk(t = current) {   // the script for this time of day (the voice harvest, 3699, lists all three)
  const g = STUDENT_HI[t] || STUDENT_HI.hiru;
  const hi = { ...STUDENT_TALK.lines[0], jp: `あ、${g.jp}！`, ro: `A, ${g.ro.toLowerCase()}!`, en: `Oh, ${g.en.toLowerCase()}!`, zh: `啊，${g.zh}！`,
    choices: [
      { jp: `${g.jp}。`, ro: `${g.ro}.`, en: `${g.en}.`, zh: `${g.zh}。`, next: 'who', reward: { place: STUDENT_PLACE, ...g } },
      { jp: 'さようなら。', ro: 'Sayōnara.', en: 'Goodbye.', zh: '再见。', next: 'sayonara' },   // ends the talk
    ] };
  const late = typeof goalStep === 'number' && goalStep > goalAt('cafe');   // lunch is only offered before the café is done
  const jaa = STUDENT_TALK.lines.find(l => l.id === 'jaa');
  return { ...STUDENT_TALK, again: talkMet.has('student:ate') ? 'againAte' : studentLunchOn() ? 'againLunch' : 'again',
    lines: [hi, ...STUDENT_TALK.lines.slice(1).map(l => late && l.id === 'hiru' ? { ...jaa, id: 'hiru' } : l)] };
}
// ---- lunch together: you said いいですね, so after the café the goal sign sends you back to him (329 'lunch').
// The promise is kept in talkMet as 'student:lunch' so the save remembers it (3693). He bought two お弁当 at the konbini
// and gives you one (give: 368947), then asks you to sit with him (ここに すわりませんか): yes, you sit down beside him
// and eat and chat (おいしいです, ごちそうさまでした); no, お昼ごはん、たのしんでください. Either way the goal moves on to Tanaka.
function studentLunchOn() { return talkMet.has('student:lunch'); }
const STUDENT_LUNCH = {
  who: 'student', name: 'ディエゴさん', lunch: true,   // lunch: 368947 sets the two お弁当 out while you talk
  lines: [
    { jp: 'あ、%NAME%さん！ {待|ま}って いましたよ。', ro: 'A, %RO%-san! Matte imashita yo.', en: 'Oh, %RO%! I was waiting for you.', zh: '啊，%RO%！我一直在等你呢。', face: 'smile', act: 'wave' },
    { jp: 'コンビニで お{弁当|べんとう}を ふたつ {買|か}いました。ひとつ どうぞ！', ro: 'Konbini de obentō o futatsu kaimashita. Hitotsu dōzo!', en: 'I bought two bentos at the konbini. One is for you!', zh: '我在便利店买了两个便当。这个给你！', face: 'smile', act: 'offer', give: 'bento',
      choices: [
        { jp: 'いただきます！', ro: 'Itadakimasu!', en: "(Said before eating.) Thank you, I'll have one!", zh: '我开动了！', next: 'suwaru',
          reward: { place: STUDENT_PLACE, jp: 'いただきます', ro: 'Itadakimasu', en: '(said before eating)', zh: '我开动了' } },
        { jp: 'ありがとうございます！', ro: 'Arigatō gozaimasu!', en: 'Thank you very much!', zh: '非常感谢！', next: 'suwaru',
          reward: { place: STUDENT_PLACE, jp: 'ありがとうございます', ro: 'Arigatō gozaimasu', en: 'Thank you very much', zh: '非常感谢' } },
      ] },
    // sit with him (368947 sits you down on the chair beside his desk at 'douzo') and eat together, or eat elsewhere
    { id: 'suwaru', jp: 'ここに すわりませんか？ いっしょに {食|た}べましょう。', ro: 'Koko ni suwarimasen ka? Issho ni tabemashō.', en: "Won't you sit here? Let's eat together.", zh: '坐这儿吧？一起吃吧。', face: 'smile',
      choices: [
        { jp: 'はい、ありがとうございます。', ro: 'Hai, arigatō gozaimasu.', en: 'Yes, thank you.', zh: '好的，谢谢。', next: 'douzo',
          reward: { place: STUDENT_PLACE, jp: '〜に すわります', ro: '~ ni suwarimasu', en: 'I sit (at/on ~)', zh: '坐在~' } },
        { jp: 'すみません、ちょっと いそいで います。', ro: 'Sumimasen, chotto isoide imasu.', en: "Sorry, I'm in a bit of a hurry.", zh: '不好意思，我有点赶时间。', next: 'tanoshinde',
          reward: { place: STUDENT_PLACE, jp: 'いそいで います', ro: 'Isoide imasu', en: "I'm in a hurry", zh: '我在赶时间' } },
      ] },
    { id: 'tanoshinde', jp: 'そうですか。じゃあ、お{昼|ひる}ごはん、たのしんで ください！', ro: 'Sō desu ka. Jā, ohirugohan, tanoshinde kudasai!', en: 'I see. Well, enjoy your lunch!', zh: '这样啊。那好好享用午饭吧！', face: 'smile', act: 'wave', end: true, goal: 'tanakaRoom' },
    { id: 'douzo', jp: 'どうぞ、どうぞ！ さあ、{食|た}べましょう。', ro: 'Dōzo, dōzo! Saa, tabemashō.', en: "Go ahead, have a seat! Come on, let's eat.", zh: '请坐，请坐！来，开吃吧。', face: 'smile', act: 'nod', sit: true, end: true },
  ],
};
// ---- the second half, once you've sat down and taken your first bite (368947 starts it; E eats, 360)
const STUDENT_LUNCH_EAT = {
  who: 'student', name: 'ディエゴさん', lunch: true,
  lines: [
    { id: 'dou', jp: 'どうですか？ おいしいですか？', ro: 'Dō desu ka? Oishii desu ka?', en: 'How is it? Is it good?', zh: '怎么样？好吃吗？', face: 'smile',
      choices: [
        { jp: 'はい、おいしいです！', ro: 'Hai, oishii desu!', en: "Yes, it's delicious!", zh: '嗯，很好吃！', next: 'yokatta',
          reward: { place: STUDENT_PLACE, jp: 'おいしいです', ro: 'Oishii desu', en: "It's delicious", zh: '很好吃' } },
        { jp: 'あたたかいですね！', ro: 'Atatakai desu ne!', en: "It's nice and warm!", zh: '还是热的呢！', next: 'atatame',
          reward: { place: STUDENT_PLACE, jp: 'あたたかいです', ro: 'Atatakai desu', en: "It's warm", zh: '热乎乎的' } },
      ] },
    { id: 'yokatta', jp: 'よかった！ みなとマートの お{弁当|べんとう}は いちばんです。', ro: 'Yokatta! Minato Māto no obentō wa ichiban desu.', en: "Great! Minato Mart's bentos are the best.", zh: '太好了！みなとマート的便当是最棒的。', face: 'smile', act: 'nod', next: 'ippai' },
    { id: 'atatame', jp: 'はい、コンビニで あたためて もらいました。', ro: 'Hai, konbini de atatamete moraimashita.', en: 'Yeah, they heated them up for me at the konbini.', zh: '嗯，在便利店请店员帮忙热过了。', face: 'smile', act: 'nod', next: 'ippai' },
    { id: 'ippai', jp: 'ああ、おなかが いっぱいです。', ro: 'Ā, onaka ga ippai desu.', en: "Ahh, I'm full.", zh: '啊，吃饱了。', face: 'smile',
      choices: [
        { jp: 'ごちそうさまでした。', ro: 'Gochisōsama deshita.', en: 'Thank you for the meal.', zh: '谢谢款待／我吃好了。', next: 'end',
          reward: { place: STUDENT_PLACE, jp: 'ごちそうさまでした', ro: 'Gochisōsama deshita', en: 'Thank you for the meal (said after eating)', zh: '谢谢款待（饭后说）' } },
        { jp: 'わたしも いっぱいです。', ro: 'Watashi mo ippai desu.', en: "I'm full too.", zh: '我也吃饱了。', next: 'end',
          reward: { place: STUDENT_PLACE, jp: 'おなかが いっぱいです', ro: 'Onaka ga ippai desu', en: "I'm full", zh: '吃饱了' } },
      ] },
    { id: 'end', jp: 'また いっしょに {食|た}べましょう！ {午後|ごご}も がんばって ください。', ro: 'Mata issho ni tabemashō! Gogo mo ganbatte kudasai.', en: "Let's eat together again! Good luck this afternoon.", zh: '下次再一起吃吧！下午也加油哦。', face: 'smile', act: 'wave', end: true, goal: 'tanakaRoom' },
  ],
};
