// Opening Act: all static content. Everything here is fictional.
const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const SKILLS={play:'Playing',voice:'Voice',write:'Writing',prod:'Production',stage:'Stagecraft',biz:'Business'};

const MODES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],mixolydian:[0,2,4,5,7,9,10]};
const MODE_NAMES={major:'Major, open and bright',minor:'Minor, darker',dorian:'Dorian, cool and smoky',mixolydian:'Mixolydian, loose and bluesy'};
const KEYS=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];

// d: chord roots as scale steps. c: how common the progression is (0 rare, 1 everywhere)
const PROGS=[
 {id:'road',n:'Open road',d:[0,4,5,3],c:1},
 {id:'friend',n:'Old friend',d:[0,5,3,4],c:.85},
 {id:'ache',n:'Ache',d:[5,3,0,4],c:.8},
 {id:'porch',n:'Porch light',d:[0,3,0,4],c:.6},
 {id:'twofive',n:'Two-five',d:[1,4,0,5],c:.45},
 {id:'hover',n:'Hover',d:[0,2,3,3],c:.35},
 {id:'stairs',n:'Down the stairs',d:[0,6,5,4],c:.5},
 {id:'burn',n:'Slow burn',d:[0,0,3,4],c:.4},
 {id:'circle',n:'Full circle',d:[5,1,4,0],c:.3},
 {id:'tide',n:'Turning tide',d:[3,0,1,5],c:.15},
];

// grooves: 16-step strings. k kick, s snare, h hat (x hit, o soft)
const GENRES={
 indie:{n:'Indie rock',bpm:[108,148],modes:['major','mixolydian','minor'],progs:['road','ache','hover','burn'],chord:'strum',bass:'pick',dens:[.4,.66],mix:{drums:.72,bass:.6,chords:.66,lead:.74},
  g:[{n:'Garage',k:'x.....x.x.....x.',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},{n:'Motor',k:'x...x...x...x...',s:'....x.......x..o',h:'x.o.x.o.x.o.x.o.'},{n:'Tumble',k:'x..x....x.x.....',s:'....x..o.o..x...',h:'x.xxx.x.x.xxx.x.'}]},
 soul:{n:'Soul',bpm:[72,108],modes:['major','dorian','mixolydian'],progs:['twofive','circle','friend','hover'],chord:'ep',bass:'round',dens:[.34,.58],mix:{drums:.6,bass:.72,chords:.56,lead:.82},
  g:[{n:'Pocket',k:'x..x......x.....',s:'....x..o....x...',h:'x.x.x.x.x.x.x.xo'},{n:'Backbeat',k:'x.......x.x.....',s:'....x.......x...',h:'x.o.x.o.x.o.x.o.'},{n:'Church',k:'x.....x...x.....',s:'....x.......x.oo',h:'xooxooxooxooxoox'}]},
 synth:{n:'Synth-pop',bpm:[100,132],modes:['minor','major','dorian'],progs:['ache','road','stairs','tide'],chord:'pad',bass:'pulse',dens:[.42,.7],mix:{drums:.7,bass:.68,chords:.6,lead:.78},
  g:[{n:'Four on the floor',k:'x...x...x...x...',s:'....x.......x...',h:'..x...x...x...x.'},{n:'Night drive',k:'x.......x.......',s:'....x.......x...',h:'xoxoxoxoxoxoxoxo'},{n:'Arcade',k:'x..x..x.x..x..x.',s:'....x.......x..x',h:'x.xxx.xxx.xxx.xx'}]},
 folk:{n:'Folk',bpm:[76,118],modes:['major','mixolydian','dorian'],progs:['porch','friend','tide','hover'],chord:'pick',bass:'round',dens:[.36,.6],mix:{drums:.36,bass:.5,chords:.74,lead:.84},
  g:[{n:'Brushes',k:'x.......x.......',s:'....o.......o...',h:'o.o.o.o.o.o.o.o.'},{n:'Stomp',k:'x...x...x...x...',s:'....x.......x...',h:'................'},{n:'Campfire',k:'x.........x.....',s:'....o..o....o...',h:'..o...o...o...o.'}]},
 jazz:{n:'Jazz',bpm:[92,156],modes:['dorian','major','minor'],progs:['twofive','circle','stairs','tide'],chord:'ep',bass:'walk',swing:.62,dens:[.38,.7],mix:{drums:.46,bass:.74,chords:.5,lead:.76},
  g:[{n:'Ride',k:'x.......o.......',s:'......o.......o.',h:'x...x.x.x...x.x.'},{n:'After hours',k:'o.........o.....',s:'....o.......o...',h:'x...x...x...x.x.'},{n:'Cellar',k:'x..o..x...o.....',s:'....o..o....o.o.',h:'x...x.x.x...x.x.'}]},
 hiphop:{n:'Hip-hop',bpm:[78,102],modes:['minor','dorian'],progs:['stairs','burn','hover','twofive'],chord:'keys',bass:'sub',swing:.56,dens:[.46,.76],mix:{drums:.84,bass:.8,chords:.48,lead:.74},
  g:[{n:'Boom bap',k:'x......x..x.....',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},{n:'Trunk',k:'x..x...x..x..x..',s:'....x.......x...',h:'x.xxx.x.xxx.x.xx'},{n:'Lean back',k:'x.....x.........',s:'....x.......x..o',h:'x.x.xxx.x.x.x.xx'}]},
};

