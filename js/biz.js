// Opening Act: streaming services, screen deals, brands, merch and award season. No page code in here.
// ---------- streaming services (all invented) ----------
const SERVICES={
 wave:{n:'Wavepool',c:'#2340d9',c2:'#8fa6ff',share:.5,pay:.0032,d:'The big one. Everybody has it, nobody is paid much.',t:'Loves an instant hook',f:x=>(x.hook||50)/100,lists:['Fresh Tide','Songs for the Bus','Big Friday']},
 orch:{n:'Orchard',c:'#d8402b',c2:'#ffb59a',share:.22,pay:.0062,d:'Comes with the phone. Tidy, tasteful, pays better.',t:'Loves a great recording',f:x=>x.q/100,lists:['Ripe','The Long Weekend','Studio Quality']},
 loop:{n:'Loopa',c:'#e0476a',c2:'#ffd36b',share:.15,pay:.0012,d:'Fifteen seconds at a time. Pays in fame, not in money.',t:'Loves anything fast',f:x=>clamp((x.bpm-70)/80,0,1),lists:['Everyone Is Doing It','Dance in the Kitchen','Wait For It'],bz:1},
 night:{n:'Nightjar',c:'#1c1846',c2:'#e3b04b',share:.07,pay:.009,d:'Hi-fi people with very good headphones.',t:'Loves soul, jazz and folk',f:x=>['jazz','soul','folk'].includes(x.genre)?.95:.35,lists:['Low Light','After Two','Vinyl Hearts']},
 crate:{n:'Crate',c:'#2f7f86',c2:'#f6e3c8',share:.06,pay:.016,d:'Small, stubborn, owned by its artists.',t:'Loves real songwriting',f:x=>x.craft/100,lists:['Staff Picks','Handmade','Small Labels Only']},
};
const SRV=Object.keys(SERVICES);
const PLSIZE=[.06,.13,.26];
function bizInit(s){
  s.srv=s.srv||{off:{},foll:Object.fromEntries(SRV.map(k=>[k,Math.round(fans(s)*SERVICES[k].share*.3)])),total:Object.fromEntries(SRV.map(k=>[k,0])),earn:Object.fromEntries(SRV.map(k=>[k,0])),ask:{},wait:[]};
  s.deals=s.deals||{off:[],act:[],brand:[],air:[],done:[],press:0};s.merch=s.merch||[];s.aw=s.aw||{nom:null,cab:[],ran:{}};
  if(s.stats.awards&&!s.aw.cab.length)for(let i=0;i<s.stats.awards;i++)s.aw.cab.push({show:'reel',n:'Golden Reel',by:'',y:Math.max(1,year(s)-1)});
}
const exclOf=(s,x)=>x.excl&&x.excl.until>s.week?x.excl.id:null;
// how one song's plays fall across the services: returns the share kept and the split
function split(s,x){
  const ex=exclOf(s,x),w={};let W=0,all=0;
  for(const k of SRV){const v=SERVICES[k].share*(.45+1.1*SERVICES[k].f(x));all+=v;if(ex?k!==ex:s.srv.off[k])continue;const pl=(x.pl||[]).filter(p=>p.s===k).reduce((a,p)=>a+p.m,0);w[k]=v*(1+pl/SERVICES[k].share*.5)*(ex?1.7:1);W+=w[k]}
  // people without your service mostly shrug, some follow you there
  const keep=ex?Math.min(1,.3+W/all*.75):Math.min(1.25,W/all*.8+.2*(W?1:0));return{keep,w,W};
}
function serviceWeek(s,x,n){const k=split(s,x);n*=k.keep;let pay=0;x.by=x.by||{};for(const i in k.w){const v=n*k.w[i]/k.W,m=v*SERVICES[i].pay*(x.feat?.split?.5:1);x.by[i]=(x.by[i]||0)+v;s.srv.total[i]+=v;s.srv.earn[i]+=m;pay+=m;s.srv.foll[i]+=v*.012*(1-Math.min(.95,s.srv.foll[i]/(fans(s)*1.2+20)))}return{n,pay}}
const exclPay=(s,k,q=60)=>(s.srv.nextx||0)>s.week?0:Math.round(clamp((fans(s)-800)/2000,0,1)*(fans(s)**.86*SERVICES[k].share**.35*.8*(q/60))/50)*50;
const listChance=(s,x,k,i)=>clamp(.1+SERVICES[k].f(x)*.42+(x.q-50)/160+s.rep/260+Math.min(.16,s.srv.foll[k]/4e5)+(s.manager?.05:0)-[0,.2,.42][i],.02,.93);
function pitchList(s,k,i,id){const x=s.songs.find(y=>y.id===id);s.srv.ask[k]=s.week+3;s.srv.wait.push({s:k,i,id,p:listChance(s,x,k,i)});s.energy=clamp(s.energy-1)}
function srvWeek(s,R){
  s.songs.forEach(x=>{if(x.pl){x.pl.forEach(p=>p.left--);x.pl=x.pl.filter(p=>p.left>0)}if(x.excl&&x.excl.until===s.week+1){x.heat=Math.min(1.4,(x.heat||0)+.3);R.news.push(`“${x.title}” is now on every service.`)}});
  for(const w of s.srv.wait){const x=s.songs.find(y=>y.id===w.id),V=SERVICES[w.s];if(!x)continue;if(rnd()<w.p){(x.pl=x.pl||[]).push({s:w.s,i:w.i,left:5+w.i*2,m:PLSIZE[w.i]});R.news.push(`${V.n} added “${x.title}” to ${V.lists[w.i]}.`);if(w.i===2)news(s,`${V.n} puts ${s.name} on ${V.lists[2]}`,`“${x.title}”, near the top.`,'me',1);note(s,`“${x.title}” went on ${V.lists[w.i]}.`)}else R.news.push(`${V.n} passed on “${x.title}” for ${V.lists[w.i]}.`)}
  s.srv.wait=[];
}
const VERS=[{id:'ac',n:'Acoustic version',d:'You, one instrument, one take.',p:0,e:-8,seg:{core:5,pure:7},h:.22},{id:'rmx',n:'Club remix',d:'Somebody makes it twice as long.',p:900,e:-2,seg:{party:9,pure:-3},h:.34},{id:'fast',n:'Sped-up version',d:'You sound like a helpful squirrel.',p:0,e:-1,seg:{radio:6,pure:-6},h:.28},{id:'orc',n:'With an orchestra',d:'Forty people in black, one of them asleep.',p:14000,e:-10,seg:{pure:9,core:6},h:.42}];
function makeVersion(s,x,v){(x.vers=x.vers||[]).push(v.id);s.money-=v.p;s.energy=clamp(s.energy+v.e);x.heat=Math.min(1.5,(x.heat||0)+v.h*(x.q/65));feels(s,v.seg);note(s,`Put out “${x.title}”, ${v.n.toLowerCase()}.`)}

