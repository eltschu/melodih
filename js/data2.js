// Opening Act: the wider world. Fans, news, festivals, collaborators, albums, perks.
const PERKS={
 pitch:{n:'Perfect pitch',d:'New songs start with 4 more craft.'},lungs:{n:'Iron lungs',d:'Voice improves 25% faster.'},owl:{n:'Night owl',d:'Everything costs 10% less energy.'},charm:{n:'Natural charmer',d:'Meet twice as many useful people.'},show:{n:'Show-off',d:'Better live scores, every night.'},
 thrift:{n:'Thrifty',d:'Rent and travel cost a quarter less.'},skin:{n:'Thick skin',d:'Backlash barely touches your mood.'},trend:{n:'Trend spotter',d:'See where each genre is heading next.'},soul:{n:'Old soul',d:'Critics and purists warm to you faster.'},online:{n:'Extremely online',d:'Posts reach 40% more people.'},
};

const SEGS={
 core:{n:'Devotees',d:'Know every word. Want records, honesty and a reply now and then.'},
 radio:{n:'Radio crowd',d:'Love a hook. Gone if you go quiet.'},
 pure:{n:'Purists',d:'Care about craft and staying true to your sound.'},
 party:{n:'Party crowd',d:'Come for the shows. The louder, the better.'},
};
const HANDLES=['bea_from_marlow','tomasz.tapes','row_c_seat_9','gullsandguitars','lateforsoundcheck','dottie.plays','nightbus_nadia','the_real_kev','vinylvera','merchtablemo','cassettecarl','ivy.hums','chipshopchoir','bsidebabe','quietcarriage','loudsam','northlight_ned','orchardoona','rehearsalrat','front_row_fi','tinny_speakers','mumofthree_rocks','kazookaren','postcodepop'];
// {t} title, {n} your name, {v} venue, {c} city, {f} collaborator, {g} genre
const SAY={
 release:{hi:['{t} has been on repeat since midnight. My neighbours know the words now.','Cried on the bus to {t}. Again. Different bus.','{t} is the best thing {n} has done and I will not be taking questions.','The second half of {t}!!! Who allowed this?'],
  mid:['{t} is growing on me. Third listen, first smile.','Like {t}. Do not love it yet. Ask me on Sunday.','{t} is good but I miss how raw the early ones were.'],lo:['Is it just me or does {t} sound unfinished?','I will always support {n} but {t} is not it.','Skipped {t} twice. Sorry. Still coming to the gig.']},
 gig:{hi:['{v} last night. I have no voice left and no regrets.','{n} at {v} was the best night of my year. My ears disagree.','Hugged a stranger during the last chorus at {v}. We are getting coffee.'],
  mid:['Solid night at {v}. Sound was a bit muddy at the back.','{n} at {v}: great songs, slightly nervous. I liked that.','Good one at {v}. Wanted one more song.'],lo:['Left {v} early. Everyone looked tired, including {n}.','{v} was rough tonight. We all have bad days at work.']},
 switch:['A {g} song? From {n}? I need to sit down.','{n} going {g} was not on my list for this year. I might love it?','Bring back the old sound. That is the comment.'],
 collab:['{n} AND {f}?? On the same song??','Did not know I needed {n} with {f} until today.','My two favourite people finally met. {f}!!'],
 quiet:['Has anyone heard from {n}? Asking for me.','Day {w} of waiting for new {n}.','Playing the old {n} records like it is a museum.'],
 price:['{v} tickets cost WHAT?','I love {n} but I also love paying rent.'],cheap:['Tickets at {v} were cheaper than my lunch. {n} is one of the good ones.'],
 label:['{n} signed a deal. Please do not let them add a saxophone.','Congratulations {n}! Read page nine!'],
 chart:['{t} IN THE CHART. I told all of you at school.','Heard {t} in the supermarket and shouted.'],
 album:['The run from track two to track four on {t}. Unreal.','{t} works best start to finish, lights off. Trust me.','Bought {t} twice. One to play, one to look at.'],
 albumlo:['{t} has some great songs and no idea what order they go in.','Feels like {t} was three different records in one coat.'],
 look:['The new look!! {n} walked so the rest of us could go shopping.','Need to know where {n} got that top.'],
};
const POSTS={
 snippet:{n:'Share a snippet',d:'Fifteen seconds of something new.',e:-3,seg:{core:5,radio:4},buzz:4,need:s=>s.songs.some(x=>x.status!=='released'),why:'Needs an unreleased song.'},
 behind:{n:'Behind the scenes',d:'Tape on the floor, cables everywhere.',e:-3,seg:{core:5,pure:4},buzz:2},
 stream:{n:'Play a live stream',d:'An hour from the bedroom, requests welcome.',e:-9,seg:{core:8,party:5},buzz:5},
 answer:{n:'Answer questions',d:'Two hundred questions, mostly about the cat.',e:-6,seg:{core:9,radio:2},buzz:2},
 give:{n:'Give away tickets',d:'Costs a little. People remember it.',e:-2,seg:{party:9,core:4},buzz:4,cost:s=>Math.round(40+fans(s)**.55)},
 rant:{n:'Say what you really think',d:'Could go very well, or not.',e:-4,risk:true},
};

