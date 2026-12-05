// ---------------------------------------------------------------- talk: the 駅員さん at みなと駅's 窓口
// Ask the station staff at the office window. Day 1: where the Japanese school is. From day 11 (3271-game-day.js)
// you can also ask about the train; before that the choice isn't there at all. She is 3D (3687-ekiin-3d.js).
// face: 'smile' | 'surprised'; act: 'bow' | 'nod' | 'point' | 'wave'; mark: true flashes the goal sign (her "map mark").
VERBS.kiku = { r: [['聞', 'き'], ['く', '']], ro: 'kiku', en: 'Ask', zh: '询问' };
const EKIIN_SCHOOL = { jp: 'すみません、{日本語|にほんご}{学校|がっこう}は どこですか？', ro: 'Sumimasen, Nihongo gakkō wa doko desu ka?', en: 'Excuse me, where is the Japanese school?', zh: '请问，日语学校在哪里？', next: 'school',
  reward: { place: '駅', jp: '〜は どこですか', ro: '~ wa doko desu ka', en: 'Where is ~?', zh: '～在哪里？' } };
const EKIIN_TRAIN = { jp: 'さくらまちへ {行|い}きたいです。', ro: 'Sakuramachi e ikitai desu.', en: 'I want to go to Sakuramachi.', zh: '我想去樱町。', next: 'train' };
const EKIIN_HELP = { jp: 'すみません、わかりません。', ro: 'Sumimasen, wakarimasen.', en: "Sorry, I don't understand.", zh: '对不起，我听不懂。', next: 'help' };
const EKIIN = {
  who: 'ekiin', name: '駅員さん', again: 'again',
  lines: [
    { jp: 'こんにちは。', ro: 'Konnichiwa.', en: 'Hello.', zh: '你好。', face: 'smile', act: 'bow', introduce: true },
    { id: 'ask', jp: 'どう なさいましたか？', ro: 'Dō nasaimashita ka?', en: 'How can I help you?', zh: '请问有什么事吗？', choices: [] },   // filled when the talk starts
    { id: 'help', jp: 'だいじょうぶですよ。ゆっくりで いいですよ。', ro: 'Daijōbu desu yo. Yukkuri de ii desu yo.', en: "It's okay. Take your time.", zh: '没关系。慢慢来。', face: 'smile', next: 'ask' },
    // the school: out of the east exit (you face the street, -x), left = north (+z), straight along the street; it's on the far side
    { id: 'school', jp: '{日本語|にほんご}{学校|がっこう}ですね。', ro: 'Nihongo gakkō desu ne.', en: 'The Japanese school?', zh: '日语学校是吧。', act: 'nod' },
    { jp: '{東口|ひがしぐち}を {出|で}て、{左|ひだり}へ まっすぐ {行|い}ってください。', ro: 'Higashiguchi o dete, hidari e massugu itte kudasai.', en: 'Go out the east exit, turn left and go straight.', zh: '从东口出去，往左一直走。', act: 'point' },
    { jp: '{学校|がっこう}は {道|みち}の {向|む}こう{側|がわ}です。{歩|ある}いて {2|に}{分|ふん}ぐらいです。', ro: 'Gakkō wa michi no mukōgawa desu. Aruite ni-fun gurai desu.', en: "The school is on the other side of the street. It's about two minutes on foot.", zh: '学校在马路对面。走路大约两分钟。', next: 'thanks' },
    { id: 'thanks', jp: 'わかりましたか？', ro: 'Wakarimashita ka?', en: 'Got it?', zh: '明白了吗？', face: 'smile',
      choices: [
        { jp: 'はい、ありがとうございます！', ro: 'Hai, arigatō gozaimasu!', en: 'Yes, thank you very much!', zh: '明白了，谢谢您！', next: 'bye' },
        { jp: 'もう {一度|いちど} おねがいします。', ro: 'Mō ichido onegaishimasu.', en: 'Once more, please.', zh: '请再说一遍。', next: 'easy' },
      ] },
    // once more, the easy way: short words, one at a time, with her hands
    { id: 'easy', jp: 'はい。ゆっくり {言|い}いますね。', ro: 'Hai. Yukkuri iimasu ne.', en: "Sure. I'll say it slowly.", zh: '好的，我慢慢说。', face: 'smile', act: 'nod' },
    { jp: '{出口|でぐち}を {出|で}て、{左|ひだり}です。', ro: 'Deguchi o dete, hidari desu.', en: 'Go out the exit, then left.', zh: '出了出口，往左。', act: 'point' },
    { jp: 'そして、まっすぐです。', ro: 'Soshite, massugu desu.', en: 'Then straight ahead.', zh: '然后一直走。', act: 'point' },
    { jp: '{学校|がっこう}は {近|ちか}いですよ。', ro: 'Gakkō wa chikai desu yo.', en: 'The school is close.', zh: '学校很近哦。', face: 'smile' },
    { jp: '{地図|ちず}に しるしを つけましたよ。', ro: 'Chizu ni shirushi o tsukemashita yo.', en: "I've put a mark on your map for you. (Follow the arrow, top left.)", zh: '我在你的地图上做了标记哦。（跟着左上角的箭头走。）', face: 'smile', mark: true, next: 'thanks' },
    // the train (from day 11)
    { id: 'train', jp: 'さくらまち{方面|ほうめん}は {1番線|いちばんせん}です。{改札|かいさつ}を {通|とお}って ください。', ro: 'Sakuramachi hōmen wa ichi-bansen desu. Kaisatsu o tōtte kudasai.', en: 'Trains toward Sakuramachi leave from platform 1. Go through the ticket gates.', zh: '去樱町方向在1号站台。请通过检票口。', act: 'point' },
    { id: 'more', jp: 'ほかに なにか ありますか？', ro: 'Hoka ni nanika arimasu ka?', en: 'Anything else?', zh: '还有别的事吗？',
      choices: [
        { jp: 'つぎの {電車|でんしゃ}は {何時|なんじ}ですか？', ro: 'Tsugi no densha wa nanji desu ka?', en: 'What time is the next train?', zh: '下一班电车几点？', next: 'when',
          reward: { place: '駅', jp: '何時ですか', ro: 'Nanji desu ka', en: 'What time is it?', zh: '几点？' } },
        { jp: 'きっぷは どこで {買|か}いますか？', ro: 'Kippu wa doko de kaimasu ka?', en: 'Where do I buy a ticket?', zh: '车票在哪里买？', next: 'ticket' },
        { jp: 'いいえ、ありがとうございます。', ro: 'Iie, arigatō gozaimasu.', en: "No, that's all. Thank you.", zh: '没有了，谢谢您。', next: 'bye' },
      ] },
    { id: 'when', jp: '{電車|でんしゃ}は {12分|じゅうにふん}ごとに {来|き}ますよ。{時刻表|じこくひょう}は こちらです。', ro: 'Densha wa jūni-fun goto ni kimasu yo. Jikokuhyō wa kochira desu.', en: 'A train comes every 12 minutes. The timetable is right here.', zh: '电车每12分钟一班。时刻表在这边。', act: 'point', next: 'more' },
    { id: 'ticket', jp: 'あちらの {券売機|けんばいき}で {買|か}えます。', ro: 'Achira no kenbaiki de kaemasu.', en: 'You can buy one at the ticket machines over there.', zh: '可以在那边的售票机买。', act: 'point', next: 'more' },
    { id: 'bye', jp: 'お{気|き}をつけて いってらっしゃいませ。', ro: 'Oki o tsukete itterasshaimase.', en: 'Please take care on your way.', zh: '请路上小心。', face: 'smile', act: 'bow', end: true, goal: 'uketsuke' },   // 329: next stop, the school's 受付
    { id: 'again', jp: 'あ、また いらっしゃいましたね。', ro: 'A, mata irasshaimashita ne.', en: 'Oh, you came back.', zh: '啊，您又来了。', face: 'smile', act: 'nod', next: 'ask' },
  ],
};
// the choices at 'ask' depend on the day: no train questions in the first 10 days
addAction(7.9, -87.6, 1.3, () => 'kiku', () => {
  EKIIN.lines.find(l => l.id === 'ask').choices = [EKIIN_SCHOOL, ...(gameDay > 10 ? [EKIIN_TRAIN] : []), EKIIN_HELP];
  startTalk(EKIIN);
}, () => !talking, .15);