const THEMES={
 leaving:{n:'Leaving home',w:['Platform','Suitcase','Last Bus','Northbound','Spare Key','Hometown'],l:[['I left my name in the window frame','and the kettle still on for you'],['There is a road at the end of our street','it was pulling at me since June'],['Fold up the map, I know where I am','I am halfway to somewhere new']]},
 night:{n:'Three in the morning',w:['Streetlight','Taxi','Insomnia','Neon Rain','Night Shift','Kitchen Floor'],l:[['The city hums in a minor key','and the fridge light sings along'],['Nobody calls at a quarter past three','unless something is right or wrong'],['Hold the line till the sky turns pink','we can sleep when the night is gone']]},
 love:{n:'New love',w:['Your Jacket','Honeymoon Teeth','Front Row','Static','Sugar','Saturday'],l:[['You laughed so hard that you dropped your drink','and I dropped every plan I had'],['Say it again but a little bit slow','I have only been good at sad'],['If this is a fall then I will not land','I will learn to like the wind']]},
 loss:{n:'Losing someone',w:['Voicemail','Empty Chair','Your Number','Paper Boat','Half the Bed','Quiet'],l:[['I kept your voice on a dying phone','I charge it and never play'],['Your coat still hangs where you hung it last','it is holding the shape of the day'],['They told me time was a kind of tide','it has not yet carried you away']]},
 money:{n:'Broke again',w:['Red Bills','Loose Change','Payday','Overdrawn','Good Shoes','Penny'],l:[['I have got nine dollars and one good shirt','and a landlord who knows my knock'],['Dinner is toast and a borrowed song','and I am dancing around the clock'],['Count it again, it will still be short','but the radio still talks']]},
 sea:{n:'The sea',w:['Undertow','Salt','Lighthouse','Harbour','Driftwood','Low Tide'],l:[['Salt on the glass and the boats all out','and the gulls all know your name'],['I threw my doubts off the harbour wall','and the water gave back the same'],['Come in, come in, says the undertow','I have been trying to do the same']]},
 revenge:{n:'Getting even',w:['Sweetheart','Matches','Thank You Card','Receipts','Bite','Encore'],l:[['I wrote you a song and it is not that kind','it has your middle name in the hook'],['You said I would never amount to much','so I am sending you the book'],['Turn it up in your brand new car','every station, everywhere you look']]},
 friends:{n:'Old friends',w:['Back Seat','Rooftops','Five of Us','Cheap Wine','Borrowed Car','Summer Dogs'],l:[['Five in a car that was built for four','and the windows would not close'],['We swore on a roof we would never change','now look at us in these clothes'],['Call me up when you are back in town','I still know how the chorus goes']]},
};

