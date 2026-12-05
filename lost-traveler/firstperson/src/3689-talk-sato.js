// ---------------------------------------------------------------- talk: 佐藤さん at さくら荘 (Day 1, scene 8)
// Knock at 101, the manager's door by the さくら荘 gate (2591-build-sakurasou.js), once Tanaka has given you the card (goal step 'sakurasou').
// He comes to the door in 3D (36891-sato-3d.js), voice Rupert (364). こんばんは, はじめまして again, then おやすみなさい. 佐藤さん asks if you've had dinner (the next mission, 36990) and to buy breakfast at the konbini tomorrow.
// Saying おやすみなさい ends the talk and opens the にっき (3407-diary-page.js): fill it in, then sleep ends Day 1.
TALK_ROLE.sato = { en: 'guesthouse owner · さくら荘', zh: '民宿老板 · さくら荘' };
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '#talk[data-who="sato"]{--who:#C0466A;--hair:#B1ABA4;--face-bg:#F4A9BE}' }));
const SATO_DAY1 = {
  who: 'sato', name: '佐藤さん', again: 'again',
  lines: [
    { by: 'narr', sfx: 'knock', jp: 'コンコン。', ro: 'kon kon', en: '(You knock on the door.)', zh: '（你敲了敲门。）', wait: true },   // until the door opens (36891)
    { jp: 'はーい。', ro: 'Hāi.', en: 'Yes?', zh: '来了。', face: 'surprised' },
    { id: 'greet', jp: 'おや、こんばんは。', ro: 'Oya, konbanwa.', en: 'Oh, good evening.', zh: '哎呀，晚上好。', face: 'smile',
      choices: [
        { jp: 'こんばんは。', ro: 'Konbanwa.', en: 'Good evening.', zh: '晚上好。', next: 'who',
          reward: { place: 'さくら荘', jp: 'こんばんは', ro: 'Konbanwa', en: 'Good evening', zh: '晚上好' } },
        { jp: 'おはようございます。', ro: 'Ohayō gozaimasu.', en: 'Good morning.', zh: '早上好。', next: 'morning', miss: true },
        { jp: 'さようなら。', ro: 'Sayōnara.', en: 'Goodbye.', zh: '再见。', next: 'bye', miss: true },
      ] },
    { id: 'morning', jp: 'ふふ、もう {夜|よる}ですよ。「こんばんは」ですね。', ro: 'Fufu, mō yoru desu yo. "Konbanwa" desu ne.', en: 'Heh, it\'s already night. You\'d say "konbanwa".', zh: '呵呵，已经是晚上了。应该说"晚上好"哦。', face: 'smile', next: 'greet' },
    { id: 'bye', jp: 'えっ？ {来|き}たばかりですよ！', ro: 'E? Kita bakari desu yo!', en: 'Huh? You just got here!', zh: '诶？你才刚来呀！', face: 'surprised', next: 'greet' },
    { id: 'who', jp: 'どちらさまですか？', ro: 'Dochira-sama desu ka?', en: 'And who might you be?', zh: '请问您是哪位？',
      choices: [
        { jp: 'はじめまして。%NAME%です。{田中|たなか}{先生|せんせい}の {学生|がくせい}です。', ro: 'Hajimemashite. %RO% desu. Tanaka-sensei no gakusei desu.', en: "Nice to meet you. I'm %RO%. I'm Tanaka-sensei's student.", zh: '初次见面，我是%RO%。是田中老师的学生。', next: 'ok' },
        { jp: 'コーヒーを ください。', ro: 'Kōhī o kudasai.', en: 'A coffee, please.', zh: '请给我一杯咖啡。', next: 'cafe', miss: true },
      ] },
    { id: 'cafe', jp: 'ふふ、ここは カフェじゃ ありませんよ。', ro: 'Fufu, koko wa kafe ja arimasen yo.', en: "Heh, this isn't a café!", zh: '呵呵，这里可不是咖啡店哦。', face: 'smile', next: 'who' },
    { id: 'ok', jp: '{田中|たなか}さんから {聞|き}いています。さくら{荘|そう}へ ようこそ！', ro: 'Tanaka-san kara kiite imasu. Sakura-sō e yōkoso!', en: 'Tanaka told me about you. Welcome to Sakura-sō!', zh: '田中跟我说过了。欢迎来到さくら荘！', face: 'smile' },
    { jp: '{佐藤|さとう}です。よろしく おねがいします。', ro: 'Satō desu. Yoroshiku onegaishimasu.', en: "I'm Satō. Nice to meet you.", zh: '我是佐藤。请多关照。', introduce: true, act: 'bow' },
    { jp: 'お{部屋|へや}は 2{階|かい}の {201|にまるいち}です。', ro: 'O-heya wa ni-kai no ni-maru-ichi desu.', en: 'Your room is 201, on the second floor.', zh: '你的房间是二楼的201号。', act: 'point' },
    { jp: 'あしたの {朝|あさ}、コンビニで {朝|あさ}ごはんを {買|か}ってきてくださいね。', ro: 'Ashita no asa, konbini de asagohan o katte kite kudasai ne.', en: 'Tomorrow morning, please go buy breakfast at the konbini.', zh: '明天早上，请去便利店买早饭哦。' },
    { jp: '{晩|ばん}ごはんは まだですか？ ラーメン{屋|や}さんか コンビニが ありますよ。', ro: 'Bangohan wa mada desu ka? Rāmen-ya-san ka konbini ga arimasu yo.', en: "Have you had dinner yet? There's a ramen shop, or the konbini.", zh: '还没吃晚饭吧？有拉面店，也有便利店哦。', act: 'point' },
    { id: 'night', jp: 'じゃあ、ゆっくり {休|やす}んでください。', ro: 'Jā, yukkuri yasunde kudasai.', en: 'Well then, get some good rest.', zh: '那么，好好休息吧。', face: 'smile',
      choices: [
        { jp: 'おやすみなさい。', ro: 'Oyasuminasai.', en: 'Good night.', zh: '晚安。', next: 'gn',
          reward: { place: 'さくら荘', jp: 'おやすみなさい', ro: 'Oyasuminasai', en: 'Good night', zh: '晚安' } },
        { jp: 'こんにちは。', ro: 'Konnichiwa.', en: 'Hello.', zh: '你好。', next: 'hello', miss: true },
      ] },
    { id: 'hello', jp: 'ふふ、{寝|ね}る {前|まえ}は「おやすみなさい」ですよ。', ro: 'Fufu, neru mae wa "oyasuminasai" desu yo.', en: 'Heh, before bed you say "oyasuminasai".', zh: '呵呵，睡前要说"晚安"哦。', face: 'smile', next: 'night' },
    { id: 'gn', jp: 'おやすみなさい！', ro: 'Oyasuminasai!', en: 'Good night!', zh: '晚安！', face: 'smile', act: 'bow', end: true, goal: 'dinner', then: satoBedtime },
    { id: 'again', by: 'narr', sfx: 'knock', jp: 'コンコン。', ro: 'kon kon', en: '(You knock on the door.)', zh: '（你敲了敲门。）', wait: true },
    { jp: 'おや、%NAME%さん。お{部屋|へや}は 2{階|かい}の {201|にまるいち}ですよ。', ro: 'Oya, %RO%-san. O-heya wa ni-kai no ni-maru-ichi desu yo.', en: 'Oh, %RO%-san. Your room is 201, on the second floor.', zh: '哎呀，%RO%。你的房间是二楼的201号哦。', face: 'smile', end: true, then: satoBedtime },
  ],
};
// bedtime: the にっき opens; its おやすみなさい button (3407) ends Day 1
function satoBedtime() {}   // the diary now opens at your desk in room 201 (3692), the day's last mission
addAction(SKS.wall + .4, SKS.door ? SKS.door.z : -33.75, 1.6, () => 'nokku', () => startTalk(SATO_DAY1), () => !talking && goalStep >= goalAt('sakurasou'));
