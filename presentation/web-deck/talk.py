# The 5–7 minute talk slides (imported by gen.py)
def build(S, ptr, V):
    chap=[("0:21","Ask the station staff the way"),("1:40","Talk with Tanaka"),("3:16","Classroom: the first lesson"),("4:03","Order a coffee"),("5:06","Ask Tanaka for a place to stay"),("6:00","Sato-san, ramen, your room"),("8:06","Write the diary · go to bed")]
    ch="".join(f'<div class="row g16"><div class="badge sm">{i+1}</div><p class="tiny amb" style="width:64px"><b>{tm}</b></p><p class="tiny grow">{t}</p></div>' for i,(tm,t) in enumerate(chap))
    S("reel","Day 1, every mission","Recording of the real game: all seven missions, from the train to the diary",
     f'<div class="row vrow"><img data-video="/_blob/{V["day1"]}" data-video-sound="on" data-video-loop="off" alt="The full Day 1 run: asking the station staff the way, Tanaka at the school, the first lesson, ordering coffee, finding a room at さくら荘, ramen dinner, and writing the diary in room 201" style="width:1120px;height:630px;object-fit:cover;background:#000;border:3px solid #34405A;border-radius:12px"><div class="col grow g16"><p class="rec">RECORDING · 8:56</p>{ch}</div></div>',
     "Show the experience first. This is the full screen recording of Day 1 in the live browser game, with game audio, not a mock-up. Mission 1 at 0:21: ask the station staff the way to the school. Mission 2 at 1:40: Tanaka at the school reception. Mission 3 at 3:16: the first classroom lesson. Mission 4 at 4:03: order a coffee at the café. Mission 5 at 5:06: ask Tanaka for a place to stay. Mission 6 at 6:00: meet Sato-san at さくら荘, then ramen for dinner at 7:03, then up to room 201. Mission 7 at 8:06: write the diary and go to bed. Day 2 starts at 8:47.")

    why=[("Fear, not vocabulary","is why learners freeze (research)",False),("~50%","reach basic speaking on Duolingo",True),("Fixing it yourself","teaches more than being corrected",False)]
    wy="".join(f'<div class="row g24" style="align-items:flex-start">{ptr(30)}<div class="col"><p class="lead {"amb" if a else ""}"><b>{t}</b></p><p class="small muted">{u}</p></div></div>' for t,u,a in why)
    S("choice","One choice that mattered","Speaking out loud is the main input, and a wrong answer costs nothing, because fear is what stops beginners",
     '<div class="row grow g32" style="align-items:stretch">'
     '<div class="col glass hi panel" style="width:820px"><p class="eyebrow amb">THE CHOICE</p>'
     '<div class="row item"><div class="badge">1</div><div class="col"><p class="lead"><b>Hold M and answer out loud</b></p><p class="small muted">Tapping a reply is only the backup</p></div></div>'
     '<div class="row item"><div class="badge">2</div><div class="col"><p class="lead"><b>Mistakes are safe</b></p><p class="small muted">A laugh and a second try, never a red X</p></div></div></div>'
     f'<div class="col panel grow"><p class="eyebrow muted">WHY</p>{wy}</div></div>',
     "The choice: you answer by holding M and speaking; tapping a reply is only the backup. And a wrong answer never gets a red X: the character laughs and asks again. Why: my research found learners freeze because they rarely practise speaking and are scared to. Duolingo’s own study found only about half reach basic speaking. And being prompted to fix your own mistake teaches more than being corrected. The cost: it’s slower to build than a quiz app, every line needs a voice, and speech recognition limits which browsers work.")

    start=[("New","passport + your name"),("Continue","where you left off"),("Settings","help, language, time"),("Main keys","walk, talk, mic")]
    srow="".join(f'<div class="glass mcard grow"><p class="small"><b>{t}</b>&#160;&#160;<span class="muted">{u}</span></p></div>' for t,u in start)
    ms=["Find the school · ask the station staff","Talk with Tanaka","Classroom: learn phrases and words","Order a coffee","Ask Tanaka for a place to stay","Talk to Sato-san · go to your room","Write the diary · go to bed"]
    def mc(i): return f'<div class="glass mcard grow row g16 {"hi" if i==0 else ""}"><div class="badge sm">{i+1}</div><p class="small">{ms[i]}</p></div>'
    r1=mc(0)+ptr(26)+mc(1)+ptr(26)+mc(2)+ptr(26)+mc(3)
    r2='<div class="mcard grow newday"><p class="small amb"><b>New day</b></p><p class="small muted">Day 2 → Day 3 → …</p></div>'+ptr(26,180)+mc(6)+ptr(26,180)+mc(5)+ptr(26,180)+mc(4)
    S("system","How it works","Start, then each day is a chain of missions; people and objects to use are everywhere along the way",
     '<div class="col grow g16">'
     f'<div class="row g24"><p class="mpill">START</p><div class="row grow g24">{srow}</div></div>'
     f'<div class="row g24" style="align-items:stretch"><p class="mpill white">DAY 1</p><div class="col grow g16"><div class="row g16">{r1}</div><div class="row" style="justify-content:flex-end;padding-right:150px">{ptr(26,90)}</div><div class="row g16">{r2}</div></div></div>'
     '<div class="row g32" style="align-items:stretch">'
     '<div class="col glass grow ipanel"><p class="lead sakc"><b>Interaction with people</b></p><p class="small">田中先生 · 佐藤さん · the barista (店員さん) · station staff (駅員さん)</p></div>'
     '<div class="col glass grow ipanel"><p class="lead" style="color:#6EC6F0"><b>Interaction with items</b></p><p class="small">Vending machines · seats and drinks · restroom · everything in my room: bath, kettle, bed…</p></div>'
     '</div></div>',
     "This is my system map. From the start screen you choose New, which opens the passport so you create your name; Continue, which picks up where you left off; Settings; and the main keys. Day 1 is seven missions in a row: find the school and ask the station staff, talk with Tanaka, go to the classroom and learn the phrases and words, order a coffee, ask Tanaka for a place to stay, talk to Sato-san and go to your room, then write the diary and go to bed, which starts a new day. Day 2 and Day 3 follow the same way. Along the way you interact with people (Tanaka, Sato-san, the barista, the station staff) and with items (vending machines, seats and drinks, the restroom, and everything in your room: bathroom, kettle, bed).")

    chg=[("Drink names were Japanese only","Translations on the vending machines"),("Mission places were hard to find","Hints with direction and distance"),("Staff were hard to spot","Staff and teachers stand at their windows"),
         ("Flickering stripes on buildings","The z-fighting fix"),("Few things to interact with","Classmates, pedestrians and cars"),("Camera on the mouse only","Arrow keys turn it; sensitivity tuned")]
    cg="".join(f'<div class="row crow"><p class="lead muted" style="width:720px">{a}</p>{ptr(30)}<div class="glass grow cbox"><p class="lead"><b>{b}</b></p></div></div>' for a,b in chg)
    S("saw","What I saw, and what I changed","Six changes I made after watching people play the first version",
     f'<div class="col grow g24"><p class="eyebrow amb">SINCE THE FIRST PLAYTEST</p>{cg}</div>',
     "The changes since the first playtest: vending machine product names now have translations; mission hints show the direction and distance to the destination; staff and teachers now stand in front of their windows so players find them; the z-fighting fix; classmates, pedestrians and cars you can interact with; and the arrow keys now turn the camera, with the sensitivity adjusted.")

    def lim(t,c,line,rows): return f'<div class="col glass panel grow" style="border-color:{line}"><h3 class="ct2" style="color:{c}">{t}</h3>'+"".join(f'<div class="row g24"><div class="badge sm" style="background:{c}">{i+1}</div><p class="lead">{r}</p></div>' for i,r in enumerate(rows))+'</div>'
    S("limit","One honest limit","It’s a rehearsal: replies are scripted, so the mic picks the closest answer and can’t judge pronunciation",
     f'<div class="col grow g32"><div class="row g32" style="align-items:stretch">{lim("What it does","#7DB83A","#34405A",["Hears you say a reply out loud","Picks the closest scripted answer","Lowers the fear of speaking"])}{lim("What it can’t do yet","#F4A9BE","#F4A9BE",["Judge your pronunciation","Understand an off-script answer","Replace a real person"])}</div><div class="dim strip row"><p class="lead"><span class="amb"><b>Next</b></span>&#160;&#160;playtest with beginners, then a pronunciation check on the replies</p></div></div>',
     "The speech recognition only decides which of the scripted replies you said. It can’t tell you your pronunciation was off, you can’t say something off-script, and it needs Chrome or Edge. That matches what the research says about AI practice: it lowers fear, but it is a rehearsal for a real conversation, not a replacement.")

    S("useful","One thing you can use","Flickering stripes in a 3D scene? Fix them all in one step when the scene loads, not one by one",
     '<div class="col grow g24"><div class="row g32" style="align-items:flex-start">'
     '<div class="col g16"><p class="eyebrow sakc">BEFORE</p><img alt="Before: dark dashed stripes flicker under the ramen shop roof" style="width:816px;height:398px;object-fit:contain;background:#1B2740;border-radius:12px"></div>'
     '<div class="col g16"><p class="eyebrow grn">AFTER</p><img alt="After: the ramen shop front is clean" style="width:816px;height:398px;object-fit:contain;background:#1B2740;border-radius:12px"></div></div>'
     '<div class="glass strip row"><p class="lead"><span class="amb"><b>295-coplanar-faces.js</b></span>&#160;&#160;finds overlapping surfaces and nudges the smaller one a few mm: 2,500 fixed at once</p></div></div>',
     "This is called z-fighting: two surfaces sit in exactly the same place, so the renderer keeps switching which one is in front. I found about 2,500 of them. Instead of fixing each one, 295-coplanar-faces.js runs once when the game loads: it finds every pair of surfaces that overlap in the same spot and moves the smaller one a few millimetres. Details come forward, hidden pieces go behind the wall, and new buildings are fixed automatically. Works in any three.js scene.")