// ---------- film, television, games, adverts ----------
const DW={a:['Salt','Paper','Midnight','Glass','Yellow','Second','Borrowed','Quiet','Electric','Last','Winter','Lucky'],b:['Harbour','Detective','Summer','Kingdom','Letters','Sisters','Orchard','Engine','Parade','Witness','Tide','Hotel']};
const DKIND={
 student:{n:'Student film',ic:'film',by:['a film student named Priti','a film student named Oskar'],m:.12,h:.1,b:3,max:1500,t:()=>`${pick(DW.a)} ${pick(DW.b)}`,d:'Eleven minutes long. There is a dream sequence.'},
 film:{n:'Feature film',ic:'film',by:['Halfmoon Pictures','Ninth Street Films','Big Coat Productions'],m:1.1,h:.5,b:12,min:1200,t:()=>`The ${pick(DW.a)} ${pick(DW.b)}`,d:'It plays over the scene everybody will talk about.'},
 tv:{n:'TV drama',ic:'tv',by:['Channel Bay','Lantern Television','Plum+'],m:.55,h:.42,b:8,min:300,t:()=>`${pick(DW.a)} ${pick(DW.b)}`,d:'End of episode four. Someone is driving away.'},
 game:{n:'Video game',ic:'game',by:['Tiny Dragon Games','Pocket Moon','Overtime Studio'],m:.7,h:.38,b:7,min:700,t:()=>`${pick(DW.b)} ${pick(['Racer','Quest','Legends','2','Tactics'])}`,d:'It loops on the menu screen. For ever, in some houses.'},
 ad:{n:'Advert',ic:'ad',by:['Puddle Shoes','Crumb Biscuits','Bay Insurance','Fjord Sofas'],m:1.7,h:.34,b:9,min:500,seg:{pure:-7,radio:5},t:()=>pick(['The spring campaign','The one with the dog','The Christmas advert','Thirty seconds, everywhere']),d:'Good money. Purists will have views.'},
 sport:{n:'Sports broadcast',ic:'tv',by:['Bay Athletic','Northlight Winter Games'],m:.9,h:.36,b:8,min:5000,seg:{party:5},t:()=>pick(['The season opener','Goal of the month','The closing credits']),d:'Slow motion, mud, your chorus.'},
};
const BMOOD=[['sad',x=>x.mode==='minor'||['loss','night'].includes(x.theme),'something with an ache in it'],['up',x=>x.mode==='major'||x.mode==='mixolydian','something bright'],['love',x=>['love','loss'].includes(x.theme),'something about love'],['home',x=>['leaving','friends','sea'].includes(x.theme),'something about home'],['edge',x=>['revenge','night','money'].includes(x.theme)||x.mode==='dorian','something with teeth']];
const BTEMPO=[['slow',x=>x.bpm<100,'under 100 bpm'],['mid',x=>x.bpm>=92&&x.bpm<=126,'around 110 bpm'],['fast',x=>x.bpm>=118,'over 118 bpm']];
const mkBrief=()=>({g:pick(Object.keys(GENRES)),t:pick(BTEMPO)[0],m:pick(BMOOD)[0]});
const briefText=b=>`${GENRES[b.g].n} if possible, ${BTEMPO.find(x=>x[0]===b.t)[2]}, ${BMOOD.find(x=>x[0]===b.m)[2]}.`;
const briefFit=(b,x)=>(x.genre===b.g?34:0)+(BTEMPO.find(y=>y[0]===b.t)[1](x)?33:0)+(BMOOD.find(y=>y[0]===b.m)[1](x)?33:0);
const syncBase=s=>80+fans(s)**.7*5.5;
const BRANDS=[
 {id:'shoe',n:'Puddle Shoes',d:'You wear them. That is the job.',k:.5,seg:{radio:.5,pure:-.4},e:1,ic:'shoe'},{id:'soda',n:'Fizz Lemon',d:'Hold the can. Smile. Hold it higher.',k:.8,seg:{radio:.6,pure:-1},e:2,ic:'can'},{id:'gtr',n:'Ostler Guitars',d:'A signature model, with your name on the headstock.',k:.4,seg:{pure:.7},e:1,ic:'gtr'},
 {id:'phone',n:'Pebble Phones',d:'Every photo you post says where it was taken.',k:.9,seg:{pure:-.7},e:1,ic:'phone'},{id:'scent',n:'Eau de Encore',d:'It smells of cedar, amber and dry ice.',k:1.1,seg:{core:-.3,radio:.7,pure:-1},e:2,ic:'can',min:40000},{id:'bet',n:'LuckyGull Casino',d:'The most money you have ever been offered. Your aunt will ring.',k:2.6,seg:{core:-1.4,pure:-1.8,radio:-.5},e:1,rep:-.5,ic:'can',min:8000},{id:'oat',n:'Oat Something',d:'You used to pour it. Now you are on the carton.',k:.45,seg:{core:.6},e:1,ic:'can'}];
