// Opening Act: the week, the shows, every click, and starting up.
// ---------- running the week ----------
const wait=ms=>new Promise(r=>{const t0=performance.now(),k=()=>fast||performance.now()-t0>ms?r():setTimeout(k,40);k()});
async function runWeek(){
  if(running)return;stopSong();if(tab!=='week'){tab='week';render()}running=true;fast=false;if(scrollY>60)scrollTo({top:0,behavior:'smooth'});
  while(S.day<7){
    const d=S.day,g=gigOn(S,S.week,d);
    if(g){running=false;render();return preGig(g)}
    const r=runDay(S,d),A=ACTS[r.id];S.day++;scene={k:A.at||'room',pose:A.pose,tod:r.id==='rest'?'night':r.id==='write'||r.id==='rehearse'?'dusk':'day'};cap={t:`${DAYS[d]}: ${A.n.toLowerCase()}`,x:r.text,u:r.up};if(!fast||r.ev)render();
    if(!fast)Music.ctx&&Music.blip([64,67,69,72,74,76,79][d],.06);
    if(r.ev){save();running=false;return eventDlg(r.ev)}
    await wait(1250);
  }
  running=false;const R=settle(S);cap=null;sel=0;scene={k:'room',pose:'play',tod:pick(['day','dusk','dusk','night'])};save(true);render();summary(R);
}
function eventDlg(id){const E=EVENTS.find(x=>x.id===id);open(`<h2>${E.t}</h2><p>${E.x}</p><div class="opt">${E.o.map((o,i)=>`<button data-a="ev" data-v="${i}" data-id="${id}">${o.t}</button>`).join('')}</div>`,0,1)}
function summary(R){
  const al=R.album&&S.rel.find(r=>r.id===R.album.id),first=S.rel.find(r=>r.type==='Album'&&r.week===S.week-2),said=S.feed.filter(f=>f.w===S.week-1).slice(0,2);
  open(`<h2>Week ${weekOf({week:S.week-1})} is done</h2><dl class="tiles sm"><div><dt>New fans</dt><dd>${R.fans>=0?'+':'−'}${big(Math.abs(R.fans))}</dd></div><div><dt>Plays</dt><dd>${big(R.streams)}</dd></div><div><dt>Approval</dt><dd>${Math.round(R.app)}</dd></div><div><dt>Cash</dt><dd>${cash(S.money)}</dd></div></dl>
  ${R.rank?`<div class="note"><span><b>You are now: ${R.rank.toLowerCase()}</b><br>${big(fans(S))} people would call themselves fans.</span></div>`:''}
  ${al?`<div class="card"><div class="pickc"><div>${cover(al.cover,al.title,S.name)}</div><div class="sec"><h3>${e(al.title)} is out today</h3>${reviews(al)}</div></div></div>`:''}${first?`<div class="note"><span><b>${e(first.title)}, first week</b><br>${big(first.streams)} plays and ${big(first.phys||0)} copies sold.</span></div>`:''}
  ${R.news.length?`<ul>${R.news.map(n=>`<li>${e(n)}</li>`).join('')}</ul>`:''}
  ${R.show?`<div class="note"><span><b>${SHOWS[R.show].n} is tonight</b><br>You are nominated for ${plur0b(myNoms(S.aw.nom).length)}.</span><button class="go" data-a="aw0">Go to the ceremony</button></div>`:''}
  ${R.goals.length?`<div class="note"><span><b>Milestone</b><br>${R.goals.map(g=>g.n).join('<br>')}</span></div>`:''}
  ${R.head?.length?`<div class="card"><h3>In the news</h3>${R.head.slice(0,3).map(n=>`<p>${e(n.h)}</p>`).join('')}</div>`:''}${said.map(f=>comment(f)).join('')}
  <details><summary>Money in and out</summary><div class="inc">${R.income.map(([n,v])=>`<span>${e(n)}</span><span>+${money(v)}</span>`).join('')}${R.costs.map(([n,v])=>`<span>${e(n)}</span><span>−${money(v)}</span>`).join('')}</div></details><div class="row"><button class="go" data-a="shut">Next week</button></div>`);
  if(R.goals.length||al){Music.init();Music.cheer(.35)}
}
function dressed(){if((A.changed||0)>2&&S.lookw!==S.week&&fans(S)>60){S.lookw=S.week;say(S,'look',{},undefined,1);feel(S,'core',2)}A.changed=0}

