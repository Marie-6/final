# Generates the web (claude.ai Slides) version of the deck into ./project
import json, os, html
R = os.path.dirname(os.path.abspath(__file__))
os.makedirs(f"{R}/project/slides", exist_ok=True)
V = {  # uploaded clip assets
 "new-game":"f21e6532acc4bd90830aea042e4b5bab","ask-way":"7f6c68be87e91bc3c0f269cb01292c4b","lesson":"802162a5ec43e9228810ebab7c209a9a",
 "cafe-order":"daa04675698d7448a65b76575fab2f16","cafe-customers":"a935e451d8d56213d798777f47bb084e","konbini":"eafa7bc4aac428a3396b44db65c0a769",
 "ramen":"732b33920bc3c2e4c69a34650fdc7ae8","room":"cfdb6ac2d002a398415d7adba2e478a0","settings":"f2a1119c421e8d8002ec7f2f80a6361d","vending":"b4adef03af2c1c44ab1514be23406392",
 "title-ride": os.environ.get("TITLE_RIDE",""), "reel":"f5c1e168132725d3c9bacd11c9b8d497", "day1":"aed4938dfff131e402145f2ebd7af256",
}
PTR = '<svg aria-hidden="true" width="{w}" height="{w}" viewBox="0 0 32 32" style="transform:rotate({r}deg);flex:none"><path d="M8 5 L27 16 L8 27 Z" fill="#FFC93C" stroke="#FFC93C" stroke-width="5" stroke-linejoin="round"/></svg>'
def ptr(w=32, r=0): return PTR.format(w=w, r=r)
slides = []
def S(id, title, summary, body, notes, cls=""):
    slides.append((id, f'<section id="{id}" class="slide {cls}">\n<h2 class="t">{title}</h2>\n<p class="sum">{summary}</p>\n{body}\n<aside>{html.escape(notes)}</aside>\n</section>\n'))
def raw(id, inner): slides.append((id, inner))

# 1 cover: the whole title-ride video, autoplaying with sound, only the name
raw("cover", f'''<section id="cover" class="cover">
<img data-video="/_blob/{V['title-ride']}" data-video-sound="on" alt="The game’s title screen: a train rides past the old town, a cherry-lined river, a shrine, rice paddies and the coast into みなと station" style="position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:cover;background:#0E1626">
<p class="name" style="position:absolute;left:128px;bottom:96px">Marie</p>
<aside>Lost Traveler is a 3D game you play in the browser. This is its title screen: a train ride to みなと. You arrive in a Tokyo-style town and get through your first day using only beginner Japanese. Today: how I got here, from research to the playable Day 1.</aside>
</section>
''')

import sys; sys.path.insert(0, R); import talk; talk.build(S, ptr, V); talk.build_voices(S, ptr)

# 2 workflow
steps=[("Research","How adults learn to talk"),("Topic","Why language learning"),("Case studies","Apps, AI, feedback"),("Competitors","Where the gap is"),("Concept","Three ideas, one pick"),("Build","Nov 19 – Dec 6"),("Demo","Day 1, on video")]
cells="".join(f'<div class="step"><div class="badge {"amber" if i==6 else "white"}">{i+1}</div><h3 class="stept">{t}</h3><p class="small muted c">{s}</p></div>' for i,(t,s) in enumerate(steps))
S("workflow","My workflow","Seven steps, each one decided by what the step before it found",
 f'<div class="col grow"><div class="steps">{cells}</div><div class="glass row strip"><p class="lead"><span class="amb"><b>Throughline</b></span>&#160;&#160;Learners can study Japanese but freeze when they have to speak it</p></div></div>',
 "I started with research, not with an idea for a game. Each step answered a question the previous one raised.")