const CITIES=[
 {id:'marlow',n:'Marlow Bay',size:180e3,dist:0,x:14,y:66,t:['folk','indie'],b:'Your home town. Gulls, chip shops and one good record store.'},
 {id:'cinder',n:'Cinderford',size:520e3,dist:1,x:31,y:42,t:['indie','hiphop'],b:'Old steelworks turned into rehearsal rooms.'},
 {id:'vale',n:'Saint Vale',size:340e3,dist:1,x:36,y:78,t:['folk','jazz'],b:'University town. They listen, then they write about it.'},
 {id:'orchard',n:'Orchard City',size:1.4e6,dist:2,x:53,y:58,t:['soul','hiphop'],b:'Brass on every corner and a crowd that knows good singing.'},
 {id:'lumen',n:'Lumen',size:2.6e6,dist:3,x:70,y:34,t:['synth','indie'],b:'The capital. Every label has an office and a bad coffee machine here.'},
 {id:'port',n:'Port Alder',size:900e3,dist:3,x:76,y:74,t:['jazz','soul'],b:'Late bars, long solos.'},
 {id:'north',n:'Northlight',size:1.9e6,dist:4,x:88,y:17,t:['synth','folk'],b:'Six months of snow and the best sound systems anywhere.'},
];
// tier sets ticket price and how fussy the booker is
const VENUES=[
 {id:'kettle',c:'marlow',n:'The Copper Kettle',cap:35,tier:0},{id:'anchor',c:'marlow',n:'Anchor & Rope',cap:110,tier:1},{id:'pavilion',c:'marlow',n:'Pier Pavilion',cap:600,tier:3},
 {id:'basement',c:'cinder',n:'Basement 45',cap:140,tier:1},{id:'foundry',c:'cinder',n:'The Foundry',cap:480,tier:2},{id:'works',c:'cinder',n:'Number Two Works',cap:2400,tier:4},
 {id:'pages',c:'vale',n:'Loose Pages Bookshop',cap:50,tier:0},{id:'chapel',c:'vale',n:'Old Chapel',cap:320,tier:2},
 {id:'brass',c:'orchard',n:'Brass Tacks',cap:180,tier:1},{id:'lantern',c:'orchard',n:'The Lantern Room',cap:750,tier:3},{id:'alhambra',c:'orchard',n:'Alhambra Ballroom',cap:3200,tier:4},{id:'orchbowl',c:'orchard',n:'Orchard Bowl',cap:14000,tier:5},
 {id:'wire',c:'lumen',n:'Wire Club',cap:220,tier:1},{id:'electric',c:'lumen',n:'Electric Palace',cap:1500,tier:3},{id:'meridian',c:'lumen',n:'Meridian Theatre',cap:5200,tier:4},{id:'arena',c:'lumen',n:'Lumen Arena',cap:21000,tier:6},
 {id:'blue',c:'port',n:'Blue Door',cap:90,tier:1},{id:'dock',c:'port',n:'Dock Nine',cap:900,tier:3},{id:'harbour',c:'port',n:'Harbour Bowl',cap:8000,tier:5},
 {id:'ice',c:'north',n:'Ice House',cap:300,tier:2},{id:'aurora',c:'north',n:'Aurora Hall',cap:2800,tier:4},{id:'dome',c:'north',n:'Northlight Dome',cap:18000,tier:6},
];
const TICKET=[0,8,14,24,42,65,88];