const SCREEN=[
 {id:'chat',n:'Chat show',who:'Late with Dolores Quill',d:'Six minutes on a sofa and a song at the end.',min:800,k:.12,fx:{energy:-14,buzz:13,rep:2},gain:.02,seg:{radio:6}},
 {id:'cameo',n:'A part in a film',who:'Halfmoon Pictures',d:'Two lines. You play a musician. They say you were almost convincing.',min:6000,k:.9,fx:{energy:-22,buzz:10,mood:5},gain:.02,seg:{radio:5,pure:-2}},
 {id:'toon',n:'Voice a cartoon',who:'Plum+',d:'You are a nervous otter for three days.',min:2500,k:.5,fx:{energy:-10,mood:9,buzz:5},gain:.012,seg:{core:4,radio:4}},
 {id:'doc',n:'A documentary about you',who:'Lantern Television',d:'They film everything, including the argument about the van.',min:30000,k:.8,fx:{energy:-26,buzz:20,rep:4},gain:.05,seg:{core:9,pure:5}},
 {id:'life',n:'The film of your life',who:'Ninth Street Films',d:'Somebody much better looking plays you.',min:400000,k:3.5,fx:{energy:-18,buzz:30,rep:5,mood:10},gain:.06,seg:{core:8,radio:8}},
 {id:'local',n:'Bay Tonight',who:'Channel Bay',d:'The local news, between a lost dog and the weather.',min:40,max:4000,k:.05,fx:{energy:-8,buzz:8},gain:.08,seg:{radio:4}}];