// ---------- gigs ----------
let pg=null;
const setMax=g=>{const t=venueOf(g.venue).tier;return g.slot!==undefined?[2,3,3,4][g.slot]:t?t>2?4:3:2};
const bestOrder=ids=>{const L=ids.map(i=>S.songs.find(x=>x.id===i)),b=[...L].sort((a,c)=>c.craft-a.craft)[0];return[...L.filter(x=>x!==b).sort((a,c)=>c.bpm-a.bpm),b].filter(Boolean).map(x=>x.id)};
function preGig(g){
  const v=venueOf(g.venue),mx=setMax(g),fest=g.slot!==undefined,R=roomOf(v),pool=S.songs.filter(x=>x.status!=='draft').sort((a,b)=>b.craft-a.craft);
  if(pg?.g!==g){const fit=[...pool].sort((a,b)=>b.craft+(R.f(b)?9:0)-a.craft-(R.f(a)?9:0));pg={g,ids:bestOrder(fit.slice(0,mx).map(x=>x.id))}}
  const rd=setRead(S,pg.ids,v),opts=PROD.filter(p=>!(p.min>v.tier)),cost=S.opts.prod.reduce((a,id)=>a+(opts.find(p=>p.id===id)?.p(v.tier)||0),0);
  open(`<div class="vhero">${roomPic(Venue.key(v),designArt(S,v))}<div><h2>Tonight: ${e(v.n)}</h2><p>${cityOf(v.c).n}, ${DAYS[g.day]}. ${fest?SLOTS[g.slot].n+'.':`Room for ${vcap(S,v).toLocaleString('en-US')}.`} The crowd likes: ${R.w.toLowerCase()}.</p></div></div>
  <div class="comp half"><div class="sec"><div class="head"><h3>Set list, up to ${mx}</h3><button data-a="order">Best order</button></div><div class="opt scr" style="max-height:290px">${pool.map(x=>`<button data-a="set" data-v="${x.id}" aria-pressed="${pg.ids.includes(x.id)}"><span>${pg.ids.includes(x.id)?pg.ids.indexOf(x.id)+1+'. ':''}${e(x.title)}</span><small>${songLine(x)}, craft ${Math.round(x.craft)}${R.f(x)?', suits this room':''}</small></button>`).join('')}</div>
  <div class="card">${meter('Set list',rd.total,1)}<ul>${rd.tips.map(t=>`<li>${e(t)}</li>`).join('')}</ul></div></div>
  <div class="sec">${fest||!v.tier?'':`<fieldset><legend>Ticket price</legend>${chips('price',PRICES.map((p,i)=>[i,p.n]),S.opts.price)}<small>${['More people, happier fans, less money.','Nobody complains.','More money, fewer people, and some will say so.'][S.opts.price]}</small></fieldset><fieldset><legend>The show${cost?`, ${money(cost)}`:''}</legend><div class="opt">${opts.map(p=>`<button data-a="prod" data-v="${p.id}" aria-pressed="${S.opts.prod.includes(p.id)}"><span>${p.n}${p.p(v.tier)?`, ${money(p.p(v.tier))}`:''}</span><small>${p.d}</small></button>`).join('')}</div></fieldset>`}
  <fieldset><legend>How hard should it be?</legend>${chips('level',Object.entries(Gig.LEVELS).map(([k,l])=>[k,l.n]),S.opts.level)}<small>${Gig.LEVELS[S.opts.level].d}</small></fieldset></div></div>
  ${S.energy<20?'<p><b>You are exhausted, and it will show.</b></p>':''}<div class="row"><button class="go" data-a="play">Play the show</button><button class="alt" data-a="auto">Let your skills decide</button></div>`,1,1);
}
function gigDone(r){
  const g=pg.g,o=finishGig(S,g,r.perf,pg.ids,{encore:r.encore});S.day=g.day+1;pg=null;save();
  open(`<h2>${r.encore?'They made you come back':o.sat>=85?'One for the ages':o.sat>=65?'A very good night':o.sat>=45?'You got through it':'Rough one'}</h2><dl class="tiles sm"><div><dt>Score</dt><dd>${Math.round(o.sat)}</dd></div><div><dt>New fans</dt><dd>+${big(o.fans)}</dd></div><div><dt>Crowd</dt><dd>${big(o.ppl)}</dd></div><div><dt>Take home</dt><dd>${money(o.net)}</dd></div></dl><p>${o.line}${o.full?' Every ticket went.':''}${o.rec?` Your best night yet at ${e(venueOf(g.venue).n)}.`:''}</p>
  ${r.trace?.length>8?`<div class="card"><h3>The room, second by second</h3>${chart1('trace',r.trace.map((v,i)=>[i,v]),{fmt:v=>String(Math.round(v)),xf:s=>`${Math.floor(s/60)}:${String(Math.round(s%60)).padStart(2,'0')}`,label:'Crowd energy',max:100,h:150,foot:0})}</div>`:''}
  ${o.said.length?`<div class="feed">${o.said.map(f=>comment(f)).join('')}</div>`:''}
  <details><summary>The details</summary><div class="inc"><span>People through the door</span><span>${o.ppl.toLocaleString('en-US')} of ${o.cap.toLocaleString('en-US')}</span>${r.acc!==undefined&&!r.skipped?`<span>Notes hit</span><span>${Math.round(r.acc*100)}%</span><span>Longest streak</span><span>${r.best}</span><span>Lift-offs</span><span>${r.lifts}</span>`:''}<span>Set list</span><span>${Math.round(o.set.total)}</span><span>Stage style</span><span>${Math.round(o.style)}</span><span>Fee</span><span>${money(o.fee)}</span>${o.merch?`<span>T-shirts</span><span>${money(o.merch)}</span>`:''}${o.phys?`<span>Records</span><span>${money(o.phys)}</span>`:''}${o.pc?`<span>Production</span><span>−${money(o.pc)}</span>`:''}${o.trip?`<span>Travel</span><span>−${money(o.trip)}</span>`:''}${o.cut?`<span>Odette's 15%</span><span>−${money(o.cut)}</span>`:''}</div></details><button class="go" data-a="resume">Load out</button>`,0,1);render();
}

// ---------- every click ----------
const A={
 full(){Shell.toggle()},
 continue(v){Shell.auto();const s=readLocal(+v);if(!s)return startScreen();useSlot(+v);S=s;tab='week';sel=S.day<7?S.day:0;cap=null;scene={k:'room',pose:'play',tod:'dusk'};render()},
 wset(v){const L=S?(sub.wear?S.stageLook:S.look):nu.look;wearSet(L,+v);if(S){save();const y=scrollY;render();scrollTo(0,y)}else{const y=$('.body').scrollTop;creator();$('.body').scrollTop=y}},saveo(v){const L=sub.wear?S.stageLook:S.look;S.outfits[+v]=Object.fromEntries(WEARK.map(k=>[k,L[k]||0]));save();render();toast(`Saved as outfit ${+v+1}.`)},wearo(v){Object.assign(sub.wear?S.stageLook:S.look,S.outfits[+v]);save();render()},
 create(){if(!freeSlot())return toast('All four careers are taken. Delete one to start another.');Shell.auto();nu=nu||freshNu();creator();scrollTo(0,0)},back(){startScreen()},
 del(v){const s=readLocal(+v);if(!s)return;open(`<h2>Delete ${e(s.name)}?</h2><p>${plur(s.week-1,'week')} of work, ${plur(s.songs.length,'song')} and ${big(fans(s))} fans. There is no way to get it back.</p><div class="row"><button data-a="delyes" data-v="${v}">Delete this career</button><button class="go" data-a="shut">Keep it</button></div>`)},delyes(v){ls(keyOf(+v),null);store?.at(+v).set({json:'',saved:Date.now()}).catch(()=>{});shut();startScreen()},ntab(v){nu.t=v;creator();$('.body').scrollTop=0},npose(v){nu.pose=v;creator()},
 nperk(v){const i=nu.perks.indexOf(v);if(i>=0)nu.perks.splice(i,1);else{if(nu.perks.length>1)nu.perks.shift();nu.perks.push(v)}const t=$('.body').scrollTop;creator();$('.body').scrollTop=t},
 perks(){A.pk=[...S.perks];open(`<h2>Choose two strengths</h2><p>They last for your whole career.</p>${perkList(A.pk,'gperk')}<button class="go" data-a="perkok" ${A.pk.length<2?'disabled':''}>That is me</button>`)},
 gperk(v){const i=A.pk.indexOf(v);if(i>=0)A.pk.splice(i,1);else{if(A.pk.length>1)A.pk.shift();A.pk.push(v)}const k=A.pk;again(()=>{open(`<h2>Choose two strengths</h2><p>They last for your whole career.</p>${perkList(k,'gperk')}<button class="go" data-a="perkok" ${k.length<2?'disabled':''}>That is me</button>`)})},
 perkok(){S.perks=[...A.pk];save();shut();render()},
 shuffle(){nu.look=randLook();nu.inst=pick(Object.keys(INST));nu.genre=pick(Object.keys(GENRES));creator()},
 shut(){shut();C=null;render()},hear(){shut();render();playSong(S.songs[0].id)},
 tab(v){shut();if(tab==='look'&&v!=='look')dressed();tab=v;render();scrollTo(0,0)},
 desk(){if(S.ideas<2||S.energy<8){A.tab('songs');return toast(S.ideas<2?'A song takes two ideas. Plan a writing day.':'Too tired to write. Rest first.')}compose()},rest(){let d=S.day;while(d<7&&(S.plan[d]==='rest'||gigOn(S,S.week,d)))d++;if(d>6)return toast('There is nothing left to cancel this week.');S.plan[d]='rest';save();render();toast(`${DAYS[d]} is now a day off.`)},
 sub(v){const i=v.indexOf(':');sub[v.slice(0,i)]=v.slice(i+1);render()},split(v){sub.split=+v;render()},wear(v){sub.wear=+v;if(+v&&!S.stageLook)S.stageLook={...S.look};render()},
 post(v){const p=POSTS[v],r=doPost(S,v);save();render();open(`<h2>${p.n}</h2><p>${r.t}</p><p class="ups"><b>${r.up.join(', ')}</b></p><button class="go" data-a="shut">Done</button>`)},
 reply(v,b){toast(replyTo(S,v,b.dataset.t));save();render()},
 club(){open(`<h2>Name the fan club</h2><label>Fan club<input type="text" id="clubn" maxlength="28" value="${e(S.club)}" autocomplete="off"></label><div class="row"><button class="go" data-a="clubok">Save</button><button data-a="shut">Cancel</button></div>`)},clubok(){S.club=$('#clubn').value.trim()||S.club;save();shut();render()},
 jab(v){toast(answerJab(S,v));save();render()},fest(v){toast(festApply(S,FESTS.find(f=>f.id===v)));save();render()},
 ask(v){const a=mates(S).find(m=>m.id===v),x=S.songs.find(y=>y.id===sub.song);if(!a||!x)return;askCollab(S,a,x,!!sub.split);toast('Asked. They will answer next week.');save();render()},
 mate(){const n=$('#mname').value.trim();if(!n)return toast('Type a name first.');if(mates(S).some(m=>m.n.toLowerCase()===n.toLowerCase()))return toast('They are already on the list.');S.mates.push({id:'m:'+uid(),n,g:$('#mg').value,tier:+$('#mt').value});sub.collabs='yours';save();render()},
 album(){stopSong();albumDlg()},acover(){S.project.cover=Math.floor(rnd(1e5));again(albumDlg)},aup(v){const L=S.project.ids,i=+v;[L[i-1],L[i]]=[L[i],L[i-1]];again(albumDlg)},adown(v){A.aup(+v+1)},aoff(v){S.project.ids.splice(+v,1);again(albumDlg)},aadd(v){S.project.ids.push(v);again(albumDlg)},aweeks(v){W0=+v;again(albumDlg)},
 aset(){const p=S.project;p.title=p.title.trim()||'Untitled';scheduleAlbum(S,W0);save(true);tab='records';shut();render();toast('The date is set. Now tell everyone.')},ascrap(){S.project=null;save();shut();render()},roll(v){const r=ROLL.find(x=>x.id===v);doRoll(S,v);toast(`${r.n}: done.`);save();render()},
 rec(v){stopSong();recordPage(v)},video(v,b){const x=makeVideo(S,S.rel.find(r=>r.id===b.dataset.id),+v);save();render();again(()=>recordPage(b.dataset.id));toast(`The video for “${x.title}” is up.`)},deluxe(v){deluxe(S,S.rel.find(r=>r.id===v),ready().sort((a,b)=>b.q-a.q).slice(0,4).map(x=>x.id));save(true);render();recordPage(v);toast('The deluxe edition is out.')},
 day(v){sel=+v;render()},act(v){let d=sel;if(d<S.day||gigOn(S,S.week,d))for(d=S.day;d<7&&gigOn(S,S.week,d);)d++;if(d>6)return;S.plan[d]=v;let n=d;for(let i=0;i<7;i++){n=(n+1)%7;if(n>=S.day&&!gigOn(S,S.week,n))break}sel=n;save();render()},
 run(){Music.init();if(S.aw.nom&&S.aw.nom.week<S.week&&myNoms(S.aw.nom).length)return ceremony();runWeek()},fast(){fast=true},
 ev(v,b){const r=resolveEvent(S,b.dataset.id,+v);save();open(`<h2>${EVENTS.find(x=>x.id===b.dataset.id).t}</h2><p>${r.text}</p><p class="ups"><b>${r.up.join(', ')}</b></p><button class="go" data-a="resume">Carry on</button>`,0,1);render()},
 resume(){shut();render();runWeek()},
 compose(){compose()},edit(v){compose(S.songs.find(x=>x.id===v))},record(v){stopSong();recordDlg(v)},
 cplay(v){const on=C.h?.alive&&C.kind===(v||'part');Music.stop();C.h=null;if(!on){stopSong();C.kind=v||'part';startDesk()}deskBtns()},
 cpart(v){C.part=v;C.pg=0;const on=C.h?.alive&&C.kind==='part';drawDesk();if(on)startDesk();deskBtns()},cpg(v){C.pg=+v;drawGrid()},
 cstep(v){C.step=v;drawDesk()},
 cq(v){const[i,k]=v.split(':');C.ans[+i]=+k;C.sk=null;drawDesk()},
 csketch(){C.sk=[0,1,2].map(()=>sketch(C.ans));Music.stop();C.h=null;C.hear=-1;drawDesk()},
 chear(v){const x=C.sk[+v],on=C.hear===+v&&Music.now;Music.stop();C.h=null;C.hear=-1;if(!on){Music.volume(S.opts.vol/100);Music.mix(GENRES[x.genre].mix);C.hear=+v;Music.play(x,{kind:['verse','hook'],loop:true})}drawDesk()},
 cuse(v){push();const x=C.sk[+v];for(const k of DKEYS)C.d[k]=x[k]??null;C.d.title=x.title;Music.stop();C.h=null;C.hear=-1;C.step='beat';drawDesk();toast('That is your starting point. Now make it yours.')},
 cbeat(v){push();const[g,i]=v.split(':'),q=GENRES[g].g[+i];C.d.beat={k:q.k,s:q.s,h:q.h,p:q.p||'................'};touched();drawBeat()},
 cbx(v){push();const[k,i]=v.split(':'),B=ownBeat(),c=B[k][+i],n=c==='.'?'x':c==='x'?'o':'.';B[k]=B[k].slice(0,+i)+n+B[k].slice(+i+1);if(n!=='.'&&!C.h?.alive)Music.hit(k);touched();drawBeat();$(`#beat [data-v="${v}"]`)?.focus({preventScroll:true})},
 cbclr(){push();C.d.beat={k:'.'.repeat(16),s:'.'.repeat(16),h:'.'.repeat(16),p:'.'.repeat(16)};touched();drawBeat()},
 ctap(){const t=performance.now(),T=C.taps=(C.taps||[]).filter(x=>t-x<6000&&t-(C.taps[C.taps.length-1]||t)<2000);T.push(t);if(T.length<3)return;C.d.bpm=Math.round(clamp(60000/((t-T[0])/(T.length-1)),60,170));$('#cbpm').value=C.d.bpm;$('#cbpmv').textContent=C.d.bpm;read();restartLoop()},
 cchd(v){push();const[i,d]=v.split(':'),c=[...progOf(C.d).d];c[+i]=+d;C.d.chd=c;if(!C.h?.alive)Music.chord(C.d,+d);touched();drawDesk()},
 cprog(v){push();C.d.prog=v;C.d.chd=null;touched();drawDesk()},
 cpad(v){const r=+v;Music.note(C.d,r);if(C.pc>=0&&C.h?.alive){push();C.d[C.part][C.pc%32]=r;const p=C.pc;touched();C.pc=p}},
 clay(v){push();const[s,k]=v.split(':'),L=C.d.lay=JSON.parse(JSON.stringify(C.d.lay||{})),a=L[s]=L[s]||[],i=a.indexOf(k);i>=0?a.splice(i,1):a.push(k);touched();drawDesk()},
 cline(){const t=pick(Object.values(THEMES)),l=pick(t.l.flat()),w=$('#cwords');push();C.d.words=(w.value.trim()?w.value.trim()+'\n':'')+l;drawDesk()},
 room(v){R0.room=+v;Music.room(+v);const t=dlg.scrollTop;drawRec();dlg.scrollTop=t},
 cadd(v){if(C.d.form.length>=11)return toast('Eleven sections is plenty.');push();const f=C.d.form,i=f.lastIndexOf('end');v==='end'||i<0||i<f.length-1?f.push(v):f.splice(i,0,v);drawForm();touched()},cdel(v){if(C.d.form.length<3)return;push();C.d.form.splice(+v,1);drawForm();touched()},cmv(v){const f=C.d.form,i=+v;if(!i)return;push();[f[i-1],f[i]]=[f[i],f[i-1]];drawForm();touched();$(`#cform [data-a=cmv][data-v="${i-1}"]`)?.focus()},
 cnew(){push();C.d[C.part]=genPart(C.d.genre,C.d.chd||C.d.prog,C.part);touched()},
 cvar(){push();const m=C.d[C.part],on=m.map((x,i)=>x>=0?i:-1).filter(i=>i>=0);for(let k=0;k<3&&on.length;k++){const i=pick(on);if(rnd()<.3){const j=(i+1)%32;if(m[j]<0){m[j]=m[i];m[i]=-1}}else m[i]=clamp(m[i]+pick([-2,-1,1,2]),0,7)}touched()},
 cclear(){push();C.d[C.part].fill(-1);touched()},
 cundo(){const u=C.undo.pop();if(!u)return;Object.assign(C.d,JSON.parse(u));const on=C.h?.alive;drawDesk();if(on)startDesk();deskBtns()},
 cdone(){const d=C.d;d.title=d.title.trim()||songTitle(d.theme);if(!d.mel.some(x=>x>=0))return toast('Draw at least a few chorus notes first.');let c;if(C.edit){const i=S.songs.findIndex(x=>x.id===d.id);c=craftOf(S,d);d.craft=c.total;d.q=d.craft*.7;S.songs[i]=d}else c=writeSong(S,d);C=null;stopSong();save();render();open(`<h2>“${e(d.title)}”</h2><p><span class="num">${Math.round(d.craft)}</span> craft. ${d.craft>=75?'You play it four times in a row. This is the one.':d.craft>=55?'That is a proper song.':d.craft>=38?'It has something. The next will have more.':'Everybody writes a few of these.'}</p><p class="lyr">${themeLines(d).map(e).join('<br>')}</p><div class="row"><button class="go" data-a="record" data-v="${d.id}">Record it</button><button data-a="shut">Keep it on paper</button></div>`)},
 studio(v){R0.st=v;drawRec()},
 mplay(){if(Music.now)Music.stop();else{stopSong();Music.volume(S.opts.vol/100);Music.mix(R0.m);Music.play(R0.x,{kind:'hook',loop:true})}$('#mplay').textContent=Music.now?'Stop the loop':'Play the loop'},
 mask(){R0.asks--;R0.said=mixHint(S,R0.x,R0.m);const t=dlg.scrollTop;drawRec();dlg.scrollTop=t},
 mdone(){Music.stop();const r=(R0.x.room=R0.room,recordSong(S,R0.x,STUDIOS.find(t=>t.id===R0.st),R0.m)),x=R0.x;save();render();open(`<h2>${r.rec>70?'That sounds expensive':r.rec>45?'That will do nicely':'It has character'}</h2><div>${meter('Mix',r.ms)}${meter('Sound',r.rec)}${meter('Craft',x.craft)}</div><p><span class="num">${Math.round(x.q)}</span> quality overall</p><div class="row"><button class="go" data-a="release">Release it</button><button data-a="shut">Hold on to it</button></div>`)},
 release(){stopSong();releaseDlg()},rcover(){L0.cover=Math.floor(rnd(1e5));drawRel()},
 rsong(v){const i=L0.ids.indexOf(v);if(i>=0){if(L0.ids.length>1)L0.ids.splice(i,1)}else if(L0.ids.length<6)L0.ids.push(v);const t=dlg.scrollTop;drawRel();dlg.scrollTop=t},
 rpromo(v){L0.promo=+v;const t=dlg.scrollTop;drawRel();dlg.scrollTop=t},
 rgo(){const o={...L0,title:L0.title.trim()||'Untitled'};const r=release(S,o);save(true);tab='records';render();Music.init();Music.cheer(.25);open(`<div class="pickc"><div>${cover(r.cover,r.title,S.name)}</div><div class="sec"><h2>${e(r.title)} is out</h2>${reviews(r)}</div></div><h3>First reactions</h3>${S.feed.slice(0,3).map(f=>comment(f)).join('')}<p>Plays come in at the end of each week. Shows and promotion keep them coming.</p><button class="go" data-a="shut">Done</button>`)},
 city(v){city=v;render()},pitch(v){const r=pitch(S,v);toast(r.t);save();render()},
 tourc(v){const i=tour.indexOf(v);i>=0?tour.splice(i,1):tour.push(v);render()},
 tour(){bookTour(S,tour,pick(['the '+pick(SONGWORDS[0])+' '+pick(SONGWORDS[1])+' tour']));tour=[];toast('Tour announced. Pack socks.');save();render()},
 hire(v){hire(S,S.cands.find(c=>c.id===v));save();render()},
 fire(v){const b=S.band.find(x=>x.id===v);S.band=S.band.filter(x=>x!==b);S.tight=clamp(S.tight-12);S.band.forEach(o=>o.loyal=clamp(o.loyal-5));note(S,`Let ${b.name} go.`);save();render()},
 sign(v){const o=S.offers.find(x=>x.id===v);signLabel(S,o);toast(`Signed to ${o.n}.`);save(true);render()},haggle(v){toast(haggle(S,S.offers.find(x=>x.id===v)));save();render()},refuse(){S.offers=[];addRep(S,1);save();render()},
 manager(){S.manager=!S.manager;save();render()},
 buy(v){const g=GEAR.find(x=>x.id===v);if(S.money<g.p)return;S.money-=g.p;S.gear.push(v);S.mood=clamp(S.mood+5);note(S,`Bought: ${g.n.toLowerCase()}.`);scene.k='room';save();render()},
 move(){const h=HOMES[S.home+1];if(S.money<h.buy)return;S.money-=h.buy;S.home++;S.mood=clamp(S.mood+12);note(S,`Moved: ${h.n}.`,'big');scene={k:'room',pose:'play',tod:'dusk'};save();render()},
 async export(){const code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));try{await navigator.clipboard.writeText(code);toast('Save code copied.')}catch{open(`<h2>Your save code</h2><textarea id="code" rows="6" readonly>${code}</textarea><button class="go" data-a="shut">Done</button>`);$('#code').select()}},
 import(){if(!S&&!freeSlot())return toast('All four careers are taken. Delete one first.');open(`<h2>Load a save code</h2><label>Paste it here<textarea id="code" rows="6"></textarea></label><p><small>${S?'This replaces the career you are playing.':'It goes into an empty place.'}</small></p><div class="row"><button class="go" data-a="doimport">Load it</button><button data-a="shut">Cancel</button></div>`)},
 doimport(){try{const s=valid(JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))));if(!s)throw 0;if(!S)useSlot(freeSlot());shut();app.innerHTML='';begin(s);toast('Career loaded.')}catch{toast('That code did not work. Copy the whole thing and try again.')}},
 title(){stopSong();save(true);S=null;nu=null;startScreen()},
 set(v){const mx=setMax(pg.g),i=pg.ids.indexOf(v);if(i>=0)pg.ids.splice(i,1);else{if(pg.ids.length>=mx)pg.ids.shift();pg.ids.push(v)}again(()=>preGig(pg.g))},order(){pg.ids=bestOrder(pg.ids);again(()=>preGig(pg.g))},prod(v){const i=S.opts.prod.indexOf(v);i>=0?S.opts.prod.splice(i,1):S.opts.prod.push(v);again(()=>preGig(pg.g))},price(v){S.opts.price=+v;again(()=>preGig(pg.g))},
 level(v){S.opts.level=v;again(()=>preGig(pg.g))},
 play(){dlg.close();Gig.start({s:S,gig:pg.g,songs:gigSongs(S,pg.ids),level:S.opts.level,done:gigDone})},auto(){gigDone({perf:autoPerf(S)})},
};
Object.assign(A,LIFEACT,DESIGNACT);
document.addEventListener('click',ev=>{
  const s=ev.target.closest('.play[data-song]');if(s){playSong(s.dataset.song);return}
  const n=ev.target.closest('[data-nu],[data-look]');if(n){const D=n.dataset;if(S&&D.look){const L=sub.wear?S.stageLook:S.look;if(L[D.look]!==+D.v)A.changed=(A.changed||0)+1;L[D.look]=+D.v;save();const y=scrollY;render();scrollTo(0,y);return}if(!nu)return;if(D.nu)nu[D.nu]=D.v;else nu.look[D.look]=+D.v;const k=D.nu?`[data-nu="${D.nu}"][data-v="${D.v}"]`:`[data-look="${D.look}"][data-v="${D.v}"]`,t=$('.body').scrollTop,y=scrollY;creator();$('.body').scrollTop=t;scrollTo(0,y);$(k)?.focus({preventScroll:true});return}
  const b=ev.target.closest('[data-a]');if(b&&!b.disabled&&A[b.dataset.a])A[b.dataset.a](b.dataset.v,b)});
