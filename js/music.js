// Opening Act: composition helpers and a small Web Audio band.
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));

// ---------- theory ----------
const degSemi=(mode,d)=>{const s=MODES[mode],n=((d%7)+7)%7;return s[n]+12*Math.floor(d/7)};
const chordDegs=(root,seven)=>seven?[root,root+2,root+4,root+6]:[root,root+2,root+4];
const isChordTone=(d,root,seven)=>chordDegs(root,seven).some(c=>c%7===d%7);
const mel2notes=m=>{const o=[];m.forEach((d,i)=>{if(d<0)return;let n=1;while(i+n<32&&m[i+n]<0&&n<4)n++;o.push({i,d,len:n})});return o};

// your own four chords, or one of the named sets
const progOf=song=>{const c=song.chd;if(!c)return PROGS.find(p=>p.id===song.prog);const m=PROGS.find(p=>p.d.join()===c.join());return m||{id:'own',n:'Your own',d:c,c:new Set(c).size<2?.7:.12}};
const beatOf=song=>song.beat||GENRES[song.genre].g[song.groove]||GENRES[song.genre].g[0];
function readBeat(song){if(!song.beat)return{v:85};const b=song.beat,n=t=>[...t].filter(x=>x!=='.').length,k=n(b.k),s=n(b.s),h=n(b.h);if(k+s+h+n(b.p||'')<3)return{v:12,t:'There is hardly a beat yet. Start with a kick on the first step.'};
  let v=20;const back=b.s[4]!=='.'||b.s[12]!=='.'||b.s[8]!=='.'||(b.p||'')[4]==='x';if(b.k[0]!=='.')v+=22;if(back)v+=24;if(k>=2&&k<=7)v+=12;if(h>=3)v+=12;if([...b.k].some((x,i)=>x!=='.'&&i%4))v+=10;
  return{v:Math.min(100,v),t:b.k[0]==='.'?'Put a kick on the very first step.':!back?'A snare on step 5 or 13 gives people something to clap to.':k>7?'That is a lot of kick drum.':h<3?'Hats would keep it moving.':''}}
function genMelody(genre,prog){
  const [lo,hi]=GENRES[genre].dens,dens=rnd(lo,hi),P=Array.isArray(prog)?prog:PROGS.find(p=>p.id===prog).d;
  const rhythm=()=>Array.from({length:8},(_,i)=>i===0?Math.random()<.8:Math.random()<dens*(i%2?.8:1.15));
  const rA=rhythm(),rB=rhythm(),m=Array(32).fill(-1);let cur=pick([2,3,4]),shape=[];
  for(let b=0;b<4;b++){
    const r=b%2?rB:rA;
    for(let i=0;i<8;i++){
      if(!r[i])continue;
      if(b===2&&shape[i]!==undefined&&Math.random()<.72)cur=shape[i];
      else cur=clamp(cur+pick([-2,-1,-1,0,1,1,2,b===2?2:0]),0,7);
      if(i%4===0){let best=cur,bd=9;for(let d=0;d<8;d++)if(isChordTone(d,P[b])&&Math.abs(d-cur)<bd){best=d;bd=Math.abs(d-cur)}cur=best}
      m[b*8+i]=cur;if(b===0)shape[i]=cur;
    }
  }
  if(m[24]<0)m[24]=pick([0,2,4]);
  return m;
}