const FESTS=[
 {id:'saltlick',n:'Saltlick',c:'marlow',cap:4000,tier:3,wk:22,t:['folk','indie'],type:'field',fest:true,d:'A field above the harbour. Bring a coat.'},
 {id:'ironworks',n:'Ironworks Weekender',c:'cinder',cap:9000,tier:4,wk:27,t:['indie','hiphop'],type:'field',fest:true,d:'Two days inside a dead factory.'},
 {id:'brassfest',n:'Brass & Honey',c:'orchard',cap:16000,tier:5,wk:31,t:['soul','jazz','hiphop'],type:'field',fest:true,d:'The one with the food.'},
 {id:'bluenight',n:'Port Alder Blue Week',c:'port',cap:5000,tier:4,wk:38,t:['jazz','soul'],type:'field',fest:true,d:'Seven nights, forty bars, no sleep.'},
 {id:'solstice',n:'Solstice',c:'north',cap:60000,tier:6,wk:25,t:['synth','indie','folk'],type:'field',fest:true,d:'The big one. The sun never sets.'},
];
const SLOTS=[{n:'Opening slot, 1 pm',need:0,pay:250,fill:.16},{n:'Afternoon',need:2500,pay:1800,fill:.4},{n:'Sunset',need:30000,pay:22000,fill:.75},{n:'Headliner',need:300000,pay:240000,fill:1}];
// extra rooms that open while you play
const NEWROOMS=[
 {id:'tram',c:'cinder',n:'The Tram Shed',cap:1100,tier:3,opens:14},{id:'glasshse',c:'vale',n:'The Orangery',cap:900,tier:3,opens:30},{id:'cellar',c:'lumen',n:'Cellar Nine',cap:120,tier:1,opens:9},{id:'boat',c:'port',n:'The Night Boat',cap:260,tier:2,opens:20},
 {id:'snowglobe',c:'north',n:'The Snow Globe',cap:700,tier:3,opens:41},{id:'cliff',c:'marlow',n:'Clifftop Theatre',cap:2200,tier:4,opens:60},{id:'valebowl',c:'vale',n:'Saint Vale Bowl',cap:7000,tier:5,opens:90},
];
VENUES.push(...NEWROOMS);
// room types change the look of the stage and what the crowd wants
const ROOMS={
 cafe:{n:'Café',w:'Quiet songs and stories',f:s=>s.bpm<105},books:{n:'Bookshop',w:'Well-written songs',f:s=>s.craft>=55},pub:{n:'Pub',w:'Anything they can sing',f:s=>(s.hook||60)>=65},club:{n:'Club',w:'Tempo above 110',f:s=>s.bpm>=110},cellar:{n:'Jazz cellar',w:'Jazz, soul, late-night tempos',f:s=>s.genre==='jazz'||s.genre==='soul'||s.bpm<100},
 chapel:{n:'Chapel',w:'Slow songs that use the echo',f:s=>s.bpm<112},works:{n:'Warehouse',w:'Loud and fast',f:s=>s.bpm>=115},ball:{n:'Ballroom',w:'A mix, ending big',f:s=>s.craft>=60},theatre:{n:'Theatre',w:'Your best-written songs',f:s=>s.craft>=65},pier:{n:'Seaside hall',w:'Songs they already know',f:s=>s.status==='released'},bowl:{n:'Open-air bowl',w:'Songs they already know',f:s=>s.status==='released'},arena:{n:'Arena',w:'Hits, and big tempos',f:s=>s.status==='released'&&s.bpm>=100},field:{n:'Festival field',w:'Fast songs and hits',f:s=>s.bpm>=112||s.status==='released'},
};
const ROOMTYPE={kettle:'cafe',anchor:'pub',pavilion:'pier',basement:'club',foundry:'works',works:'works',pages:'books',chapel:'chapel',brass:'club',lantern:'ball',alhambra:'ball',orchbowl:'bowl',wire:'club',electric:'theatre',meridian:'theatre',arena:'arena',blue:'cellar',dock:'works',harbour:'bowl',ice:'club',aurora:'theatre',dome:'arena',tram:'works',glasshse:'chapel',cellar:'cellar',boat:'cellar',snowglobe:'ball',cliff:'theatre',valebowl:'bowl'};
const roomOf=v=>ROOMS[v.type||ROOMTYPE[v.id]||'club'],roomKey=v=>v.type||ROOMTYPE[v.id]||'club';
const PROD=[
 {id:'eng',n:'Your own sound engineer',d:'Clearer sound. +3 score.',p:t=>40+t*t*70,sat:3},
 {id:'supp',n:'Support act',d:'Warms the room. The crowd starts higher.',p:t=>30+t*t*60,warm:12},
 {id:'vis',n:'Projected visuals',d:'Better in big rooms.',p:t=>90+t*t*130,sat:t=>t>2?4:1.5,min:1},
 {id:'pyro',n:'Confetti and flames',d:'The party crowd goes home hoarse.',p:t=>400+t*t*260,sat:t=>t>3?4:2,min:3,seg:{party:5}},
 {id:'meet',n:'Meet people afterwards',d:'Devotees never forget it. Costs energy.',p:()=>0,seg:{core:7},e:-7},
];
const PRICES=[{n:'Pay what you like',k:.45,draw:1.25,m:6},{n:'Fair',k:1,draw:1,m:0},{n:'Premium',k:1.5,draw:.8,m:-6}];