// what you can do with a day. e: energy, m: mood
const ACTS={
 practise:{n:'Practise',e:-13,m:-1,d:'Scales, then the hard bit, slowly.',g:'Playing',pose:'play'},
 sing:{n:'Vocal training',e:-12,m:0,d:'Breath, range, not shouting.',g:'Voice',pose:'mic'},
 write:{n:'Write',e:-11,m:1,d:'Fill the notebook with ideas.',g:'Ideas, Writing',pose:'write'},
 produce:{n:'Produce',e:-12,m:0,d:'Learn the desk. Move a snare for four hours.',g:'Production',pose:'desk'},
 rehearse:{n:'Rehearse',e:-15,m:2,d:'Run the set until it stops falling over.',g:'Tightness, Stagecraft',pose:'play'},
 busk:{n:'Busk',e:-15,m:1,d:'Play the high street for coins and strangers.',g:'Cash, local fans',pose:'play',at:'street'},
 job:{n:'Café shift',e:-17,m:-5,d:'Eight hours of oat milk.',g:'$96',pose:'job',at:'cafe'},
 promote:{n:'Promote',e:-9,m:-2,d:'Clips, posts, emails to blogs.',g:'Buzz',pose:'desk'},
 network:{n:'Meet people',e:-10,m:1,d:'Other bands, bookers, someone\'s cousin.',g:'Contacts, Business',pose:'stand',at:'street'},
 live:{n:'Go and live',e:-6,m:9,d:'See a film. Swim. Have something to write about.',g:'Mood, inspiration',pose:'stand',at:'street'},
 train:{n:'Exercise',e:-7,m:4,d:'Touring is a sport nobody warns you about.',g:'Health',pose:'stand',at:'street'},
 rest:{n:'Rest',e:34,m:5,d:'Sleep in. Do nothing on purpose.',g:'Energy',pose:'sleep'},
};

const HOMES=[
 {n:'Childhood bedroom',rent:35,buy:0,d:'Rent is cheap and dinner is at six.',rest:0},
 {n:'Shared flat, Cinderford',rent:150,buy:900,d:'Three housemates, one drum kit, no complaints yet.',rest:4,skill:.05},
 {n:'Warehouse loft',rent:460,buy:9000,d:'Brick, big windows and room for a real desk.',rest:7,skill:.12},
 {n:'House on the water',rent:1500,buy:220000,d:'A studio with a view of the harbour you left.',rest:12,skill:.2},
];

const GEAR=[
 {id:'strings',n:'Decent instrument',p:380,d:'Stays in tune. Playing improves 20% faster.'},
 {id:'laptop',n:'Laptop and interface',p:620,d:'Unlocks home recording. Backing tracks fill in for missing players.'},
 {id:'mic',n:'Ribbon microphone',p:750,d:'Voice improves 20% faster. Recordings gain a little warmth.'},
 {id:'amp',n:'Valve amp',p:900,d:'Audiences feel it in the ribs. Better live scores.'},
 {id:'merch',n:'Box of T-shirts',p:260,d:'Sell merch at every gig.'},
 {id:'chair',n:'A proper mattress',p:480,d:'Rest gives 8 more energy.'},
 {id:'van',n:'Used van',p:3200,d:'Halves travel costs. Smells of chips.'},
 {id:'synth',n:'Analogue synth',p:2400,d:'New ideas come 25% faster.'},
 {id:'monitors',n:'Studio monitors',p:1800,d:'Production improves 25% faster and mix notes get more precise.'},
 {id:'cat',n:'Adopt the stray cat',p:60,d:'Named Reverb. Mood recovers every day.'},
 {id:'lights',n:'Light rig',p:14000,d:'Turns a set into a show. Better live scores.'},
 {id:'vintage',n:'1962 dream instrument',p:38000,d:'You will never be able to explain it to an accountant. Everything sounds better.'},
];