# 3 problem
rows=[("Recognising words","Coming up with words fast"),("Tapping the right answer","Speaking out loud"),("Alone, no time pressure","With a person, in real time"),("The app marks it wrong","Noticing and fixing it yourself")]
r="".join(f'<div class="row pair"><div class="cell dim"><p class="lead muted">{a}</p></div>{ptr(30)}<div class="cell glass hi"><p class="lead"><b>{b}</b></p></div></div>' for a,b in rows)
S("problem","Research: why learners freeze","Not because they know too little, but because they almost never practise speaking",
 f'<div class="col grow"><div class="row heads"><p class="eyebrow muted w1">WHAT MOST LEARNERS PRACTISE</p><p class="eyebrow amb w2">WHAT CONVERSATION NEEDS</p></div>{r}</div>',
 "I read reviews, meta-analyses and app studies (13 sources, on the research site). People spend months on flashcards and apps and can recognise hundreds of words. Then a real person asks a question and their mind goes blank. Recognising a word and saying it out loud in real time are different skills.")

# 4 fear loop
S("fear","Fear keeps learners quiet","Speaking anxiety works like stage fright: less speaking means less practice, and the fear stays",
 f'''<div class="loop">
<div class="node sak" style="position:absolute;left:622px;top:0px"><p class="lead c"><b>Scared to speak</b></p></div>
<div class="node" style="position:absolute;left:1124px;top:230px"><p class="lead c">Speak less</p></div>
<div class="node" style="position:absolute;left:622px;top:460px"><p class="lead c">Less practice</p></div>
<div class="node" style="position:absolute;left:120px;top:230px"><p class="lead c">Still unsure</p></div>
<div style="position:absolute;left:1080px;top:100px">{ptr(44,135)}</div>
<div style="position:absolute;left:1080px;top:420px">{ptr(44,225)}</div>
<div style="position:absolute;left:540px;top:420px">{ptr(44,315)}</div>
<div style="position:absolute;left:540px;top:100px">{ptr(44,45)}</div>
<p class="lead muted c" style="position:absolute;left:682px;top:262px;width:300px"><i>the loop</i></p>
</div>''',
 "Language anxiety is worst when speaking (Horwitz). Nervous learners are less willing to talk, so they get less practice and stay nervous. This loop is what my game has to break.")

# 5 helps
items=[("Common words first","~2,500 words ≈ 95% of daily speech"),("Test yourself over days","Recall beats re-reading"),("Say phrases out loud","Reading them doesn’t transfer"),("Fix your own mistakes","Prompts beat corrections"),("Make speaking safe","Rehearse where no one judges")]
def item(i,t,s,on): return f'<div class="row item"><div class="badge {"amber" if on else "key"}">{i}</div><div class="col"><p class="lead {"" if on else "muted"}"><b>{t}</b></p><p class="small muted">{s}</p></div></div>'
L="".join(item(i+1,*items[i],False) for i in range(2)); Rr="".join(item(i+1,*items[i],True) for i in range(2,5))
S("helps","What actually helps","The research agrees on five habits, and most learners only do the first two",
 f'<div class="row grow g32"><div class="col panel dim" style="width:620px"><p class="eyebrow muted">APPS ALREADY DO THIS</p>{L}</div><div class="col panel glass hi grow"><p class="eyebrow amb">USUALLY SKIPPED → MY FOCUS</p>{Rr}</div></div>',
 "1: about 2,000–3,000 word families cover around 95% of everyday speech. 2: testing yourself spread over days beats re-reading or cramming. 3: fluent speakers lean on ready-made phrases, but reading them doesn’t carry over; you have to use them. 4: being prompted to fix your own mistake teaches more than hearing the correct form. 5: low-pressure rehearsal, including AI, mostly makes people less nervous.")

# 6 case studies
cards=[("Duolingo speaking study, 2021","~50%","#FFC93C","reached basic speaking (A2)","Great for words, weak for talking"),
       ("AI conversation partners, 2025–26","Less fear","#6EC6F0","but small studies, no real people","A rehearsal space, not the real thing"),
       ("Corrective feedback, Lyster &amp; Saito","Self-fix","#7DB83A","beats being given the answer","Let players correct themselves")]
