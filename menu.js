// Start menu (language, then music) and the Turkish/English switch for static text.
;(()=>{
 const $=id=>document.getElementById(id),menu=$('menu')
 const EN=[
  ['.route','Ortaköy <i></i> Emirgan &nbsp; · &nbsp; 6.4 km'],['#caption h1','Bosphorus Night'],['#details h2','Bosphorus Night'],['#loadtext','Bosphorus Night'],
  ['#goText','Start'],['#revText','Rev'],
  ['#keys','A D &nbsp; Steer &nbsp; · &nbsp; S &nbsp; Brake &nbsp; · &nbsp; Space &nbsp; Nitro &nbsp; · &nbsp; K &nbsp; Cockpit &nbsp; · &nbsp; C &nbsp; Camera &nbsp; · &nbsp; H &nbsp; Hide'],
  ['#touch [data-key=s]','Brake'],['#touch [data-key=w]','Gas'],['#againText','Restart'],['#resetLabel','Restart'],['#cardLabel','Share your card'],['#shareGo','Share'],['#shareSave','Download image'],
  ['#helpDrive','Drive with WASD or the arrow keys. Slow down for bends. Hitting the barrier or traffic costs you time.'],
  ['#helpPass','<b>Near miss</b> · Pass a car closely at 100 km/h or more without touching it. Do it again within 4 seconds to raise the multiplier, up to ×5. Every 100 points fills 10% of your nitro tank.'],
  ['#helpNitro','<b>Nitro</b> · Hold Space (the N button on a phone, A on a gamepad). A full tank pushes for 3 seconds and lifts the speed limit from 320 to 360 km/h. It cuts out while you brake or sit behind a car.'],
  ['#helpGap','<b>Gap</b> · Green minus means you are ahead, red plus means behind. If the leader has no 100-metre splits, you are compared with your own record. On a first run, ≈ marks an estimated leader pace. The gap at the finish is exact.'],
  ['#helpKeys','<b>B</b> Music &nbsp; · &nbsp; <b>K</b> Cockpit &nbsp; · &nbsp; <b>C</b> Camera &nbsp; · &nbsp; <b>H</b> Interface &nbsp; · &nbsp; <b>M</b> Engine sound<br><b>F</b> Full screen &nbsp; · &nbsp; <b>R</b> Restart<br><b>V</b> Rev while parked. On a gamepad, steer with the left stick, accelerate with the right trigger, brake with the left.<br>Sound starts with the first throttle. Press M to mute the engine.<br>Drag to move the camera while parked.'],
  ['#restart','Restart'],['#openMenu','Language and music'],
  ['#musicLabel','Music'],['#engineLabel','Engine'],['#selectSong','Choose a song from this device <span>＋</span>'],['#defaultSong','Back to Boğaz FM'],
  ['[data-name=pop]','Turkish Pop'],['#menuMusic h2','Pick your soundtrack'],['#menuBack','‹ Language'],
  ['#rankTitle','Fastest 10'],['#ranks .eyebrow','ORTAKÖY &nbsp; / &nbsp; EMİRGAN &nbsp; · &nbsp; 6.4 KM'],['#rankFinish','Join the leaderboard'],['#rankForm small','Your nickname and best time are visible to everyone.'],['#ranks>small','Only your driving time counts. A contact slows you down; near misses fill your nitro. Your best saved run from this browser is ranked.'],['#rankSend','Save'],
 ]
 const ENT=[['#raceClock','aria-label','Race time'],['#rankName','placeholder','Nickname'],['#rankName','aria-label','Nickname'],['#rankClose','aria-label','Close']]
 for(const [id,label] of Object.entries({rankOpen:'Leaderboard',radio:'Music (B)',audio:'Engine sound (M)',cockpit:'Cockpit (K)',camera:'Camera (C)',reset:'Restart (R)',full:'Full screen (F)',info:'Controls',tubeClose:'Close YouTube',card:'Open your run card',shareClose:'Close',musicVolume:'Music volume',engineVolume:'Engine volume'}))
  for(const at of ['title','aria-label'])if($(id)?.hasAttribute(at))ENT.push(['#'+id,at,label])
 const items=[
  ...EN.flatMap(([q,en])=>[...document.querySelectorAll(q)].map(el=>({tr:el.innerHTML,en,set:v=>el.innerHTML=v}))),
  ...ENT.flatMap(([q,at,en])=>[...document.querySelectorAll(q)].map(el=>({tr:el.getAttribute(at)||'',en,set:v=>el.setAttribute(at,v)})))]
 const api=window.gameMenu={en:false,station:null,get open(){return !menu.hidden}}
 const steps=[$('menuLang'),$('menuMusic')]
 const show=i=>{steps.forEach((s,j)=>s.hidden=i!==j);menu.hidden=false;steps[i].querySelector('.pick').focus()}
 function language(l){
  api.en=l==='en';document.documentElement.lang=l
  items.forEach(t=>t.set(api.en?t.en:t.tr))
  document.title='ISTANBUL.EXE — '+(api.en?'Bosphorus Night':'Boğaz Gecesi')
  try{localStorage.bogazLang=l}catch{}
 }
 const stations=document.querySelectorAll('[data-station]')
 menu.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{language(b.dataset.lang);window.refreshRadio?.();show(1)})
 menu.querySelectorAll('[data-pick]').forEach((b,i)=>{
  b.querySelector('small').textContent=stations[i].dataset.ytTitle||stations[i].dataset.title
  b.onclick=()=>{menu.hidden=true;b.blur();if(window.pickStation)window.pickStation(i,false);else try{localStorage.bogazStation=i}catch{}}
 })
 $('menuBack').onclick=()=>show(0)
 $('openMenu').onclick=()=>{window.pauseRadio?.();$('details').close();$('reset').click();show(0)}
 // While the menu is open, keys only move between its buttons.
 window.addEventListener('keydown',e=>{
  if(!api.open)return
  e.stopImmediatePropagation()
  const picks=[...menu.querySelectorAll('.step:not([hidden]) .pick')]
  if(e.key==='1'||e.key==='2')picks[e.key-1].click()
  else if(/^Arrow/.test(e.key)){e.preventDefault();picks[(picks.indexOf(document.activeElement)+1)%picks.length].focus()}
 },true)
 let saved='';try{saved=localStorage.bogazLang}catch{}
 if(!saved)saved=/^tr/i.test(navigator.language)?'tr':'en'
 language(saved==='en'?'en':'tr')
 show(0)
 if(saved==='en')menu.querySelector('[data-lang=en]').focus()
})()