// Headlines about the game's own fictional artists and places only.
const WEVENTS=[
 {id:'vinyl',h:'Vinyl sales hit a thirty-year high',x:'Pressing plants are running nights. Physical records sell half as well again.',w:9,mod:{vinyl:1.5}},
 {id:'fuel',h:'Fuel prices jump',x:'Touring bands are feeling it. Travel costs more.',w:6,mod:{travel:1.6}},
 {id:'rail',h:'Free trains for a month',x:'A government experiment. Travel is half price.',w:4,mod:{travel:.5}},
 {id:'stay',h:'Everyone is staying in',x:'A grim spell of weather. Gigs are quieter, streaming is up.',w:4,mod:{draw:.75,stream:1.25}},
 {id:'heat',h:'Hottest month on record',x:'Nobody wants to be indoors. Shows are packed.',w:4,mod:{draw:1.25}},
 {id:'payup',h:'Streaming services raise artist rates',x:'After a year of protest, each play pays more.',w:12,mod:{pay:1.35}},
 {id:'outage',h:'Biggest streaming service goes dark',x:'A cable, a digger, a long apology.',w:1,mod:{stream:.55}},
 {id:'tourist',h:'Tourists flood the coast',x:'Marlow Bay and Port Alder are full.',w:5,mod:{draw:1.12}},
];
const BOOM={indie:'Guitars are back, again',soul:'Everyone wants a voice and a horn section',synth:'Nineteen-eighties keyboards sell out everywhere',folk:'Campfire songs take over the feeds',jazz:'A jazz record soundtracks the show everybody is watching',hiphop:'One drum loop has eaten the internet'};
const ANEWS={
 rise:['{a} sell out {v} in nine minutes','{a} are suddenly everywhere','Critics fall for {a}'],fall:['{a} cancel dates, citing "vibes"','Quiet week for {a} as crowds thin'],
 rec:['{a} announce a new record, “{r}”','“{r}” by {a} arrives with a lighthouse on the cover','{a} surprise everyone with “{r}”'],
 odd:['{a} insist the goat was a gift','{a} break a world record for longest encore','{a} open a sandwich shop','{a} banned from a hotel over a trumpet','{a} play a set entirely in the dark'],
 split:['{a} call it a day'],arrive:['New name to know: {a}'],feud:['{a} and {b} stop speaking','{b} and {a} trade verses about a parking space'],pair:['{a} and {b} are making something together'],
};
const BANDA=['Marble','Lantern','Tidal','Copper','Second','Lemon','Winter','Plastic','Tender','Northern','Holy','Blue','Rust','Feather'],BANDB=['Cartel','Sisters','Theory','Postman','Orchard','Division','Swimmers','Parade','Uncles','Engine','Motel','Choir','Dept','Foxes'];