document.addEventListener('keydown',ev=>{if((ev.key==='Enter'||ev.key===' ')&&ev.target.matches?.('g[role=button]')){ev.preventDefault();A[ev.target.dataset.a](ev.target.dataset.v,ev.target)}});
document.addEventListener('submit',ev=>{ev.preventDefault();if(ev.target.id==='newform'){nu.name=nu.name.trim()||'Nobody Yet';if(nu.perks.length<2)nu.perks.push(...Object.keys(PERKS).filter(k=>!nu.perks.includes(k)).sort(()=>rnd()-.5).slice(0,2-nu.perks.length));const s=newCareer(nu);nu=null;useSlot(freeSlot()||slot);begin(s);firstNote()}});
document.addEventListener('input',ev=>{const t=ev.target,v=t.value;
  if(t.id==='nname'&&nu){nu.name=v;$('.stagep h1').textContent=v||'\u00a0'}if(t.id==='atitle'){S.project.title=v;$('#acov').innerHTML=cover(S.project.cover,v,S.name)}if(t.id==='mtxt'){sub.md.txt=v;$('.mpv').innerHTML=merchArt(sub.md)}if(t.id==='vol'){S.opts.vol=+v;Music.volume(v/100);save()}
  if(t.id==='rtitle'){L0.title=v;dlg.querySelector('.pickc svg').outerHTML=cover(L0.cover,v,S.name)}
  if(t.id.startsWith('mx-')){R0.m[t.id.slice(3)]=v/100;Music.mix(R0.m)}
  if(C){if(t.id==='ctitle')C.d.title=v;if(t.id==='cwords'){C.d.words=v;$('#clyr').innerHTML=themeLines(C.d).slice(0,8).map(e).join('<br>')}if(t.id==='cbpm'){C.d.bpm=+v;$('#cbpmv').textContent=v;read()}}});
