// Opening Act: fans, news, other artists, festivals, collaborations and albums. No DOM here either.
const perk=(s,k)=>(s.perks||[]).includes(k);
const fill=(t,c)=>t.replace(/\{(\w)\}/g,(_,k)=>c[k]??'');
const lastRel=s=>s.rel[0]?s.week-s.rel[0].week:s.week;
const VERSION_LOOK=o=>o.v2?o:{v2:1,skin:o.skin||0,hair:o.hair||0,hc:o.hc||0,top:o.top||0,build:1,face:0,eyes:0,brow:0,beard:0,mouth:0,mark:0,paint:0,ts:0,bot:0,bc:0,shoe:0,sc:0,hat:o.acc===2?1:0,glass:o.acc===1?1:0,jewel:o.acc===3?1:0,ink:0,ic:0};
// brings older saves up to date without losing anything
function migrate(s){
  s.perks=s.perks||[];s.look=VERSION_LOOK(s.look);s.stageLook=s.stageLook?VERSION_LOOK(s.stageLook):null;
  s.band.forEach(b=>b.look=VERSION_LOOK(b.look));s.cands.forEach(b=>b.look=VERSION_LOOK(b.look));
  s.seg=s.seg||{core:{p:.4,m:62},radio:{p:.2,m:55},pure:{p:.2,m:58},party:{p:.2,m:56}};
  s.feed=s.feed||[];s.posted=s.posted||{};s.club=s.club||s.name.split(' ')[0]+' Club';s.gigLog=s.gigLog||[];s.vlog=s.vlog||{};s.collabs=s.collabs||[];s.mates=s.mates||[];s.project=s.project||null;s.fest=s.fest||{};
  s.opts.prod=s.opts.prod||[];s.opts.price=s.opts.price??1;s.stats.bestWeek=s.stats.bestWeek||0;s.stats.sales=s.stats.sales||0;
  if(!s.wd){s.wd={art:[],news:[],on:[],cap:{},shut:{},drift:{},jab:null};RIVALS.forEach(n=>s.wd.art.push(mkArtist(s,n)));for(let i=0;i<6;i++)s.wd.art.push(mkArtist(s));Object.keys(GENRES).forEach(g=>s.wd.drift[g]=rnd(-.01,.01));news(s,'Welcome to Marlow Bay','Population 180,000, not counting gulls.','place');news(s,fill(pick(ANEWS.odd),{a:pick(s.wd.art).n}),'','odd')}
  s.songs.forEach(x=>{if(x.hook===undefined&&x.mel)x.hook=analyse(x,[]).hook});
  if(s.rank===undefined)s.rank=rankN(s);designInit(s);lifeInit(s);bizInit(s);return s;
}
function mkArtist(s,n){const used=new Set(s.wd.art.map(a=>a.n));while(!n||used.has(n))n=pick(BANDA)+' '+pick(BANDB);return{id:uid(),n,g:pick(Object.keys(GENRES)),fans:Math.round(10**rnd(3.2,6.6)),heat:rnd(.4,1.4),rel:Math.round(rnd(25,50)),recs:Math.floor(rnd(6)),look:randLook()}}
const news=(s,h,x='',k='',me)=>{s.wd.news.unshift({w:s.week,h,x,k,me:!!me});if(s.wd.news.length>70)s.wd.news.length=70};
const mod=(s,k)=>s.wd.on.reduce((a,e)=>a*(WEVENTS.find(w=>w.id===e.id)?.mod[k]||1),1);
const vcap=(s,v)=>v.fest?v.cap:Math.round(v.cap*(s.wd.cap[v.id]||1)/5)*5;
const vopen=(s,v)=>!(v.opens>s.week)&&!(s.wd.shut[v.id]>s.week);
const artistTier=a=>a.tier||(a.fans>2e6?5:a.fans>4e5?4:a.fans>6e4?3:a.fans>8e3?2:1);

