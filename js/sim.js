// Opening Act: the career simulation. No DOM in here, so it can be run headless.
let S=null;
const VERSION=1;
const uid=()=>Math.random().toString(36).slice(2,9);
const cityFans=(s,c)=>s.city[c]||0;
const fans=s=>Math.round(Object.values(s.city).reduce((a,b)=>a+b,0)+s.world);
const avgLoyal=s=>s.band.length?s.band.reduce((a,b)=>a+b.loyal,0)/s.band.length:60;
const has=(s,id)=>s.gear.includes(id);
const money=n=>(n<0?'-':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US');
const plur0=n=>n===1?"One more song":n+" more songs";
const cash=n=>Math.abs(n)>=1e6?(n<0?'-':'')+'$'+big(Math.abs(n)):money(n);
const big=n=>n>=1e6?(n/1e6).toFixed(n>=1e7?1:2)+'M':n>=1e4?(n/1e3).toFixed(n>=1e5?0:1)+'k':Math.round(n).toLocaleString('en-US');
const cityOf=id=>CITIES.find(c=>c.id===id),venueOf=id=>VENUES.find(v=>v.id===id)||FESTS.find(v=>v.id===id);
const year=s=>Math.floor((s.week-1)/52)+1,weekOf=s=>(s.week-1)%52+1;
const season=s=>['winter','spring','summer','autumn'][Math.floor(((weekOf(s)+3)%52)/13)];
const note=(s,t,k='')=>{s.log.unshift({w:s.week,t,k});if(s.log.length>90)s.log.length=90};
const songTitle=(theme,s=S)=>{let t;for(let i=0;i<14;i++){t=newTitle(theme);if(!s?.songs.some(x=>x.title===t))break}return t};
const newTitle=theme=>{const w=pick(THEMES[theme].w);return Math.random()<.55?w:pick([`${w} Song`,`${pick(SONGWORDS[0])} ${w}`,`No More ${w}`,`${w}, Again`,`All the ${w}`,`Dear ${w}`])};

function draftSong(s,genre=s.genre){
  const G=GENRES[genre],theme=pick(Object.keys(THEMES)),prog=pick(G.progs.concat(PROGS.map(p=>p.id).slice(0,3)));
  return{ver:genPart(genre,prog,'ver'),bri:genPart(genre,prog,'bri'),form:[...FORM1],id:uid(),title:songTitle(theme,s),genre,theme,inst:s.inst,key:Math.floor(rnd(12)),mode:pick(G.modes),bpm:Math.round(rnd(G.bpm[0],G.bpm[1])),prog,groove:Math.floor(rnd(3)),mel:genMelody(genre,prog),seed:Math.floor(rnd(1e6)),status:'draft',craft:0,q:0,plays:0};
}
// what you hear on paper is most of it; writing skill and inspiration do the rest
function craftOf(s,song,others=s.songs.filter(x=>x.id!==song.id)){const a=analyse(song,others);return{...a,total:clamp((perk(s,'pitch')?4:0)+a.craft*.5+s.sk.write*.46+s.insp*.06-3)}}

function newCareer(o){
  const s={v:VERSION,name:o.name,inst:o.inst,genre:o.genre,look:o.look,seed:Math.floor(rnd(1e6)),week:1,money:140,energy:88,mood:66,health:86,insp:55,ideas:2,contacts:0,buzz:0,rep:0,tight:10,world:0,
    city:Object.fromEntries(CITIES.map(c=>[c.id,0])),sk:{play:10,voice:10,write:11,prod:4,stage:4,biz:2},songs:[],rel:[],gigs:[],band:[],cands:[],gear:[],home:0,label:null,offers:[],manager:false,
    trend:Object.fromEntries(Object.keys(GENRES).map(g=>[g,rnd(.85,1.15)])),chart:[],plan:['write','job','practise','rehearse','promote','busk','rest'],day:0,log:[],hist:[],goals:[],pitched:[],lastJob:1,debt:0,
    stats:{gigs:0,best:0,streams:0,peak:999,awards:0,tour:0,arena:false,earned:0},year:{rel:[],best:0},opts:{level:'easy',vol:80}};
  if(o.back==='conserv'){s.sk.play+=14;s.sk.voice+=5;s.money=60}
  if(o.back==='bedroom'){s.sk.prod+=16;s.gear.push('laptop');s.money=70}
  if(o.back==='street'){s.sk.stage+=14;s.city.marlow+=6;s.contacts+=2}
  if(o.back==='poet'){s.sk.write+=14;s.ideas+=2;s.insp=75}
  s.perks=o.perks||[];s.stageLook=o.stageLook||null;migrate(s);for(let i=0;i<44;i++)s.chart.push(rivalSong(s,true));
  const d=draftSong(s);d.starter=true;d.status='written';d.craft=craftOf(s,d).total;d.rec=0;d.q=d.craft*.7;s.songs.push(d);
  s.cands=[candidate(s),candidate(s),candidate(s)];
  note(s,`You are ${o.name}. Nobody has heard of you. You have one song, a bedroom in Marlow Bay and ${money(s.money)}.`,'big');
  return s;
}
function rivalSong(s,old,by){const A=by||pick([...s.wd.art].sort((a,b)=>b.fans*b.heat-a.fans*a.heat).slice(0,14)),g=A.g;return{id:uid(),a:A.n,t:pick(SONGWORDS[0])+' '+pick(SONGWORDS[1]),g,peak:10**rnd(4.6,6.5),age:old?Math.floor(rnd(14)):0,rise:rnd(1,5),fall:rnd(.86,.96)}}
const rivalStreams=(s,r)=>r.peak*(r.age<r.rise?(r.age+1)/(r.rise+1):r.fall**(r.age-r.rise))*s.trend[r.g];
function candidate(s){const role=pick(Object.keys(ROLES)),lvl=clamp(rnd(18,42)+Math.log10(fans(s)+10)*9+s.contacts*.12,15,97),tr=pick(Object.keys(TRAITS));return{id:uid(),name:pick(FIRST)+' '+pick(LAST),role,skill:Math.round(lvl),trait:tr,fee:Math.round((lvl*lvl/42+8)*(tr==='late'?.6:1)*(1+Math.log10(fans(s)+10)*.16)),loyal:Math.round(rnd(52,72)),look:randLook()}}
const boost=(s,k)=>{let m=1+(HOMES[s.home].skill||0);if(k==='play'&&has(s,'strings'))m+=.2;if(k==='voice'&&has(s,'mic'))m+=.2;if(k==='prod'&&has(s,'monitors'))m+=.25;if(k==='voice'&&perk(s,'lungs'))m+=.25;return m};
function train(s,k,amt){const g=amt*boost(s,k)*.8*(1.1-s.sk[k]/100)**1.35*(s.energy<20?.5:1)*(s.mood<25?.7:1);s.sk[k]=clamp(s.sk[k]+Math.max(.03,g));return g}
// nobody passes on the name of a nobody: word of mouth only gets going once there are people to do it
const word=s=>{const f=fans(s);return f>=4000?1:.3+.7*Math.sqrt(f/4000)};
const RANKS=[[0,'Nobody'],[10,'Somebody\'s friend'],[60,'Open mic regular'],[250,'Local name'],[1000,'Support act'],[5000,'One to watch'],[25000,'Headliner'],[100000,'Known everywhere'],[400000,'Star'],[1000000,'Superstar'],[4000000,'Legend']];
const rankN=s=>{const f=fans(s);let i=0;RANKS.forEach((r,k)=>{if(f>=r[0])i=k});return i},rankOf=s=>RANKS[rankN(s)][1];
function gainFans(s,c,n){if(n>0)n*=word(s);const C=cityOf(c),cap=C.size*.62;s.city[c]=Math.max(0,s.city[c]+n*(1-s.city[c]/cap))}
const addRep=(s,v)=>s.rep=clamp(s.rep+(v>0?v*(1-s.rep/104)**1.5:v));
function apply(s,fx){
  for(const k in fx){const v=fx[k];
    if(k==='money'){s.money+=v;if(v>0)s.stats.earned+=v}
    else if(k==='fans'){const f=fans(s)*v/100+v;gainFans(s,'marlow',f*.4);CITIES.slice(1).forEach(c=>gainFans(s,c.id,f*.1))}
    else if(k==='loyal')s.band.forEach(b=>b.loyal=clamp(b.loyal+v));
    else if(k==='ideas'||k==='contacts')s[k]=Math.max(0,s[k]+v);
    else if(k in s.sk)s.sk[k]=clamp(s.sk[k]+v);
    else if(k==='rep'&&v>0)addRep(s,v);
    else s[k]=clamp(s[k]+v)}
}
function fxText(fx){fx=Object.fromEntries(Object.entries(fx).filter(([k,v])=>v));const N={money:'cash',mood:'mood',energy:'energy',health:'health',buzz:'buzz',rep:'reputation',insp:'inspiration',ideas:'ideas',contacts:'contacts',fans:'fans',tight:'tightness',loyal:'loyalty'};
  return Object.entries(fx).map(([k,v])=>k==='money'?(v>0?'+':'')+money(v):`${v>0?'+':'−'}${Math.abs(v)}${k==='fans'?'%':''} ${N[k]||SKILLS[k].toLowerCase()}`)}

// ---------- one day ----------
const gigOn=(s,w,d)=>s.gigs.find(g=>g.week===w&&g.day===d&&!g.done);
function runDay(s,d){
  let id=s.plan[d]||'rest';const forced=s.energy<8&&id!=='rest';if(forced)id='rest';
  const A=ACTS[id],up=[];let t='';
  let e=A.e;if(id==='rest')e+=(has(s,'chair')?8:0)+HOMES[s.home].rest;else{if(s.health<40)e*=1.25;if(perk(s,'owl'))e*=.9}
  s.energy=clamp(s.energy+e+3);s.mood=clamp(s.mood+A.m+(has(s,'cat')?1:0)-(s.energy<15?4:0)-Math.max(0,s.mood-62)*.09);
  if(s.energy<12)s.health=clamp(s.health-4);else if(id==='rest'||id==='train')s.health=clamp(s.health+(id==='train'?4:1.6));
  if(id==='practise'){train(s,'play',1.35);t=pick(['The hard bit is slightly less hard.','Two hours on one bar. Worth it.','Your fingers know something new.'])}
  if(id==='sing'){train(s,'voice',1.35);s.health=clamp(s.health+.4);t=pick(['You find two notes you did not own yesterday.','Breathing, it turns out, is a skill.','The high part no longer frightens you.'])}
  if(id==='write'){train(s,'write',1.1);const n=rnd()<.25+s.insp/160+(has(s,'synth')?.18:0)?2:1;s.ideas+=n;s.insp=clamp(s.insp-5);up.push(`+${n} idea${n>1?'s':''}`);t=pick(['A line arrives in the bath.','Three pages, one good sentence.','You hum something into your phone at the bus stop.'])}
  if(id==='produce'){train(s,'prod',1.45);t=pick(['The snare is finally in the right place.','You learn what a compressor does. Again.','Less reverb. Then more. Then less.'])}
  if(id==='rehearse'){train(s,'stage',.85);train(s,'play',.3);const n=s.band.length?rnd(5,9):4;s.tight=clamp(s.tight+n);s.band.forEach(b=>{b.loyal=clamp(b.loyal+(b.trait==='perfect'?-.5:.7));if(b.trait==='writer'&&rnd()<.4){s.ideas++;up.push('+1 idea')}});t=s.band.length?pick(['The ending lands together, for once.',`${pick(s.band).name.split(' ')[0]} suggests a slower intro. It works.`,'You run it six times. The sixth is good.']):'You rehearse to the wardrobe. It is a tough crowd.'}
  if(id==='busk'){const w=season(s)==='winter'?.7:1,m=Math.round(rnd(14,34)*(1+s.sk.play/55+s.sk.voice/60)*w);s.money+=m;s.stats.earned+=m;led(s,'Busking',m);const f=rnd(2,5)*(1+s.sk.stage/22);gainFans(s,'marlow',f);train(s,'stage',.6);up.push('+'+money(m));t=pick(['A child dances. A dog does not.','Someone films a whole song.','A man requests a song by naming a colour.'])}
  if(id==='job'){const w=workDay(s);t=w.t;up.push(...w.up)}
  if(id==='promote'){const g=rnd(2.2,4.6)*(1+s.sk.biz/90)*(perk(s,'online')?1.4:1);s.buzz=clamp(s.buzz+g*(1-s.buzz/120));train(s,'biz',.45);gainFans(s,pick(CITIES).id,rnd(3,8)*(1+s.buzz/18));up.push(`+${g.toFixed(0)} buzz`);t=pick(['A short clip does better than the song.','You write forty emails. Two people answer.','You learn what time people are awake.'])}
  if(id==='network'){train(s,'biz',1.1);const n=(rnd()<.5?2:1)*(perk(s,'charm')?2:1);s.contacts+=n;s.money-=12;const pal=pick(s.wd.art);pal.rel=clamp(pal.rel+9);if(rnd()<.4)up.push(`${pal.n} like you more`);up.push(`+${n} contact${n>1?'s':''}`);const q=meetSomeone(s,.16);if(q)up.push(`you met ${q.name}`);t=pick(['A booker writes your name on their hand.','You meet a drummer who knows a lawyer.','You swap numbers with someone from Halcyon\'s post room.'])}
  if(id==='live'){s.insp=clamp(s.insp+17);s.money-=15;up.push('+17 inspiration');{const q=meetSomeone(s,.24);if(q)up.push(`you met ${q.name}`)}t=pick(['The sea was cold and you stayed in anyway.','You cry at a film about a horse.','You get lost on purpose and find a good bakery.'])}
  if(id==='train'){up.push('+4 health');t=pick(['You run along the front. The gulls judge you.','Your back stops complaining.'])}
  if(id==='rest'){s.insp=clamp(s.insp+3);t=forced?'You planned to work. Your body had other plans.':pick(['You sleep until eleven.','Tea, a blanket, no scales.','You do nothing, extremely well.'])}
  if(A.g&&SKILLS[({practise:'play',sing:'voice',write:'write',produce:'prod',rehearse:'stage'})[id]])up.unshift(SKILLS[({practise:'play',sing:'voice',write:'write',produce:'prod',rehearse:'stage'})[id]]+' up');
  if(id==='rest')up.push(`+${Math.round(e)} energy`);
  let ev=null;if(rnd()<.085){ev=drawEvent(s)}
  return{id,forced,text:t,up,ev};
}
function drawEvent(s){const recent=s.recent||[];const pool=EVENTS.filter(e=>!recent.includes(e.id)&&(!e.if||e.if(s)));if(!pool.length)return null;let r=rnd(pool.reduce((a,b)=>a+b.w,0));const e=pool.find(x=>(r-=x.w)<=0)||pool[0];s.recent=[e.id,...recent].slice(0,9);return e.id}
function resolveEvent(s,id,i){const e=EVENTS.find(x=>x.id===id),o=e.o[i],mult=1+Math.min(30,fans(s)/20000)*.25,fx={...o.fx};if(fx.money)fx.money=Math.round(fx.money*mult/10)*10;if(fx.money<0)fx.money=-Math.min(-fx.money,Math.max(20,s.money));apply(s,fx);note(s,`${e.t}. ${o.r}`);return{text:o.r,up:fxText(fx)}}

// ---------- songs ----------
function writeSong(s,d){const c=craftOf(s,d);d.craft=c.total;d.hook=c.hook;d.status='written';d.rec=0;d.q=d.craft*.7;s.ideas-=2;s.energy=clamp(s.energy-8);s.insp=clamp(s.insp-9);s.mood=clamp(s.mood+(c.total>60?8:4));train(s,'write',1);s.songs.unshift(d);note(s,`Wrote “${d.title}”. Craft ${Math.round(c.total)}.`,c.total>=75?'big':'');return c}
// the ideal balance moves a little from song to song; you find it by ear and by asking the engineer
function mixTarget(song){const t={...GENRES[song.genre].mix};Object.keys(t).forEach((k,i)=>t[k]=clamp(t[k]+(((song.seed>>(i*3))%9)-4)*.018,.1,.95));return t}
function mixScore(song,m){const t=mixTarget(song);return clamp(100-Object.keys(t).reduce((a,k)=>a+Math.max(0,Math.abs(t[k]-m[k])-.03)*115,0))}
function mixHint(s,song,m){const t=mixTarget(song),fine=has(s,'monitors')||s.sk.prod>50?.05:.09,L={drums:['The drums are bullying everyone.','The drums sound like they are next door.'],bass:['The bass is eating the room.','I can\'t feel the bass at all.'],chords:['The chords are crowding the vocal.','It sounds thin. Bring the chords up.'],lead:['The vocal is sitting in my lap.','I can\'t make out the vocal.']};
  const w=Object.keys(t).map(k=>[k,m[k]-t[k]]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0];return Math.abs(w[1])<fine?'That\'s it. Don\'t touch anything.':L[w[0]][w[1]>0?0:1]}
function recordSong(s,song,st,m){const ms=mixScore(song,m);s.money-=st.p;s.energy=clamp(s.energy-10);
  const perf=(s.sk.play+s.sk.voice)/2;song.rec=clamp(st.b*.5+ms*.22+s.sk.prod*.16+perf*.16+(has(s,'mic')?3:0)+(has(s,'vintage')?5:0));song.q=clamp(song.craft*.58+song.rec*.42);song.status='recorded';song.mix=m;song.studio=st.id;train(s,'prod',1.5);note(s,`Recorded “${song.title}” with ${st.n.toLowerCase().startsWith('phone')?'a phone in the kitchen':st.n}. Quality ${Math.round(song.q)}.`);return{ms,rec:song.rec}}
const relType=n=>n===1?'Single':n>=3&&n<=6?'EP':n>=7?'Album':null;
// ---------- live ----------
// a city that saw you last week will not all come again this week
const fresh=(s,c)=>{const l=(s.last||{})[c];return l===undefined?1:clamp(.35+(s.week-l)*.09,.35,1)};
function drawFor(s,c){return(cityFans(s,c)*.085*(1+s.rep/160)+s.buzz*.9*(1+Math.min(12,s.world/90000))+s.contacts*.15)*fresh(s,c)*(.6+s.seg.party.m/140)*mod(s,'draw')}
function askChance(s,v){const d=drawFor(s,v.c),want=v.tier===0?0:vcap(s,v)*(.2+v.tier*.035);const base=v.tier===0?.92:clamp(.08+Math.min(1.25,d/want)*.62+s.sk.biz/420+s.contacts/420+s.rep/500+(s.manager?.12:0)+((s.vlog[v.id]?.best||0)>=75?.12:0),.02,.96);return base}
const travel=(s,c)=>{const d=cityOf(c).dist;return Math.round(d*(26+s.band.length*13)*(has(s,'van')?.5:1)*(perk(s,'thrift')?.75:1)*mod(s,'travel'))};
function freeNight(s,from=s.week){for(let w=from;w<from+5;w++)for(const d of[4,5,3,6])if((w>s.week||d>s.day)&&!gigOn(s,w,d))return{w,d};return null}
function pitch(s,vid){const v=venueOf(vid),p=askChance(s,v);s.pitched.push(vid);s.energy=clamp(s.energy-2);
  if(rnd()<p){const n=freeNight(s,s.week+(v.tier>2?1:0));if(!n)return{ok:false,t:'They said yes, and you have no free night for a month.'};s.gigs.push({id:uid(),week:n.w,day:n.d,venue:vid});note(s,`Booked ${v.n}, ${cityOf(v.c).n}.`);return{ok:true,t:`${v.n} said yes. ${DAYS[n.d]}, week ${n.w}.`}}
  return{ok:false,t:pick([`${v.n}: "Come back when we can fill the front row."`,`${v.n} did not ring back.`,`${v.n}: "Lovely stuff. Not this season."`])}}
const bestVenue=(s,c)=>VENUES.filter(v=>v.c===c&&vopen(s,v)&&(v.tier===0||drawFor(s,c)>=v.cap*(.16+v.tier*.03))).sort((a,b)=>b.cap-a.cap)[0]||VENUES.filter(v=>v.c===c&&vopen(s,v)).sort((a,b)=>a.cap-b.cap)[0];
function tourPlan(s,cs){let w=s.week+1,d=1;const stops=[];for(const c of cs){while(gigOn(s,w,d)){d++;if(d>6){d=1;w++}}const v=bestVenue(s,c);stops.push({c,v,w,d});d+=1;if(d>6){d=1;w++}}const cost=Math.round(cs.reduce((a,c)=>a+travel(s,c)*.6,0)+cs.length*(60+s.band.length*45)*(1+Math.max(...stops.map(x=>x.v.tier),0)**2*.5));return{stops,cost}}
function bookTour(s,cs,name){const p=tourPlan(s,cs);s.money-=p.cost;const tid=uid();p.stops.forEach((x,i)=>s.gigs.push({id:uid(),week:x.w,day:x.d,venue:x.v.id,tour:tid,last:i===p.stops.length-1,n:p.stops.length}));s.buzz=clamp(s.buzz+cs.length*1.6);note(s,`Announced ${name}: ${cs.length} cities.`,'big')}
function autoPerf(s){return clamp(26+s.sk.stage*.3+s.sk.play*.16+s.sk.voice*.16+(s.band.length?s.tight*.12:3)+rnd(-7,9))}
const COVER={id:'cover',title:'Somebody Else\'s Hit',craft:30,q:26,genre:'indie',cover:true};
function gigSongs(s,ids){const l=ids.map(i=>s.songs.find(x=>x.id===i)).filter(Boolean);return l.length?l:[COVER]}
// ---------- the week ends ----------
function settle(s){
  const R={income:[],costs:[],news:[],fans0:fans(s)};let streams=0,roy=0,split=0;const F0=fans(s);
  const out=s.songs.filter(x=>x.status==='released');
  out.forEach(x=>{const n=weekStreams(s,x);x.prev=x.wk;x.wk=Math.round(n);x.total+=x.wk;streams+=n;x.age++;const hold=clamp(.74+x.q*.0024,.74,.965);x.heat=Math.max(.012*(x.q/50)**2,x.heat*hold);s.rel.forEach(r=>{if(r.id===x.rel||r.id===x.alb)r.streams+=x.wk});if(x.feat?.split)split+=x.wk*.5});
  const sh=s.label?s.label.share:.88,gross=(streams-split)*.0042*mod(s,'pay');roy=gross*sh;
  if(s.label&&s.label.recoup>0){const t=Math.min(roy,s.label.recoup);s.label.recoup-=t;roy-=t;if(t>5)R.news.push(`${s.label.n} kept ${money(t)} of royalties against your advance. ${money(s.label.recoup)} to go.`)}
  s.stats.streams+=streams;if(roy>.5){R.income.push(['Streaming royalties',roy]);s.money+=roy;s.stats.earned+=roy}
  const gain=streams*.0052*(1-Math.min(.93,F0/(F0+260000)))*(out.length?clamp(out.reduce((a,x)=>a+x.q*x.wk,0)/Math.max(1,streams)/55,.3,1.7):0)*(.62+approval(s)/145);
  const w=CITIES.map(c=>c.size**.7*(c.t.includes(s.genre)?1.8:1)),W=w.reduce((a,b)=>a+b,0);CITIES.forEach((c,i)=>{gainFans(s,c.id,gain*.52*w[i]/W);s.city[c.id]*=.9975});s.world=Math.max(0,s.world+gain*.48*(1-s.world/9e6))*.9975;
  // costs
  const H=HOMES[s.home];R.costs.push(['Rent and food',Math.round((H.rent*(['living','engaged','married'].includes(partner(s)?.st)?.65:1)+ROUT.food[1][s.rout.food][2]+s.ppl.filter(p=>p.k==='kid').length*70)*(perk(s,'thrift')?.75:1))]);if(s.band.length)R.costs.push(['The band',s.band.reduce((a,b)=>a+b.fee,0)]);R.costs.forEach(c=>{s.money-=c[1];led(s,c[0],-c[1])});if(roy>.5)led(s,'Streaming',roy);
  // band moods
  for(const b of[...s.band]){b.loyal=clamp(b.loyal+(s.money<0?-7:.2)+(s.band.some(o=>o.trait==='peace')?.8:0)-(b.trait==='showboat'?.6:0)+(s.mood<30?-1.5:0));if(b.loyal<14){s.band=s.band.filter(o=>o!==b);s.tight=clamp(s.tight-22);s.mood=clamp(s.mood-9);R.news.push(`${b.name} has left the band.`);note(s,`${b.name} left the band.`,'bad')}}
  s.buzz=clamp(s.buzz*.875);s.tight=clamp(s.tight-2.2);s.insp=clamp(s.insp+(50-s.insp)*.08);s.mood=clamp(s.mood+(54-s.mood)*.16);s.rep=clamp(s.rep*.997);
  // charts
  s.chart.forEach(r=>r.age++);s.chart=s.chart.filter(r=>rivalStreams(s,r)>16000);while(s.chart.length<42||(s.chart.length<48&&rnd()<.5))s.chart.push(rivalSong(s));
  const top=chart(s);top.forEach((r,i)=>{if(r.me){const x=s.songs.find(y=>y.id===r.id),pos=x.wk<18000?Math.round(Math.max(i+1,41+Math.log(18000/x.wk)*30)):i+1;const old=x.peak||999;x.pos=pos;x.peak=Math.min(old,pos);s.stats.peak=Math.min(s.stats.peak,pos);const rl=s.rel.find(z=>z.id===x.rel);if(rl)rl.peak=Math.min(rl.peak,pos);if(pos<=40&&old>40)(R.ent=R.ent||[]).push([pos,x.title]);if(pos===1&&old>1){R.news.push(`“${x.title}” is number one.`);note(s,`“${x.title}” went to number one.`,'big');say(s,'chart',{t:x.title},undefined,2);news(s,`Number one: ${s.name}`,`“${fullTitle(x)}” tops the chart.`,'me',1)}}});
  for(const g in s.trend)s.trend[g]=clamp(s.trend[g]+rnd(-.03,.03)+(s.wd.drift[g]||0)+(1-s.trend[g])*.03,.65,1.4);
  // people
  if(rnd()<.6)s.cands=[candidate(s),...s.cands].slice(0,4);
  if(!s.offers.length&&(!s.label||s.label.done>=s.label.owed)&&rnd()<.4+s.contacts*.003){const l=LABELS.filter(l=>fans(s)>=l.min&&s.rep>=l.rep&&l.id!==s.label?.id);if(l.length){const L=pick(l),f=fans(s);s.offers=[{id:L.id,n:L.n,d:L.d,adv:Math.round((900+f*L.adv*rnd(.4,.62))/100)*100,share:+(L.share+rnd(-.03,.03)).toFixed(2),push:L.push,owed:L.owed,weeks:L.owed*46,until:s.week+4,hag:false}];R.news.push(`${L.n} wants to sign you.`)}}
  s.offers=s.offers.filter(o=>o.until>s.week);
  if(s.label&&s.label.done<s.label.owed&&s.week>=s.label.due){R.news.push(`${s.label.n} dropped you. You owed them ${s.label.owed-s.label.done} more record${s.label.owed-s.label.done>1?'s':''}.`);note(s,`${s.label.n} dropped you.`,'bad');s.rep=clamp(s.rep-7);s.mood=clamp(s.mood-14);s.label=null}
  // trouble
  if(s.money<0){s.debt++;if(s.debt===2)R.news.push('You are overdrawn. A few café shifts would help.');if(s.debt>=5){const o=s.home;s.home=0;s.money=60;s.debt=0;s.mood=clamp(s.mood-18);if(s.gear.length>1&&s.gear.some(g=>g!=='cat')){const g=[...s.gear].reverse().find(g=>g!=='cat');s.gear=s.gear.filter(x=>x!==g);R.news.push(`You sold the ${GEAR.find(x=>x.id===g).n.toLowerCase()} to clear your debts${o?' and moved back into your old bedroom':''}.`)}else R.news.push('Your family cleared the overdraft. You promised it was the last time.');note(s,'You hit the bottom of the overdraft and started again.','bad')}}else s.debt=0;
  if(s.health<8){s.health=42;s.energy=60;s.mood=clamp(s.mood-10);s.gigs=s.gigs.filter(g=>g.week>s.week+1);s.week++;s.buzz*=.7;R.news.push('You collapsed. The doctor prescribed a week of nothing, and next week\'s shows were cancelled.');note(s,'Exhaustion. A lost week.','bad')}
  salesWeek(s,R);collabWeek(s,R);albumWeek(s,R);fanWeek(s,R);lifeWeek(s,R);s.stats.bestWeek=Math.max(s.stats.bestWeek,Math.round(streams));
  if(weekOf(s)===52){R.awards=awards(s);R.awards.filter(w=>w.me).forEach(w=>news(s,`${w.n}: ${s.name}`,'At the Golden Reels.','me',1))}if(R.ent){R.ent.sort((a,b)=>a[0]-b[0]);R.news.unshift(...R.ent.slice(0,2).map(x=>`“${x[1]}” enters the Top 40 at ${x[0]}.`),...(R.ent.length>2?[`${plur0(R.ent.length-2)} of yours came in lower down.`]:[]))}worldWeek(s,R);marketWeek(s,R);bankWeek(s,R);s.led.unshift({w:s.week,x:Object.fromEntries(Object.entries(s.tl).map(([k,v])=>[k,Math.round(v)]).filter(x=>x[1]))});if(s.led.length>30)s.led.length=30;s.tl={};s.cash0=s.money;
  s.gigs=s.gigs.filter(g=>g.week>s.week);s.pitched=[];s.day=0;s.week++;
  s.hist.push([s.week,fans(s),Math.round(s.money),Math.round(streams),Math.round(approval(s)),worth(s)]);if(s.hist.length>320)s.hist=s.hist.filter((_,i)=>i%2);
  R.streams=streams;R.fans=fans(s)-R.fans0;{const k=rankN(s);if(k>(s.rank||0)){s.rank=k;R.rank=RANKS[k][1];note(s,`People would call you: ${RANKS[k][1].toLowerCase()}.`,'big')}}R.goals=checkGoals(s);return R;
}
function chart(s){return[...s.chart.map(r=>({id:r.id,a:r.a,t:r.t,g:r.g,n:rivalStreams(s,r),wk:r.age})),...s.songs.filter(x=>x.status==='released'&&x.wk).map(x=>({id:x.id,a:s.name,t:x.title,g:x.genre,n:x.wk,wk:x.age,me:true}))].sort((a,b)=>b.n-a.n)}
function awards(s){
  const rs=s.year.rel.map(i=>s.rel.find(r=>r.id===i)).filter(Boolean),win=[],F=Math.log10(fans(s)+10);
  const cat=(n,score,by)=>{const others=s.wd.art.map(a=>a.n).sort(()=>rnd()-.5).slice(0,3).map(a=>({a,v:rnd(56,90)}));const nom=score>60,all=[...others,...(nom?[{a:s.name,v:score,me:true,by}]:[])].sort((a,b)=>b.v-a.v);win.push({n,nom,list:all.map(x=>x.a),w:all[0].a,me:!!all[0].me,by})};
  const alb=rs.filter(r=>r.type!=='Single').sort((a,b)=>b.avg-a.avg)[0],sg=[...rs].sort((a,b)=>b.avg-a.avg)[0];
  cat('Record of the year',alb?alb.avg*.8+F*4.4:0,alb?.title);cat('Song of the year',sg?sg.avg*.72+F*5:0,sg?.title);cat('Best live act',s.stats.gigs>8?s.stats.best*.5+s.sk.stage*.28+F*3.4:0,'the live show');cat('Breakthrough artist',s.stats.awards?0:F*13+s.rep*.25,'the year you had');
  const n=win.filter(w=>w.me).length;s.stats.awards+=n;if(n){addRep(s,n*5);s.buzz=clamp(s.buzz+n*14);s.mood=clamp(s.mood+14);note(s,`Won ${n} Golden Reel${n>1?'s':''} in year ${year(s)}.`,'big')}else note(s,`The Golden Reels, year ${year(s)}. You went home with a gift bag.`);
  s.year={rel:[],best:0};return win;
}
function checkGoals(s){const got=[];for(const g of GOALS)if(!s.goals.includes(g.id)&&g.t(s)){s.goals.push(g.id);apply(s,g.r);got.push(g);note(s,`Milestone: ${g.n}.`,'big')}return got}

// ---------- business ----------
function signLabel(s,o){s.label={id:o.id,n:o.n,share:o.share,push:o.push,owed:o.owed,done:0,recoup:o.adv,due:s.week+o.weeks};s.money+=o.adv;s.stats.earned+=o.adv;led(s,'Label advance',o.adv);s.offers=[];feels(s,{pure:-5,radio:3});say(s,'label',{},undefined,1);news(s,`${o.n} sign ${s.name}`,'The ink is still wet.','me',1);note(s,`Signed to ${o.n} for ${money(o.adv)}.`,'big')}
function haggle(s,o){o.hag=true;const p=.28+s.sk.biz/130+(s.manager?.18:0);if(rnd()<p){o.adv=Math.round(o.adv*1.22/100)*100;o.share=+(o.share+.06).toFixed(2);train(s,'biz',2);return'They sigh, cross something out and write a better number.'}if(rnd()<.3){s.offers=[];return'They withdraw the offer. "We loved the hunger, not the maths."'}return'They will not move. The offer stands as it was.'}
function hire(s,c){s.cands=s.cands.filter(x=>x!==c);s.band=s.band.filter(b=>b.role!==c.role);s.band.push(c);s.tight=clamp(s.tight*.62);note(s,`${c.name} joined on ${ROLES[c.role].toLowerCase()}.`,'big')}
function layersOf(s){const r=k=>s.band.some(b=>b.role===k),t=has(s,'laptop');return{drums:r('drums')||t?1:0,bass:r('bass')||t?1:0,chords:1,lead:1}}
if(typeof module!=='undefined')module.exports={};
function randLook(){const r=n=>Math.floor(rnd(n)),m=(n,p)=>rnd()<p?1+r(n-1):0;return{v2:1,skin:r(SKIN.length),build:r(3),face:r(3),eyes:r(5),brow:r(5),mouth:r(5),mark:m(6,.25),beard:m(7,.25),paint:m(7,.08),hair:r(HAIRN.length),hc:r(rnd()<.7?5:HAIR.length),ts:r(12),top:r(TOP.length),bot:r(8),bc:r(BOTC.length),shoe:r(6),sc:r(SHOEC.length),hat:m(12,.28),glass:m(8,.25),jewel:m(8,.35),ink:m(5,.25),ic:r(INSTC.length),ht:m(3,.4),nose:r(4),ec:r(6),lc:m(5,.3),hl:m(5,.22),h2:r(HAIR.length),pt:m(7,.35),a2:r(TOP.length),hk:r(HATC.length),bk:m(6,.1),gl:m(4,.15),nail:m(6,.15),gs:r(6),strap:r(4)}}