def build_voices(S, ptr):
    cards=[("THE PROBLEM","#F4A9BE","Built-in voice","Robotic: bad for learning how Japanese sounds","The computer’s own text-to-speech",True),
           ("FIX 1","#FFC93C","Inworld","Native Japanese voices, one per character","田中先生 Haruto · 店員さん Asuka · 駅員さん Olivia · 佐藤さん Rupert",False),
           ("FIX 2","#6EC6F0","Fish Audio","More voices once Inworld’s four ran out","Konbini clerk · けんた · the bike man · your own replies",False)]
    cc=""
    for i,(k,c,t,l,lst,first) in enumerate(cards):
        cc+=f'<div class="col glass card3" style="{"border-color:#F4A9BE" if first else ""}"><p class="eyebrow" style="color:{c}">{k}</p><h3 class="ct">{t}</h3><p class="lead">{l}</p><div class="grow"></div><hr class="rule"><p class="small muted">{lst}</p></div>'+(ptr(30) if i<2 else "")
    S("voices","One problem I solved","The built-in voice sounded robotic, so every character now speaks with a real Japanese voice",
     f'<div class="col grow g32"><div class="row grow g24" style="align-items:stretch">{cc}</div><div class="dim strip row"><p class="lead"><span class="amb"><b>2,132 lines</b></span>&#160;&#160;saved as recordings: the game speaks offline, with no API key, every line at the same loudness</p></div></div>',
     "The first version used the computer’s built-in voice. It sounded robotic, which is bad when the whole point is to learn how Japanese sounds. I switched to the Inworld text-to-speech API, which has native Japanese voices, and gave each character their own: Haruto for Tanaka-sensei, Asuka for the barista, Olivia for the station staff, Rupert for Sato-san. Inworld only has four native Japanese voices, so for more characters I added Fish Audio: the konbini clerk, Kenta, the bike man, and a voice for your own replies that matches your passport photo. Every line is then saved as a recording, 2,132 of them, so the game speaks offline, needs no API key, and every line plays at the same loudness.")