// Real acts you can ask to work with. tier is this game's own guess at how hard they are to reach.
const REAL=[
 ['Arctic Monkeys','indie',5],['Tame Impala','indie',5],['Radiohead','indie',5],['Florence + The Machine','indie',4],['Phoebe Bridgers','indie',4],['Mitski','indie',4],['The Strokes','indie',4],['Fontaines D.C.','indie',3],['Big Thief','indie',3],['Wet Leg','indie',3],
 ['Adele','soul',5],['SZA','soul',5],['Alicia Keys','soul',4],['H.E.R.','soul',4],['John Legend','soul',4],['RAYE','soul',4],['Olivia Dean','soul',3],['Leon Bridges','soul',3],['Jorja Smith','soul',3],['Michael Kiwanuka','soul',3],
 ['Lady Gaga','synth',5],['The Weeknd','synth',5],['Dua Lipa','synth',5],['Billie Eilish','synth',5],['Charli xcx','synth',5],['Robyn','synth',3],['CHVRCHES','synth',3],['M83','synth',3],['MUNA','synth',2],['Caroline Polachek','synth',3],
 ['Hozier','folk',4],['Noah Kahan','folk',4],['Bon Iver','folk',4],['Mumford & Sons','folk',4],['Brandi Carlile','folk',3],['Fleet Foxes','folk',3],['First Aid Kit','folk',3],['Laura Marling','folk',2],['Gregory Alan Isakov','folk',2],['Joan Shelley','folk',1],
 ['Norah Jones','jazz',4],['Laufey','jazz',4],['Herbie Hancock','jazz',4],['Jacob Collier','jazz',3],['Robert Glasper','jazz',3],['Kamasi Washington','jazz',3],['Samara Joy','jazz',3],['Esperanza Spalding','jazz',2],['Ezra Collective','jazz',2],['Nubya Garcia','jazz',2],
 ['Kendrick Lamar','hiphop',5],['Tyler, The Creator','hiphop',5],['J. Cole','hiphop',5],['Megan Thee Stallion','hiphop',4],['Doechii','hiphop',4],['Anderson .Paak','hiphop',4],['Stormzy','hiphop',4],['Little Simz','hiphop',3],['Loyle Carner','hiphop',3],['Dave','hiphop',3],
].map(([n,g,tier])=>({id:'r:'+n,n,g,tier,real:true}));
const REACH=['','Local hero','Cult favourite','Well known','Star','Household name'];
const FEE=[0,150,1800,12000,65000,320000];

