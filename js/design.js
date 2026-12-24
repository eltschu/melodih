// Opening Act: your own stage set. Backdrops, props and lights that go up in every room big enough.
const DESIGN={
 drop:['Backdrop',{none:['Nothing',0,0,0],name:['Painted banner',70,1,1],sun:['Sunburst',160,1,1.2],night:['Night sky',160,1,1.2],drape:['Velvet drapes',320,2,1.6],eye:['Giant eye',480,2,1.8],flower:['Paper flowers',420,2,1.8],wall:['Light wall',2600,3,2.6]}],
 prop:['On the stage',{none:['Nothing',0,0,0],lamps:['Two old lamps',60,1,.8],palms:['Potted palms',120,1,1],amps:['Wall of amps',650,2,1.5],moon:['Hanging moon',540,2,1.6],ball:['Mirror ball',380,2,1.5],initials:['Giant initials',900,2,1.8],octo:['Inflatable octopus',3800,3,2.6]}],
 light:['Lights',{none:['House lights',0,0,0],bulbs:['Bulb strings',50,1,.8],two:['Two colours',220,1,1.2],frame:['Neon frame',700,2,1.6],laser:['Lasers',2900,3,2.4]}],
};
const DCOL=['#d8402b','#ff8f8a','#f0c33c','#fff3e0','#2f8f86','#2340d9','#8fa6ff','#7a3fb0','#e0476a','#1b1018'],DCOLN=['Red','Coral','Gold','Cream','Teal','Blue','Sky','Purple','Pink','Black'];
const DFROM=['any room','clubs and up','halls and up','theatres and up'];
const designInit=s=>s.design=s.design||{drop:'none',prop:'none',light:'none',a:0,b:3,own:[]};
const dfits=(v,k,id)=>id!=='none'&&(DESIGN[k][1][id]?.[2]||0)<=v.tier;
const designScore=(s,v)=>s.design&&!v.fest?Object.keys(DESIGN).reduce((a,k)=>a+(dfits(v,k,s.design[k])?DESIGN[k][1][s.design[k]][3]:0),0):0;
const initialsOf=n=>n.split(/\s+/).filter(Boolean).slice(0,2).map(x=>[...x][0].toUpperCase()).join('');
function designArt(s,v){
  const D=s.design;if(!D||v.fest)return'';const{R,P,L,C,B,T,glow,amp}=Venue.h,a=DCOL[D.a],b=DCOL[D.b],on=k=>dfits(v,k,D[k])?D[k]:'none',nm=escx(s.name),len=[...s.name].length,da=shade(a,.7),id='ds'+(++clipN);
  const cloth=(x,y,w,h,c)=>B(x-12,y-9,w+24,9,'#2b1a22')+P(`M${x} ${y}h${w}v${h}q-${w/8} 12-${w/4} 0t-${w/4} 0-${w/4} 0-${w/4} 0z`,c)+R(7,i=>B(x+w*(i+.7)/7.500,y,w*.018,h,'#000',.1));
  const clip=(x,y,w,h,g)=>`<clipPath id="${id}"><path d="M${x} ${y}h${w}v${h}h-${w}z"/></clipPath><g clip-path="url(#${id})">${g}</g>`;
  const drop={none:()=>'',
   name:()=>cloth(270,120,660,170,a)+T(600,120+85+Math.min(110,1050/len)*.34,nm,Math.min(110,1050/len),b),
   sun:()=>cloth(290,90,620,300,a)+clip(290,90,620,296,R(12,i=>{const t=Math.PI*(i+.15)/12,u=Math.PI*(i+.65)/12;return P(`M600 380L${600-Math.cos(t)*560} ${380-Math.sin(t)*560}L${600-Math.cos(u)*560} ${380-Math.sin(u)*560}z`,b)})+C(600,380,120,a)+C(600,380,96,b)),
   night:()=>cloth(290,90,620,300,shade(a,.45))+R(46,i=>C(304+(i*137)%590,100+(i*71)%270,1.6+(i%4),i%5?'#fff':b))+C(730,180,54,b)+C(752,166,48,shade(a,.45)),
   drape:()=>R(2,i=>{const m=x=>i?1200-x:x;return P(`M${m(180)} 40Q${m(420)} 60 ${m(600)} 60Q${m(430)} 200 ${m(300)} 250L${m(330)} 412H${m(190)}z`,a)+R(6,k=>L(`M${m(210+k*62)} 52Q${m(250+k*28)} 180 ${m(284)} 246`,da,6))+B(i?m(318):262,244,56,16,b)})+P('M180 36h840v26q-60 38-120 0t-120 0-120 0-120 0-120 0-120 0-120 0z',a)+L('M180 62q60 38 120 0t120 0 120 0 120 0 120 0 120 0 120 0',b,6),
   eye:()=>cloth(290,84,620,306,a)+P('M330 236Q600 40 870 236 600 432 330 236z',b)+C(600,236,92,shade(a,1.3))+C(600,236,92,da,.5)+R(18,i=>L(`M600 236L${600+Math.cos(i*.349)*88} ${236+Math.sin(i*.349)*88}`,b,2,.6))+C(600,236,44,'#150810')+C(626,208,15,'#fff')+R(7,i=>L(`M${405+i*65} ${176-Math.sin((i+.5)/7*Math.PI)*50}l${(i-3)*9}-34`,b,8)),
   flower:()=>R(15,i=>{const x=300+(i*173)%600,y=100+(i*97)%270,r=34+(i%3)*14,c=[a,b,shade(a,1.35)][i%3];return R(8,k=>C(x+Math.cos(k*.785)*r*.62,y+Math.sin(k*.785)*r*.62,r*.42,c))+C(x,y,r*.36,'#f0c33c')+C(x,y,r*.2,'#c98a2b')}),
   wall:()=>B(262,70,676,326,'#0d0a16')+R(9,r=>R(20,c=>{const h=(Math.sin(c*.55+r*.2)+1)*3.6;return B(274+c*33,82+r*34,29,30,8-r<h?(r<3?b:a):'#1c1730',8-r<h?.95:1)}))+glow(600,230,330,a,.35),
  }[on('drop')]();
  const prop={none:()=>'',
   lamps:()=>R(2,i=>{const x=i?842:358;return B(x-4,250,8,162,'#3a2418')+B(x-26,404,52,8,'#3a2418')+P(`M${x-24} 200h48l20 56h-88z`,b)+glow(x,246,120,'#ffcf8a',.8)}),
   palms:()=>R(2,i=>{const x=i?880:320;return R(7,k=>{const t=(k-3)*.42;return P(`M${x} 340Q${x+Math.sin(t)*70} ${340-Math.cos(t)*150} ${x+Math.sin(t)*150} ${340-Math.cos(t)*110}Q${x+Math.sin(t)*56} ${340-Math.cos(t)*90} ${x} 340z`,k%2?'#3f8a55':'#2f6b45')})+P(`M${x-32} 340h64l-9 72h-46z`,a)}),
   amps:()=>R(2,i=>R(3,r=>R(2,c=>amp((i?890:226)+c*84-0,412-r*66,80,64)))),
   moon:()=>L('M600 0v70M560 0v84M640 0v84','#2b1a22',2)+glow(600,150,190,b,.7)+C(600,150,88,b)+C(570,126,15,shade(b,.86))+C(634,172,21,shade(b,.86))+C(606,200,9,shade(b,.86))+C(640,112,9,shade(b,.86)),
   ball:()=>L('M600 0v60','#c9c2cc',3)+glow(600,112,170,'#fff',.6)+C(600,112,54,'#8b8fa8')+R(7,r=>R(9,c=>{const y=(r-3)*14.500,w=Math.sqrt(Math.max(0,50*50-y*y)),x=(c-4)/4.500*w;return B(600+x-w*.09,112+y-5,w*.19,10,['#fff','#c4c9e0',a,'#e6e9f5',b][(r*3+c*2)%5],.9)}))+R(12,i=>C(130+(i*211)%940,90+(i*67)%280,5+(i%3)*2,i%2?'#fff':b,.55)),
   initials:()=>{const t=initialsOf(s.name),n=[...t];return n.map((ch,i)=>{const x=600+(i-(n.length-1)/2)*560;return glow(x,330,170,b,.45)+`<g stroke="${da}" stroke-width="16" stroke-linejoin="round">${T(x,404,escx(ch),200,da)}</g>`+T(x,404,escx(ch),200,a)}).join('')},
   octo:()=>R(4,i=>R(2,k=>{const d=k?1:-1;return L(`M${600+d*70} ${200+i*22}Q${600+d*(190+i*46)} ${110+i*64} ${600+d*(230+i*44)} ${250+i*34}T${600+d*(300+i*34)} ${300+i*30}`,i%2?a:da,34-i*3)}))+P('M480 250Q450 40 600 36 750 40 720 250 660 300 600 276 540 300 480 250z',a)+R(2,i=>C(i?650:550,170,34,'#fff')+C(i?644:556,176,17,'#150810'))+L('M560 236q40 26 80 0','#150810',7)+R(5,i=>C(510+i*45,88+(i%2)*22,9,b)),
  }[on('prop')]();
  const lite={none:()=>'',
   bulbs:()=>R(3,i=>Venue.h.string(90,1110,40+i*34,60-i*8,'#ffcf8a',22,5)),
   two:()=>R(6,i=>P(`M${200+i*160} 0h26L${330+i*140} 412h-170z`,i%2?a:b,.2))+R(6,i=>B(196+i*160,0,36,18,'#150810')+B(200+i*160,18,28,8,i%2?a:b)),
   frame:()=>R(3,i=>{const o=i*30,p=`M${230+o} 412V${56+o*.8}H${970-o}V412`;return L(p,i%2?b:a,16,.28)+L(p,i%2?b:a,6)+L(p,'#fff',2,.8)}),
   laser:()=>R(14,i=>{const x=i%2?1120:80,y=40,p=`M${x} ${y}L${i%2?1120-i*92:80+i*98} 412`;return L(p,i%2?a:b,7,.25)+L(p,i%2?a:b,2.500,.95)})+B(62,26,36,20,'#150810')+B(1102,26,36,20,'#150810'),
  }[on('light')]();
  return drop+prop+lite;
}
const designView=()=>{const D=S.design,vs=VENUES.filter(v=>v.tier&&vopen(S,v)),v=vs.find(x=>x.id===sub.dv)||[...vs].sort((a,b)=>(S.vlog[b.id]?.n||0)-(S.vlog[a.id]?.n||0))[0],sc=designScore(S,v);
  const sw=(k,n)=>`<fieldset><legend>${n}</legend><div class="swc">${DCOL.map((c,i)=>`<button data-a="dzc" data-v="${k}:${i}" aria-pressed="${D[k]===i}" aria-label="${DCOLN[i]}" style="background:${c}"></button>`).join('')}</div></fieldset>`;
  return`<div class="dzp">${roomPic(Venue.key(v),designArt(S,v))}</div><div class="fields" style="align-items:start"><label>Try it in<select id="dv">${vs.map(x=>`<option value="${x.id}" ${x===v?'selected':''}>${e(x.n)}, ${cityOf(x.c).n}</option>`).join('')}</select></label><p>${sc?`Adds <b>${sc.toFixed(1)}</b> to your score in this room.`:'Nothing you have fits this room yet.'} It goes up by itself at every show, apart from open mics and festivals.</p></div>
  <div class="card"><div class="fields">${sw('a','Main colour')}${sw('b','Second colour')}</div></div>
  ${Object.entries(DESIGN).map(([k,[n,o]])=>`<fieldset><legend>${n}</legend><div class="opt dz">${Object.entries(o).map(([id,[t,p,tier]])=>{const own=!p||D.own.includes(id);return`<button data-a="dz" data-v="${k}:${id}" aria-pressed="${D[k]===id}" ${own||S.money>=p?'':'disabled'}><span>${t}</span><small>${own?p?'Yours':'Free':money(p)}${tier?`, ${DFROM[tier]}`:''}</small></button>`}).join('')}</div></fieldset>`).join('')}`};
const DESIGNACT={
 dz(v){const[k,id]=v.split(':'),o=DESIGN[k][1][id],D=S.design;if(o[1]&&!D.own.includes(id)){if(S.money<o[1])return;S.money-=o[1];led(S,'Stage set',-o[1]);D.own.push(id);note(S,`Bought for the stage: ${o[0].toLowerCase()}.`);toast(`${o[0]}: yours to keep.`)}D[k]=id;save();render()},
 dzc(v){const[k,i]=v.split(':');S.design[k]=+i;save();render()},
};
