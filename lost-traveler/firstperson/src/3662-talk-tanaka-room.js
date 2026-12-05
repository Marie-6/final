// ---------------------------------------------------------------- talk: back to 田中先生 after the café (Day 1, scene 6)
// You have nowhere to stay. Ring the 受付 bell again: Tanaka asks どこに とまりますか？ and the answer is わかりません.
// He writes you a card that says さくら荘, the guesthouse of his friend 佐藤さん, and the screen fades to 夜 (2805-time-fade.js).
// The bell picks the script by goal step (366-talk-tanaka.js): before the café TANAKA_DAY1, then this one, then TANAKA_AFTER.
// No `again` here: you've met him already, and this talk must start from the top.
const TANAKA_ROOM = {
  who: 'tanaka', name: '田中先生',
  lines: [
    { by: 'narr', sfx: 'bell', jp: 'チーン♪', ro: 'chīn', en: '(You ring the bell.)', zh: '（你按了铃。）' },
    { jp: 'あ、%NAME%さん。おかえりなさい。', ro: 'A, %RO%-san. Okaerinasai.', en: 'Oh, %RO%-san. Welcome back.', zh: '啊，%RO%同学，你回来了。', face: 'smile', act: 'nod' },
    { jp: 'カフェは どうでしたか？', ro: 'Kafe wa dō deshita ka?', en: 'How was the café?', zh: '咖啡店怎么样？', face: 'smile' },
    { by: 'me', jp: 'おいしかったです！', ro: 'Oishikatta desu!', en: 'It was delicious!', zh: '很好喝！' },
    { jp: 'よかったですね。', ro: 'Yokatta desu ne.', en: "I'm glad!", zh: '太好了。', face: 'smile', act: 'nod' },
    { id: 'ask', jp: 'ところで、{今日|きょう}は どこに とまりますか？', ro: 'Tokoro de, kyō wa doko ni tomarimasu ka?', en: 'By the way, where are you staying tonight?', zh: '对了，你今天住在哪里？',
      choices: [
        { jp: 'わかりません。', ro: 'Wakarimasen.', en: "I don't know.", zh: '我不知道。', next: 'dunno' },
        { jp: 'はい。', ro: 'Hai.', en: 'Yes.', zh: '是的。', next: 'hai', miss: true },
        { jp: 'コーヒーです。', ro: 'Kōhī desu.', en: "It's coffee.", zh: '是咖啡。', next: 'coffee', miss: true },
      ] },
    { id: 'hai', jp: 'えっ？「はい」？ ええと… どこに とまりますか？', ro: 'E? "Hai"? Ēto… doko ni tomarimasu ka?', en: 'Huh? "Yes"? Um… where are you staying?', zh: '诶？"是的"？嗯……你住在哪里？', face: 'surprised', next: 'ask' },
    { id: 'coffee', jp: 'ふふ、コーヒーは もう {飲|の}みましたね。どこに とまりますか？', ro: 'Fufu, kōhī wa mō nomimashita ne. Doko ni tomarimasu ka?', en: 'Heh, you already had your coffee. Where are you staying?', zh: '呵呵，咖啡你已经喝过了。你住在哪里？', face: 'smile', next: 'ask' },
    { id: 'dunno', jp: 'えっ、わからない？ {大変|たいへん}ですね！', ro: 'E, wakaranai? Taihen desu ne!', en: "You don't know? Oh no!", zh: '诶，不知道？那可不好办！', face: 'surprised' },
    { jp: 'だいじょうぶ。わたしの {友|とも}だちの {佐藤|さとう}さんが、さくら{荘|そう}を やっています。', ro: 'Daijōbu. Watashi no tomodachi no Satō-san ga, Sakura-sō o yatte imasu.', en: 'Don\'t worry. My friend Satō-san runs a guesthouse, Sakura-sō.', zh: '没关系。我的朋友佐藤先生开了一家民宿，叫さくら荘。', face: 'smile' },
    { by: 'narr', jp: '（{田中|たなか}{先生|せんせい}が カードに「さくら{荘|そう}」と {書|か}いた）', ro: '(Tanaka-sensei ga kādo ni "Sakura-sō" to kaita)', en: '(Tanaka-sensei writes さくら荘 on a card for you.)', zh: '（田中老师在卡片上写了"さくら荘"。）', goal: 'sakurasou' },
    { jp: 'この カードと {同|おな}じ {看板|かんばん}を さがしてください。', ro: 'Kono kādo to onaji kanban o sagashite kudasai.', en: 'Look for the sign that matches this card.', zh: '请找和这张卡片一样的招牌。', act: 'point' },
    { jp: '{駅|えき}の ほうですよ。{似|に}ている {看板|かんばん}に {気|き}をつけてね。', ro: 'Eki no hō desu yo. Nite iru kanban ni ki o tsukete ne.', en: "It's toward the station. Watch out for signs that look alike!", zh: '在车站那边。小心长得很像的招牌哦。' },
    { jp: 'じゃあ、また あした！', ro: 'Jā, mata ashita!', en: 'See you tomorrow!', zh: '那么，明天见！', face: 'smile', act: 'wave', end: true, time: 'yoru' },
  ],
};
// after the card: ring again and he reminds you where to go
const TANAKA_AFTER = {
  who: 'tanaka', name: '田中先生',
  lines: [
    { by: 'narr', sfx: 'bell', jp: 'チーン♪', ro: 'chīn', en: '(You ring the bell.)', zh: '（你按了铃。）' },
    { jp: 'あ、%NAME%さん。さくら{荘|そう}は {駅|えき}の ほうですよ。', ro: 'A, %RO%-san. Sakura-sō wa eki no hō desu yo.', en: 'Oh, %RO%-san. Sakura-sō is toward the station.', zh: '啊，%RO%同学。さくら荘在车站那边哦。', act: 'point' },
    { jp: 'カードの {字|じ}を よく {見|み}てくださいね。', ro: 'Kādo no ji o yoku mite kudasai ne.', en: 'Look closely at the letters on the card.', zh: '仔细看看卡片上的字哦。', face: 'smile', act: 'wave', end: true, time: 'yoru' },   // in case you left the first talk before its end
  ],
};