c="".join(f'<div class="col glass card3"><p class="small muted"><b>{k}</b></p><p class="big" style="color:{col}">{b}</p><p class="lead">{l}</p><div class="grow"></div><hr class="rule"><div class="row take">{ptr(26)}<p class="lead"><b>{t}</b></p></div></div>' for k,b,col,l,t in cards)
S("cases","Case studies","Apps build vocabulary and AI lowers fear, but neither gets a beginner to a real conversation",
 f'<div class="row grow g32">{c}</div>',
 "Duolingo’s own 2021 study of 258 learners: about half reached A2 speaking by the end of the A2 section; the company called the gains modest, and most of this research is written by its own staff. AI conversation studies from 2025–26 mostly find lower anxiety and more confidence, but they are small and short, and students say AI can’t replace a person. Lyster & Saito’s review of oral feedback: prompting learners to fix their own mistake works better than recasting it for them.")

# 7 competitors
def dot(x,y,d,col): return f'<div style="position:absolute;left:{x-d//2}px;top:{y-d//2}px;width:{d}px;height:{d}px;border-radius:{d//2}px;background:{col};border:3px solid #0E1626;box-sizing:border-box"></div>'
def lab(x,y,t,s,col="#F3F5F9",w=360,al="left"): return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px"><p class="lead" style="color:{col};text-align:{al}"><b>{t}</b></p><p class="small muted" style="text-align:{al}">{s}</p></div>'
S("competitors","Competitor analysis","Nobody puts beginners in a real situation where speaking out loud is the main input",
 f'''<div class="map">
<div style="position:absolute;left:831px;top:16px;width:3px;height:568px;background:#34405A"></div>
<div style="position:absolute;left:16px;top:299px;width:1632px;height:3px;background:#34405A"></div>
<p class="small muted" style="position:absolute;left:452px;top:16px;width:360px;text-align:right"><b>Speak out loud</b></p>
<p class="small muted" style="position:absolute;left:452px;top:540px;width:360px;text-align:right"><b>Tap and read</b></p>
<p class="small muted" style="position:absolute;left:28px;top:312px;width:360px"><b>Drills on a screen</b></p>
<p class="small muted" style="position:absolute;left:1276px;top:312px;width:360px;text-align:right"><b>Real situations</b></p>
{dot(200,522,40,"#C5D0E6")}{lab(240,470,"Flashcard apps","words, not speech")}
{dot(449,402,40,"#C5D0E6")}{lab(486,362,"Duolingo","modest speaking gains",w=330)}
{dot(433,130,40,"#6EC6F0")}{lab(470,92,"AI chat partners","speaking, but no place",w=340)}
{dot(1431,190,40,"#F4A9BE")}{lab(1030,152,"Tutors, exchanges","real, but scary",w=370,al="right")}
{dot(1240,76,60,"#FFC93C")}{lab(1290,36,"Lost Traveler","real and safe",col="#FFC93C",w=340)}
</div>''',
 "Flashcard apps and Duolingo train recognition: tapping and reading. AI chat partners get you speaking, but in an empty chat window with no place, no people and no stakes. Tutors and language exchanges are the real thing, but that is exactly where beginners are most scared. Lost Traveler sits in the empty corner: a real-feeling situation, speaking as the input, and mistakes that cost nothing.")

