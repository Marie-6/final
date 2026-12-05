// ---------------------------------------------------------------- the look-alike signs at night (Day 1, scene 7)
// While you look for さくら荘 (goal step 'sakurasou'), you can knock at the shops whose signs look like the card:
// さくら書店 (a bookshop), さくま歯科 (a dentist), くらや (a shop). Each answers kindly and points you on.
// The signs themselves are built in 260-build-everything.js; the real さくら荘 is 3689-talk-sato.js.
VERBS.nokku = { r: [['ノックする', '']], ro: 'nokku suru', en: 'Knock', zh: '敲门' };
Object.assign(VOICES, { shoten: 'Satoshi', shika: 'Asuka', kuraya: 'Haruto' });   // 364-voice.js: Inworld's Japanese voices
const KNOCK = { by: 'narr', sfx: 'knock', jp: 'コンコン。', ro: 'kon kon', en: '(You knock on the door.)', zh: '（你敲了敲门。）' };
const WRONG_DOORS = [
  { x: -5.3, z: 31, script: { who: 'shoten', name: '店員さん', lines: [KNOCK,
    { jp: 'はい？ ここは {本屋|ほんや}ですよ。', ro: 'Hai? Koko wa hon-ya desu yo.', en: 'Yes? This is a bookshop!', zh: '你好？这里是书店哦。', face: 'surprised' },
    { jp: 'さくら{荘|そう}？「{書店|しょてん}」じゃなくて「{荘|そう}」ですね。{駅|えき}の ほうですよ。', ro: 'Sakura-sō? "Shoten" ja nakute "sō" desu ne. Eki no hō desu yo.', en: 'Sakura-sō? Not "shoten", "sō". It\'s toward the station.', zh: 'さくら荘？不是"书店"，是"荘"。在车站那边哦。', face: 'smile', act: 'point', end: true },
  ] } },
  { x: 5.3, z: 42, script: { who: 'shika', name: '受付の人', lines: [KNOCK,
    { jp: 'はい、さくま{歯科|しか}です。{歯|は}が {痛|いた}いですか？', ro: 'Hai, Sakuma Shika desu. Ha ga itai desu ka?', en: 'Hello, Sakuma Dental. Does a tooth hurt?', zh: '你好，这里是佐久间牙科。牙疼吗？', face: 'surprised' },
    { jp: 'あ、さくら{荘|そう}ですか。ここは「さくま」ですよ。「ま」と「ら」、よく {見|み}てね。', ro: 'A, Sakura-sō desu ka. Koko wa "Sakuma" desu yo. "Ma" to "ra", yoku mite ne.', en: 'Oh, Sakura-sō? This is "Sakuma". Look closely at ま and ら.', zh: '啊，さくら荘吗？这里是"さくま"哦。仔细看看"ま"和"ら"。', face: 'smile', end: true },
  ] } },
  { x: -5.3, z: -1, script: { who: 'kuraya', name: '店の人', lines: [KNOCK,
    { jp: 'いらっしゃいませ！ くらやです。', ro: 'Irasshaimase! Kuraya desu.', en: 'Welcome! This is Kuraya.', zh: '欢迎光临！这里是くらや。', face: 'smile' },
    { jp: 'さくら{荘|そう}？ うちは「くらや」。「さ」が ないでしょう？ もう すこし {駅|えき}の ほうです。', ro: 'Sakura-sō? Uchi wa "Kuraya". "Sa" ga nai deshō? Mō sukoshi eki no hō desu.', en: 'Sakura-sō? We\'re "Kuraya". No さ, see? It\'s a bit further toward the station.', zh: 'さくら荘？我们是"くらや"。没有"さ"吧？再往车站那边走一点。', act: 'point', end: true },
  ] } },
];
for (const d of WRONG_DOORS) addAction(d.x, d.z, 1.6, () => 'nokku', () => startTalk(d.script), () => !talking && goalStep === goalAt('sakurasou'));