const STUDIOS=[
 {id:'phone',n:'Phone on the kitchen table',p:0,b:18,d:'You can hear the fridge.'},
 {id:'home',n:'Home setup',p:25,b:38,need:'laptop',d:'Needs the laptop and interface.'},
 {id:'nine',n:'Studio Nine',p:380,b:58,d:'A real room with a patient engineer.'},
 {id:'glass',n:'The Glasshouse',p:2600,b:76,d:'Where last year\'s best records were made.'},
 {id:'abbey',n:'Vale Residential',p:15000,b:93,d:'Two weeks, a grand piano, a chef.'},
];
const PROMOS=[{n:'Tell your friends',p:0,b:5},{n:'Stickers and blog emails',p:120,b:13},{n:'Plugger and a video',p:1400,b:26},{n:'National campaign',p:14000,b:44},{n:'Billboards everywhere',p:90000,b:66}];

const LABELS=[
 {id:'tin',n:'Tin Roof Records',min:900,rep:6,adv:2.2,share:.5,push:1.5,owed:1,d:'Three people above a bakery. They answer the phone.'},
 {id:'halcyon',n:'Halcyon',min:14000,rep:22,adv:2.4,share:.34,push:2.3,owed:2,d:'Respected, tasteful, slow to pay.'},
 {id:'monument',n:'Monument Music Group',min:90000,rep:30,adv:3.2,share:.2,push:3.6,owed:3,d:'Enormous reach. Enormous contract.'},
];

const TRAITS={
 steady:{n:'Steady',d:'Never has a bad night.'},showboat:{n:'Showboat',d:'Lifts crowds, tires patience.'},perfect:{n:'Perfectionist',d:'Tightens the band, dents the mood.'},
 late:{n:'Always late',d:'Cheap for a reason.'},peace:{n:'Peacemaker',d:'Keeps everyone loyal.'},writer:{n:'Secret writer',d:'Brings ideas to rehearsal.'},
};
const ROLES={guitar:'Guitar',bass:'Bass',drums:'Drums',keys:'Keys'};
const FIRST=['Juno','Mika','Teo','Ines','Otis','Wren','Kofi','Lena','Bash','Noor','Dara','Felix','Suki','Ravi','Marnie','Cleo','Ezra','Yuna','Tam','Petra'];
const LAST=['Okafor','Lindqvist','Marsh','Vega','Tanaka','Bright','Achterberg','Singh','Moreau','Falk','Adeyemi','Quill','Santos','Rowe','Haddad','Winter'];
const RIVALS=['Velvet Hours','The Paper Lions','Mona Static','Cold Harbour','DJ Persimmon','Ada & the Weather','Glass Uncle','Sister Cinema','Tiny Kingdoms','Big Marcel','Lux Pavement','The Understudies','Kid Sonnet','Orla Finch','Seventh Floor','Pale Motel'];
const SONGWORDS=[['Midnight','Paper','Golden','Hollow','Electric','Borrowed','Second','Silver','Lonely','Wild','Broken','Summer'],['Hearts','Avenue','Summer','Radio','Teeth','Weather','Machine','Honey','Parade','Ghost','Mirror','Fever']];

const PRESS=['Static & Grain','The Lumen Post','B-Side Weekly'];
const REVIEWS={
 hi:['The kind of record that makes you miss your stop.','Every chorus arrives like good news.','Nobody this new should sound this sure.','We played it twice, then rang our mothers.'],
 mid:['Real ideas here, a few of them finished.','Two great songs and some company.','Promising, in the way weather can be promising.','You can hear the next record inside this one.'],
 lo:['The drums are present.','Recorded, it seems, from inside a cupboard.','We hope the friends who encouraged this are well.','A demo that has wandered off.'],
};