# 8 gap (in Marie's words)
pts=[("Fun first","Learning should feel enjoyable","#FFC93C"),("Everyday situations","The least stressful way in","#F4A9BE"),("Hear it again","Not understood at first? It sticks as you play","#6EC6F0")]
pp="".join(f'<div class="col glass card3 {"hi" if i==0 else ""}"><div class="badge big" style="background:{c}">{i+1}</div><h3 class="ct">{t}</h3><p class="lead muted">{u}</p></div>' for i,(t,u,c) in enumerate(pts))
S("gap","The gap I chose","Learning should feel fun: everyday situations, not a textbook to memorise",
 f'<div class="col grow g32"><div class="row grow g32" style="align-items:stretch">{pp}</div><div class="dim strip row"><p class="lead"><span class="amb"><b>“</b></span><i>A low-pressure way to learn everyday conversation, without having to memorise a textbook.</i><span class="amb"><b>”</b></span></p></div></div>',
 "I want learning to feel fun and enjoyable. I think learning through everyday situations is the least stressful approach. Even if you don’t understand something at first, hearing it a few times as you play can help it stick. It’s a low-pressure way to learn everyday conversation without having to memorize a textbook.")

# 9 concepts
con=[("LS","Life sim","Little Shop","Run a small shop, learn the words you sell",False),("WG","Spaced-repetition garden","Word Garden","Words grow as you review them",False),("迷子","3D adventure","Lost Traveler","Lost in a Tokyo-style town; talk your way through",True)]
cc="".join(f'<div class="col glass card3 {"hi" if p else ""}" style="position:relative"><div class="mono {"on" if p else ""}"><p class="mono-t">{m}</p></div><p class="eyebrow {"amb" if p else "muted"}">{k.upper()}</p><h3 class="ct {"" if p else "muted"}">{t}</h3><p class="lead muted">{l}</p></div>' for m,k,t,l,p in con)
S("concepts","Three concepts, one pick","Lost Traveler won because being lost in a city gives every word a reason to be learned",
 f'<div class="row grow g32" style="position:relative">{cc}<div class="stamp" style="position:absolute;right:-24px;top:-40px"><p class="stamp-t">選んだ<br>CHOSEN</p></div></div>',
 "After deciding on a real game, not an app, I sketched three concepts for beginners: Little Shop, a life sim; Word Garden, a spaced-repetition garden; and Lost Traveler, a 3D adventure. Real situations build real confidence, so Lost Traveler won.")

# 10 rules
rl=[("Speaking builds the skill","Speaking is the main input: hold M and answer"),("Phrases must be used, not read","Every phrase is needed for a real errand"),("Fear blocks practice","Soft mistakes: a laugh and a second try"),("Learn what you need first","The map is the curriculum: café → konbini → ramen")]
rr="".join(f'<div class="row pair"><div class="cell" style="width:560px;padding-left:0"><p class="lead muted">{a}</p></div>{ptr(30)}<div class="cell glass row g24 grow"><div class="badge amber sm">{i+1}</div><p class="lead"><b>{b}</b></p></div></div>' for i,(a,b) in enumerate(rl))
S("rules","From research to game rules","Each research finding became one rule the whole game follows",
 f'<div class="col grow"><div class="row heads"><p class="eyebrow muted" style="width:616px">RESEARCH FINDING</p><p class="eyebrow amb">GAME RULE</p></div>{rr}</div>',
 "Speaking is the main input: hold M and say your reply; tapping is the backup. Phrases are only taught when the next errand needs them, then used straight away. A wrong reply gets a laugh and the question again, never a red X. The map is the curriculum: café, konbini, ramen shop, station, each a district in learning order. Players choose English or Chinese as their help language.")