// ---------- fans ----------
const approval=s=>Object.values(s.seg).reduce((a,g)=>a+g.p*g.m,0);
const feel=(s,k,d)=>{const g=s.seg[k];if(d<0&&perk(s,'soul')&&k==='pure')d*=.6;g.m=clamp(g.m+d*(d>0?Math.max(.06,1.25-g.m/84):.6+g.m/130),3,99)};
const feels=(s,o,m=1)=>{for(const k in o)feel(s,k,o[k]*m)};
const shift=(s,k,d)=>{s.seg[k].p=Math.max(.05,s.seg[k].p+d);const t=Object.values(s.seg).reduce((a,g)=>a+g.p,0);for(const g of Object.values(s.seg))g.p/=t};
function say(s,key,c={},lvl,n=1){const T=lvl?SAY[key][lvl]:SAY[key],used=new Set(s.feed.slice(0,14).map(f=>f.t));for(let i=0;i<n;i++){let t='';for(let k=0;k<6;k++){t=fill(pick(T),{n:s.name,w:lastRel(s)*7,...c});if(!used.has(t))break}if(used.has(t))continue;used.add(t);s.feed.unshift({id:uid(),w:s.week,h:pick(HANDLES),t,l:Math.max(1,Math.round(fans(s)**.72*rnd(.15,1.4))),k:lvl==='lo'||key==='quiet'||key==='price'||key==='albumlo'?'bad':lvl==='mid'||key==='switch'?'mid':'good',s:pick(Object.keys(SEGS))})}if(s.feed.length>60)s.feed.length=60}
function doPost(s,id){const P=POSTS[id],on=perk(s,'online')?1.4:1;s.posted[id]=s.week;s.energy=clamp(s.energy+P.e);const c=P.cost?P.cost(s):0;s.money-=c;
  if(P.risk){const good=rnd()<.42+s.sk.biz/220+s.rep/300;if(good){s.buzz=clamp(s.buzz+10*on);feels(s,{core:6,pure:8,radio:2});addRep(s,2);return{t:'You say it plainly. People share it with the words "finally, somebody".',up:['+buzz','+reputation','purists up']}}s.buzz=clamp(s.buzz+7*on);feels(s,{core:-4,radio:-9,pure:-3});s.mood=clamp(s.mood-(perk(s,'skin')?2:8));say(s,'quiet',{},undefined,0);return{t:'It is read in the worst possible tone by everybody, including your aunt.',up:['+buzz','approval down']}}
  feels(s,P.seg,on);s.buzz=clamp(s.buzz+P.buzz*on*(1-s.buzz/140));gainFans(s,pick(CITIES).id,fans(s)*.002*on+rnd(1,5));return{t:{snippet:'Forty people have already guessed the wrong lyrics.',behind:'Someone asks where the lamp is from. Everyone asks where the lamp is from.',stream:'Halfway through, the cat walks across the keys. Best bit of the night.',answer:'You answer until your thumbs hurt. The answer to most of them is "soup".',give:'The winners send you a photo from the train.'}[id],up:Object.keys(P.seg).map(k=>SEGS[k].n.toLowerCase()+' happier')}}
function replyTo(s,id,tone){const f=s.feed.find(x=>x.id===id);if(!f||f.r)return'';s.energy=clamp(s.energy-1);const bad=f.k==='bad';let t,d=0;
  if(tone==='kind'){t=bad?pick(['Fair. I will do better. Come and say hello next time.','Thank you for saying it. I hear you.']):pick(['This made my whole week. Thank you.','Reading this out to the band right now.']);d=2.2}
  else{const ok=rnd()<.62;t=bad?pick(['My mother said the same thing.','Refunds are available in the form of a hug.']):pick(['I accept payment in chips.','Please tell my old maths teacher.']);d=ok?3.4:-2.6;if(ok)s.buzz=clamp(s.buzz+1)}
  f.r=t;f.ok=d>0;feel(s,f.s,d);feel(s,'core',d*.4);return d>0?'That went down well.':'That landed badly.'}
function fanWeek(s,R){
  for(const g of Object.values(s.seg))g.m+=(50-g.m)*.055;const gap=lastRel(s);
  if(s.rel.length&&gap>16){feel(s,'radio',-1.8);feel(s,'core',-.8);if(gap%5===0)say(s,'quiet')}
  if(!s.gigLog.length||s.week-s.gigLog[0].w>8)feel(s,'party',-1.2);
  
  if(fans(s)>25){const L=s.songs.filter(x=>x.wk).sort((a,b)=>b.wk-a.wk)[0],ap=approval(s),c=CITIES.filter(c=>cityFans(s,c.id)>20&&!((s.last||{})[c.id]>s.week-8)).sort((a,b)=>cityFans(s,b.id)-cityFans(s,a.id))[0],b=s.band.length?pick(s.band).name.split(' ')[0]:'',ks=[...(L?['song','song']:[]),...(c?['city']:[]),...(b&&s.stats.gigs?['band']:[]),...(ap>58?['love','love']:ap<44?['low','low','low']:[]),...(s.seg.pure.p>.18?['pure']:[]),'radio','party'];for(let i=0;i<(fans(s)>2000?3:fans(s)>200?2:1);i++){const k=pick(ks);say(s,'chat',{t:L?.title,c:c?.n,b},k,1);const f=s.feed[0];if(f&&f.w===s.week&&k==='low')f.k='bad';if(f&&SEGS[k])f.s=k}}
  R.app=approval(s);
}