// fx keys: money mood energy health buzz rep insp ideas contacts fans(%) tight loyal, or a skill id
const EVENTS=[
 {id:'string',w:3,t:'Snapped string',x:'It goes with a noise like a small gunshot, halfway through a take.',o:[{t:'Buy the good strings',fx:{money:-28,play:.6},r:'They feel wonderful. You practise longer than you meant to.'},{t:'Play around it',fx:{write:.8,ideas:1},r:'Five strings, new shapes. One of them is a song.'}]},
 {id:'cousin',w:3,t:'A wedding needs a band',x:'Your cousin offers cash if you will play four hours of other people\'s hits.',o:[{t:'Take the money',fx:{money:340,mood:-6,energy:-14,stage:1.2},r:'You now know the bass line to everything.'},{t:'Say no, kindly',fx:{mood:3,insp:6},r:'You spend Saturday writing instead.'}]},
 {id:'clip',w:3,t:'Someone filmed it',x:'A clip of you forgetting your own second verse is spreading. People seem to like you.',o:[{t:'Lean into the joke',fx:{buzz:11,rep:-1},r:'You post the missing verse, badly. It does even better.'},{t:'Post a perfect take',fx:{buzz:5,rep:2},r:'Fewer laughs, more respect.'}]},
 {id:'neighbour',w:2,t:'The neighbour knocks',x:'She has heard the same eight bars for three weeks and would like to discuss the bridge.',o:[{t:'Ask what she would change',fx:{write:1.6,mood:4},r:'She is right about the bridge.'},{t:'Turn it down',fx:{mood:-3},r:'You practise with headphones on. It is not the same.'}]},
 {id:'flu',w:2,t:'A cold coming on',x:'Your throat feels like a gravel drive.',o:[{t:'Honey, silence, bed',fx:{energy:12,health:6,mood:-2},r:'Three days of writing notes to people. You recover.'},{t:'Sing through it',fx:{voice:-1.5,health:-10,rep:1},r:'You get through it. Your voice files a complaint.'}]},
 {id:'radio',w:3,if:s=>s.rel.length>0,t:'Late-night radio',x:'A presenter on Marlow FM played your song at 1:40 in the morning and wants you to come in.',o:[{t:'Go in and chat',fx:{buzz:9,contacts:4,energy:-8},r:'You are funnier than you expected at two in the morning.'},{t:'Send a live session',fx:{buzz:6,rep:3},r:'They play it for a week.'}]},
 {id:'support',w:2,if:s=>fans(s)>300,t:'A support slot falls through',x:'Velvet Hours need an opener tonight. The fee is a sandwich.',o:[{t:'Get in the van',fx:{fans:9,energy:-20,stage:1.5,contacts:3},r:'Four hundred strangers learn your name. Good sandwich.'},{t:'You are wrecked. Pass',fx:{energy:8},r:'You sleep for eleven hours.'}]},
 {id:'advert',w:2,if:s=>s.rel.length>0&&fans(s)>1500,t:'A bank wants your song',x:'They would like the chorus for an advert about mortgages.',o:[{t:'Take the cheque',fx:{money:5200,rep:-7,buzz:8},r:'Your mum sees it during the news and screams.'},{t:'Turn it down',fx:{rep:5,mood:4},r:'You tell the story in interviews for years.'}]},
 {id:'troll',w:2,if:s=>fans(s)>400,t:'One bad comment',x:'Two hundred kind messages, and one that says your voice sounds like a hinge.',o:[{t:'Write a song about it',fx:{ideas:2,mood:-3},r:'"Hinge" has a strong hook, annoyingly.'},{t:'Close the laptop',fx:{mood:3},r:'The sea is still there. You go and look at it.'}]},
 {id:'mentor',w:2,t:'Odette at the record shop',x:'She toured for thirty years and now sells you second-hand jazz. Today she offers a lesson.',o:[{t:'Ask about playing',fx:{play:2},r:'"Play half as much," she says. It takes you a month to understand.'},{t:'Ask about the business',fx:{biz:3},r:'"Read page nine," she says. "It is always page nine."'}]},
 {id:'bandrow',w:3,if:s=>s.band.length>1,t:'An argument in the van',x:'It started about the setlist. It is no longer about the setlist.',o:[{t:'Hear everyone out',fx:{loyal:9,energy:-9},r:'It takes three hours and a service station. It is fine now.'},{t:'"My name is on the poster"',fx:{loyal:-14,tight:3},r:'Nobody argues again. Nobody talks, either.'}]},
 {id:'stolen',w:1,if:s=>s.gear.length>1&&s.money>300,t:'The lock-up is open',x:'Pedals, cables and one very specific lamp are gone.',o:[{t:'Replace it all',fx:{money:-290,mood:-4},r:'The new cables are better. You miss the lamp.'},{t:'Ask fans for help',fx:{buzz:7,mood:4,money:-60},r:'By Thursday you have eleven lamps.'}]},
 {id:'festival',w:2,if:s=>fans(s)>4000,t:'A festival calls',x:'Second stage, 2:15 in the afternoon, blazing sun.',o:[{t:'Play the hits, hard',fx:{fans:14,energy:-24,money:1400,stage:2},r:'By the third song they are running over from the burger vans.'},{t:'Play it strange',fx:{rep:9,energy:-18,money:1400,fans:4},r:'Half of them leave. The other half will follow you anywhere.'}]},
 {id:'copy',w:1,if:s=>s.rel.length>2,t:'It sounds familiar',x:'A lawyer writes that your chorus resembles a 1981 jingle for floor polish.',o:[{t:'Settle quietly',fx:{money:-900,mood:-3},r:'You now own a very small share of a floor polish jingle.'},{t:'Fight it',fx:{rep:4,money:-300,energy:-12,mood:-5},r:'A musicologist hums in court. You win.'}]},
 {id:'letter',w:2,if:s=>fans(s)>800,t:'A letter',x:'Four pages, handwritten. Your song was playing when they decided to stay.',o:[{t:'Write back',fx:{mood:16,insp:14,energy:-4},r:'You keep the letter in your instrument case from now on.'},{t:'Play it for them on stage',fx:{mood:10,rep:3,insp:8},r:'You do not say why. Somebody in row six knows.'}]},
 {id:'remix',w:2,if:s=>s.rel.length>0&&fans(s)>6000,t:'DJ Persimmon has a remix',x:'It is twice the speed and your vocal is a chipmunk. The clubs love it.',o:[{t:'Release it',fx:{buzz:17,rep:-3,fans:5},r:'You hear yourself, chipmunked, in a shoe shop.'},{t:'Ask for a slower one',fx:{buzz:6,rep:4},r:'The slow one is beautiful.'}]},
 {id:'night',w:2,if:s=>s.mood<35,t:'A long night',x:'You wonder whether anybody would notice if you stopped making music.',o:[{t:'Ring a friend',fx:{mood:18,energy:4},r:'They come round with soup and do not mention music once.'},{t:'Pour it into the notebook',fx:{ideas:3,mood:-4,write:1},r:'The pages are good. You still feel terrible.'}]},
 {id:'docu',w:1,if:s=>fans(s)>60000,t:'A film crew',x:'They want to follow you for a month. Everything, including the washing up.',o:[{t:'Let them in',fx:{buzz:28,fans:8,mood:-9},r:'The washing-up scene wins an award.'},{t:'Music only',fx:{rep:8,buzz:9},r:'Forty minutes of you tuning. Critics adore it.'}]},
 {id:'tax',w:1,if:s=>s.money>9000,t:'A brown envelope',x:'The tax office has some questions about your van.',o:[{t:'Hire an accountant',fx:{money:-1100,biz:2.5},r:'She finds nineteen things you should have claimed.'},{t:'Do it yourself',fx:{money:-2300,energy:-14,biz:1},r:'You use the wrong form, twice.'}]},
 {id:'oldteacher',w:2,if:s=>fans(s)>2000,t:'Back to school',x:'Your old music teacher asks if you would talk to year nine.',o:[{t:'Go and play for them',fx:{mood:12,fans:2,stage:1},r:'The hardest crowd of your career. You win them over with a drum solo on a bin.'},{t:'Send signed records',fx:{rep:1},r:'They are on the wall, next to the fire notice.'}]},
];