const CONCEPTS={
 debut:{n:'Introduction',d:'Who you are, start to finish. Rewards one clear genre.',f:(x,p)=>x.genre===p.genre},
 heart:{n:'Break-up record',d:'Love, loss and getting even.',f:x=>['love','loss','revenge'].includes(x.theme)},
 night:{n:'After dark',d:'Three in the morning, minor keys.',f:x=>x.mode==='minor'||x.mode==='dorian'||x.theme==='night'},
 home:{n:'Homecoming',d:'Home, friends and the sea.',f:x=>['leaving','friends','sea'].includes(x.theme)},
 dance:{n:'Up all night',d:'Everything above 112 bpm.',f:x=>x.bpm>=112},
 quiet:{n:'The quiet one',d:'Everything below 108 bpm.',f:x=>x.bpm<108},
 wide:{n:'No rules',d:'Three genres or more. Purists worry, critics lean in.',f:()=>true,wide:true},
};
const ROLL=[
 {id:'trailer',n:'Album trailer',d:'Forty seconds of fog.',p:120,h:7},{id:'press',n:'Interview round',d:'Eleven rooms, one question.',p:0,h:6,e:-10},{id:'party',n:'Listening party',d:'Devotees hear it first.',p:600,h:8,seg:{core:8}},
 {id:'pop',n:'Pop-up shop',d:'Queue round the block, with luck.',p:5000,h:12,seg:{core:4,radio:4}},{id:'tv',n:'Late-night television',d:'Three minutes, one take.',p:0,h:15,e:-12,min:20000},{id:'bill',n:'Billboards',d:'Your face, four metres high.',p:60000,h:22},
];
const FORMATS={vinyl:{n:'Vinyl',cost:9,price:27,share:.5},cd:{n:'CD',cost:2.2,price:12,share:.3},tape:{n:'Cassette',cost:3,price:11,share:.12}};
const PRESSN=[0,100,500,2000,10000,50000,250000];
const VIDEOS=[{n:'One take in the kitchen',p:90,b:7,h:.18},{n:'A proper director',p:4500,b:18,h:.45},{n:'A short film with a horse',p:70000,b:34,h:.8}];
const CERTS=[[1e7,'Diamond'],[1e6,'Platinum'],[5e5,'Gold'],[1e5,'Silver']];
const TROPHIES=[
 {id:'t10',n:'Ten gigs',t:s=>s.stats.gigs>=10},{id:'t100',n:'A hundred gigs',t:s=>s.stats.gigs>=100},{id:'feat',n:'First collaboration',t:s=>s.songs.some(x=>x.feat)},{id:'fest',n:'Play a festival',t:s=>s.gigLog.some(g=>g.fest)},{id:'head',n:'Headline a festival',t:s=>s.gigLog.some(g=>g.fest&&g.slot===3)},
 {id:'cities',n:'Play every city',t:s=>new Set(s.gigLog.map(g=>g.c)).size>=CITIES.length},{id:'silver',n:'Silver record',t:s=>s.rel.some(r=>units(r)>=1e5)},{id:'plat',n:'Platinum record',t:s=>s.rel.some(r=>units(r)>=1e6)},{id:'loved',n:'Fan approval of 85',t:s=>approval(s)>=85},{id:'press',n:'Sell 1,000 physical records',t:s=>s.rel.reduce((a,r)=>a+(r.phys||0),0)>=1000},
];
GOALS.push(...TROPHIES.map(t=>({...t,r:{mood:6}})));
EVENTS.push(
 {id:'mural',w:1,if:s=>fans(s)>9000,t:'A mural',x:'Someone has painted you, four metres tall, on the side of the chip shop. The nose is generous.',o:[{t:'Go and sign it',fx:{mood:9,fans:3,buzz:6},r:'The painter cries. The chip shop names a pie after you.'},{t:'Send them paint',fx:{rep:2,mood:4},r:'A week later there is a second one, of the cat.'}]},
 {id:'cover',w:2,if:s=>s.rel.length>1,t:'A school choir covers you',x:'Sixty children, one piano, your saddest song.',o:[{t:'Share it everywhere',fx:{buzz:9,mood:8},r:'It gets more plays than the original. You are fine about it.'},{t:'Go and join in',fx:{mood:12,energy:-6,fans:2},r:'You are asked to stand at the back because you are tall.'}]},
 {id:'leak',w:1,if:s=>s.songs.some(x=>x.status==='recorded')&&fans(s)>5000,t:'A song has leaked',x:'An unfinished mix is all over the internet by lunchtime.',o:[{t:'Laugh and link to it',fx:{buzz:13,rep:2},r:'"Early draft, be nice," you write. They are, mostly.'},{t:'Take it all down',fx:{buzz:3,mood:-5,money:-400},r:'It takes four days and a lawyer called Colin.'}]},
 {id:'sync',w:2,if:s=>s.rel.length>1&&fans(s)>3000,t:'A film wants a song',x:'A small film about a lighthouse. Small fee, good taste.',o:[{t:'Say yes',fx:{money:1500,rep:5,buzz:5},r:'It plays over the last scene. The cinema stays seated.'},{t:'Write them a new one',fx:{ideas:2,rep:3,energy:-10,money:2100},r:'You watch the lighthouse forty times. The song is worth it.'}]},
 {id:'voice',w:1,if:s=>s.health<55,t:'Your voice goes',x:'You open your mouth and a door creaks.',o:[{t:'Two weeks of silence',fx:{health:18,energy:16,mood:-4,buzz:-4},r:'You learn to argue with a whiteboard.'},{t:'Steam and stubbornness',fx:{health:-8,voice:-2,mood:-2},r:'It comes back lower. Some people prefer it.'}]},
 {id:'bootleg',w:1,if:s=>has(s,'merch')&&fans(s)>2500,t:'Bootleg shirts',x:'A man outside the venue is selling shirts with your name spelt wrong.',o:[{t:'Buy ten',fx:{money:-90,mood:7,buzz:5},r:'You wear one on stage. The misspelt ones become collectable.'},{t:'Have a word',fx:{money:250,biz:1},r:'You agree on a cut. He is very professional.'}]},
 {id:'homesick',w:2,if:s=>s.home>0,t:'A call from home',x:'Your old bedroom is being turned into a sewing room. Do you want the posters?',o:[{t:'Go back for the weekend',fx:{mood:12,energy:10,insp:12},r:'You sleep in it one more time. A song turns up at 2 am.'},{t:'Tell them to keep the posters',fx:{mood:-2,money:0},r:'They frame them. They are in the hall now.'}]},
 {id:'critic',w:2,if:s=>s.rel.length>2,t:'Dinner with a critic',x:'The one from Static & Grain. You are seated together by accident.',o:[{t:'Talk about music',fx:{rep:5,energy:-5},r:'You disagree about everything and shake hands.'},{t:'Talk about soup',fx:{mood:6,contacts:2},r:'The next review mentions your warmth.'}]},
);
// more voices, so the feed does not repeat itself
SAY.release.hi.push('I have texted {t} to my ex, my boss and my dentist.','{t}. That is it. That is the comment.','Played {t} to my plants. They have opened.','Whoever mixed {t} deserves a holiday.','{t} made me miss my stop. Twice.','That little pause before the chorus of {t}. Come on.','My dad asked who sings {t}. My DAD.');
SAY.release.mid.push('{t} is a grower, I think. I hope.','Nice chorus on {t}. The verses are taking their time.','{t} sounds like it would be brilliant live.','Six out of ten for {t}, nine for effort.');
SAY.release.lo.push('{t} needed another week in the oven.','I want to like {t} so badly.','Was {t} recorded in a cupboard? Honest question.');
SAY.gig.hi.push('I lost a shoe at {v}. Worth it.','They finished and nobody at {v} moved for about ten seconds.','Dragged my brother to see {n} in {c}. He now owns the shirt.','{c}, we did that. What a night.','The whole of {v} sang the last one. I got goosebumps on my knees.','Front row at {v}. {n} looked right at me. Or at the exit sign. Either way.','Walked home from {v} because I did not want it to end on a bus.');
SAY.gig.mid.push('{v} was fun. The bar queue was longer than the set.','{n} warmed up by song two. Would go again.','Decent crowd at {v}. Someone near me knew every word.','Nice night in {c}. A few wobbles, lots of heart.','Saw {n} at {v}. My ears are fine, which is a small complaint.');
SAY.gig.lo.push('{v}: I have seen {n} do so much better.','The sound at {v} gave up before the band did.','Somebody get {n} a sandwich and a day off.');
SAY.quiet.push('Is {n} on a boat? Is that what is happening?','I have learnt a new language since the last {n} record.','Refreshing the page like it is a job.');
SAY.price.push('Paid premium for {v}. My lunch this week is toast.','Those {v} prices are for people with boats.');SAY.cheap.push('Fair prices at {v}, so I brought three friends.');
SAY.collab.push('{n} with {f}. I had to pull the car over.','Someone checked my dream diary: {n} with {f}.');
SAY.chart.push('{t} is in the actual chart. My nan rang me.');SAY.album.push('{t} is an album album. You know what I mean.','Track five on {t}. I was not ready.','Made dinner to {t}. Burnt dinner to {t}.');SAY.albumlo.push('I shuffled {t} and it made more sense.');SAY.switch.push('{g} suits you, {n}. Annoyingly.');
// ordinary weeks. {t} your most played song, {c} a city that has not seen you, {b} someone in your band
SAY.chat={
 song:['Still on {t}. Send help.','{t} came on in the café and three of us looked up.','Learning {t} on ukulele. Apologies to my street.','My little sister thinks {t} is about our cat.','The bridge in {t} lives in my head and pays no rent.','{t} at 7 am, coffee, no talking.','I walked down the aisle to {t} on Saturday. Thank you.','Ranking every {n} song. {t} is winning.'],
 city:['Come to {c}!!!','When is {n} playing {c}? We have a perfectly good stage.','{c} here. We exist. We are loud.','I will feed the whole band if you come to {c}.'],
 band:['{b} is carrying that rhythm section. There, I said it.','Give {b} a solo.','{b} smiled the entire show. I aspire to that.','Petition for {b} to talk more between songs.'],
 love:['Been here since the open mics. So proud.','Made a scarf in {n} colours.','{n} replied to my friend once and she has framed it.','Fan club meet-up on Sunday. Bring snacks.','Got a {n} tattoo. It is small. My mum does not know.','I met my best friend in the queue for {n}.'],
 low:['Not sure what is going on with {n} lately.','I miss how {n} used to talk to us.','Unfollowed for a week. Came back. Do not tell anyone.','Feels like {n} is somewhere else these days.'],
 pure:['The older songs had better words. I will die on this hill.','Say what you like about {n}, the craft is real.'],radio:['Which one is {n} again? The one with the chorus?','{n} should be on the radio more. That is my whole politics.'],party:['Need a {n} show with a proper dance floor.','Next time play the fast one twice.'],
};