const songChords=(song,part)=>{const d=progOf(song).d;return part==='bri'?d.map((_,i)=>d[(i+2)%4]):d};
// verses sit lower than the chorus and leave more air; a bridge goes somewhere new
const genPart=(genre,prog,part)=>{const m=genMelody(genre,prog);return part==='ver'?m.map((d,i)=>d<0||i%2&&Math.random()<.35?-1:Math.min(5,Math.max(0,d-2))):part==='bri'?m.map((d,i)=>d<0||i%4>1&&Math.random()<.5?-1:Math.min(7,d+1)):m};
const FORM0=['intro','verse','hook','hook','end'],FORM1=['intro','verse','hook','bridge','hook','end'],SECN={intro:'Intro',verse:'Verse',hook:'Chorus',bridge:'Bridge',end:'Ending'},SECP={hook:'mel',verse:'ver',bridge:'bri'};
// songs written before sections existed borrow a verse from their chorus
function fullSong(d){if(!d.ver)d.ver=d.mel.map((x,i)=>x<0||i%2&&(i+d.seed)%3?-1:Math.max(0,x-(x>4?2:1)));if(!d.bri)d.bri=genPart(d.genre,d.prog,'bri');if(!d.form)d.form=[...FORM0];return d}
function readForm(song){const f=song.form,mean=a=>{const n=a.filter(x=>x>=0);return n.length?n.reduce((x,y)=>x+y,0)/n.length:-1},n=k=>f.filter(x=>x===k).length,tips=[];let v=0;
  const h=n('hook'),i=f.indexOf('hook'),j=f.indexOf('verse');
  if(h>=2)v+=22;else tips.push('The chorus should come round at least twice.');if(j>=0&&j<i)v+=16;else tips.push('A verse before the first chorus gives it something to lift from.');
  if(n('bridge'))v+=12;else if(f.length>5)tips.push('A bridge would break up the repeats.');const len=f.length;if(len>=5&&len<=9)v+=8;else tips.push(len<5?'It is over very quickly.':'It goes on a while. Cut a section.');
  let run=0;f.forEach((x,k)=>{if(k>1&&x===f[k-1]&&x===f[k-2])run=1});if(run)tips.push('The same section three times in a row is too many.');else v+=8;
  const L=song.lay||{};if((L.verse||[]).length&&!(L.hook||[]).length)v+=6;else if(n('verse'))tips.push('Take one instrument out of the verse and the chorus will hit harder.');
  const a=mean(song.mel),b=mean(song.ver);if(b<0&&n('verse'))tips.push('The verse is empty.');else{const g=a-b;v+=g>=.7&&g<=4?18:g>0?9:0;if(g<.4&&n('verse'))tips.push('Keep the verse lower than the chorus, so the chorus lifts.')}
  if(!n('bridge')||mean(song.bri)>=0)v+=10;else tips.push('The bridge is empty.');return{v:clamp(v),tips}}