document.addEventListener('change',ev=>{const t=ev.target,v=t.value;if(t.id==='csong'){sub.song=v;render()}if(t.id==='sgsel'){sub.sg=v;render()}if(t.id==='rexcl'){L0.excl=v;const y=dlg.scrollTop;drawRel();dlg.scrollTop=y}if(t.id==='aexcl'){S.project.excl=v||null;again(albumDlg)}if(t.id==='dv'){sub.dv=v;render()}if(t.id==='fillp'&&v){PLANS[v][1].forEach((a,i)=>{if(i>=S.day)S.plan[i]=a});save();render()}if(t.id==='acon'){S.project.concept=v;again(albumDlg)}if(t.dataset.press){S.project.press[t.dataset.press]=+v;again(albumDlg)}if(!C)return;if(t.dataset.snd){push();const q={...C.d.snd};v?q[t.dataset.snd]=v:delete q[t.dataset.snd];C.d.snd=Object.keys(q).length?q:null;touched();return}const M={ctheme:'theme',cgenre:'genre',cprog:'prog',cmode:'mode',ckey:'key',cgroove:'groove'}[t.id];
  if(M){push();C.d[M]=M==='key'||M==='groove'?+v:v;if(M==='theme'){if(!C.edit)C.d.title=songTitle(v);drawDesk()}if(M==='genre'){const G=GENRES[v];C.d.bpm=Math.round((G.bpm[0]+G.bpm[1])/2);C.d.groove=0;Music.mix(G.mix);const on=C.h?.alive;drawDesk();$('#cgenre')?.focus();if(on)startDesk();deskBtns();return}touched()}
  if(t.id==='cbpm')restartLoop()});
addEventListener('pagehide',()=>save());

// ---------- boot ----------
function boot(d){const s=valid(d?.S);if(s){slot=d.slot||1;S=s;if(d.tab)tab=d.tab;render();cloud();return}
  startScreen();cloud().then(got=>{if(got&&!S&&!$('#newform')&&!dlg.open)startScreen()})}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S,tab,slot}));
hot?.ready?hot.ready(boot):boot(hot?.data??{});