// ---------- the world turns ----------
function worldWeek(s,R){
  const W=s.wd,A=W.art,H=[];
  A.forEach(a=>{a.heat=clamp(a.heat+rnd(-.14,.14)+(1-a.heat)*.05,.2,1.9);a.fans=Math.round(clamp(a.fans*(1+(a.heat-.96)*.05),300,9e6));a.rel=clamp(a.rel+(40-a.rel)*.01)});
  const g=pick(A),h=pick(A.filter(a=>a!==g)),one=k=>H.push([fill(pick(ANEWS[k]),{a:g.n,b:h.n,r:pick(SONGWORDS[0])+' '+pick(SONGWORDS[1]),v:pick(VENUES.filter(v=>v.tier>2)).n}),`${GENRES[g.g].n}. ${big(g.fans)} fans.`,k]);
  if(rnd()<.5)one(g.heat>1.05?'rise':'fall');if(rnd()<.5)one('odd');if(rnd()<.28)one(rnd()<.5?'feud':'pair');
  if(rnd()<.55){const a=pick(A);a.recs++;a.heat+=.25;const c=rivalSong(s,false,a);s.chart.push(c);H.push([fill(pick(ANEWS.rec),{a:a.n,r:c.t}),`${GENRES[a.g].n}. Record number ${a.recs}.`,'rec'])}
  if(rnd()<.05&&A.length>16){const a=[...A].sort((x,y)=>x.fans-y.fans)[Math.floor(rnd(6))];W.art=A.filter(x=>x!==a);H.push([fill(ANEWS.split[0],{a:a.n}),`${a.recs} records and one good haircut.`,'split'])}
  if(W.art.length<22||rnd()<.04){const a=mkArtist(s);a.fans=Math.round(rnd(800,20000));a.heat=1.6;W.art.push(a);H.push([fill(ANEWS.arrive[0],{a:a.n}),`${GENRES[a.g].n}, loud, very young.`,'arrive'])}
  for(const k in W.drift)W.drift[k]=clamp(W.drift[k]*.93+rnd(-.007,.007),-.03,.03);
  if(rnd()<.05){const k=pick(Object.keys(GENRES));s.trend[k]=clamp(s.trend[k]+.24,.65,1.45);W.drift[k]=.015;H.unshift([BOOM[k],`${GENRES[k].n} is the sound of the moment.`,'boom'])}
  W.on.forEach(e=>e.left--);W.on.filter(e=>e.left<=0).forEach(e=>{const w=WEVENTS.find(x=>x.id===e.id);if(w.w>1)H.push([`It is over: ${w.h.toLowerCase()}`,'Things return to normal.','event'])});W.on=W.on.filter(e=>e.left>0);
  if(W.on.length<2&&rnd()<.13){const w=pick(WEVENTS.filter(w=>!W.on.some(e=>e.id===w.id)&&(!['heat','tourist'].includes(w.id)||season(s)==='summer')));W.on.push({id:w.id,left:w.w});H.unshift([w.h,w.x,'event'])}
  const nx=s.week+1;NEWROOMS.filter(v=>v.opens===nx).forEach(v=>H.unshift([`${v.n} opens in ${cityOf(v.c).n}`,`Room for ${v.cap.toLocaleString('en-US')}. They are looking for acts.`,'place']));
  for(const k in W.shut)if(W.shut[k]<=nx){delete W.shut[k];W.cap[k]=(W.cap[k]||1)*1.2;H.unshift([`${venueOf(k).n} reopens, bigger`,`Now holds ${vcap(s,venueOf(k)).toLocaleString('en-US')}.`,'place'])}
  if(rnd()<.045){const v=pick(VENUES.filter(v=>v.tier>0&&vopen(s,v)&&!s.gigs.some(g=>g.venue===v.id)&&(W.cap[v.id]||1)<1.4));if(v){W.shut[v.id]=nx+Math.floor(rnd(4,9));H.unshift([`${v.n} closes for building work`,'The owners promise more toilets.','place'])}}
  FESTS.forEach(f=>{const d=((f.wk-weekOf({week:nx}))%52+52)%52;if(d===10)H.unshift([`${f.n} opens applications`,`${cityOf(f.c).n}, week ${f.wk}. ${f.d}`,'fest'])});
  if(!W.jab&&fans(s)>1500&&rnd()<.05){const a=[...W.art].sort((x,y)=>x.rel-y.rel)[Math.floor(rnd(5))];W.jab={id:a.id,n:a.n,w:s.week,t:pick(['says your last song sounds like a ringtone.','calls you "music for estate agents".','says they had your drum sound first.'])};H.unshift([`${a.n} takes a swing at ${s.name}`,`The band ${W.jab.t}`,'feud',1])}
  else if(W.jab&&s.week-W.jab.w>3)W.jab=null;
  H.slice(0,6).reverse().forEach(n=>{news(s,...n)});R.head=s.wd.news.slice(0,4).filter(n=>n.w===s.week);
}
function answerJab(s,how){const J=s.wd.jab,a=s.wd.art.find(x=>x.id===J.id);s.wd.jab=null;if(how==='kind'){if(a)a.rel=clamp(a.rel+22);feels(s,{core:4,pure:4});addRep(s,2);news(s,`${s.name} sends ${J.n} a cake`,'It said "good point" in icing.','me',1);return'You send a cake. They post a photo of it. You might be friends now.'}
  if(how==='bite'){if(a)a.rel=clamp(a.rel-20);s.buzz=clamp(s.buzz+12);feels(s,{party:5,radio:3,pure:-4});news(s,`${s.name} and ${J.n}: it is on`,'Fans have made badges.','me',1);return'You answer in one line. The internet spends a week on it.'}
  s.mood=clamp(s.mood+2);return'You say nothing, very loudly.'}