const GOALS=[
 {id:'song',n:'Write a song of your own',t:s=>s.songs.some(x=>!x.starter),r:{insp:10}},
 {id:'gig',n:'Play your first gig',t:s=>s.stats.gigs>0,r:{stage:2}},
 {id:'release',n:'Release a record',t:s=>s.rel.length>0,r:{buzz:8}},
 {id:'sync',n:'Get a song on screen',t:s=>s.deals.done.some(d=>d.song),r:{contacts:3}},
 {id:'theme',n:'Write a theme for a film, show or game',t:s=>s.deals.done.some(d=>d.ty==='comm'),r:{rep:4}},
 {id:'brand',n:'Become the face of something',t:s=>s.deals.done.some(d=>d.ty==='brand'),r:{mood:4}},
 {id:'plist',n:'Get on a playlist',t:s=>s.songs.some(x=>x.pl?.length),r:{buzz:4}},
 {id:'gull',n:'Win a ceramic gull',t:s=>s.aw.cab.some(a=>a.show==='bay'),r:{mood:8}},
 {id:'crit',n:'Win over the critics',t:s=>s.aw.cab.some(a=>a.show==='crit'),r:{rep:5}},
 {id:'f10',n:'Ten people who are not family',t:s=>fans(s)>=10,r:{mood:8}},
 {id:'f100',n:'100 fans',t:s=>fans(s)>=100,r:{mood:8,buzz:3}},
 {id:'k1',n:'1,000 fans',t:s=>fans(s)>=1e3,r:{mood:10}},
 {id:'band',n:'Put a band together',t:s=>s.band.length>=2,r:{tight:10}},
 {id:'ovation',n:'Score 90 or more at a gig',t:s=>s.stats.best>=90,r:{rep:4}},
 {id:'craft',n:'Write a song with 80 craft',t:s=>s.songs.some(x=>x.craft>=80),r:{rep:3}},
 {id:'quit',n:'Go a month without a café shift',t:s=>s.week-s.lastJob>=4&&s.week>4&&s.money>0,r:{mood:12}},
 {id:'home',n:'Move out of your childhood bedroom',t:s=>s.home>0,r:{mood:12}},
 {id:'chart',n:'Enter the Top 40',t:s=>s.stats.peak<=40,r:{buzz:10}},
 {id:'album',n:'Release an album',t:s=>s.rel.some(r=>r.type==='Album'),r:{rep:5}},
 {id:'tour',n:'Finish a tour of four cities',t:s=>s.stats.tour>=4,r:{fans:4}},
 {id:'k100',n:'100,000 fans',t:s=>fans(s)>=1e5,r:{buzz:15}},
 {id:'reel',n:'Win a Golden Reel',t:s=>s.stats.awards>0,r:{rep:8}},
 {id:'one',n:'Number one single',t:s=>s.stats.peak<=1,r:{buzz:25}},
 {id:'arena',n:'Sell out an arena',t:s=>s.stats.arena,r:{mood:30}},
 {id:'m1',n:'A million fans',t:s=>fans(s)>=1e6,r:{mood:20}},
];

const MOVES=[
 {id:'story',n:'Tell the story behind it',d:'Best in small rooms',f:(v,s)=>v.tier<3?10:2},
 {id:'joke',n:'Make fun of your drummer',d:'Works if the band likes you',f:(v,s)=>s.band.some(b=>b.role==='drums')&&avgLoyal(s)>55?9:-2},
 {id:'clap',n:'Start a clap',d:'Best with a warm crowd',f:(v,s,c)=>c>55?11:-5},
 {id:'solo',n:'Take a long solo',d:'Depends on your playing',f:(v,s)=>s.sk.play>45?12:s.sk.play>25?4:-7},
 {id:'quiet',n:'Drop to a whisper',d:'Depends on your voice',f:(v,s)=>s.sk.voice>45?13:s.sk.voice>25?4:-6},
 {id:'dive',n:'Climb down into the crowd',d:'Best in big rooms, costs energy',f:(v,s)=>v.tier>=2?13:-3,e:-6},
 {id:'water',n:'Drink some water, retune',d:'Safe',f:()=>2,e:4},
];