function mkOffer(s){
  const F=fans(s),r=rnd(),D=s.deals,dup=k=>D.off.some(o=>o.k===k);
  if(r<.5){const ks=Object.keys(DKIND).filter(k=>(DKIND[k].min||0)<=F&&!(DKIND[k].max<F)&&!dup(k));if(!ks.length)return null;const k=pick(ks),K=DKIND[k];return{id:uid(),ty:'sync',k,t:K.t(),by:pick(K.by),brief:mkBrief(),fee:Math.max(40,Math.round(syncBase(s)*K.m*rnd(.8,1.25)/10)*10),until:s.week+3}}
  if(r<.66&&F>900){const k=pick(['film','tv','game'].filter(k=>DKIND[k].min<=F));if(!k||D.act.length>1)return null;const K=DKIND[k];return{id:uid(),ty:'comm',k,t:K.t(),by:pick(K.by),brief:mkBrief(),need:Math.round(clamp(38+Math.log10(F)*7+rnd(-4,4),45,84)),fee:Math.round(syncBase(s)*K.m*2.3*rnd(.9,1.2)/10)*10,weeks:10,until:s.week+3}}
  if(r<.83&&F>1500){const L=BRANDS.filter(b=>(b.min||0)<=F&&!dup(b.id)&&!D.brand.some(x=>x.id===b.id));if(!L.length)return null;const b=pick(L);return{id:uid(),ty:'brand',k:b.id,t:b.n,by:b.n,fee:Math.round(syncBase(s)*b.k*.13*rnd(.85,1.2)/5)*5,weeks:26,until:s.week+3}}
  const L=SCREEN.filter(b=>b.min<=F&&!(b.max<F)&&!dup(b.id)&&!(D.done.some(x=>x.k===b.id&&s.week-x.w<(b.id==='life'?999:40))));if(!L.length)return null;const b=pick(L);return{id:uid(),ty:'screen',k:b.id,t:b.n,by:b.who,fee:Math.round(syncBase(s)*b.k/10)*10,until:s.week+2};
}
const syncFee=(o,x)=>Math.round(o.fee*(.55+briefFit(o.brief,x)/100*.45+(x.q-60)/250)/10)*10;
const drop=(s,o)=>s.deals.off=s.deals.off.filter(x=>x!==o);
function earn(s,n,v){s.money+=v;s.stats.earned+=v;led(s,n,v)}
function takeSync(s,o,x){const K=DKIND[o.k],f=syncFee(o,x);earn(s,'Screen and adverts',f);drop(s,o);if(K.seg)feels(s,K.seg);x.sync=(x.sync||0)+1;s.deals.air.push({w:s.week+2+Math.floor(rnd(4)),k:o.k,t:o.t,id:x.id});s.deals.done.unshift({w:s.week,k:o.k,ty:'sync',t:o.t,by:o.by,song:x.title,fee:f});note(s,`“${x.title}” will be in ${o.t} (${K.n.toLowerCase()}).`,'big');return f}
function takeComm(s,o){const a=Math.round(o.fee*.3);earn(s,'Screen and adverts',a);drop(s,o);s.deals.act.push({id:o.id,k:o.k,t:o.t,by:o.by,brief:o.brief,need:o.need,left:o.fee-a,paid:a,due:s.week+o.weeks});note(s,`Agreed to write the theme for ${o.t}.`,'big')}
const commReady=(s,c)=>s.songs.filter(x=>x.status==='recorded'&&briefFit(c.brief,x)>=66&&x.craft>=c.need&&!x.film);
function deliver(s,c,x){earn(s,'Screen and adverts',c.left);s.deals.act=s.deals.act.filter(y=>y!==c);x.film={t:c.t,k:c.k,y:year(s)};x.craft=Math.min(98,x.craft+1);s.deals.air.push({w:s.week+4+Math.floor(rnd(4)),k:c.k,t:c.t,id:x.id,big:1});s.deals.done.unshift({w:s.week,k:c.k,ty:'comm',t:c.t,by:c.by,song:x.title,fee:c.left+c.paid});addRep(s,3);s.contacts+=3;note(s,`Delivered “${x.title}”, the theme from ${c.t}.`,'big')}
function takeBrand(s,o){const b=BRANDS.find(x=>x.id===o.k);drop(s,o);s.deals.brand.push({id:b.id,n:b.n,pay:o.fee,left:o.weeks});s.deals.done.unshift({w:s.week,k:o.k,ty:'brand',t:b.n,by:b.n,fee:o.fee*o.weeks});if(b.rep)addRep(s,-4);news(s,`${s.name} is the new face of ${b.n}`,b.d,'me',1);note(s,`Signed with ${b.n} for ${o.weeks} weeks.`,'big')}
function takeScreen(s,o){const b=SCREEN.find(x=>x.id===o.k),f=Math.max(3,fans(s)*b.gain*.45);drop(s,o);earn(s,'Screen and adverts',o.fee);apply(s,b.fx);feels(s,b.seg);CITIES.forEach(c=>gainFans(s,c.id,f*.1));s.world+=f*.3*word(s);s.deals.done.unshift({w:s.week,k:o.k,ty:'screen',t:b.n,by:b.who,fee:o.fee});news(s,`${s.name}: ${b.n.toLowerCase()}`,b.d,'me',1);note(s,`${b.n}: ${b.who}.`,'big');return b}
function haggleDeal(s,o){o.hag=true;if(rnd()<.32+s.sk.biz/140+(s.manager?.15:0)){o.fee=Math.round(o.fee*1.28/5)*5;train(s,'biz',1.5);return'They sigh and write a bigger number.'}if(rnd()<.28){drop(s,o);return'They hang up. Somebody else got it.'}return'They will not move. The offer stands.'}
function dealWeek(s,R){const D=s.deals;
  D.off=D.off.filter(o=>o.until>s.week);
  if(D.off.length<5&&rnd()<.05+Math.log10(fans(s)+10)*.045+s.rep/900+(s.manager?.05:0)){const o=mkOffer(s);if(o){D.off.push(o);R.news.push(`${o.by}: an offer is waiting on your Deals page.`)}}
  for(const b of D.brand){const B=BRANDS.find(x=>x.id===b.id);earn(s,'Brands',b.pay);R.income.push([b.n,b.pay]);feels(s,B.seg);s.energy=clamp(s.energy-B.e);if(B.rep)s.rep=clamp(s.rep+B.rep);b.left--;if(!b.left)R.news.push(`Your deal with ${b.n} is over.`)}D.brand=D.brand.filter(b=>b.left>0);
  for(const a of D.air.filter(a=>a.w<=s.week)){const K=DKIND[a.k],x=s.songs.find(y=>y.id===a.id),hit=rnd()<(a.big?.6:.45),m=(hit?1.5:.6)*(a.big?1.5:1);if(!x)continue;if(x.status==='released')x.heat=Math.min(1.9,(x.heat||0)+K.h*m*.6);s.buzz=clamp(s.buzz+K.b*m*(1-s.buzz/140));if(x.film)x.film.hit=hit;const f=fans(s)*.007*m+6*m;CITIES.forEach(c=>gainFans(s,c.id,f*.09));s.world+=f*.4*word(s);R.news.push(hit?`${a.t} is a hit, and “${x.title}” is in it.`:`${a.t} is out, with “${x.title}” in it. A quiet start.`);news(s,hit?`${a.t}: everybody is talking about that song`:`${a.t} arrives quietly`,`“${x.title}” by ${s.name}.`,'me',1)}D.air=D.air.filter(a=>a.w>s.week);
  for(const c of D.act.filter(c=>c.due<=s.week)){s.money-=c.paid;led(s,'Screen and adverts',-c.paid);addRep(s,-4);s.mood=clamp(s.mood-6);R.news.push(`You missed the deadline for ${c.t} and paid back ${money(c.paid)}.`);note(s,`Missed the deadline for ${c.t}.`,'bad')}D.act=D.act.filter(c=>c.due>s.week);
}
// ---------- interviews: three questions, no right answers ----------
const PRESSQ=[
 {q:'Who is the last song really about?',a:[['The truth, with a name',{seg:{core:7,radio:3},buzz:8,mood:-3},'It is the headline by lunchtime. They ring you. It is a long call.'],['“A lighthouse.”',{seg:{core:4,pure:2},buzz:3},'Fans are already drawing maps of lighthouses.'],['Everyone who has ever hurt you, alphabetically',{seg:{party:5},buzz:5,rep:-1},'It takes nine minutes. They print all of it.']]},
 {q:'Do you write your own songs?',a:[['Every word',{seg:{pure:7,core:3}},'Purists nod so hard it shows up on instruments.'],['With the band',{seg:{core:4},loyal:6},'Your drummer cuts the page out and frames it.'],['The cat does',{seg:{party:4,radio:3},buzz:4},'The cat gains nine thousand followers.']]},
 {q:'Are you selling out?',a:[['“I hope so. Friday is not sold out yet.”',{seg:{party:6,radio:4,pure:-2},buzz:5},'They laugh. The tickets go.'],['“Never.”',{seg:{pure:6,radio:-2},rep:1},'You will be reminded of this.'],['“Rent is $460 a week.”',{seg:{core:6,pure:2},rep:1},'The most shared sentence you have ever said.']]},
 {q:'What are you afraid of?',a:[['Being forgotten',{seg:{core:8},insp:6,mood:-2},'The room goes quiet. It is the best bit.'],['Geese',{seg:{party:5,radio:3},mood:4},'A goose charity gets in touch.'],['This question',{buzz:3,seg:{pure:2}},'The journalist writes “guarded” four times.']]},
 {q:'Who is overrated?',a:[['Name a name',{buzz:14,rep:-3,seg:{party:4,radio:-3}},'It is a loud week.'],['Me',{seg:{core:5,pure:4},mood:-1},'Disarming. They like you more for it.'],['“I only listen to the sea.”',{seg:{pure:4,party:-2}},'Unbearable, says one reader. Correct, says another.']]},
 {q:'What did you have before all this?',a:[['Nothing, and it was loud',{seg:{core:6,pure:4},rep:1},'You talk about the bedroom and the bus.'],['The café',{seg:{core:5,radio:3},buzz:2},'The Copper Kettle puts up a small plaque.'],['A plan B, which I still have',{seg:{pure:-2,radio:2},mood:3},'Your family feels seen.']]},
 {q:'What should people do with your music?',a:[['Dance until the floor complains',{seg:{party:8}},'They do. It does.'],['Listen alone, once, in the dark',{seg:{pure:7,party:-2},insp:4},'Four hundred people send you photos of the dark.'],['Put it on while doing the dishes',{seg:{radio:7}},'Radio likes this very much.']]},
 {q:'Will you ever stop?',a:[['“When it stops being fun.”',{seg:{core:5},mood:4},'You mean it, and it shows.'],['“When they turn the power off.”',{seg:{party:5,pure:3},buzz:3},'It becomes a T-shirt.'],['Long silence',{seg:{core:3},buzz:6,insp:5},'They describe the silence for two paragraphs.']]},
 {q:'If you could write for anyone?',a:[['My younger self',{seg:{core:7},ideas:1},'You go home and actually do it.'],['Someone enormous',{contacts:3,buzz:4},'Someone enormous reads it.'],['The person at the bus stop',{seg:{pure:5,radio:3},ideas:1},'There is always a person at the bus stop.']]},
];
function answerPress(s,a){const f={...a[1]},seg=f.seg;delete f.seg;apply(s,f);if(seg)feels(s,seg);return a[2]}