# 11 timeline
ev=[("Nov 17","Research site"),("Nov 19","First slice + voices"),("Nov 20–22","First-person street"),("Nov 23","3D people who talk"),("Nov 24","UI style"),("Nov 28–30","Sound, train, story"),("Dec 3–4","Konbini"),("Dec 6","Ramen shop")]
def tcard(d,t): return f'<div class="tcard glass"><p class="small amb c"><b>{d}</b></p><p class="small c">{t}</p></div>'
top="".join(f'<div class="tcell">{tcard(*e) if i%2==0 else ""}</div>' for i,e in enumerate(ev))
bot="".join(f'<div class="tcell">{tcard(*e) if i%2==1 else ""}</div>' for i,e in enumerate(ev))
mid="".join(f'<div class="tcell row"><div class="bar grow {"off" if i==0 else ""}"></div><div class="tdot {"amber" if i==7 else ""}"></div><div class="bar grow {"off" if i==7 else ""}"></div></div>' for i in range(8))
S("timeline","Build timeline","Three weeks of small, playable steps, from a toy-like slice to a real street",
 f'<div class="col grow tl"><div class="row trow top">{top}</div><div class="row tmid">{mid}</div><div class="row trow">{bot}</div></div>',
 "Nov 17: research site. Nov 19: a first Day 1 slice in simple 3D, and new voices. Nov 20–22: rebuilt as a first-person Tokyo street in three.js. Nov 23: 3D characters whose mouths move with the voice. Nov 24: the UI style. Nov 28–30: sound, the title-screen train and the Day 1 story with saving. Dec 3–4: fixed 2,500 flickering surfaces, then the konbini. Dec 6: the ramen shop.")

# 12 iterations
it=[("Voices",[("Built-in voice","robotic"),("ElevenLabs","English voice reading Japanese"),("Inworld","native Japanese voices")]),
    ("3D look",[("Simple 3D","looked like a toy"),("Unity toon","left the browser"),("three.js street","first-person, detailed")]),
    ("UI",[("v1 navy glass","a good start"),("v2 travel paper","clashed with the 3D"),("v3 glass + signs","matches the street")])]
ir=""
for lab_,opts in it:
    cs=""
    for j,(t,s) in enumerate(opts):
        last=j==2
        cs+=f'<div class="col icard {"glass hi" if last else "dim"}"><p class="lead {"" if last else "muted"}"><b>{t}</b></p><p class="small muted">{s}</p></div>'+(ptr(28) if j<2 else "")
    ir+=f'<div class="row irow"><p class="lead amb" style="width:200px"><b>{lab_}</b></p>{cs}</div>'
S("iterations","Three things I changed my mind about","Each first try failed a real test, so I kept going until it didn’t",
 f'<div class="col grow g32">{ir}</div>',
 "Voices: the built-in computer voice sounded robotic, ElevenLabs was an English voice reading Japanese, so I moved to Inworld with native Japanese voices, one per character. 3D look: the simple 3D looked like a toy; I tried a toon look in Unity, then stayed in the browser and built a detailed first-person street. UI: v1 navy glass, v2 travel paper clashed with the 3D scene, v3 went back to navy glass dressed with details from the street’s own signs.")

# 13 day 1 overview
d1=[("みなと駅","Arrive by train"),("教室","First lesson"),("カフェ","Order a coffee"),("ラーメン","Ramen dinner"),("にっき","Write the diary"),("2日目","Wake up: Day 2")]
dd="".join(f'<div class="col glass d1">{"" }<div class="badge {"amber" if i==5 else "white"}">{i+1}</div><p class="jp2">{jp}</p><p class="lead muted">{en}</p></div>' for i,(jp,en) in enumerate(d1))
S("day1","Demo: Day 1, start to finish","Arrive by train, find the school, order coffee, eat ramen and write your diary, all in Japanese",
 f'<div class="d1grid grow">{dd}</div>',
 "The full Day 1 run is about nine minutes (documentation/day1-mission/day1-mission.mp4). The next slides show one short clip of each place.")

