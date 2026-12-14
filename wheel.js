// A separate pointer keeps the pedals usable while steering.
;(()=>{
 const wheel=document.getElementById('wheel')
 let pointer=null
 function steer(value){
  window.touchSteer=value
  wheel.style.setProperty('--angle',value*110+'deg')
  wheel.setAttribute('aria-valuenow',Math.round(value*100))
 }
 function move(e){
  if(e.pointerId!==pointer)return
  const box=wheel.getBoundingClientRect()
  const x=2*(e.clientX-box.left)/box.width-1
  const amount=Math.min(1,Math.max(0,(Math.abs(x)-.07)/.8))
  steer(Math.sign(x)*amount*(.5+.5*amount))
 }
 function center(){
  pointer=null
  wheel.classList.remove('held')
  steer(0)
 }
 wheel.onpointerdown=e=>{
  if(pointer!==null||e.button!==0)return
  wheel.setPointerCapture(e.pointerId)
  pointer=e.pointerId
  wheel.classList.add('held')
  move(e)
 }
 wheel.onpointermove=move
 wheel.onpointerup=wheel.onpointercancel=wheel.onlostpointercapture=e=>{
  if(e.pointerId===pointer)center()
 }
 wheel.oncontextmenu=e=>e.preventDefault()
 window.addEventListener('blur',center)
 window.addEventListener('resize',center)
 document.addEventListener('visibilitychange',center)
 document.addEventListener('click',e=>{
  if(e.target.closest('#reset,#again,#restart,#info,#rankOpen'))center()
 },true)
 window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r')center()})
 center()
})()