// ---------- merch ----------
const MITEMS={tee:{n:'T-shirt',cost:6,price:[16,24,38],k:1,set:120},hood:{n:'Hoodie',cost:19,price:[38,55,85],k:.42,set:300},tote:{n:'Tote bag',cost:3,price:[8,14,22],k:.55,set:60},poster:{n:'Poster',cost:1.5,price:[6,12,20],k:.6,set:40},mug:{n:'Mug',cost:4,price:[9,15,24],k:.4,set:80},scarf:{n:'Scarf',cost:8,price:[18,28,45],k:.35,set:220,winter:1}};
const MART=['Your name','A record cover','Your face','Big eye','Lightning','A slogan'];
const MNAMES=['Cheap','Fair','Pricey'];
function merchWeek(s,R){let tot=0;for(const m of s.merch){if(m.off)continue;const I=MITEMS[m.k],age=s.week-m.w,n=Math.round(fans(s)*s.seg.core.p*.02*I.k*(s.seg.core.m/60)*[1.5,1,.5][m.p]*(m.fit||1)*(I.winter?season(s)==='winter'?2:.3:1)*Math.max(.14,.93**age*1.6)*rnd(.8,1.2)+rnd(.3));if(n<1)continue;const v=n*(I.price[m.p]-I.cost);m.sold+=n;m.made+=v;tot+=v;if(m.p===2&&rnd()<.15)feel(s,'core',-1)}if(tot>=1){earn(s,'Merch',tot);R.income.push(['Merch, online',tot])}}
function addMerch(s,m){s.money-=MITEMS[m.k].set;led(s,'Merch',-MITEMS[m.k].set);const f=[1,1.05,1.05,1,1,1.1][m.art]*(m.c===m.c2?.6:1)*(m.art===5&&!(m.txt||'').trim()?.5:1);s.merch.unshift({...m,id:uid(),w:s.week,sold:0,made:0,fit:f});note(s,`New in the shop: ${MITEMS[m.k].n.toLowerCase()}.`);s.buzz=clamp(s.buzz+1.5)}