# 14-23 video slides
demos=[
 ("v-arrival","new-game","Arrival: the train and the passport","The game opens on a moving train; you arrive, name yourself and get a stamped passport","まもなく、<br>みなと","Arriving at Minato","0:41","new-game","The title screen, the voiced arrival announcement, the passport and the start of the tour guide",
  "The title screen is a train ride past the sea, the countryside and Mt. Fuji. The announcement is voiced in Japanese, then English. Your passport writes your name in katakana by itself, then a short tour shows the controls."),
 ("v-askway","ask-way","Asking the way","The first real conversation: ask the station staff, by tapping a reply or saying it","日本語学校は<br>どこですか？","Where is the language school?","0:57","day1-mission","Walking through the ticket gates to the station window and asking the staff the way to the language school",
  "Down the stairs, through the ticket gates, to the office window. You ask すみません、日本語学校は どこですか？ and she gives you the way."),
 ("v-lesson","lesson","The first lesson","Class teaches exactly what the next errand needs, then sends you out to use it","コーヒーを<br>ください","A coffee, please","0:47","day1-mission","Sitting at a classroom desk as the first blackboard lesson opens and steps through ordering phrases",
  "Four blackboard steps: 〜をください, drink words, hot or iced and for here or to go, then your turn. Confident players can skip it."),
 ("v-cafe","cafe-order","Ordering at the café","The lesson is used straight away: order, choose hot or iced, and pay from your wallet","ホットで、<br>店内で","Hot, for here","0:55","cafe-order","Ordering a hot coffee for here at the café counter, paying 300 yen and drinking it",
  "Every order earns a phrase stamp. The wallet goes from 2,000 to 1,700 yen, the barista makes the coffee at the machine, and you can drink it at a table."),
 ("v-mistakes","cafe-customers","Mistakes are safe","A wrong reply gets a laugh and a second try, never a red X","はい、<br>はじめてです","Yes, it’s my first time","0:46","cafe-customers","Talking to the café customer Kenta, giving a wrong reply on purpose, and getting a laugh and a second try",
  "I pick a wrong reply on purpose: ごちそうさまでした before ordering anything. Kenta laughs, says you haven’t drunk anything yet, and asks again. This is the soft-mistake rule from the research."),
 ("v-konbini","konbini","Listening for the price","The konbini clerk says the price in kana only, so you have to hear the number","２２０円","Pick the price you heard","0:49","konbini","Ordering fried chicken at the konbini register; the clerk says the price aloud and you pick the number you heard",
  "You ask for a hot snack; he fetches it with tongs, asks about the point card and the bag, then says the price only out loud. You pick the ticket with the number you heard."),
 ("v-ramen","ramen","Buying a ramen ticket","A guide card walks first-timers through the ticket machine and ticks itself off","いただきます","Let’s eat","0:58","ramen","Walking into the ramen shop, buying a ticket at the machine, sitting at the counter and being served",
  "Put in a 1000 yen note, buy shoyu ramen, don’t forget your change; the button blinks until you take it. The cook reads the order back, serves it, and you eat with chopsticks."),
 ("v-diary","room","Writing the diary","Day 1 ends at your desk: fill in the diary with the words you used today","おやすみ<br>なさい","Good night","0:31","room","Sitting at the desk in room 201, filling in the diary, then waking up on Day 2",
  "The diary blanks review the day’s words. Then おやすみなさい, and you wake up on Day 2."),
 ("v-settings","settings","Help you can turn down","English or 中文, romaji, furigana and translation timing can each be turned down as you improve","翻訳・<br>ふりがな・<br>ローマ字","Translation, readings, romaji","0:41","settings","The same station sign and conversation shown with translation, romaji and furigana turned off step by step, then in Chinese",
  "The same sign and conversation, with help removed step by step: no translation, no romaji, no furigana. Chinese speakers get Chinese help and no romaji. Translation can wait until after the voice, or only show while Tab is held."),
 ("v-vending","vending","Small everyday moments","Point at a drink to hear its name, buy one, and watch the wallet change","あたたか〜い","Hot drinks","0:26","vending","Pointing at drinks in a street vending machine, buying a hot cocoa for 130 yen and drinking it",
  "Every small object in the street teaches something. The little screen reads the drink’s name, romaji, English and price."),
]
for sid,key,title,summ,jp,en,ln,folder,alt,notes in demos:
    S(sid,title,summ,
      f'<div class="row vrow"><img data-video="/_blob/{V[key]}" data-video-sound="on" alt="{alt}" style="width:1120px;height:630px;object-fit:cover;background:#000;border:3px solid #34405A;border-radius:12px"><div class="col glass phr"><p class="eyebrow amb">KEY PHRASE</p><p class="jp3">{jp}</p><p class="lead muted">{en}</p><div class="grow"></div><hr class="rule"><div class="row take">{ptr(24)}<p class="lead"><b>Clip {ln}</b></p></div><p class="tiny muted">Full video: documentation/{folder}</p></div></div>',
      notes)