// ---------- festivals ----------
const festWeeks=(s,f)=>((f.wk-weekOf(s))%52+52)%52;
const festSlot=(s,f)=>{const F=fans(s)*(f.t.includes(s.genre)?1.4:1)*(1+s.rep/120)*3e4/Math.max(9000,f.cap)**1.0;let i=0;SLOTS.forEach((x,k)=>{if(F>=x.need*.9)i=k});return i};
function festChance(s,f){const need=[0,300,900,2500,5000,9000,20000][f.tier]*.35;return clamp(.14+Math.min(1,fans(s)/need)*.5+(f.t.includes(s.genre)?.16:0)+s.rep/300+s.contacts/500+(s.manager?.1:0),.03,.97)}
function festApply(s,f){const y=year(s)+(weekOf(s)>f.wk?1:0);s.fest[f.id]=y;s.energy=clamp(s.energy-2);if(rnd()<festChance(s,f)){const w=s.week+festWeeks(s,f),i=festSlot(s,f);let d=5;if(gigOn(s,w,5))d=gigOn(s,w,6)?4:6;s.gigs.push({id:uid(),week:w,day:d,venue:f.id,slot:i});note(s,`Booked ${f.n}: ${SLOTS[i].n.toLowerCase()}.`,'big');news(s,`${s.name} added to ${f.n}`,SLOTS[i].n+'.','me',1);return`${f.n} said yes. ${SLOTS[i].n}, week ${f.wk}.`}return`${f.n} went with someone else this year.`}

// ---------- collaborations ----------
const mates=s=>[...REAL,...s.mates,...s.wd.art.map(a=>({id:a.id,n:a.n,g:a.g,tier:artistTier(a),rel:a.rel,fans:a.fans}))];
function collabChance(s,a,x,split){const sc=Math.log10(fans(s)+10)+s.rep/48+(x?x.craft:55)/85+(s.manager?.3:0)+s.contacts/160+(a.rel!==undefined?(a.rel-40)/45:0)+(x&&x.genre===a.g?.35:0)-(split?.35:0),need=[0,3.1,4.3,5.6,6.9,8][a.tier];return clamp(.5+(sc-need)*.33,.01,.95)}
function askCollab(s,a,x,split){s.collabs.push({id:uid(),who:{id:a.id,n:a.n,g:a.g,tier:a.tier,real:!!a.real},song:x.id,split,due:s.week+1+(a.tier>3?1:0),p:collabChance(s,a,x,split)});s.cool=s.cool||{};s.cool[a.id]=s.week+(a.tier>3?52:30);s.energy=clamp(s.energy-2);note(s,`Asked ${a.n} to sing on “${x.title}”.`)}
function collabWeek(s,R){for(const c of[...s.collabs]){if(c.due>s.week)continue;s.collabs=s.collabs.filter(x=>x!==c);const x=s.songs.find(y=>y.id===c.song);if(!x||x.status==='released'||x.feat)continue;const fee=c.split?0:FEE[c.who.tier];
  if(fee>Math.max(0,s.money)){R.news.push(`You could not cover the ${money(fee)} fee for ${c.who.n}, so “${x.title}” has no guest.`);continue}
  if(rnd()<c.p){s.money-=fee;if(fee)R.costs.push([`${c.who.n}, guest fee`,fee]);x.feat={n:c.who.n,tier:c.who.tier,g:c.who.g,split:c.split,real:c.who.real};x.craft=Math.min(97,x.craft+1+c.who.tier*.7);x.q=Math.min(97,x.q+1+c.who.tier*.8);const a=s.wd.art.find(y=>y.id===c.who.id);if(a)a.rel=clamp(a.rel+18);R.news.push(`${c.who.n}: yes to “${x.title}”.`);note(s,`${c.who.n} is on “${x.title}”.`,'big');s.mood=clamp(s.mood+8)}
  else R.news.push(`${c.who.n} passed on “${x.title}” this time.`)}}
const fullTitle=x=>x.title+(x.feat?` (feat. ${x.feat.n})`:'');