// ---------- award season ----------
const lastYear=s=>s.rel.filter(r=>s.week-r.week<52);
const LF=s=>Math.log10(fans(s)+10);
const bestSong=(s,f)=>{const L=lastYear(s).flatMap(r=>r.songs).map(i=>s.songs.find(x=>x.id===i)).filter(Boolean).filter(x=>s.week-(s.rel.find(r=>r.id===x.rel)?.week??-99)<52);return L.sort((a,b)=>f(b)-f(a))[0]};
const bestRel=(s,ok)=>lastYear(s).filter(ok).sort((a,b)=>b.avg-a.avg)[0];
const SHOWS={
 bay:{n:'The Marlow Bay Music Prize',s:'Bay Prize',wk:20,max:30000,room:'pavilion',base:[34,62],prize:400,d:'A ceramic gull and a buffet. For acts who are not famous yet.',rep:3,cats:[
  ['Newcomer of the year',s=>s.week>104?0:[LF(s)*13+s.rep*.6+(s.rel.length?14:0),'your first steps']],['Best local song',s=>{const x=bestSong(s,x=>x.craft);return x?[x.craft*.85+LF(s)*3,x.title,x]:0}],['Best night out',s=>{const g=s.gigLog.filter(g=>s.week-g.w<52).sort((a,b)=>b.sat-a.sat)[0];return g?[g.sat*.8+Math.min(12,s.gigLog.length),'the night at '+(venueOf(g.v)?.n||'the club')]:0}]]},
 crit:{n:'The Critics\' Circle',s:'Critics\' Circle',wk:35,room:'meridian',base:[56,86],prize:0,d:'Eleven journalists and a very small glass of wine. They care about craft.',rep:7,cats:[
  ['Album of the year',s=>{const r=bestRel(s,r=>r.type==='Album');return r?[r.rev.reduce((a,b)=>a+b.v,0)/3*.92+LF(s)*1.6,r.title]:0}],['Songwriting prize',s=>{const x=bestSong(s,x=>x.craft);return x?[x.craft*.86+LF(s)*2,x.title,x]:0}],['Best small record',s=>{const r=bestRel(s,r=>r.type==='EP');return r?[r.rev.reduce((a,b)=>a+b.v,0)/3*.95+LF(s)*1.4,r.title]:0}],['Voice of the year',s=>s.rel.length?[s.sk.voice*.72+LF(s)*3.500,'the voice']:0]]},
 reel:{n:'The Golden Reel Awards',s:'Golden Reel',wk:52,room:'arena',base:[64,95],prize:0,d:'The big one. Television, sequins, a speech you have practised in the bath.',rep:6,cats:[
  ['Record of the year',s=>{const r=bestRel(s,r=>r.type==='Album'||r.type==='EP');return r?[r.avg*.74+LF(s)*5,r.title]:0}],['Song of the year',s=>{const x=bestSong(s,x=>(x.hook||50)*.5+x.q);return x?[x.q*.66+LF(s)*5.3+(x.peak<=10?8:x.peak<=40?4:0),x.title,x]:0}],['Best live act',s=>s.gigLog.filter(g=>s.week-g.w<52).length>7?[s.stats.best*.48+s.sk.stage*.26+LF(s)*3.800,'the live show']:0],['Best video',s=>{const r=bestRel(s,r=>r.video);return r?[(['One take in the kitchen','A proper director','A short film with a horse'].indexOf(r.video)*13+42)+LF(s)*4.500,r.title]:0}],['Best song for the screen',s=>{const x=s.songs.filter(x=>x.film&&s.week-(s.deals.done.find(d=>d.song===x.title)?.w??-99)<56).sort((a,b)=>b.craft-a.craft)[0];return x?[x.craft*.8+(x.film.hit?14:3)+LF(s)*1.5,x.title,x]:0}],['Breakthrough artist',s=>s.aw.cab.some(a=>a.show==='reel')?0:[LF(s)*13.500+s.rep*.24,'the year you had']],['Artist of the year',s=>fans(s)>30000?[LF(s)*11.500+s.rep*.26+(approval(s)-50)*.2,'everything']:0]]},
};
function mkNoms(s,id){const W=SHOWS[id],small=id==='bay';
  const pool=[...s.wd.art].filter(a=>small?a.fans<60000:a.fans>4000).sort((a,b)=>b.fans*b.heat-a.fans*a.heat),cats=W.cats.map(([n,f],i)=>{const r=f(s),me=r&&r[0]>W.base[0]+3,o=[...pool].sort(()=>rnd()-.5).slice(0,me?3:4).map(a=>({a:a.n,l:a.look,t:/artist|act|voice|newcomer|night/i.test(n)?'':pick(SONGWORDS[0])+' '+pick(SONGWORDS[1]),v:rnd(...W.base)}));if(me)o.push({a:s.name,me:1,t:r[1],v:r[0]});return{n,o:o.sort(()=>rnd()-.5)}});
  return{show:id,week:s.week-((s.week-1)%52+1)+W.wk,cats,camp:0,did:[]}}
