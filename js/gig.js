// Opening Act: the live show. Four lanes, your own songs, a crowd with opinions.
const Gig=(()=>{
  const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  const LANE=['#ff8f8a','#ffd36b','#7ee0cf','#8fa6ff'],KEYS=['d','f','j','k'],ALT=['arrowleft','arrowdown','arrowup','arrowright'],FONT='"Instrument Sans",Arial';
  const LEVELS={easy:{n:'Relaxed',gap:.5,win:1.35,hold:.75,d:'Fewer notes, wide timing'},mid:{n:'Standard',gap:.3,win:1,hold:.38,d:'Most of the melody, with held notes'},hard:{n:'Fiery',gap:.12,win:.8,hold:.34,d:'Every note. The crowd builds faster'}};
  const SHOUT={hot:['ONE MORE!','I love this one!','Louder!','Sing it!','Best night ever','My voice is gone','Marry me!','Again! Again!'],warm:['Ooh, this one','Nice!','Turn it up a bit','Who are they?','Good, aren\'t they','I know this bit'],cold:['Is this the support?','Another drink?','Hmm','When is the last bus?','Play something fast','I think I left the oven on']};
  let g=null;
  const img=(svg,vb='-120 -245 240 260',w=480,h=520)=>{const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${svg}</svg>`);return i};
  // pictures drawn to canvas cannot see the page's fonts, so the lettering travels inside them
  let fontCss='';fetch('fonts/shrikhand.woff2').then(r=>r.ok?r.blob():null).then(b=>{if(!b)return;const f=new FileReader();f.onload=()=>fontCss=`<style>@font-face{font-family:Shrikhand;src:url(${f.result})}</style>`;f.readAsDataURL(b)}).catch(()=>{});
  const touch=matchMedia('(pointer:coarse)').matches;
  const prod=id=>g.prod.includes(id);
  function start({s,gig,songs,level,done}){
    const root=document.getElementById('gig'),cv=root.querySelector('canvas'),v=venueOf(gig.venue);Music.init();const fest=gig.slot!==undefined;
    g={s,v,gig,fest,songs:[...songs],level:LEVELS[level],key:level,done,root,cv,c:cv.getContext('2d'),i:-1,crowd:fest?40:46,combo:0,best:0,hits:0,max:0,holds:0,lift:0,liftT:0,lifts:0,flash:[0,0,0,0],held:[0,0,0,0],ptr:{},pops:[],talk:[],conf:[],burst:[],notes:[],trace:[],paused:false,over:false,prod:fest?[]:PROD.filter(p=>s.opts.prod.includes(p.id)&&v.tier&&!(p.min>v.tier)).map(p=>p.id)};
    if(prod('supp'))g.crowd+=12;
    g.bg=img(fontCss+Venue.back(Venue.key(v))+designArt(s,v),'0 0 1200 500',1600,667);
    g.acts=[{im:img(person(s.stageLook||s.look,{pose:'play',inst:s.inst})),x:s.band.length?-.05:0,k:1.12}];
    s.band.forEach((b,i)=>g.acts.push({im:img(person(b.look,{pose:b.role==='drums'?'drums':b.role==='bass'?'bass':'play',inst:b.role==='keys'?'keys':'guitar'})),x:b.role==='drums'?.17:b.role==='bass'?.46:b.role==='keys'?-.4:-.72,k:b.role==='drums'?.86:.98,back:b.role==='drums'}));
    g.acts.sort((a,b)=>(b.back?1:0)-(a.back?1:0));
    g.heads=Array.from({length:84},(_,i)=>({x:(i*.618)%1,r:i%3,p:Math.random()*6.28,h:Math.random(),arm:Math.random()<.24,hair:Math.floor(Math.random()*4)}));
    root.hidden=false;document.body.classList.add('live');size();
    addEventListener('resize',size);addEventListener('keydown',kd);addEventListener('keyup',ku);cv.addEventListener('pointerdown',pd);addEventListener('pointerup',pu);addEventListener('pointercancel',pu);document.addEventListener('visibilitychange',vis);
    root.querySelector('#gpause').onclick=pause;root.querySelector('#gskip').onclick=skip;root.querySelector('#glift').onclick=lift;
    Music.volume(s.opts.vol/100);Music.crowd(.05);requestAnimationFrame(loop);
    ask(`<h2>${escx(v.n)}</h2><p>${cityOf(v.c).n}. ${songs.length>1?songs.length+' songs':'One song'} tonight. Hit each note as it reaches the line${level==='easy'?'':', and keep long ones held down'}.</p>${touch?'<p>Tap the four lanes. Use both thumbs. When the yellow bar is full, press the Lift button that appears.</p>':'<p class="keys"><kbd>D</kbd><kbd>F</kbd><kbd>J</kbd><kbd>K</kbd> or arrow keys, or tap the lanes.</p><p class="keys"><kbd class="w">Space</kbd> when the yellow bar is full, to lift the room.</p>'}<button class="go" data-g="go">Walk on</button>`,()=>next());
  }
  function ask(h,fn){const o=g.root.querySelector('.gask');o.innerHTML=h;o.hidden=false;o.onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;o.hidden=true;fn(b.dataset.g)};o.querySelector('button')?.focus()}
  function next(){
    g.i++;if(g.i>=g.songs.length)return finish();
    const song=g.songs[g.i],full=!song.mel?{...draftSong(g.s,'indie'),title:song.title}:song;g.song=full;g.combo=0;g.fit=roomOf(g.v).f(full);
    Music.mix(full.mix||GENRES[full.genre].mix);
    g.h=Music.play(full,{kind:'full',layers:layersOf(g.s),delay:2.2,onEnd:()=>{if(!g)return;g.h=null;Music.cheer(clamp(g.crowd/100,.1,1)*.6);if(g.crowd>70)confetti(50);setTimeout(()=>g&&!g.over&&between(),1100)}});
    let last=-9,ll=-1;g.notes=[];const L=g.h.arr.ev.filter(e=>e.k==='lead'),sp=g.h.spb;
    L.forEach((e,i)=>{const t=e.b*sp;if(t-last<g.level.gap)return;last=t;let l=Math.min(3,Math.floor(e.deg/2));if(l===ll&&Math.random()<.3)l=(l+(Math.random()<.5?1:3))%4;ll=l;const nx=L.slice(i+1).find(x=>x.b*sp-t>=g.level.gap),d=e.d*sp,room=nx?nx.b*sp-t-.12:d,hold=Math.min(d,room);g.notes.push({t,l,line:e.line,hold:hold>=g.level.hold?hold:0})});
    g.max+=g.notes.length;
  }
  function between(){if(g.i>=g.songs.length-1)return encore();
    const m=[...MOVES].sort(()=>Math.random()-.5).slice(0,3),up=g.songs[g.i+1];
    ask(`<h2>${g.crowd>75?'They are roaring.':g.crowd>50?'Warm applause.':g.crowd>28?'A few claps.':'You can hear the fridge behind the bar.'}</h2><p>Next: “${escx(up.title)}”. What do you do with the gap?</p><div class="mv">${m.map(x=>`<button data-g="${x.id}"><b>${x.n}</b><small>${x.d}</small></button>`).join('')}</div>`,id=>{const x=MOVES.find(y=>y.id===id),d=x.f(g.v,g.s,g.crowd)+rnd(-2,3);g.crowd=clamp(g.crowd+d);if(x.e)g.s.energy=clamp(g.s.energy+x.e);if(d>5){Music.cheer(.3);g.lift=clamp(g.lift+18)}pop(d>5?'They love it':d>0?'Nice':'Silence',.5,.3,d>0?'#ffd9d6':'#ff8f8a');next()})}
  function encore(){if(g.enc||g.crowd<76||g.fest)return finish();const more=g.s.songs.filter(x=>x.status!=='draft'&&!g.songs.includes(x)).sort((a,b)=>b.craft-a.craft).slice(0,3),opts=more.length?more:g.songs.slice(-1);
    ask(`<h2>They will not leave</h2><p>Stamping, whistling, one person on a chair. One more?</p><div class="mv">${opts.map(x=>`<button data-g="${x.id||'x'}"><b>${escx(x.title)}</b><small>${x.bpm?x.bpm+' bpm, craft '+Math.round(x.craft):'Again'}</small></button>`).join('')}<button data-g="no"><b>Bow and go</b><small>Leave them wanting it</small></button></div>`,id=>{if(id==='no')return finish();g.enc=true;g.s.energy=clamp(g.s.energy-6);g.songs.push(opts.find(x=>(x.id||'x')===id));Music.cheer(.6);confetti(80);next()})}
  const result=x=>({perf:x.perf,acc:x.acc,best:g.best,crowd:g.crowd,lifts:g.lifts,encore:!!g.enc&&g.i>=g.songs.length-1,trace:g.trace,...x});
  function finish(){if(g.over)return;g.over=true;const acc=g.max?g.hits/g.max:0,perf=clamp(acc*72+g.crowd*.27+Math.min(3,g.lifts)*1.6),d=g.done,r=result({perf,acc});Music.cheer(.6);confetti(g.crowd>60?140:20);setTimeout(()=>{close();d(r)},1700)}
  function skip(){if(!g||g.over)return;g.root.querySelector('.gask').hidden=true;if(Music.ctx.state==='suspended')Music.ctx.resume();Music.stop();const left=g.songs.length-Math.max(0,g.i),base=autoPerf(g.s),seen=g.notes.filter(n=>n.done).length+(g.max-g.notes.length),acc=seen>6?g.hits/seen:0,done=g.i+.5,perf=seen>6?(acc*100*done+base*left)/(done+left):base,d=g.done,r=result({perf:clamp(perf),acc,skipped:true});g.over=true;close();d(r)}
  function close(){removeEventListener('resize',size);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('pointerup',pu);removeEventListener('pointercancel',pu);document.removeEventListener('visibilitychange',vis);g.cv.removeEventListener('pointerdown',pd);g.root.hidden=true;document.body.classList.remove('live');Music.stop();Music.crowd(0);Music.mix(null);g=null}
  function pause(){if(!g||g.over||g.paused||!g.h)return;g.paused=true;Music.ctx.suspend();ask('<h2>Paused</h2><button class="go" data-g="go">Carry on</button>',()=>{g.paused=false;Music.ctx.resume()})}
  function vis(){if(document.hidden)pause()}
  const laneOf=k=>{const l=KEYS.indexOf(k);return l<0?ALT.indexOf(k):l};
  function kd(e){if(!g||e.repeat)return;const k=e.key.toLowerCase();if(k==='escape'||k==='p'){e.preventDefault();return pause()}if(!g.root.querySelector('.gask').hidden)return;if(k===' '){e.preventDefault();return lift()}const l=laneOf(k);if(l<0)return;e.preventDefault();g.held[l]=1;hit(l)}
  function ku(e){if(!g)return;const l=laneOf(e.key.toLowerCase());if(l>=0)g.held[l]=0}
  function pd(e){const b=g.cv.getBoundingClientRect(),x=e.clientX-b.left,{lx,lw}=g.geo,l=clamp(Math.floor((x-lx)/(lw/4)),0,3);e.preventDefault();g.ptr[e.pointerId]=l;g.held[l]=1;hit(l)}
  function pu(e){if(!g)return;const l=g.ptr[e.pointerId];if(l!==undefined){g.held[l]=0;delete g.ptr[e.pointerId]}}
  const now=()=>g.h?g.h.pos()*g.h.spb:-9;
  const lifted=()=>performance.now()<g.liftT;
  function lift(){if(!g||g.lift<100||!g.h||g.paused)return;g.lift=0;g.lifts++;g.liftT=performance.now()+8000;Music.cheer(.5);confetti(70);pop('Lift-off',.5,.3,'#fff');g.crowd=clamp(g.crowd+5)}
  function pop(t,x,y,c){g.pops.push({t,x,y,c,a:1})}
  function confetti(n){if(still())return;for(let i=0;i<n;i++)g.conf.push({x:Math.random(),y:-Math.random()*.3,v:.002+Math.random()*.003,s:Math.random()*6.28,c:['#ff8f8a','#ffd36b','#7ee0cf','#8fa6ff','#fff'][i%5]})}
  const gain=x=>{g.crowd=clamp(g.crowd+x*(lifted()?2:1)*(g.fit?1.12:.95)*(g.key==='hard'?1:g.key==='mid'?1.15:1.35)*(1+Math.min(g.combo,30)/60)*(1.25-g.crowd/130))};
  function hit(l){if(!g||g.paused||g.over)return;g.flash[l]=1;if(!g.h)return;const t=now(),w=.13*g.level.win;let b=null;for(const n of g.notes){if(n.done||n.l!==l)continue;const d=Math.abs(n.t-t);if(d<w&&(!b||d<Math.abs(b.t-t)))b=n}
    if(!b){if(g.notes.some(n=>!n.done&&Math.abs(n.t-t)<.5)){g.combo=0;g.crowd=clamp(g.crowd-.8)}return}
    b.done=true;b.hit=true;if(b.hold)b.on=true;const p=Math.abs(b.t-t)<.055*g.level.win;g.combo++;g.best=Math.max(g.best,g.combo);g.hits+=p?1:.72;gain(p?1.4:.85);g.lift=clamp(g.lift+(p?4.5:2.5)+(b.hold?2:0));Music.duck(1);g.burst.push({l,a:1,p});pop(p?'Perfect':'Good',(l+.5)/4,.9,LANE[l]);if(g.combo%25===0){Music.cheer(.35);pop(g.combo+' in a row',.5,.3,'#fff')}}
  function size(){const d=Math.min(2,devicePixelRatio||1),w=g.root.clientWidth,h=g.root.clientHeight;g.w=w;g.h0=h;g.cv.width=w*d;g.cv.height=h*d;g.c.setTransform(d,0,0,d,0,0);const lw=Math.min(w-24,Math.max(300,Math.min(520,w*.46)));g.geo={lx:(w-lw)/2,lw,hy:h-Math.max(84,h*.12),ty:h*.46}}
  function loop(){if(!g||g.root.hidden)return;requestAnimationFrame(loop);draw()}
  function draw(){
    const c=g.c,w=g.w,h=g.h0,t=now(),beat=g.h?g.h.pos():performance.now()/600,calm=still(),bob=calm?0:Math.max(0,Math.cos(beat*Math.PI*2))*(.3+g.crowd/110),{lx,lw,hy,ty}=g.geo,up=lifted(),T=g.v.tier,fl=h*.5;
    if(g.h&&!g.paused)for(const n of g.notes){
      if(!n.done&&t-n.t>.15*g.level.win){n.done=true;g.combo=0;g.crowd=clamp(g.crowd-1.7);Music.duck(.28);setTimeout(()=>Music.duck(1),380)}
      if(n.on){if(t>=n.t+n.hold-.1){n.on=false;n.full=true;g.holds++;gain(1.6);g.lift=clamp(g.lift+4);g.burst.push({l:n.l,a:1,p:1})}else if(!g.held[n.l]){n.on=false;n.broke=true;g.combo=0;g.crowd=clamp(g.crowd-.6)}else if(!calm&&Math.random()<.2)g.burst.push({l:n.l,a:.5})}}
    if(!g.paused){g.fr=(g.fr||0)+1;if(g.fr%40===0)Music.crowd(.02+g.crowd/100*.05*(1+T*.12));if(g.h&&g.fr%60===0)g.trace.push(Math.round(g.crowd));if(g.h&&g.fr%130===0&&g.talk.length<3){const L=SHOUT[g.crowd>70?'hot':g.crowd>40?'warm':'cold'];g.talk.push({t:pick(L),x:Math.random()<.5?rnd(.06,.24):rnd(.76,.94),a:1.6,row:Math.random()})}}
    // the room
    c.fillStyle='#22040e';c.fillRect(0,0,w,h);const bh=fl+h*.02;if(g.bg.complete&&g.bg.naturalWidth){const k=Math.max(w/1200,bh/440),iw=1200*k,ih=500*k;c.drawImage(g.bg,(w-iw)/2,bh-440*k,iw,ih)}
    c.fillStyle=up?'rgba(40,6,40,.2)':'rgba(34,4,14,.34)';c.fillRect(0,0,w,bh);
    const cols=['#ffd9d6','#ff8f8a','#8fa6ff','#ffd36b'],nb=T<1?1:T<3?3:T<5?5:7;for(let i=0;i<nb;i++){const bx=w*(i+.5)/nb,sw=calm?0:Math.sin(beat*Math.PI/(up?1:4)+i*1.7)*w*(up?.16:.09);c.globalAlpha=.1+.1*g.crowd/100+bob*.04+(up?.12:0);c.fillStyle=cols[(i+(up?Math.floor(beat*2):0))%4];c.beginPath();c.moveTo(bx-8,-10);c.lineTo(bx+8,-10);c.lineTo(w/2+(bx-w/2)*.6+sw+w*.12,fl+30);c.lineTo(w/2+(bx-w/2)*.6+sw-w*.12,fl+30);c.fill()}c.globalAlpha=1;
    if(prod('vis')&&T>0){const n=16,vw=Math.min(w*.7,620);for(let i=0;i<n;i++){const hh=calm?30:(Math.abs(Math.sin(beat*1.7+i*.8))*.7+.3)*h*.13*(.5+g.crowd/120);c.globalAlpha=.55;c.fillStyle=cols[(i+Math.floor(beat/4))%4];c.fillRect(w/2-vw/2+i*vw/n+2,h*.27-hh/2,vw/n-4,hh)}c.globalAlpha=1}
    if(T>=2){c.fillStyle='#16080f';c.fillRect(0,0,w,14);for(let i=0;i<nb*2;i++){c.fillStyle=cols[(i+Math.floor(beat))%4];c.fillRect(w*(i+.5)/(nb*2)-9,12,18,9)}}
    // stage, speakers, players
    {const f=Venue.floor(Venue.key(g.v));c.fillStyle=shade(f,.92);c.fillRect(0,fl-h*.07,w,h*.5);c.strokeStyle=shade(f,.7);c.lineWidth=1.5;for(let i=-9;i<10;i++){c.beginPath();c.moveTo(w/2+i*w*.07,fl-h*.07);c.lineTo(w/2+i*w*.12,fl+h*.05);c.stroke()}c.fillStyle=shade(f,1.35);c.fillRect(0,fl-h*.07,w,3)}c.fillStyle='#5a1a1f';c.fillRect(0,fl+h*.045,w,h);
    const ph=Math.min(h*.4,300,w*(g.acts.length>2?.5:.72)),sp=Math.min(w*.42,ph*1.35);
    [-1,1].forEach(d=>{const sx=w/2+d*Math.min(w*.46,sp*1.25),sh=Math.min(ph*(T>=3?1:.5),w*.34);c.fillStyle='#1d1420';c.fillRect(sx-sh*.2,fl-sh,sh*.4,sh);c.fillStyle='#5d4a50';for(let i=0;i<(T>=3?3:2);i++){c.beginPath();c.arc(sx,fl-sh*(.2+i*.3),sh*.12*(1+bob*.08),0,7);c.fill()}});
    if(prod('pyro')&&!calm&&g.h&&(up||beat%16<1.2&&beat>8))[-.8,-.3,.3,.8].forEach((d,i)=>{const fx=w/2+d*sp*1.1,fh=ph*(.5+Math.random()*.35);[['#e2572b',1],['#ffd36b',.62],['#fff3ef',.3]].forEach(([k,m])=>{c.fillStyle=k;c.globalAlpha=.85;c.beginPath();c.moveTo(fx-12*m,fl-h*.05);c.quadraticCurveTo(fx-16*m,fl-fh*m*.6,fx+Math.sin(beat*9+i)*6,fl-fh*m);c.quadraticCurveTo(fx+16*m,fl-fh*m*.6,fx+12*m,fl-h*.05);c.fill()})});c.globalAlpha=1;
    g.acts.forEach((a,i)=>{const k=ph*a.k,ax=w/2+a.x*sp,ay=fl+(a.back?-h*.03:h*.02),hop=calm?0:Math.abs(Math.sin((beat+i*.25)*Math.PI))*(up?11:5)*(.4+g.crowd/90);c.fillStyle='rgba(20,4,10,.35)';c.beginPath();c.ellipse(ax,ay,k*.24,k*.035,0,0,7);c.fill();if(a.im.complete&&a.im.naturalWidth)c.drawImage(a.im,ax-k*.4615,ay-k*.942-hop,k*.923,k)});
    // crowd: bounces, raises arms, holds up phones in slow songs
    const vis=Math.round(clamp(10+T*12+g.crowd*.12,8,84)),slow=g.song&&g.song.bpm<100;for(let row=0;row<3;row++){c.fillStyle=['#3d0b1c','#2f0715','#22040e'][row];const base=fl+h*(.085+row*.055);g.heads.slice(0,vis).forEach(p=>{if(p.r!==row)return;const R=h*(.026+row*.007),x=p.x*w,y=base-(calm?0:Math.abs(Math.sin(beat*Math.PI+p.p*.3))*h*.018*(g.crowd/70)*(up?1.6:1));c.beginPath();c.arc(x,y,R,0,7);c.fill();if(p.hair===1){c.beginPath();c.arc(x,y-R*.9,R*.45,0,7);c.fill()}else if(p.hair===2){c.beginPath();c.arc(x,y-R*.15,R*1.25,3.1,6.3);c.fill()}c.beginPath();c.ellipse(x,y+R*2.6,R*1.9,R*1.9,0,0,7);c.fill();
        if(g.crowd>58&&(p.arm||g.crowd>84&&p.h<.6||up&&p.h<.8)){const k=c.fillStyle,ex=x+R*1.5+(calm?0:Math.sin(beat*Math.PI*(slow?.5:1)+p.p)*R),ey=y-R*2.3;c.strokeStyle=k;c.lineWidth=R*.6;c.lineCap='round';c.beginPath();c.moveTo(x+R*1.2,y+R*1.6);c.lineTo(ex,ey);c.stroke();if(slow||p.h<.12){c.fillStyle='#cfe3ff';c.fillRect(ex-R*.35,ey-R*.9,R*.7,R*1.1);c.fillStyle=k}}});c.fillRect(0,fl+h*(.14+row*.055),w,h)}
    c.textAlign='center';g.talk.forEach(k=>{const y=fl+h*(.03+k.row*.05)-(1.6-k.a)*16;c.globalAlpha=Math.min(1,k.a);c.font=`600 ${w<520?13:15}px ${FONT}`;const m=c.measureText(k.t).width+20,x=clamp(k.x*w,m/2+6,w-m/2-6);c.fillStyle='#fff3ef';c.beginPath();c.roundRect(x-m/2,y-17,m,26,9);c.fill();c.beginPath();c.moveTo(x-5,y+8);c.lineTo(x+7,y+8);c.lineTo(x-2,y+17);c.fill();c.fillStyle='#2b0911';c.fillText(k.t,x,y+1);k.a-=.012});g.talk=g.talk.filter(k=>k.a>0);c.globalAlpha=1;
    // lanes
    const top=.5,X=(l,k)=>{const cx=lx+lw/2;return cx+(lx+lw*l/4-cx)*(top+(1-top)*k)},Y=k=>ty+(hy-ty)*k,kb=(h-ty)/(hy-ty),quad=(l0,l1,k0,k1)=>{c.beginPath();c.moveTo(X(l0,k0),Y(k0));c.lineTo(X(l1,k0),Y(k0));c.lineTo(X(l1,k1),Y(k1));c.lineTo(X(l0,k1),Y(k1));c.fill()};
    c.fillStyle=up?'rgba(70,8,52,.9)':'rgba(28,4,14,.88)';quad(0,4,0,kb);
    for(let l=0;l<4;l++){const a=Math.max(g.flash[l],g.held[l]*.5);if(a>.02){c.globalAlpha=a*.4;c.fillStyle=LANE[l];quad(l,l+1,0,kb);c.globalAlpha=1}g.flash[l]*=.86}
    c.strokeStyle=up?'rgba(255,217,214,.5)':'rgba(255,217,214,.22)';c.lineWidth=1.5;for(let l=0;l<=4;l++){c.beginPath();c.moveTo(X(l,0),ty);c.lineTo(X(l,kb),h);c.stroke()}
    const ahead=g.key==='hard'?1.35:1.75,K=q=>{const k=1-(q-t)/ahead;return k<=0?0:k**1.5};
    if(g.h){const b0=Math.ceil(g.h.pos());for(let b=b0;b<b0+8;b++){const k=K(b*g.h.spb);if(k>0){c.globalAlpha=b%4?.12:.34;c.beginPath();c.moveTo(X(0,k),Y(k));c.lineTo(X(4,k),Y(k));c.stroke()}}c.globalAlpha=1}
    for(let l=0;l<4;l++){const x0=X(l,1),x1=X(l+1,1),r=(x1-x0)/2;c.strokeStyle=LANE[l];c.lineWidth=3;c.beginPath();c.ellipse((x0+x1)/2,hy,r*.72,r*.34,0,0,7);c.stroke();if(w>620&&!touch){c.fillStyle='rgba(255,233,226,.75)';c.font='600 15px '+FONT;c.fillText(KEYS[l].toUpperCase(),(x0+x1)/2,hy+r*.34+24)}}
    if(g.h)for(let i=g.notes.length-1;i>=0;i--){const n=g.notes[i];
      if(n.hold&&!n.full&&!n.broke&&(!n.done||n.on)){const k0=K(n.t+n.hold),k1=n.on?1:Math.min(1.15,K(n.t));if(k1>0&&k1>k0){c.globalAlpha=n.on?.85:.5;c.fillStyle=LANE[n.l];quad(n.l+.34,n.l+.66,k0,k1);c.globalAlpha=1}}
      if(n.done&&n.hit)continue;const k=K(n.t);if(k<=0||k>1.25)continue;const x0=X(n.l,k),x1=X(n.l+1,k),r=(x1-x0)/2,x=(x0+x1)/2,y=Y(k);c.globalAlpha=n.done?.3:1;c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(x,y+r*.16,r*.7,r*.33,0,0,7);c.fill();c.fillStyle=LANE[n.l];c.beginPath();c.ellipse(x,y,r*.7,r*.33,0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.65)';c.beginPath();c.ellipse(x,y-r*.07,r*.4,r*.13,0,0,7);c.fill();c.globalAlpha=1}
    g.burst.forEach(b=>{const x=(X(b.l,1)+X(b.l+1,1))/2;c.globalAlpha=b.a;c.strokeStyle=b.p?'#fff':LANE[b.l];c.lineWidth=5*b.a;c.beginPath();c.ellipse(x,hy,lw/8*(1.7-b.a*.9),lw/18*(1.7-b.a*.9),0,0,7);c.stroke();b.a-=.06});g.burst=g.burst.filter(b=>b.a>0);c.globalAlpha=1;
    g.conf.forEach(p=>{p.y+=p.v;p.s+=.09;c.fillStyle=p.c;c.save();c.translate((p.x+Math.sin(p.s*.6)*.012)*w,p.y*h);c.rotate(p.s);c.fillRect(-4,-2.5*Math.abs(Math.cos(p.s)),8,5*Math.abs(Math.cos(p.s))+1);c.restore()});g.conf=g.conf.filter(p=>p.y<.8);
    g.pops.forEach(p=>{c.globalAlpha=Math.max(0,p.a);c.fillStyle=p.c;const B=p.y<.5;c.font=B?'36px Shrikhand,Georgia':'600 16px '+FONT;c.fillText(p.t,B?w/2:X(p.x*4,1),B?h*.32:hy-34-(1-p.a)*22);p.a-=B?.012:.035});g.pops=g.pops.filter(p=>p.a>0);c.globalAlpha=1;
    const cur=g.h&&[...g.notes].reverse().find(n=>n.t<=t+.15),line=t<-.2&&g.h?`“${g.song.title}”`:cur&&g.h?cur.line:'';
    if(line){c.font=`600 ${w<520?16:21}px ${FONT}`;const m=Math.min(w-20,c.measureText(line).width+32);c.fillStyle='rgba(28,4,14,.84)';c.beginPath();c.roundRect(w/2-m/2,ty-44,m,36,8);c.fill();c.fillStyle=g.crowd>75?'#ffd36b':'#fff3ef';c.fillText(line,w/2,ty-19,w-40)}
    const q=s=>g.root.querySelector(s);q('#gcrowd').style.transform=`scaleX(${g.crowd/100})`;q('#gliftb').style.transform=`scaleX(${up?(g.liftT-performance.now())/8000:g.lift/100})`;const lb=q('#glift');lb.hidden=!(g.lift>=100&&g.h);const tx=g.combo>2?g.combo+' in a row':g.song?`${g.song.title} (${Math.min(g.i+1,g.songs.length)} of ${g.songs.length})`:'';if(q('#gcombo').textContent!==tx)q('#gcombo').textContent=tx;
  }
  return{start,LEVELS,get g(){return g},hit,now,lift};
})();