// ---------- albums ----------
const canAlbum=(s,x)=>!x.alb&&(x.status==='recorded'||(x.status==='released'&&s.rel.find(r=>r.id===x.rel)?.type==='Single'&&s.week-s.rel.find(r=>r.id===x.rel).week<60));
function newAlbum(s){s.project={title:`${pick(SONGWORDS[0])} ${pick(SONGWORDS[1])}`,cover:Math.floor(rnd(1e5)),concept:'debut',ids:s.songs.filter(x=>canAlbum(s,x)).sort((a,b)=>b.q-a.q).slice(0,8).map(x=>x.id),week:0,done:[],hype:0,press:{vinyl:0,cd:0,tape:0}}}
function albumRead(s,p){const L=p.ids.map(i=>s.songs.find(x=>x.id===i)).filter(Boolean),n=L.length;if(!n)return{avg:0,flow:0,fit:0,total:0,mins:0,tips:['Choose some songs first.']};
  const avg=L.reduce((a,x)=>a+x.q,0)/n,C=CONCEPTS[p.concept],gs=new Set(L.map(x=>x.genre)).size,fit=C.wide?clamp((gs-1)*50):100*L.filter(x=>C.f(x,{genre:s.genre})).length/n,mb=L.reduce((a,x)=>a+x.bpm,0)/n,top=[...L].sort((a,b)=>b.q-a.q),tips=[];
  let flow=0;if(top.slice(0,Math.ceil(n/3)).includes(L[0]))flow+=30;else tips.push('Open with one of your strongest songs.');
  const last=L[n-1];if(last.bpm<=mb||top[0]===last)flow+=25;else tips.push('A slower song, or your very best, would make a better ending.');
  const df=L.slice(1).map((x,i)=>Math.abs(x.bpm-L[i].bpm)),md=df.length?df.reduce((a,b)=>a+b,0)/df.length:0;if(md>=6&&md<=34)flow+=25;else tips.push(md<6?'Every song sits at the same tempo. Mix the order up.':'The tempo jumps around a lot between songs.');
  const rk=L.slice(1).filter((x,i)=>x.key===L[i].key&&x.genre===L[i].genre&&x.prog===L[i].prog).length;if(!rk)flow+=20;else tips.push('Two neighbours share a key and chords. Separate them.');
  if(fit<60)tips.push(C.wide?'“No rules” wants at least three genres.':`Only ${Math.round(fit)}% of the songs suit “${C.n}”.`);if(n<7)tips.push(`An album needs ${7-n} more song${n<6?'s':''}.`);if(!tips.length)tips.push('This hangs together beautifully.');
  return{avg,flow,fit,total:clamp(avg*.72+flow*.14+fit*.14),mins:L.reduce((a,x)=>a+Math.round(56*4*60/x.bpm*1.6),0),tips,n}}
function pressCost(p){return Object.entries(p.press).reduce((a,[k,n])=>a+n*FORMATS[k].cost,0)}
function scheduleAlbum(s,weeks){const p=s.project;s.money-=pressCost(p);p.week=s.week+weeks;note(s,`“${p.title}” is coming in ${weeks} weeks.`,'big');news(s,`${s.name} names a date for “${p.title}”`,`${p.ids.length} songs. ${CONCEPTS[p.concept].n}.`,'me',1);s.buzz=clamp(s.buzz+4)}
function doRoll(s,id){const r=ROLL.find(x=>x.id===id),p=s.project;p.done.push(id);s.money-=r.p;if(r.e)s.energy=clamp(s.energy+r.e);p.hype=clamp(p.hype+r.h);if(r.seg)feels(s,r.seg)}
function albumWeek(s,R){const p=s.project;if(!p||!p.week)return;p.hype=clamp(p.hype+2.5+(s.buzz/30));if(s.week+1<p.week)return;const rd=albumRead(s,p),r=release(s,{title:p.title,ids:p.ids,cover:p.cover,promo:0,type:'Album',read:rd,concept:p.concept,hype:p.hype,stock:p.press,excl:p.excl});s.project=null;R.album={id:r.id,read:rd,hype:p.hype}}
const units=r=>Math.round((r.streams||0)/150+(r.phys||0));
const cert=r=>CERTS.find(c=>units(r)>=c[0])?.[1]||'';
function salesWeek(s,R){let cash=0;for(const r of s.rel){if(!r.stock)continue;const age=s.week-r.week;for(const k in r.stock){if(!r.stock[k])continue;const F=FORMATS[k],n=Math.min(r.stock[k],Math.round(fans(s)*s.seg.core.p*.011*(s.seg.core.m/55)*F.share*mod(s,'vinyl')*(age<2?5*(1+(r.hype||0)/80):Math.max(.12,.9**age*2))*(r.avg/60)*rnd(.8,1.2)));if(n){r.stock[k]-=n;r.phys=(r.phys||0)+n;s.stats.sales+=n;cash+=n*F.price*(s.label?Math.min(.75,s.label.share+.2):1)}}}
  if(cash>1){R.income.push(['Records sold',cash]);led(s,'Records',cash);s.money+=cash;s.stats.earned+=cash}
  s.rel.forEach(r=>{const c=cert(r);if(c&&c!==r.cert){r.cert=c;R.news.push(`“${r.title}” has gone ${c.toLowerCase()}.`);note(s,`“${r.title}” went ${c.toLowerCase()}.`,'big');news(s,`“${r.title}” goes ${c.toLowerCase()}`,`${big(units(r))} units.`,'me',1)}})}