const CAMP=[{id:'ads',n:'Posters outside the judges\' homes',d:'Subtle as a brass band.',p:s=>Math.round(300+fans(s)**.7*2),v:5},{id:'lunch',n:'The nominees\' lunch',d:'Small sandwiches, large smiles.',p:()=>0,e:-9,v:4},{id:'set',n:'A private show for the voters',d:'Forty people with folded arms. Win them over.',p:()=>0,e:-14,v:6,need:s=>s.sk.stage>=30},{id:'humble',n:'Say you do not care about awards',d:'Purists adore it. Judges read it too.',p:()=>0,v:-2,seg:{pure:6}}];
function campaign(s,id){const c=CAMP.find(x=>x.id===id),N=s.aw.nom;N.did.push(id);N.camp+=c.v;s.money-=c.p(s);if(c.e)s.energy=clamp(s.energy+c.e);if(c.seg)feels(s,c.seg)}
const myNoms=N=>N?N.cats.filter(c=>c.o.some(o=>o.me)):[];
function openEnvelope(s,N,c,extra=0){c.o.forEach(o=>o.f=o.v+rnd(-6,6)+(o.me?N.camp*.8+extra:0));c.w=c.o.indexOf([...c.o].sort((a,b)=>b.f-a.f)[0]);return c.o[c.w]}
function closeShow(s,N){const W=SHOWS[N.show],won=[];N.cats.forEach(c=>{if(c.w===undefined)openEnvelope(s,N,c);const w=c.o[c.w];if(w.me){won.push(c.n);s.aw.cab.unshift({show:N.show,n:c.n,by:w.t,y:year({week:N.week})})}});
  const n=won.length,h=N.cats[0].o[N.cats[0].w];if(n){if(N.show==='reel')s.stats.awards+=n;addRep(s,n*W.rep);s.buzz=clamp(s.buzz+n*(N.show==='reel'?14:6));s.mood=clamp(s.mood+12);if(W.prize){earn(s,'Prizes',W.prize*n)}lastYear(s).slice(0,3).forEach(r=>r.songs.forEach(i=>{const x=s.songs.find(y=>y.id===i);if(x)x.heat=Math.min(1.6,(x.heat||0)+(N.show==='reel'?.3:.12))}));note(s,`Won at ${W.n}: ${won.join(', ').toLowerCase()}.`,'big');news(s,`${s.name} wins at ${W.n}`,won.join('. ')+'.','me',1)}
  else{if(myNoms(N).length)note(s,`${W.n}: nominated, went home with a gift bag.`);news(s,`${h.a} wins at ${W.n}`,`${N.cats[0].n}${h.t?`, for “${h.t}”`:''}.`,'pair')}
  s.aw.ran[N.show]=year({week:N.week});s.aw.last=N;s.aw.nom=null;if(N.show==='reel')s.year={rel:[],best:0};return won}