// Reads the hook the way a producer would. Returns 0-100 per quality and a note for each.
function analyse(song,others=[]){
  const G=GENRES[song.genre],P=progOf(song),m=song.mel,ns=mel2notes(m),n=ns.length;
  if(n<3)return{hook:5,harmony:10,shape:5,groove:20,fresh:20,form:10,craft:9,tips:['There is barely a tune yet. Paint some notes on the grid.']};
  const bar=b=>m.slice(b*8,b*8+8),sim=(a,b)=>{let s=0;for(let i=0;i<8;i++)s+=(a[i]>=0)===(b[i]>=0)?1:0;return s/8},same=(a,b)=>{let s=0,t=0;for(let i=0;i<8;i++)if(a[i]>=0||b[i]>=0){t++;if(a[i]===b[i])s++}return t?s/t:0};
  const near=(v,a,b,f)=>v<a?clamp(100-(a-v)*f):v>b?clamp(100-(v-b)*f):100;
  const rep=(sim(bar(0),bar(2))+sim(bar(1),bar(3)))/2,mot=Math.max(same(bar(0),bar(2)),same(bar(0),bar(1)),same(bar(1),bar(3)));
  const hook=.55*near(rep,.72,1,170)+.45*near(mot,.3,.85,170);
  let on=0,tot=0;ns.forEach(o=>{const w=o.i%4===0?2:1;tot+=w;if(isChordTone(o.d,P.d[o.i>>3],true))on+=w});
  const harmony=near(on/tot,.68,.95,190);
  const iv=ns.slice(1).map((o,i)=>Math.abs(o.d-ns[i].d)),steps=iv.filter(x=>x<=2).length/iv.length,flat=iv.filter(x=>x===0).length/iv.length;
  const ds=ns.map(o=>o.d),range=Math.max(...ds)-Math.min(...ds),top=ds.filter(d=>d===Math.max(...ds)).length;
  const shape=.35*near(steps,.65,.95,200)+.3*near(range,4,7,26)+.2*near(flat,0,.35,180)+.15*near(top,1,3,24);
  const dens=n/32,bpmFit=near(song.bpm,G.bpm[0],G.bpm[1],2.6),densFit=near(dens,G.dens[0],G.dens[1],320),off=ns.filter(o=>o.i%2).length/n;
  const bt=readBeat(song),groove=.35*bpmFit+.3*densFit+.2*near(off,.18,.55,220)+.15*bt.v;
  const pk=P.d.join(),used=others.filter(o=>o.genre===song.genre&&progOf(o).d.join()===pk).length;
  let copy=0;others.forEach(o=>{let s=0;for(let i=0;i<32;i++)if(o.mel[i]>=0&&o.mel[i]===m[i])s++;copy=Math.max(copy,s/n)});
  const fresh=clamp(98-P.c*34-used*9-clamp(copy-.35,0,1)*95+(G.progs.includes(P.id)?4:-2)+(G.modes.includes(song.mode)?0:4));
  const v={hook,harmony,shape,groove,fresh},tips=[];
  if(bt.t)tips.push(bt.t);
  if(rep<.72)tips.push('Bars one and three move differently. Repeating a rhythm makes it stick.');
  else if(mot>.85)tips.push('It repeats almost exactly. Change the ending of one bar.');
  if(on/tot<.68)tips.push('Several strong notes sit outside the chords. Shaded cells are the safe ones.');
  else if(on/tot>.95)tips.push('Every note agrees with the chords. One wrong-ish note would add tension.');
  if(range<4)tips.push('The tune stays in a narrow band. Reach for one high note.');
  if(steps<.65)tips.push('Lots of big leaps. Singers like steps.');
  if(bpmFit<90)tips.push(`Unusual tempo for ${G.n.toLowerCase()}, which sits around ${G.bpm[0]} to ${G.bpm[1]}.`);
  if(dens<G.dens[0])tips.push('A little sparse for the genre.');if(dens>G.dens[1])tips.push('Busy. Leave the singer somewhere to breathe.');
  if(off<.18)tips.push('Everything lands on the beat. Push a note or two off it.');
  if(copy>.5)tips.push('This is very close to one of your older songs.');
  if(!tips.length)tips.push('Nothing to fix. Go and record it.');
  const fm=song.form&&song.ver?readForm(song):null;v.form=fm?fm.v:60;if(fm?.tips.length)tips.splice(1,tips[0].startsWith('Nothing')?0:9,...fm.tips),tips[0].startsWith('Nothing')&&tips.shift();v.craft=.25*hook+.2*harmony+.18*shape+.14*groove+.12*fresh+.11*v.form;v.tips=tips.slice(0,3);return v;
}

const themeLines=(song)=>{const w=(song.words||'').split('\n').map(x=>x.trim()).filter(Boolean);if(w.length>3)return Array.from({length:8},(_,i)=>w[i%w.length].slice(0,60));if(w.length)return[...w.map(x=>x.slice(0,60)),...themeLines({...song,words:''})].slice(0,8);const L=THEMES[song.theme].l,o=song.seed%3;return[...L[o],...L[(o+1)%3]]};