function makeVideo(s,r,i){const V=VIDEOS[i],x=s.songs.filter(y=>r.songs.includes(y.id)).sort((a,b)=>b.q-a.q)[0];s.money-=V.p;s.energy=clamp(s.energy-10);r.video=V.n;x.heat=Math.min(1.8,(x.heat||0)+V.h);s.buzz=clamp(s.buzz+V.b*(1-s.buzz/140));feels(s,{radio:4,party:3});note(s,`Made a video for “${x.title}”.`);return x}
function deluxe(s,r,ids){ids.forEach(i=>{const x=s.songs.find(y=>y.id===i);Object.assign(x,{status:'released',rel:r.id,heat:1,age:0,wk:0,total:0,push:1});r.songs.push(i)});r.deluxe=true;s.songs.filter(x=>r.songs.includes(x.id)).forEach(x=>x.heat=Math.min(1.2,(x.heat||0)+.3));s.buzz=clamp(s.buzz+7);feels(s,{core:5});note(s,`Released the deluxe edition of “${r.title}”.`,'big')}

function release(s,{title,ids,promo,cover,type,read,concept,hype=0,stock,excl}){
  const P=PROMOS[promo]||PROMOS[0],L=ids.map(i=>s.songs.find(x=>x.id===i)),avg0=L.reduce((a,b)=>a+b.q,0)/L.length,avg=read?read.total:avg0,T=type||relType(L.length),push=s.label?s.label.push:1,prev=s.rel[0];
  s.money-=P.p;const pb=(P.b+hype*.62)*(s.label?1.25:1);s.buzz=clamp(s.buzz+pb*(1-s.buzz/150)+(T==='Album'?8:T==='EP'?4:0));
  const soul=perk(s,'soul')?4:0,r={id:uid(),title,type:T,week:s.week,songs:[...ids],cover,avg,streams:0,peak:999,genre:L[0].genre,concept,hype,stock:stock?{...stock}:null,phys:0,label:s.label?.n||'Self-released',rev:PRESS.map(p=>{const v=clamp(avg*1.02+rnd(-13,13)+s.rep*.05+soul,4,99);return{p,v:Math.round(v),t:pick(REVIEWS[v>=66?'hi':v>=40?'mid':'lo'])}})};
  L.forEach((x,i)=>{const old=x.status==='released';if(T==='Album')x.alb=r.id;if(!old){x.status='released';x.rel=r.id;x.age=0;x.wk=0;x.total=0}const h=(T==='Single'?1.25:i===0?1.1:i<3?.8:.5)*(1+(P.b+hype*.6)/90)*(1+(x.feat?x.feat.tier*.07:0));x.heat=old?Math.max(x.heat,.55*h):h;x.push=push;if(excl&&!old)x.excl={id:excl,until:s.week+12}});if(excl){r.excl=excl;const v=exclPay(s,excl,avg0)*(T==='Album'?2.2:T==='EP'?1.4:1);earn(s,'Exclusives',Math.round(v));s.srv.nextx=s.week+26;s.srv.foll[excl]+=fans(s)*.05;feels(s,{core:-3,radio:-2});news(s,`“${title}” is only on ${SERVICES[excl].n}`,'For twelve weeks.','me',1)}
  const rv=r.rev.reduce((a,b)=>a+b.v,0)/3;addRep(s,(rv-46)*(T==='Album'?.24:T==='EP'?.12:.05));s.mood=clamp(s.mood+(rv>60?8:perk(s,'skin')?3:-1));
  const w=T==='Album'?1.5:T==='EP'?1:.7,hk=L.reduce((a,x)=>a+(x.hook||60),0)/L.length,sw=prev&&prev.genre!==r.genre&&concept!=='wide';
  feels(s,{core:(avg-44)*.2*w,radio:(hk-58)*.16*w+3,pure:(avg-54)*.24*w-(sw?9:0),party:(L.reduce((a,x)=>a+x.bpm,0)/L.length-104)*.08*w});shift(s,'radio',(hk-62)/900+pb/2500);shift(s,'pure',(avg-60)/1200);
  const lv=avg>=62?'hi':avg>=42?'mid':'lo',f=L.find(x=>x.feat)?.feat;say(s,'release',{t:title},lv,fans(s)>400?3:2);if(sw)say(s,'switch',{g:GENRES[r.genre].n.toLowerCase()});if(f){say(s,'collab',{f:f.n},undefined,2);s.buzz=clamp(s.buzz+f.tier*4);news(s,`${s.name} and ${f.n} share a song`,`“${L.find(x=>x.feat).title}” is out now.`,'me',1)}if(T==='Album')say(s,read.flow>60?'album':'albumlo',{t:title},undefined,2);
  if(s.label&&T!=='Single'){s.label.done++;if(s.label.done>=s.label.owed)note(s,`Your contract with ${s.label.n} is complete. New terms are open.`,'big')}
  s.rel.unshift(r);s.year.rel.push(r.id);note(s,`Released ${T==='Album'?'the album':T==='EP'?'the EP':'the single'} “${title}”. Critics average ${Math.round(rv)}.`,'big');if(fans(s)>500)news(s,`${s.name}, “${title}”: ${Math.round(rv)} out of 100`,r.rev[0].t,'me',1);return r;
}
function weekStreams(s,x){const F=fans(s),q=(x.q/58)**2.3,tr=s.trend[x.genre]*mod(s,'stream'),push=(s.label?s.label.push:1)*(1+(x.feat?x.feat.tier*.22:0)),G=s.seg;const loyal=F*.5*x.heat*(.55+G.core.m/125),disc=(s.buzz**1.9)*.9*x.heat*push*(1+Math.sqrt(F)/90)*(.6+G.radio.m/140)*(.72+(x.hook||60)/220);return(loyal*(.5+q*.5)+disc*q)*tr*rnd(.9,1.1)}