// called as the week turns; the ceremony itself waits for you when you are nominated
function awardWeek(s,R){const N=s.aw.nom;
  if(N&&N.week<s.week){closeShow(s,N)}
  else if(N&&N.week===s.week){if(myNoms(N).length)R.show=N.show;else{closeShow(s,N);R.news.push(`${s.aw.last.cats[0].o[s.aw.last.cats[0].w].a} won at ${SHOWS[N.show].n}. You watched on the sofa.`)}}
  if(!s.aw.nom)for(const id in SHOWS){const W=SHOWS[id];if(W.wk-weekOf(s)===4&&!(W.max<fans(s))){s.aw.nom=mkNoms(s,id);const m=myNoms(s.aw.nom);if(m.length){R.news.unshift(`You are nominated for ${W.n}: ${m.map(c=>c.n.toLowerCase()).join(', ')}.`);note(s,`Nominated at ${W.n}: ${plur0b(m.length)}.`,'big');s.mood=clamp(s.mood+6);s.buzz=clamp(s.buzz+m.length*3);news(s,`${W.n}: ${s.name} is up for ${m.length}`,W.d,'me',1)}else news(s,`${W.n} announces its nominees`,W.d,'pair')}}
}
const plur0b=n=>n===1?'one category':n+' categories';
function bizWeek(s,R){srvWeek(s,R);dealWeek(s,R);merchWeek(s,R);awardWeek(s,R)}