# 24 next
nx=[("Playtest","3–5 beginners, English and 中文"),("Day 2","The story continues"),("Subway, park","Directions and small talk"),("Airport","The final exam")]
nn=""
for i,(t,s) in enumerate(nx):
    nn+=f'<div class="col glass card4 {"hi" if i==0 else ""}"><div class="badge big {"amber" if i==0 else "white"}">{i+1}</div><h3 class="ct">{t}</h3><p class="lead muted">{s}</p></div>'+(ptr(28) if i<3 else "")
S("next","What’s next","Playtest Day 1 with real beginners, then grow the city one district at a time",
 f'<div class="row grow nrow">{nn}</div>',
 "Playtest with three to five people, ideally one English speaker and one Chinese speaker, both new to Japanese. Watch without helping. Then Day 2, the subway hub with transfers and exit numbers, the park for small talk, and the airport as the final exam that uses everything.")

# 25 thanks
raw("thanks", f'''<section id="thanks" class="cover">
<img data-video="/_blob/975f2dfa3c8c43d4d8fa9d862171fb5b" alt="A walk through room 201 at さくら荘: the door, the kitchen and kettle, the bathroom, the sofa and TV, and the desk with the diary" style="position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:cover;background:#0E1626">
<div style="position:absolute;left:0;top:560px;width:1920px;height:520px;background:linear-gradient(180deg, rgba(14,22,38,0) 0%, rgba(14,22,38,0.88) 45%)"></div>
<p class="eyebrow amb" style="position:absolute;left:128px;top:700px;width:1200px">PLAY IT IN THE BROWSER</p>
<h1 class="thanks-t" style="position:absolute;left:128px;top:752px;width:1664px">ありがとうございました</h1>
<p class="sum" style="position:absolute;left:128px;top:880px;width:1664px;color:#F3F5F9"><a href="https://marie-6.github.io/final/lost-traveler/firstperson/">marie-6.github.io/final/lost-traveler/firstperson</a></p>
<aside>Thank you. The game and the research site are both online; questions welcome.</aside>
</section>
''')

for sid,h in slides:
    open(f"{R}/project/slides/{sid}.html","w").write(h)
ids=[s for s,_ in slides]
talk=["cover","workflow","problem","cases","gap","timeline","reel","choice","system","saw","voices","limit","useful","thanks"]  # Marie's order from the page
order=talk+[i for i in ids if i not in talk and i not in ("competitors","concepts","fear","helps","next")]  # deleted on the page
deck={"v":5,"createdOnFiles":{"v":1,"at":"2026-12-14T16:51:07Z"},"lists":"css","format":{"v":1,"shared":["project/deck.css"]},
 "title":"Lost Traveler: final presentation","order":order,"cover":"cover",
 "sections":{"s1":{"description":"The talk: experience, one choice, how it works, what I saw, a limit, a takeaway","start":"cover"},
  "s2":{"description":"Appendix: workflow and research","start":"workflow"},
  "s3":{"description":"Appendix: case studies and competitors","start":"cases"},
  "s4":{"description":"Appendix: concept and design","start":"concepts"},
  "s5":{"description":"Appendix: build","start":"timeline"},
  "s6":{"description":"Appendix: Day 1, place by place","start":"day1"},
  "s7":{"description":"Appendix: what's next","start":"next"}},
 "faces":{"zen-maru-gothic":{"family":"Zen Maru Gothic","href":"https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap"}},
 "designSystems":[]}
json.dump(deck,open(f"{R}/project/deck.json","w"),ensure_ascii=False,indent=1)
print(order, len(order))
