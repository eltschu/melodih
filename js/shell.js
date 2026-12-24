// Opening Act: the window around the game. Fullscreen, install, offline, sound on phones.
const Shell=(()=>{
  const D=document,R=D.documentElement,own=!window.claude&&/^https?:$/.test(location.protocol);
  const standalone=()=>matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches||navigator.standalone===true;
  const can=()=>!!(R.requestFullscreen||R.webkitRequestFullscreen)&&(D.fullscreenEnabled||D.webkitFullscreenEnabled||false);
  const on=()=>!!(D.fullscreenElement||D.webkitFullscreenElement);
  const pref=v=>{try{if(v===undefined)return localStorage.getItem('opening-act-full')!=='0';localStorage.setItem('opening-act-full',v?'1':'0')}catch{return true}};
  const ios=/iPhone|iPod/.test(navigator.userAgent);
  async function enter(){if(!can()||on()||standalone())return;try{await(R.requestFullscreen?R.requestFullscreen({navigationUI:'hide'}):R.webkitRequestFullscreen())}catch{}}
  async function toggle(){if(on()){pref(false);try{await(D.exitFullscreen?D.exitFullscreen():D.webkitExitFullscreen())}catch{}}else{pref(true);await enter()}}
  // the game's own site opens fullscreen when you press play, unless you turned that off
  const auto=()=>{if(own&&pref())enter()};
  for(const ev of['fullscreenchange','webkitfullscreenchange'])D.addEventListener(ev,()=>{D.querySelectorAll('[data-a=full]').forEach(b=>b.textContent=on()?'Leave fullscreen':'Fullscreen');dispatchEvent(new Event('resize'))});
  const button=()=>standalone()||!can()?'':`<button type="button" data-a="full">${on()?'Leave fullscreen':'Fullscreen'}</button>`;
  const tip=()=>own&&ios&&!standalone()?'For fullscreen on iPhone: tap Share, then Add to Home Screen, and open it from there.':'';
  // iPhones mute web sound when the ring switch is off, unless the page says it plays music
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  if(own&&'serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
  D.addEventListener('gesturestart',e=>e.preventDefault());
  return{enter,toggle,auto,button,tip,on};
})();
