import './style.css'
import {create} from './scene.js'
import {ease} from './world/book.js'
import {toggle,pageTurn,pageRest} from './sound.js'
import {createIntro} from './intro.js'
import logo from './logo.svg?raw'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const chapters=[
 ['A pop-up portfolio','<span>Once Upon</span><em>a Design</em>',''],
 ['A Little Dreamer','<span>Once upon a time,</span><em>there was a little dreamer.</em>','I used to draw the world<br> the way I wished it looked.'],
 ['A World of Wonder','<span>Everything around me</span><em>was an idea.</em>','I grew up collecting colors, shapes<br> and little things that made me curious.'],
 ['Finding My Way','<span>Then I found</span><em>a name for it.</em>','It was called design.<br> And suddenly, everything made sense.'],
 ['Making Worlds','<span>Now I create</span><em>worlds for others.</em>',"I'm Ellie, an independent digital designer<br> working across branding, websites<br> and playful digital experiences."],
 ['Still a Little Dreamer','<span>I grew up.</span><em>My imagination didn’t.</em>',"And there's still plenty of room<br> for another story. Maybe yours?"]
]
// each print: [image in public/art, handwritten note under it]
const projects={
 bloom:{title:'Bloom',field:'Brand Identity',text:'A florist’s mark drawn with three petals. The same tulip wraps a bouquet and seals a handwritten note.',prints:[
  ['print0.webp','The bouquet wrap'],['print1.webp','Notes from the flower shop'],['works/bloom-3.webp','The shop front'],
  ['works/bloom-4.webp','Carry-home bag'],['works/bloom-5.webp','Order online'],['works/bloom-6.webp','Tulip pattern & colors']]},
 atlas:{title:'Atlas',field:'Digital Experience',text:'A field guide for slow travelers. Follow the red balloon from a lakeside poster to a route you can fold into your pocket.',prints:[
  ['print2.webp','Lake district key art'],['print3.webp','The trail map'],['works/atlas-3.webp','The app on the trail'],
  ['works/atlas-4.webp','Patches & pins'],['works/atlas-5.webp','Trail signs'],['works/atlas-6.webp','The pocket journal']]},
 mellow:{title:'Mellow',field:'Art Direction',text:'A neighborhood bakery in the first light of morning. Buttery stripes and soft lettering carry the warmth of the oven out the door.',prints:[
  ['print4.webp','Pastry bag studies'],['print5.webp','Coffee on the terrace'],['works/mellow-3.webp','The bakery at dawn'],
  ['works/mellow-4.webp','The pastry box'],['works/mellow-5.webp','The menu'],['works/mellow-6.webp','Apron & loyalty card']]}
}
// Replace with the portfolio owner’s address before publishing.
const address='hello@ellieparker.example'
const state={progress:0,hot:null,zoomTo:null,mouseX:0,mouseY:0,stillTime:0,pins:[],tabs:[]}
let engine,goal=0,shown=-1,last=0,start=0,stable=-1,auto=true,ready=false,lastInput=0
let metrics=[],locked=true // the book stays shut until the preloader has opened
const modal=()=>$('dialog[open]')
function go(n){
 if(modal()||locked)return
 goal=Math.max(0,Math.min(5,n));auto=Number.isInteger(goal);lastInput=performance.now()
 engine?.load(Math.ceil(goal));engine?.load(Math.floor(goal))
}
function step(d){go(Math.round(goal)+d)}
$('#logo').innerHTML=logo
$$('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go))
$('#sound').onclick=()=>{
 const playing=toggle()
 $('#sound span').textContent=playing?'Sound on':'Sound off'
 $('#sound').setAttribute('aria-pressed',playing);$('#sound').setAttribute('aria-label',playing?'Mute sound':'Play sound')
}
for(let i=1;i<6;i++){
 let b=document.createElement('button')
 b.className='tab';b.setAttribute('aria-label',chapters[i][0])
 b.onclick=()=>go(i)
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);b.dataset.pull=e.clientX;state.hot=i}
 b.onpointerup=e=>{if(e.clientX-Number(b.dataset.pull)>12)go(i);state.hot=null}
 b.onpointerenter=()=>state.hot=i;b.onpointerleave=()=>state.hot=null
 $('#tabs').append(b);state.tabs.push(b)
}
function pin(k){
 let b=document.createElement('button');b.className='pin';b.dataset.name=k
 b.setAttribute('aria-label',projects[k]?.title||'Open letter')
 b.onpointerenter=()=>state.hot=k;b.onpointerleave=()=>state.hot=null
 b.onclick=()=>k==='letter'?letter():project(k)
 $('#hot').append(b);state.pins.push(b)
}
// the folio deals one print at a time: the prints of one project, or of every project in a row
let reel=[],print=0
const two=n=>String(n).padStart(2,'0'),art=src=>'./art/'+src
function showPrint(){
 const [k,i]=reel[print],{title,field,text,prints}=projects[k],[src,note]=prints[i]
 state.zoomTo=k
 $('#folio h2').textContent=title;$('#folio small').textContent=field;$('#folio .copy p').textContent=text
 $('.count b').textContent=two(print+1);$('.count i').textContent=two(reel.length)
 $('#folio figure img').src=art(src);$('#folio figure img').alt=title+' — '+note
 $('#folio .note').textContent=note
 for(const d of [1,-1]){const [k2,i2]=reel[(print+d+reel.length)%reel.length];new Image().src=art(projects[k2].prints[i2][0])}
}
// the top card slides off the pile and the next print is dealt onto it
function changePrint(d=1){
 const card=$('#folio .card.top'),next=()=>{print=(print+d+reel.length)%reel.length;showPrint()}
 if(reduce){next();return}
 if(card.classList.contains('away'))return
 card.classList.add('away')
 setTimeout(()=>{next();card.classList.remove('away')},300)
}
function fit(){
 const s=Math.min(1,(innerHeight-204)/600,(innerWidth-36)/504)
 document.documentElement.style.setProperty('--fit',Math.max(.5,s).toFixed(3))
}
fit();addEventListener('resize',fit)
function project(k){
 const keys=k?[k]:Object.keys(projects)
 reel=keys.flatMap(k=>projects[k].prints.map((p,i)=>[k,i]));print=0;showPrint()
 $('#folio').setAttribute('aria-label',k?projects[k].title:'All works')
 $('#folio').showModal()
}
function letter(){
 $('#mailnote').textContent='Opens your email app. Demo address · '+address
 $('#letter').showModal()
}
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(address);$('#mailnote').textContent='Copied '+address+' (demo address)'}
 catch{$('#mailnote').textContent=address}
}
$('form').onsubmit=e=>{
 e.preventDefault();const f=new FormData(e.target)
 location.href='mailto:'+address+'?subject='+encodeURIComponent('New project from '+f.get('name'))+'&body='+encodeURIComponent(f.get('idea')+'\n\n'+f.get('name')+'\n'+f.get('email'))
}
$$('.pager button').forEach((b,i)=>b.onclick=()=>changePrint(i?1:-1))
$$('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.onclose=()=>{state.zoomTo=null;state.hot=null}
 d.onclick=e=>{if(e.target===d)d.close()}
})
function thumb(){
 const on=$('nav [aria-current]'),t=$('#thumb')
 t.style.opacity=on?1:0
 if(on){t.style.width=on.offsetWidth+'px';t.style.transform='translateX('+on.offsetLeft+'px)'}
}
addEventListener('resize',thumb);document.fonts?.ready.then(thumb)
function typography(n){
 shown=n
 const [name,line,sub]=chapters[n]
 $('#head').className=n?'c'+n:'cover';headIn=headFresh=false
 $('#chapter').innerHTML=n?'<span>Chapter</span><span>0'+n+' / 05</span>':'<span>'+name+'</span>'
 // the headline is dealt word by word, then the paragraph line by line (see .w and .row in style.css)
 $('h1').innerHTML=line
 let i=0
 for(const part of $('h1').children)part.innerHTML=part.textContent.split(' ').map(w=>'<span class="w" style="--i:'+i++ +'">'+w+'</span>').join(' ')
 $('#head p').innerHTML=sub?sub.split('<br>').map((l,j)=>'<span class="row" style="--d:'+(i*75+200+j*130)+'ms">'+l.trim()+'</span>').join(''):''
 $('#hot').replaceChildren();state.pins=[]
 if(n===4)Object.keys(projects).forEach(pin)
 if(n===5)pin('letter')
 const section=n===2?1:n
 $$('nav button').forEach(b=>b.toggleAttribute('aria-current',+b.dataset.go===section));thumb()
 $('footer').innerHTML=n===0?'<button id="next" class="pill"><span>↓</span>'+(matchMedia('(pointer:coarse)').matches?'Swipe':'Scroll')+' to open</button>':n===4?'<button class="works duo"><span>View all works</span><span class="dot">→</span></button>':n===5?'<button class="contact duo"><span>Let’s create together</span><span class="dot">→</span></button><button id="next" class="read glass" style="padding:0 16px">Read again</button>':''
 if($('#next'))$('#next').onclick=()=>go(n===5?0:1)
 if($('.contact'))$('.contact').onclick=letter
 if($('.works'))$('.works').onclick=()=>project()
 if(!engine){
   $('#still').className=n?'':'closed'
   $('#still').style.backgroundImage='url(./art/'+(n||'cover')+'.webp)'
   if(n===4||n===5)state.pins.forEach((b,i)=>{b.style.cssText='left:'+([55,66,77][i])+'%;top:'+[70,57,70][i]+'%'})
 }
}
let wheelTime=-1e4,wheelDir=0
window.addEventListener('wheel',e=>{
 if(modal()||e.ctrlKey)return
 e.preventDefault()
 let delta=e.deltaY*(e.deltaMode?16:1)
 if(Math.abs(delta)<1)return
 let now=performance.now(),dir=Math.sign(delta)
 if(reduce||Math.abs(delta)>=85){
  if(now-wheelTime>390||dir!==wheelDir)step(dir)
  wheelTime=now;wheelDir=dir
 }else{
   go(goal+delta/550)
 }
},{passive:false})
window.addEventListener('keydown',e=>{
 if(modal()){
  if($('#folio').open&&['ArrowRight','ArrowLeft'].includes(e.key))changePrint(e.key==='ArrowRight'?1:-1)
  return
 }
 if(e.key===' '&&document.activeElement.tagName==='BUTTON')return
 if(['ArrowDown','ArrowRight','PageDown',' '].includes(e.key)){step(1);e.preventDefault()}
 if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key))step(-1)
 if(e.key==='Home')go(0)
 if(e.key==='End')go(5)
})
let drag
const stage=$('#stage')
stage.onpointerdown=e=>{
 if(e.target.closest('button, h1, p'))return
 drag=[e.clientX,e.clientY,state.progress];stage.setPointerCapture(e.pointerId)
}
stage.onpointermove=e=>{
 state.mouseX=e.clientX/innerWidth-.5;state.mouseY=e.clientY/innerHeight-.5
 if(!drag)return
 const x=drag[0]-e.clientX,y=drag[1]-e.clientY
 const amount=Math.abs(x)>Math.abs(y)?x/(innerWidth*.48):y/(innerHeight*.39)
 go(drag[2]+amount)
}
stage.onpointerup=stage.onpointercancel=e=>{
 if(!drag)return
 const distance=goal-drag[2]
 if(Math.abs(distance)<.012&&shown===0&&e.clientY>innerHeight*.4)go(1)
 else go(Math.abs(distance)>.13 && Math.abs(distance)<.65?Math.round(drag[2])+Math.sign(distance):Math.round(goal))
 drag=null
}
let frozen=false,turnLeaf=-1,rest=null
let headIn=false,headReady=false,headFresh=false,headDist=1
function draw(p,t,dt){
 let n=Math.round(p)
 if(n!==shown)typography(n)
 const d=Math.abs(n-p),alpha=1-ease(.035,.27,d)
 // a chapter arriving deals its words in at full strength; once the page starts to move away
 // the text follows the page and fades, and coming back without a new chapter just undoes that
 if(d<.27&&!headIn&&headReady){$('#head').classList.add('in');headIn=headFresh=true}
 else if(d>=.27&&headIn){$('#head').classList.remove('in');headIn=headFresh=false}
 if(d>headDist+1e-5)headFresh=false
 headDist=d
 $('#head').style.opacity=headFresh?1:alpha;$('#head').style.transform='translateY('+(n-p)*52+'px)'
 for(let el of [$('#hot'),$('footer')]){
  el.style.opacity=alpha;el.style.visibility=alpha<.7?'hidden':''
 }
 engine?.frame(state,t,dt)
}
function frame(now){
 if(frozen){requestAnimationFrame(frame);return}
 const dt=Math.min(.06,(now-last)*.001)||.016
 if(last&&now-last<500)metrics.push(now-last)
 if(metrics.length>120)metrics.shift()
 if(!start)start=now;last=now
 if(!drag&&!auto&&now-lastInput>580)go(Math.round(goal))
 let p=state.progress
 let to=p+(goal-p)*(reduce?1:1-Math.exp(-dt*(drag?19:auto?5.25:8)))
 if(Math.abs(to-goal)<.001)to=goal
 if(auto&&!reduce&&Math.abs(goal-p)>.1){
  const speed=goal===0&&p>1?2.25:Math.abs(goal-p)>1.02?1.65:p<1?.77:.86
  to=p+Math.sign(goal-p)*Math.min(Math.abs(to-p),dt*speed)
 }
 const next=Math.max(1,Math.round(to))
 if(engine&&!engine.ready(next)){engine.load(next);to=p}
 p=state.progress=to
 // one page sound per turn, whichever way it goes
 const turning=p%1!==0
 if(turning){
  const leaf=Math.min(4,Math.floor(p))
  if(turnLeaf!==leaf){turnLeaf=leaf;pageTurn()}
 }else{
  if(turnLeaf!==-1){turnLeaf=-1;if(p===rest)pageRest()} // the page fell back without turning
  else if(rest!==null&&p!==rest)pageTurn() // reduced motion: the spread changes at once
  rest=p
 }
 state.stillTime=p===stable?state.stillTime+dt:0
 draw(p,(now-start)*.001,dt);stable=p
 requestAnimationFrame(frame)
}
async function run(){
 const intro=createIntro($('#loader'),reduce)
 try{
  const canvas=$('#book')
  if(canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'}))engine=await create(canvas,reduce,f=>intro.progress(f*.94))
 }catch(e){console.warn('Illustrated mode',e)}
 if(!engine){
  $('#book').hidden=true;$('#still').hidden=false
  $('#tabs').className='fallback'
 }
 ready=true;requestAnimationFrame(frame)
 // the first frames compile the shaders; the clouds wait until the book is really on screen
 await document.fonts?.ready
 for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r))
 $('#book').classList.add('intro')
 await intro.finish(()=>{$('#book').classList.remove('intro');headReady=true})
 locked=false;lastInput=performance.now()
}
// window.review drives frames by hand: in dev, with ?review, and with ?rec for frame-exact captures
if(import.meta.env.DEV||/[?&](review|rec)\b/.test(location.search))window.review={
 get ready(){return ready},get p(){return state.progress},
 async seek(n){await Promise.all([engine?.load(Math.floor(n)),engine?.load(Math.ceil(n))]);state.progress=goal=n;auto=true},

 // still frame for review: progress p at scene time t
 async shot(p,t=12,still=0,frames=40){frozen=true;await Promise.all([engine?.load(Math.floor(p)),engine?.load(Math.ceil(p))]);state.progress=goal=p;state.stillTime=still;for(let i=0;i<frames;i++)draw(p,t+i*.016,.016);return p},
 play(){frozen=false},
 stats(){return {...engine?.stats(),fps:1000*metrics.length/metrics.reduce((a,b)=>a+b,0)}}}
run()