// ---------- shows ----------
function setRead(s,ids,v){const L=ids.map(i=>s.songs.find(x=>x.id===i)).filter(Boolean),R=roomOf(v),tips=[];if(!L.length)return{total:10,tips:['No songs chosen. You will be playing somebody else\'s hit.']};
  const fit=L.filter(x=>R.f(x)).length/L.length,mb=L.reduce((a,x)=>a+x.bpm,0)/L.length,best=[...L].sort((a,b)=>b.craft-a.craft)[0];let sh=0;
  if(L[0].bpm>=mb-2)sh+=30;else tips.push('Start with something faster.');if(L[L.length-1]===best||L.length===1)sh+=40;else tips.push(`Finish on “${best.title}”, your best.`);if(L.length<2||Math.max(...L.map(x=>x.bpm))-Math.min(...L.map(x=>x.bpm))>=10)sh+=30;else tips.push('Every song is the same speed.');
  if(fit<.6)tips.push(`This room wants: ${R.w.toLowerCase()}.`);if(!tips.length)tips.push('Good set. The room will like this.');return{total:fit*50+sh*.5,fit,tips}}
const STYLE={indie:l=>[[1,11,10].includes(l.ts),[0,5].includes(l.bot),[0,3].includes(l.shoe),[3,6].includes(l.glass),l.jewel===3,l.hl>0],soul:l=>[[3,6,5].includes(l.ts),l.jewel>0,[1,7].includes(l.hat),[1,6].includes(l.bot),l.lc>0,l.bk===4],synth:l=>[l.ts===6||l.ts===10,l.paint>0,l.shoe===2,l.hc>=5||l.hl>0,[3,5,4].includes(l.glass),l.gl>0],folk:l=>[[3,5].includes(l.ts),[1,8,10].includes(l.hat),[0,5].includes(l.shoe),l.beard>2,[1,7].includes(l.bot),l.pt===2||l.pt===6],jazz:l=>[[3,4,8].includes(l.ts),[1,7,11].includes(l.hat),l.glass>0,l.bot===1,l.shoe===0,l.bk===1],hiphop:l=>[[2,11].includes(l.ts),[3,2,6].includes(l.hat),[3,7].includes(l.jewel),[1,3].includes(l.shoe),l.bot===1,l.glass>0]};
const styleScore=(l,g)=>Math.min(100,STYLE[g](l).filter(Boolean).length*34);
function finishGig(s,g,perf,ids,o={}){
  const v=venueOf(g.venue),cap=vcap(s,v),list=gigSongs(s,ids),q=list.reduce((a,b)=>a+(b.craft||30),0)/list.length,draw=drawFor(s,v.c),slot=g.slot!==undefined?SLOTS[g.slot]:null,PR=slot||!v.tier?PRICES[1]:PRICES[s.opts.price],prod=(slot?[]:PROD.filter(p=>s.opts.prod.includes(p.id)&&!(p.min>v.tier)&&v.tier));
  let ppl=slot?cap*slot.fill*rnd(.85,1.05):Math.min(cap,draw*PR.draw*rnd(.82,1.18)+cap*[.55,.3,.17,.1,.06,.04,.03][v.tier]*rnd(.8,1.3));ppl=Math.max(4,Math.round(ppl));const full=ppl>=cap*.97;
  const bandS=s.band.length?s.band.reduce((a,b)=>a+(b.trait==='steady'?b.skill+6:b.skill),0)/s.band.length:0,big2=v.tier>=2&&s.band.length<2?-9:0,set=setRead(s,ids,v),L=s.stageLook||s.look,style=styleScore(L,s.genre);
  let sat=perf*.44+q*.2+s.sk.stage*.12+(s.band.length?(s.tight*.1+bandS*.08):s.sk.play*.13)+5+big2+(set.total-50)*.09+style*.025+(perk(s,'show')?4:0)+(slot?0:designScore(s,v));
  let pc=0;prod.forEach(p=>{pc+=p.p(v.tier);sat+=typeof p.sat==='function'?p.sat(v.tier):p.sat||0;if(p.seg)feels(s,p.seg);if(p.e)s.energy=clamp(s.energy+p.e)});
  if(has(s,'amp'))sat+=3;if(has(s,'lights')&&v.tier>1)sat+=4;if(has(s,'vintage'))sat+=2;if(s.band.some(b=>b.trait==='showboat'))sat+=2.5;if(s.energy<20)sat-=8;if(o.encore)sat+=4;sat=clamp(sat+rnd(-3,3));
  const fee=slot?slot.pay:v.tier===0?Math.round(ppl*rnd(.6,1.3)*(sat/45)):Math.round(ppl*TICKET[v.tier]*PR.k*[0,.5,.45,.36,.24,.15,.11][v.tier]),merch=has(s,'merch')?Math.round(ppl*.11*(sat/55)*(9+v.tier*2)*(s.seg.core.m/60)):0;
  let phys=0;for(const r of s.rel)if(r.stock)for(const k in r.stock){const n=Math.min(r.stock[k],Math.round(ppl*.02*FORMATS[k].share*(sat/50)));r.stock[k]-=n;r.phys=(r.phys||0)+n;s.stats.sales+=n;phys+=n*FORMATS[k].price}
  const trip=g.tour?0:travel(s,v.c),cut=s.manager?Math.round((fee+merch)*.15):0,net=fee+merch+phys-trip-cut-pc,before=fans(s);
  const nw=slot?ppl*.8:Math.max(ppl*.12,ppl-cityFans(s,v.c)*.085),nf=nw*((sat/100)**1.5)*(slot?.42:.8);gainFans(s,v.c,nf);if(v.tier>3)s.world+=nf*.7;
  s.money+=net;led(s,'Shows',net);if(net>0)s.stats.earned+=net;addRep(s,(sat-50)*(.012+v.tier*.009)*(slot?1.6:1));s.last=s.last||{};s.last[v.c]=s.week;s.buzz=clamp(s.buzz+(sat-35)*.05*(1+v.tier*.35));s.energy=clamp(s.energy-17-v.tier);s.mood=clamp(s.mood+(sat-46)*.15*(sat<46&&perk(s,'skin')?.4:1));
  train(s,'stage',1.3+v.tier*.25);s.tight=clamp(s.tight+3);s.contacts+=1;s.band.forEach(b=>b.loyal=clamp(b.loyal+(sat-48)*.05));list.forEach(x=>x.plays!==undefined&&x.plays++);
  feels(s,{party:(sat-50)*.16,core:(sat-48)*.09+PR.m*.5,radio:PR.m*.3});shift(s,'party',(sat-55)/2500);
  s.stats.gigs++;s.stats.best=Math.max(s.stats.best,Math.round(sat));g.done=true;if(full&&v.tier>=6&&!slot)s.stats.arena=true;if(g.tour&&g.last)s.stats.tour=Math.max(s.stats.tour,g.n);
  const V=s.vlog[v.id]=s.vlog[v.id]||{n:0,best:0};V.n++;const rec=sat>V.best&&V.n>1;V.best=Math.max(V.best,Math.round(sat));s.gigLog.unshift({w:s.week,v:v.id,c:v.c,ppl,cap,sat:Math.round(sat),net:Math.round(net),fest:!!slot,slot:g.slot});if(s.gigLog.length>160)s.gigLog.length=160;
  const line=sat>=85?pick(['They would not let you leave. Someone climbed a pillar.','The barman stopped pouring to listen.']):sat>=65?pick(['A proper night. Your ears are ringing happily.','They sang the last chorus without you.']):sat>=45?pick(['Good moments, a few holes. The front row was kind.','Polite, then warm, by the end.']):pick(['A long forty minutes. You sold one badge.','Someone clapped at the wrong time and then stopped.']);
  const n0=s.feed.length?s.feed[0].id:0,lv=sat>=68?'hi':sat>=46?'mid':'lo';say(s,'gig',{v:v.n,c:cityOf(v.c).n},lv,ppl>300?3:2);if(PR===PRICES[2]&&rnd()<.7)say(s,'price',{v:v.n});if(PR===PRICES[0]&&v.tier)say(s,'cheap',{v:v.n});const said=[];for(const f of s.feed){if(f.id===n0||said.length>3)break;said.push(f)}
  note(s,`${v.n}, ${cityOf(v.c).n}: ${ppl.toLocaleString('en-US')} people, score ${Math.round(sat)}. ${line}`,sat>=80?'big':'');if(full&&v.tier>1)news(s,`Sold out: ${s.name} at ${v.n}`,`${ppl.toLocaleString('en-US')} people, score ${Math.round(sat)}.`,'me',1);s.gigs=s.gigs.filter(x=>!x.done);
  return{ppl,cap,full,sat,fee,merch,phys,trip,cut,pc,net,fans:fans(s)-before,line,said,set,style,rec,slot};
}
