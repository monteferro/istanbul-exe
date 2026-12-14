;(()=>{
 const base='https://bogaz-gecesi-skor.friendlystrawberry5.chatgpt.site'
 const $=id=>document.getElementById('rank'+id)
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
  $('Mine').textContent=mine?'Sen  ·  #'+mine.rank+'   '+mine.nickname+'   '+stamp(mine.centis):''
  message(top.length?'':'Henüz kayıt yok. İlk süre senin olsun.')
 }
 async function open(){
  const seq=++view
  form.hidden=!run?.result||run.done
  if(!form.hidden)$('Result').textContent='Turun   '+stamp(run.result)+(run.hits?'   (+'+run.hits*2+' sn dahil)':'')
  submit.disabled=!!run?.saving
  dialog.showModal()
  message('Sıralama yükleniyor…')
  try{const list=await api('board');if(seq===view)show(list)}
  catch{if(seq===view)message('Sıralamaya ulaşılamadı. Sürüşe devam edebilirsin.')}
 }
 $('Open').onclick=cta.onclick=open
 $('Close').onclick=()=>dialog.close()
 form.onsubmit=async event=>{
  event.preventDefault()
  const r=run,alias=name.value.trim().normalize('NFC')
  if(!r?.result||r.saving||r.done)return
  ++view
  if(!/^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,17}$/u.test(alias))return message('2–18 karakter kullan. Harf veya rakamla başla.')
  r.saving=submit.disabled=true
  message('Tur doğrulanıyor…')
  try{
   await r.queue
   if(!r.token||r.failed)throw Error('split')
   const result=await api('submit',{token:r.token,name:alias})
   if(run!==r)return
   r.done=true;form.hidden=true;cta.textContent='Sıralamayı gör'
   try{localStorage.bosphorusName=alias}catch{}
   show(result)
   message(result.mine.centis<r.result?'Daha hızlı olan önceki turun korundu.':'Süren kaydedildi.')
  }catch(e){
   if(run===r)message(e.message==='split'||e.message==='409'?'Tur doğrulanamadı. Yeni bir tur dene.':'Kayıt yapılamadı. Bağlantını kontrol edip yeniden dene.')
  }finally{r.saving=false;if(run===r)submit.disabled=false}
 }
 window.bosphorusRanks={
  get open(){return dialog.open},
  reset(){run=null;cta.hidden=true;dialog.close();++view},
  start(){
   const r=run={sector:0}
   r.queue=api('start').then(data=>{r.token=data.token}).catch(()=>{r.failed=true})
  },
  progress(d,lap,penalty){
   const r=run
   if(!r||r.sector===4||d<(r.sector+1)*1600)return
   const sector=++r.sector,elapsed=Math.floor(lap*100),hits=penalty/2
   r.queue=r.queue.then(()=>r.token&&!r.failed?api('split',{token:r.token,sector,elapsed,hits}):null).catch(()=>{r.failed=true})
   if(sector===4){
    r.result=elapsed+hits*200;r.hits=hits
    cta.textContent='Sıralamaya katıl';cta.hidden=false
   }
  }
 }
})()