// ---------- the band ----------
const Music=(()=>{
  let rg,ctx,master,buses={},rev,noise,ks={},timer=null,now=null,crowdG;
  const layersAll={drums:1,bass:1,chords:1,lead:1};
  function init(){
    if(ctx){ctx.resume();return ctx}
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.18;
    master=ctx.createGain();master.gain.value=.8;const lim=ctx.createDynamicsCompressor();lim.threshold.value=-5;lim.ratio.value=20;lim.knee.value=0;lim.attack.value=.001;lim.release.value=.08;const out=ctx.createGain();out.gain.value=.8;master.connect(comp);comp.connect(lim);lim.connect(out);out.connect(ctx.destination);
    noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const nd=noise.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    const ir=ctx.createBuffer(2,ctx.sampleRate*1.9,ctx.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*((1-i/d.length)**2.8)}
    rev=ctx.createConvolver();rev.buffer=ir;rg=ctx.createGain();rg.gain.value=.55;rev.connect(rg);rg.connect(master);
    [['drums',.9,.06],['bass',.4,0],['chords',.86,.26],['lead',1.05,.3]].forEach(([n,g,r])=>{
      const b=ctx.createGain(),t=ctx.createGain(),duck=ctx.createGain(),s=ctx.createGain();t.gain.value=g;s.gain.value=r;b.connect(t);t.connect(duck);duck.connect(master);duck.connect(s);s.connect(rev);buses[n]={in:b,base:t,duck,g};
    });
    crowdG=ctx.createGain();crowdG.gain.value=0;const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.Q.value=.5;src.connect(f);f.connect(crowdG);crowdG.connect(master);src.start();
    return ctx;
  }
  const hz=m=>440*2**((m-69)/12);
  function env(g,t,a,peak,dur,rel){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setValueAtTime(peak,t+Math.max(a,dur));g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(a,dur)+rel)}
  function osc(type,f,t,end,det=0){const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=det;o.start(t);o.stop(end);return o}
  function filt(type,f,q=.7){const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b}
  function nz(t,len,type,f,q,v,out){const s=ctx.createBufferSource();s.buffer=noise;const fl=filt(type,f,q),g=ctx.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(fl);fl.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+len+.02)}
  const V={
    kick(t,v,o){const s=osc('sine',150,t,t+.4),g=ctx.createGain();s.frequency.exponentialRampToValueAtTime(46,t+.11);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.34);s.connect(g);g.connect(o);nz(t,.02,'highpass',2500,.7,v*.3,o)},
    snare(t,v,o,soft){if(soft){nz(t,.14,'bandpass',3200,.6,v*.35,o);return}const s=osc('triangle',210,t,t+.16),g=ctx.createGain();s.frequency.exponentialRampToValueAtTime(140,t+.09);g.gain.setValueAtTime(v*.55,t);g.gain.exponentialRampToValueAtTime(.0001,t+.13);s.connect(g);g.connect(o);nz(t,.2,'highpass',1500,.6,v*.55,o)},
    clap(t,v,o){[0,.012,.024].forEach((d,i)=>nz(t+d,i===2?.16:.02,'bandpass',1300,1.1,v*.9,o))},
    hat(t,v,o,open){nz(t,open?.16:.045,'highpass',7600,.8,v*.34,o)},
    crash(t,o){nz(t,1.3,'highpass',5200,.4,.22,o)},
    bass(t,m,dur,v,o,kind){
      const g=ctx.createGain(),e=t+dur+.14;
      if(kind==='sub'){const s=osc('sine',hz(m),t,e+.2);s.frequency.setValueAtTime(hz(m)*1.6,t);s.frequency.exponentialRampToValueAtTime(hz(m),t+.04);const h=osc('triangle',hz(m)*2,t,e+.2),hg=ctx.createGain();hg.gain.value=.18;s.connect(g);h.connect(hg);hg.connect(g);env(g,t,.006,v*.95,dur,.14);g.connect(o);return}
      const f=filt('lowpass',kind==='pulse'?900:kind==='pick'?1100:620,1.6);f.frequency.setValueAtTime(f.frequency.value*1.7,t);f.frequency.exponentialRampToValueAtTime(f.frequency.value*.5,t+.22);
      const s=osc(kind==='pulse'?'sawtooth':kind==='pick'?'sawtooth':'triangle',hz(m),t,e+.1);s.connect(f);
      const b=osc('sine',hz(m),t,e+.1),bg=ctx.createGain();bg.gain.value=.7;b.connect(bg);bg.connect(g);
      f.connect(g);env(g,t,.008,v*(kind==='round'||kind==='walk'?.85:.5),dur,.1);g.connect(o)},
    string(m){ // Karplus-Strong pluck, cached per note
      if(ks[m])return ks[m];const sr=ctx.sampleRate,N=Math.max(2,Math.round(sr/hz(m)-.5)),len=Math.floor(sr*1.9),b=ctx.createBuffer(1,len,sr),d=b.getChannelData(0),r=new Float32Array(N);
      let lp=0;for(let i=0;i<N;i++){lp=lp*.45+(Math.random()*2-1)*.55;r[i]=lp}
      const damp=m>70?.993:.9965;let p=0;for(let i=0;i<len;i++){const q=(p+1)%N;d[i]=r[p];r[p]=(r[p]+r[q])*.5*damp;p=q}
      let mx=0;for(let i=0;i<len;i++)mx=Math.max(mx,Math.abs(d[i]));for(let i=0;i<len;i++)d[i]/=mx||1;return ks[m]=b},
    pluck(t,m,dur,v,o,bright=3200){const s=ctx.createBufferSource();s.buffer=V.string(m);const g=ctx.createGain(),f=filt('lowpass',bright,.4);g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+dur);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.16);s.connect(f);f.connect(g);g.connect(o);s.start(t);s.stop(t+Math.min(1.9,dur+.2))},
    ep(t,m,dur,v,o){const c=osc('sine',hz(m),t,t+dur+.5),md=osc('sine',hz(m)*2,t,t+dur+.5),mg=ctx.createGain(),g=ctx.createGain();mg.gain.setValueAtTime(hz(m)*1.3*v*3,t);mg.gain.exponentialRampToValueAtTime(hz(m)*.12,t+.5);md.connect(mg);mg.connect(c.frequency);c.connect(g);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(v*.34,t+Math.max(.2,dur));g.gain.exponentialRampToValueAtTime(.0001,t+dur+.35);g.connect(o)},
    keys(t,m,dur,v,o){const g=ctx.createGain(),f=filt('lowpass',2300,.5);[['triangle',1,0],['sawtooth',1,4],['sine',2,-3]].forEach(([w,k,d],i)=>{const s=osc(w,hz(m)*k,t,t+dur+.5,d),sg=ctx.createGain();sg.gain.value=[.8,.22,.25][i];s.connect(sg);sg.connect(f)});f.connect(g);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.45);g.connect(o)},
    pad(t,m,dur,v,o){const g=ctx.createGain(),f=filt('lowpass',700,.8);f.frequency.linearRampToValueAtTime(1900,t+dur*.6);[-9,7].forEach(d=>osc('sawtooth',hz(m),t,t+dur+.6,d).connect(f));f.connect(g);env(g,t,.08,v*.42,dur*.9,.5);g.connect(o)},
    voice(t,m,dur,v,o,vow=0){ // three formants over a saw: a wordless singer
      const F=[[730,1090,2440],[400,1900,2550],[520,900,2400],[350,800,2300]][vow%4],e=t+dur+.22,s=osc('sawtooth',hz(m)*.985,t,e),g=ctx.createGain(),mix=ctx.createGain();
      s.frequency.exponentialRampToValueAtTime(hz(m),t+.05);const l=osc('sine',5.4,t,e),lg=ctx.createGain();lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(hz(m)*.011,t+Math.min(.35,dur));l.connect(lg);lg.connect(s.frequency);
      F.forEach((f,i)=>{const b=filt('bandpass',f,[5,8,10][i]),bg=ctx.createGain();bg.gain.value=[1,.55,.22][i];s.connect(b);b.connect(bg);bg.connect(mix)});
      const body=filt('lowpass',560,.5),bg=ctx.createGain();bg.gain.value=.22;s.connect(body);body.connect(bg);bg.connect(mix);
      nz(t,.05,'highpass',4000,.5,v*.08,g);mix.connect(g);env(g,t,.028,v*1.5,dur,.14);g.connect(o)},
  };
  const soundOf=song=>{const G=GENRES[song.genre],s=song.snd;return s?{...G,chord:s.c||G.chord,bass:s.b||G.bass}:G};
  const LAYK={kick:'drums',snare:'drums',hat:'drums',clap:'drums',crash:'drums'};
  const SECT={hook:['hook'],verse:['verse'],full:['intro','verse','hook','hook','end']};
  function arrange(song,kind='hook'){
    const G=soundOf(song),P0=songChords(song),PB=songChords(song,'bri'),root=48+((song.key+5)%12)-5,mode=song.mode,sev=song.genre==='jazz'||song.genre==='soul',gr=beatOf(song),ev=[];
    const sw=G.swing||.5,at=s=>{const e=G.swing&&song.genre==='jazz'?2:1,u=s/e,b=Math.floor(u/2)*2,f=u-b;return(b+(f<=1?f*sw*2:sw*2+(f-1)*(2-sw*2)))*e/4};
    const lines=themeLines(song);let bar=0;const bars0=[];
    for(const sec of kind==='full'&&song.form?song.form:SECT[kind]||kind){const P=sec==='bridge'?PB:P0,e0=ev.length;
      const nb=sec==='intro'?2:sec==='end'?1:4;bars0.push({sec,bar});
      for(let b=0;b<nb;b++){
        const B=(bar+b)*4,ch=P[sec==='intro'?b*2:b%4],end=sec==='end';
        const cds=chordDegs(end?0:ch,sev).map(d=>root+degSemi(mode,d)).map(n=>n>67?n-12:n);
        if(end){ev.push({b:B,k:'crash'},{b:B,k:'kick',v:.9});cds.forEach(n=>ev.push({b:B,k:'chord',n,d:3.4,v:.34}));ev.push({b:B,k:'bass',n:root-12+degSemi(mode,0),d:3,v:.7});continue}
        for(let s=0;s<16;s++){
          const q=B+at(s),K=gr.k[s],S=gr.s[s],H=gr.h[s],lite=sec==='intro';
          if(!lite||b===1){if(K!=='.')ev.push({b:q,k:'kick',v:K==='x'?.9:.45});if(S!=='.')ev.push({b:q,k:'snare',v:S==='x'?.8:.4,soft:S==='o'||song.genre==='folk'||song.genre==='jazz'})}
          if((!lite||b===1)&&gr.p&&gr.p[s]!=='.')ev.push({b:q,k:'clap',v:gr.p[s]==='x'?.7:.35});
          if(H!=='.')ev.push({b:q,k:'hat',v:(H==='x'?.6:.3)*(s%4?.8:1),open:false});
        }
        if(b===0&&(sec==='hook'||sec==='bridge')&&kind==='full')ev.push({b:B,k:'crash'});
        // chords
        const st=G.chord==='strum'?[0,3,6,8,11,14]:G.chord==='pick'?[0,2,4,6,8,10,12,14]:G.chord==='pad'?[0]:song.genre==='jazz'?[0,6,11]:song.genre==='hiphop'?[0,10]:[0,6,10];
        st.forEach((s,i)=>{const d=((st[i+1]??16)-s)/4;
          if(G.chord==='pick'){const n=cds[[0,2,1,2,0,2,1,2][i]%cds.length];ev.push({b:B+at(s),k:'chord',n:n+(i%4===3?12:0),d:d*2,v:.42})}
          else cds.forEach((n,j)=>ev.push({b:B+at(s)+(G.chord==='strum'?j*.02:0),k:'chord',n,d,v:(G.chord==='strum'?.26:.24)*(s%8?.8:1)}))});
        // bass
        const br=root-12+degSemi(mode,ch),bl=br>50?br-12:br;
        if(sec!=='intro'){
          if(G.bass==='walk'){const nx=P[(b+1)%4];[ch,ch+2,ch+4,nx+(nx>ch?-1:1)].forEach((d,i)=>{let n=root-12+degSemi(mode,d);if(n>52)n-=12;ev.push({b:B+i,k:'bass',n,d:.85,v:.62})})}
          else{const pt=G.bass==='pick'?[0,2,4,6,8,10,12,14]:G.bass==='pulse'?[0,2,3,6,8,10,11,14]:G.bass==='sub'?[0,7,10]:[0,6,8,14];pt.forEach((s,i)=>ev.push({b:B+at(s),k:'bass',n:bl+(G.bass==='pulse'&&i%2?12:0)+(s===14&&G.bass!=='pick'?7:0),d:Math.min(1.6,((pt[i+1]??16)-s)/4*.9),v:.62}))}
        }
        // lead
        if(SECP[sec]){const own=sec==='hook'?song.mel:sec==='verse'?song.ver:song.bri||song.mel,old=sec==='verse'&&!song.ver;
          mel2notes(own||song.mel).filter(o=>o.i>>3===b).forEach((o,j,arr)=>{
            if(old&&o.i%2&&(o.i+song.seed)%3)return;
            const d=old?Math.max(0,o.d-(o.d>4?2:1)):o.d,start=B+at((o.i%8)*2);let n=root+12+degSemi(mode,d);
            ev.push({b:start,k:'lead',n,d:Math.max(.4,o.len*.5*.92),v:.5,deg:o.d,hard:o.i%2===0,line:lines[(sec==='hook'?b:b+(sec==='verse'?2:4))%lines.length],w:j/arr.length,alt:sec!=='hook',vow:(o.i+song.seed)%4,hn:sec==='hook'&&kind==='full'?root+12+degSemi(mode,d+2):0})});
        }
      }
      const mute=song.lay?.[sec];if(mute?.length){const keep=ev.splice(e0).filter(x=>!mute.includes(LAYK[x.k]||x.k));ev.push(...keep)}
      bar+=nb;
    }
    return{ev:ev.sort((a,b)=>a.b-b.b),beats:bar*4,parts:bars0};
  }
  function fire(e,t,spb,song,L){
    const G=soundOf(song),D=buses.drums.in;
    if(e.k==='kick')L.drums&&V.kick(t,e.v,D);else if(e.k==='snare')L.drums&&V.snare(t,e.v,D,e.soft);else if(e.k==='hat')L.drums&&V.hat(t,e.v,D);else if(e.k==='clap')L.drums&&V.clap(t,e.v,D);else if(e.k==='crash')L.drums&&V.crash(t,D);
    else if(e.k==='bass')L.bass&&V.bass(t,e.n,e.d*spb,e.v,buses.bass.in,G.bass);
    else if(e.k==='chord'){if(!L.chords)return;const o=buses.chords.in,d=e.d*spb;G.chord==='strum'?V.pluck(t,e.n,d,e.v*1.3,o,2600):G.chord==='pick'?V.pluck(t,e.n,d,e.v*1.4,o,3400):G.chord==='pad'?V.pad(t,e.n,d,e.v,o):G.chord==='keys'?V.keys(t,e.n,d,e.v,o):V.ep(t,e.n,d,e.v*.9,o)}
    else if(e.k==='lead'){if(!L.lead)return;const o=buses.lead.in,d=e.d*spb;const gst=song.feat&&e.alt;V.voice(t,e.n-(gst?12:0),d,e.v*(gst?1.25:1),o,gst?(e.vow+2)%4:e.vow);const I=song.snd?.l||song.inst;I==='guitar'?V.pluck(t,e.n,d,e.v*.5,o):I==='keys'?V.ep(t,e.n+12,d,e.v*.16,o):I==='sampler'?V.keys(t,e.n,d,e.v*.2,o):0;if(e.hn)V.voice(t,e.hn,d,e.v*.32,o,e.vow)}
  }
  function play(song,{kind='hook',loop=false,layers=layersAll,onEnd,delay=.12,rate=1}={}){
    init();stop();room(song.room??1);const arr=arrange(song,kind),spb=60/song.bpm/rate,h={arr,spb,song,layers,start:ctx.currentTime+delay,alive:true,loops:0,kind,loop};
    let i=0;h.pos=()=>(ctx.currentTime-(ctx.outputLatency||ctx.baseLatency||0)-h.start)/spb;
    h.update=()=>{const a=arrange(song,kind);h.arr=a;const p=((ctx.currentTime+.14-h.start)/spb)-h.loops*a.beats;i=a.ev.findIndex(e=>e.b>=p);if(i<0)i=a.ev.length};
    const tick=()=>{if(!h.alive)return;const until=ctx.currentTime+.14;
      for(;;){if(i>=h.arr.ev.length){if(loop){i=0;h.loops++}else break}const e=h.arr.ev[i],t=h.start+(h.loops*h.arr.beats+e.b)*spb;if(t>until)break;if(t>ctx.currentTime-.05)fire(e,Math.max(t,ctx.currentTime),spb,song,h.layers);i++}
      if(!loop&&ctx.currentTime>h.start+h.arr.beats*spb+.2){stop();onEnd&&onEnd()}};
    timer=setInterval(tick,25);now=h;tick();return h;
  }
  function stop(){if(timer)clearInterval(timer);timer=null;if(now){now.alive=false;now=null}if(ctx){duck(1)}}
  const ramp=(p,v,s=.05)=>{p.cancelScheduledValues(ctx.currentTime);p.setTargetAtTime(v,ctx.currentTime,s)};
  function mix(m){init();for(const k in buses)ramp(buses[k].base.gain,(m?m[k]*1.25:1)*buses[k].g)}
  function duck(v){if(ctx)ramp(buses.lead.duck.gain,v,.02)}
  function crowd(v){if(ctx)ramp(crowdG.gain,v,.35)}
  function cheer(v=.3){init();const t=ctx.currentTime;for(let i=0;i<26;i++)nz(t+Math.random()*1.3,.05+Math.random()*.05,'bandpass',900+Math.random()*1700,1.2,v*.5,master);crowdG.gain.cancelScheduledValues(t);crowdG.gain.setTargetAtTime(v*.34,t,.12);crowdG.gain.setTargetAtTime(0,t+1.3,.5)}
  function blip(n=76,v=.12){init();V.ep(ctx.currentTime,n,.09,v,buses.chords.in)}
  function miss(){nz(ctx.currentTime,.05,'bandpass',300,2,.25,master)}
  function note(song,d){init();const root=48+((song.key+5)%12)-5;V.voice(ctx.currentTime,root+12+degSemi(song.mode,d),.22,.4,buses.lead.in,0)}
  function room(v){init();ramp(rg.gain,[.12,.55,1.25][v]??.55)}
  function chord(song,d){init();const s=song.key,root=48+((s+5)%12)-5,G=soundOf(song);chordDegs(d,song.genre==='jazz'||song.genre==='soul').map(x=>root+degSemi(song.mode,x)).map(n=>n>67?n-12:n).forEach((n,i)=>fire({k:'chord',n,d:1.6,v:.34},ctx.currentTime+i*.012,.5,song,layersAll))}
  function hit(k){init();const t=ctx.currentTime,D=buses.drums.in;k==='k'?V.kick(t,.9,D):k==='s'?V.snare(t,.8,D):k==='h'?V.hat(t,.6,D):V.clap(t,.7,D)}
  function volume(v){init();ramp(master.gain,v)}
  return{init,play,stop,mix,duck,crowd,cheer,blip,miss,note,volume,arrange,soundOf,room,chord,hit,get now(){return now},get ctx(){return ctx}};
})();
