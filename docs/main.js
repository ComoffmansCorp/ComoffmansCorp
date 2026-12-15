'use strict'
const $ = selector => document.querySelector(selector)
const $$ = selector => document.querySelectorAll(selector)
const panel = $('dialog')
const scene = $('#scene')
const canvas = $('#knot')
const motion = $('#motion')
const media = matchMedia('(prefers-reduced-motion: reduce)')
const state = { time: .08, angleX: 0, angleY: 0, index: 0, palette: 0, scale: 1 }
let paused = media.matches, visible = true, object, id, last=0, change=0, drag, toastTimer
let velocityX=0, velocityY=0
const samara = new Intl.DateTimeFormat('ru-RU', { timeZone:'Europe/Samara', hour:'2-digit', minute:'2-digit' })
function updateClock(){ $('#clock').textContent = samara.format(new Date()) }
updateClock()
setInterval(updateClock, 10000)
function toast(s){
 clearTimeout(toastTimer)
 $('.toast').textContent=s
 $('.toast').classList.add('active')
 toastTimer=setTimeout(()=>$('.toast').classList.remove('active'),2000)
}
$('.email').onclick = async () => {
 const address='comoffmans@gmail.com'
 try {
  await navigator.clipboard.writeText(address)
  toast('Почта скопирована')
 } catch {
  window.location.href='mailto:'+address
 }
}
function control(button,title,icon) {
 button.title=title
 button.setAttribute('aria-label',title)
 button.querySelector('use').setAttribute('href','#'+icon)
}
function draw(now) {
 id=0
 if (!visible || panel.open || document.hidden) { last=0; return }
 const dt=last?Math.min(.045,(now-last)/1000):0
 last=now
 if (!drag && !paused) {
  state.angleX+=velocityX*dt*60
  state.angleY+=velocityY*dt*60
  velocityX*=Math.exp(-dt*5)
  velocityY*=Math.exp(-dt*5)
  state.time+=dt*.32
 }
 if (change) {
  const part=(now-change)/450
  if(part>=1){change=0;state.scale=1}
  else state.scale=1-.18*Math.sin(Math.PI*part)
 }
 if (object) object.draw(state)
 else {
  const tilt=state.angleY*20
  $('.poster').style.transform='rotate('+(tilt+state.time*10)+'deg) scale('+state.scale+')'
 }
 if(!paused||change) schedule()
}
function schedule(){if(!id) id=requestAnimationFrame(draw)}
function motionState(){
 control(motion,paused?'Включить анимацию':'Приостановить анимацию',paused?'play':'pause')
 document.body.classList.toggle('paused',paused)
 schedule()
}
motion.onclick=()=>{paused=!paused;motionState()}
media.addEventListener('change',e=>{paused=e.matches;motionState()})
motionState()
document.addEventListener('visibilitychange',schedule)
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting; schedule()}).observe(scene)
function resize(){
 if(!canvas.clientWidth)return
 object?.size(canvas.clientWidth)
 if(object && paused) object.draw(state)
 schedule()
}
new ResizeObserver(resize).observe(canvas)
async function setup(){
 try{
  if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true})) throw new Error('WebGL 2')
  object=(await import('./scene.js')).createScene(canvas)
  resize()
  object.draw(state)
  scene.classList.add('ready')
 }catch{
  object=null
  scene.classList.remove('ready')
  scene.classList.add('basic')
  $('#shape').hidden=true
  $('.line').hidden=true
  canvas.setAttribute('aria-label','Повернуть фигуру мышью или стрелками')
 }
}
setup()
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();scene.classList.remove('ready');visible=false})
canvas.addEventListener('webglcontextrestored',()=>{scene.classList.add('ready');visible=true;resize()})
function changeShape(){
 if(!object)return
 state.index=(state.index+1)%3
 change=media.matches||paused?0:performance.now()
 if(!change) state.scale=1
 scene.classList.add('touched')
 schedule()
}
$('#shape').onclick=changeShape
const accents = [['#81f6e8','#4759ef','#3dc7ed'],['#ffac80','#fe522a','#e36c87'],['#bcfa71','#6c9d1c','#0ed488']]
for(const swatch of $$('.color')){
 swatch.onclick=()=>{
  state.palette=Number(swatch.dataset.color)
  for(const s of $$('.color'))s.setAttribute('aria-pressed',String(s===swatch))
  accents[state.palette].forEach((value,i)=>document.documentElement.style.setProperty(['--a','--tint','--tint2'][i],value))
  $('.poster').style.filter=['','hue-rotate(134deg)','hue-rotate(235deg)'][state.palette]
  schedule()
 }
}
canvas.addEventListener('pointerdown', e=>{
 if(!e.isPrimary || e.button!==0) return
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,id:e.pointerId}
 velocityX=velocityY=0
 scene.classList.add('touched')
})
canvas.addEventListener('pointermove', e=>{
 if(!drag||drag.id!==e.pointerId) return
 const ratio=5/canvas.clientWidth
 const dx=(e.clientX-drag.x)*ratio, dy=(e.clientY-drag.y)*ratio
 state.angleX+=dy
 state.angleY+=dx
 velocityX=Math.max(-.12,Math.min(.12,dy))*.55
 velocityY=Math.max(-.12,Math.min(.12,dx))*.55
 drag.x=e.clientX
 drag.y=e.clientY
 schedule()
})
canvas.addEventListener('lostpointercapture',()=>{drag=null;schedule()})
canvas.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp',' '].includes(e.key))return
 e.preventDefault()
 if(e.key===' ')changeShape()
 if(e.key==='ArrowLeft')state.angleY-=.22
 if(e.key==='ArrowRight')state.angleY+=.22
 if(e.key==='ArrowUp')state.angleX-=.22
 if(e.key==='ArrowDown')state.angleX+=.22
 schedule()
})
const wide=$('#wide')
function expand(){
 const active=scene.classList.toggle('wide')
 control(wide,active?'Свернуть сцену':'Развернуть сцену',active?'close':'expand')
 wide.setAttribute('aria-pressed',String(active))
 for(const node of $$('.bar, .intro, .stack, #projects, footer')) node.inert=active
 if(!active)wide.focus({preventScroll:true})
 visible=true
 resize()
}
wide.onclick=expand
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&scene.classList.contains('wide'))expand()})
const projects={
 goforge:{
  name:'GoForge', note:'IDE для Go на macOS', title:'Обзор GoForge',
  src:'goforge/', sandbox:'allow-scripts allow-popups allow-popups-to-escape-sandbox',
  link:'goforge/', label:'Открыть отдельно'
 },
 demo:{
  name:'Мастерская', note:'Учебный заказ', title:'Демо заказа',
  src:'demo.html', sandbox:'allow-scripts',
  link:'https://github.com/ComoffmansCorp/consumer-maintenance-system', label:'Репозиторий'
 },
 play:{
  name:'OREBOUND', note:'Прогресс до выхода из демо', title:'Игра OREBOUND',
  src:'play.html', sandbox:'allow-scripts allow-downloads',
  link:'https://comoffmanscorp.github.io/orebound/', label:'Полная версия'
 }
}
function launch(mode){
 if(panel.open)return
 const project=projects[mode]
 $('#modalName').textContent=project.name
 $('#note').textContent=project.note
 panel.dataset.project=mode
 const origin=$('#origin')
 origin.href=project.link
 origin.firstChild.nodeValue=project.label
 const frame=document.createElement('iframe')
 frame.title=project.title
 frame.setAttribute('sandbox',project.sandbox)
 frame.allowFullscreen=true
 frame.src=project.src
 $('.view').replaceChildren(frame)
 panel.showModal()
}
for(const btn of $$('[data-open]')) btn.onclick=event=>{
 if(btn.tagName==='A'&&(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey))return
 event.preventDefault()
 launch(btn.dataset.open)
}
function closeProject(){
 $('.view').replaceChildren()
 panel.close()
 schedule()
}
$('.exit').onclick=closeProject
panel.addEventListener('cancel',e=>{ e.preventDefault(); closeProject() })
