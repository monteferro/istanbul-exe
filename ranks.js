;(()=>{
 const base='https://bogaz-gecesi-skor.friendlystrawberry5.chatgpt.site'
 const $=id=>document.getElementById('rank'+id),tr=(a,b)=>window.gameMenu?.en?b:a
 const dialog=$('s'),form=$('Form'),name=$('Name'),submit=$('Send'),cta=$('Finish')
 const message=text=>$('Status').textContent=text
 const pad=n=>String(Math.floor(n)).padStart(2,'0')
 const stamp=t=>pad(t/6000)+':'+pad(t/100%60)+'.'+pad(t%100)
 let id=crypto.randomUUID().replaceAll('-',''),run=null,view=0
 try{
  id=localStorage.bosphorusKey||id
  localStorage.bosphorusKey=id
  name.value=localStorage.bosphorusName||''
 }catch{}
 async function api(path,data={}){
  const res=await fetch(base+'/'+path,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({id,...data}),signal:AbortSignal.timeout(12000)})
  if(!res.ok)throw Error(String(res.status))
  return res.json()
 }
 function show({top,mine}){
  $('List').replaceChildren()
  top.forEach((s,i)=>{
   const row=document.createElement('li')
   if(s.mine)row.className='mine'
   for(const [tag,label] of [['i',i+1],['span',s.nickname],['b',stamp(s.centis)]]){
    const el=document.createElement(tag);el.textContent=label;row.append(el)
   }
   $('List').append(row)
  })
  $('Mine').textContent=mine?tr('Sen  ·  #','You  ·  #')+mine.rank+'   '+mine.nickname+'   '+stamp(mine.centis):''
  message(top.length?'':tr('Henüz kayıt yok. İlk süre senin olsun.','No times yet. Set the first one.'))
 }
 async function open(){
  const seq=++view
  form.hidden=!run?.result||run.done
  if(!form.hidden)$('Result').textContent=tr('Turun   ','Your run   ')+stamp(run.result)+(run.hits||run.passed?'   ('+[run.hits&&tr('temas +','contact +')+run.hits*2+tr(' sn',' s'),run.passed&&run.passed+tr(' makas',' near misses')].filter(Boolean).join(', ')+')':'')
  submit.disabled=!!run?.saving
  dialog.showModal()
  message(tr('Sıralama yükleniyor…','Loading leaderboard…'))
  try{const list=await api('board');if(seq===view)show(list)}
  catch{if(seq===view)message(tr('Sıralamaya ulaşılamadı. Sürüşe devam edebilirsin.','Leaderboard is unreachable. You can keep driving.'))}
 }
 $('Open').onclick=cta.onclick=open
 $('Close').onclick=()=>dialog.close()
 form.onsubmit=async event=>{
  event.preventDefault()
  const r=run,alias=name.value.trim().normalize('NFC')
  if(!r?.result||r.saving||r.done)return
  ++view
  if(!/^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,17}$/u.test(alias))return message(tr('2–18 karakter kullan. Harf veya rakamla başla.','Use 2–18 characters. Start with a letter or number.'))
  r.saving=submit.disabled=true
  message(tr('Tur doğrulanıyor…','Checking your run…'))
  try{
   await r.queue
   if(!r.token||r.failed)throw Error('split')
   const result=await api('submit',{token:r.token,name:alias})
   if(run!==r)return
   r.done=true;form.hidden=true;cta.textContent=tr('Sıralamayı gör','See leaderboard')
   try{localStorage.bosphorusName=alias}catch{}
   show(result)
   message(result.mine.centis<r.result?tr('Daha hızlı olan önceki turun korundu.','Your faster earlier run was kept.'):tr('Süren kaydedildi.','Your time is saved.'))
  }catch(e){
   if(run===r)message(e.message==='split'||e.message==='409'?tr('Tur doğrulanamadı. Yeni bir tur dene.','Could not verify the run. Try another one.'):tr('Kayıt yapılamadı. Bağlantını kontrol edip yeniden dene.','Could not save. Check your connection and try again.'))
  }finally{r.saving=false;if(run===r)submit.disabled=false}
 }
 const delta=document.getElementById('delta'),combo=document.getElementById('combo')
 function paint(el,label,value,style=''){
  if(el.firstElementChild.textContent!==label)el.firstElementChild.textContent=label
  if(el.lastElementChild.textContent!==value)el.lastElementChild.textContent=value
  if(el.className!==style)el.className=style
  if(el.hidden)el.hidden=false
 }
 function update(r,d,lap,total,passes,nitro){
  const finish=d>=6400
  if(passes?.count){
   const chain=lap<passes.until?passes.chain:0,percent=n=>tr('%'+n,n+'%')
   if(finish)paint(combo,tr('MAKAS','NEAR MISSES'),String(passes.count))
   else if(chain&&!nitro.on)paint(combo,tr('MAKAS ×','NEAR MISS ×')+chain,'+'+percent(chain*10)+' nitro')
   else paint(combo,tr('NİTRO','NITRO'),percent(Math.ceil(nitro.tank*100)),nitro.on?'boost':'tank')
  }
  const leader=r.splits?.length===64
  const ref=leader?r.splits:r.personal
  if(!ref&&!r.target)return
  let target,label
  if(finish&&r.target){
   target=r.target;label=tr('LİDER','LEADER')
  }else if(ref){
   const x=Math.min(64,d/100),i=Math.min(63,Math.floor(x))
   if(i===0&&!finish)return
   const prev=ref[i-1]||0
   target=prev+(ref[i]-prev)*(x-i)
   label=leader?tr('LİDER','LEADER'):tr('REKORUM','MY BEST')
  }else{
   // Old records have only a finish time. Approximate the launch, then cruise.
   if(d<400)return
   const launch=8.5*(1-Math.exp(-d/325))
   target=100*launch+(r.target-850)*d/6400
   label=tr('LİDER ≈','LEADER ≈')
  }
  const gap=total-Math.round(target)
  paint(delta,label,(gap<0?'−':'+')+(Math.abs(gap)/100).toFixed(2)+tr(' sn',' s'),gap<0?'ahead':gap>0?'behind':'')
 }
 // Where the leader (or your best) was at this much ranked time; it rolls on past the finish.
 function pace(ref,t){
  let i=0,prev=0
  while(i<64&&ref[i]<=t){prev=Math.max(prev,ref[i]);i++}
  if(!i)return 100*(Math.max(0,t)/ref[0])**1.7
  if(i===64)return 6400+Math.min(400,(t-ref[63])*.55)
  return 100*(i+(t-prev)/(ref[i]-prev))
 }
 window.bosphorusRanks={
  get open(){return dialog.open},
  reset(){run=null;cta.hidden=delta.hidden=combo.hidden=true;dialog.close();++view},
  ghost(dt=0){
   const r=run,leader=r?.splits?.length===64,ref=leader?r.splits:r?.personal
   if(!ref||r.total==null)return null
   r.total+=dt*100
   return {d:pace(ref,r.total),leader,label:leader?tr('LİDER','LEADER'):tr('REKORUM','MY BEST')}
  },
  start(){
   const r=run={sector:0,marks:[]}
   try{
    const best=JSON.parse(localStorage.emirganNitroTrace)
    if(Array.isArray(best)&&best.length===64&&best.every(Number.isSafeInteger))r.personal=best
   }catch{}
   r.queue=api('start').then(({token,target,splits})=>Object.assign(r,{token,target,splits})).catch(()=>{r.failed=true})
  },
  progress(d,lap,penalty,passes,nitro){
   const r=run
   if(!r||r.sector===4)return
   const total=Math.floor(lap*100+1e-6)+penalty*100
   r.total=total
   while(r.marks.length<64&&d>=(r.marks.length+1)*100)r.marks.push(total)
   update(r,d,lap,total,passes,nitro)
   if(d<(r.sector+1)*1600)return
   const sector=++r.sector,elapsed=Math.floor(lap*100+1e-6),hits=penalty/2
   const marks=r.marks.slice(-16)
   r.queue=r.queue.then(()=>r.token&&!r.failed?api('split',{token:r.token,sector,elapsed,hits,marks}):null).catch(()=>{r.failed=true})
   if(sector===4){
    if(!r.personal||total<r.personal[63])try{localStorage.emirganNitroTrace=JSON.stringify(r.marks)}catch{}
    r.result=total;r.hits=hits;r.passed=passes?.count||0
    cta.textContent=tr('Sıralamaya katıl','Join the leaderboard');cta.hidden=false
   }
  }
 }
})()
