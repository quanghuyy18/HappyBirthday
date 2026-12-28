
const $=id=>document.getElementById(id), scene=$('scene'), panel=$('panel'),actions=$('actions');let angle=0,giftOpened=false,stage=0,stream,ac,raf,timer,choice='';function button(label,fn,secondary=false){const b=document.createElement('button');b.className='btn'+(secondary?' secondary':'');b.textContent=label;b.onclick=fn;actions.appendChild(b);return b}let musicContext,musicBus,musicNodes=[],musicTimer=null,musicEnabled=true;
function stopMusic(){clearInterval(musicTimer);musicTimer=null;for(const n of musicNodes){try{n.stop()}catch{}}musicNodes=[]}
function setMusicVolume(vol){if(musicBus&&musicContext){const t=musicContext.currentTime;musicBus.gain.cancelScheduledValues(t);musicBus.gain.setTargetAtTime(vol,t,.28)}}
function startMusic(mode){stopMusic();if(!musicEnabled)return;try{musicContext=musicContext||new(window.AudioContext||window.webkitAudioContext)();musicContext.onstatechange=syncSound;if(!musicBus){musicBus=musicContext.createGain();musicBus.connect(musicContext.destination)}musicBus.gain.cancelScheduledValues(musicContext.currentTime);musicBus.gain.setValueAtTime(.001,musicContext.currentTime);musicBus.gain.setTargetAtTime(.6,musicContext.currentTime,mode==='party'?.18:.6);
const introChords=[[60,64,67,74],[57,60,64,67],[53,57,60,67],[55,59,62,69]];
const chords=introChords;let turn=0;function note(m,t,d,amp){const base=440*Math.pow(2,(m-69)/12);[1,2.002,3.007].forEach((harm,idx)=>{const o=musicContext.createOscillator(),g=musicContext.createGain();o.type='sine';o.frequency.value=base*harm;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp*[1,.23,.08][idx],t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+d/(1+idx*.52));o.connect(g).connect(musicBus);o.start(t);o.stop(t+d+.03);musicNodes.push(o);o.onended=()=>musicNodes=musicNodes.filter(n=>n!==o)})}
// Mildred J. Hill, Good-Morning to All (1893), p. 3. One quarter pickup.
if(mode==='party'){
 const beat=60/92
 const melody=[62,64,62,67,66,null,62,64,62,69,67,null,62,74,71,67,66,64,72,71,67,69,67,null,null,null,null]
 const G=[43,59,62],D=[38,57,60],C=[48,55,64]
 const bars=[G,[45,54,60],D,G,[47,55,62],C,G,G]
 let pos=0,at=musicContext.currentTime+.07
 function schedule(){
   if(musicContext.state!=='running'||!musicEnabled)return
   const now=musicContext.currentTime
   if(at<now)at=now+.035
   while(at<now+1.8){
     const pitch=melody[pos]
     if(pitch)note(pitch,at,pos===22?3.6:melody[pos+1]?1.85:2.9,pos%3===1?.135:.11)
     if(pos>=1&&pos<=22){
       const k=(pos-1)%3
       const chord=pos===21?D:bars[Math.floor((pos-1)/3)]
       note(chord[k],at+.019,k===0?3:1.9,k===0?.051:.031)
       if(pos===22){note(59,at+.05,3,.034);note(62,at+.09,3,.03)}
     }
     at+=beat
     pos=(pos+1)%melody.length
   }
 }
 const loop=musicTimer=setInterval(schedule,180)
 if(musicContext.state==='running')schedule()
 else musicContext.resume().then(()=>{if(musicTimer===loop)schedule()}).catch(()=>{})
 return
}
function phrase(){if(musicContext?.state!=="running"||!musicContext||!musicEnabled)return;const t=musicContext.currentTime+.08,ch=chords[turn++%chords.length];note(ch[0]-12,t,2.3,.045);const seq=[0,2,1,3,2,1];seq.forEach((v,i)=>note(ch[v]+(i===2?12:0),t+i*.48,1.6,.048))}const id=musicTimer=setInterval(phrase,3000)
if(musicContext.state==='running')phrase()
else musicContext.resume().then(()=>{if(musicTimer===id)phrase()}).catch(()=>{})}catch{}}

function look(a){if(stage!==4)return;angle=Math.max(-1,Math.min(1,a));document.querySelectorAll('.view').forEach((v,i)=>v.inert=i!==angle+1);$('panorama').style.transform='translateX('+(-100*angle)+'%)';$('lookLeft').hidden=angle===-1;$('lookRight').hidden=angle===1;panel.classList.remove('show');setMusicVolume(angle===0?.6:.38)}
let generation=0;function cleanup(){generation++;cancelAnimationFrame(raf);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}if(ac){ac.close().catch(()=>{});ac=null}clearInterval(timer);$('meter').style.display='none'}function content(e,t,d,h=''){ $('eyebrow').textContent=e;$('title').textContent=t;$('desc').textContent=d;$('hint').textContent=h;actions.innerHTML='';$('steps').innerHTML=[0,1,2,3,4].map(i=>'<span class="dot '+(i===Math.min(stage,4)?'active':'')+'"></span>').join('') }function next(n){cleanup();if(!(stage===3&&n===4))stopMusic();stage=n;$('soundToggle').hidden=n===1||n===2;scene.classList.toggle('candle-night',n===1||n===2);$('frame').dataset.stage=n;scene.classList.toggle('explore',n===4);$('cakeBubble').hidden=n!==0;if(n!==4){document.querySelectorAll('.view').forEach((v,i)=>v.inert=i!==1);angle=0;$('panorama').style.transform='translateX(0)';$('lookLeft').hidden=true;$('lookRight').hidden=true;}panel.classList.remove('show');scene.classList.toggle('zoom',n===1||n===2);scene.classList.toggle('out',n>=3);if(n===0){content('','Chạm vào bánh','');startMusic('intro')}if(n===1){content('','Nhắm mắt và ước một điều.','');button('Đã ước xong',()=>next(2))}if(n===2){content('','Bạn hãy thổi nến.','');startMic()}if(n===3){content('','Chúc mừng sinh nhật! ♡','');startMusic('party');confetti();let seconds=3;timer=setInterval(()=>{if(--seconds<=0){clearInterval(timer);next(4)}},1000)}if(n===4){content('','','');look(0)}syncSound()}function blow(){if(stage===2)next(3)}async function startMic(){
 const token=generation
 button("Chạm để tắt nến",blow,true)
 try{
   ac=new (window.AudioContext||window.webkitAudioContext)()
   const ready=ac.resume()
   const input=await navigator.mediaDevices.getUserMedia({audio:{
     echoCancellation:false,noiseSuppression:false,autoGainControl:false
   }})
   if(token!==generation){input.getTracks().forEach(t=>t.stop());return}
   stream=input
   await ready
   if(token!==generation)return
   const a=ac.createAnalyser()
   a.fftSize=1024
   ac.createMediaStreamSource(input).connect(a)
   const data=new Float32Array(a.fftSize), samples=[]
   const begin=performance.now()
   let floor=0, since=0
   function listen(now){
     if(generation!==token)return
     if(now-begin>20000){cleanup();return}
     a.getFloatTimeDomainData(data)
     const rms=Math.sqrt(data.reduce((s,x)=>s+x*x,0)/data.length)
     if(now-begin<400)samples.push(rms)
     else{
       floor ||= samples.sort((x,y)=>x-y)[Math.floor(samples.length*.25)]||.001
       if(rms>Math.max(.007,Math.min(.09,floor*2.35))){
         since ||= now
         if(now-since>130)return blow()
       }else{since=0;floor=.96*floor+.04*rms}
     }
     raf=requestAnimationFrame(listen)
   }
   raf=requestAnimationFrame(listen)
 }catch{if(token===generation){cleanup();$('title').textContent='Chạm để tắt nến nhé ♡'}}
}
window.addEventListener('pagehide',cleanup)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&stage===2)cleanup()})
function confetti(){const colors=['#a5b989','#ecb3aa','#e9cc82','#d7e2ba','#fff0cd'];for(let i=0;i<55;i++){const e=document.createElement('i');e.className='confetti';e.style.cssText='left:'+Math.random()*100+'%;background:'+colors[i%5]+';animation-delay:'+Math.random()*.7+'s;--dx:'+(Math.random()*220-110)+'px';$('party').append(e);setTimeout(()=>e.remove(),4000)}}function show(html){if(stage===4)setMusicVolume(.18);panel.innerHTML=html;panel.classList.add('show');panel.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{panel.classList.remove('show');if(stage===4)setMusicVolume(.6)})}$('reset').onclick=()=>next(0);
function syncSound(){
 const playing=musicEnabled&&musicContext?.state==='running'&&musicTimer!=null
 $('soundToggle').textContent=playing?'♪':'♪ ×'
 $('soundToggle').setAttribute('aria-label',playing?'Tắt nhạc':'Bật nhạc')
}
function unlock(e){
 if(stage!==0||!musicEnabled||e.target.closest('button,#cake')||musicContext?.state==='running')return
 startMusic('intro')
}
document.addEventListener('click',unlock)
$('soundToggle').onclick=()=>{
 if(stage===1||stage===2)return
 musicEnabled=!(musicEnabled&&musicContext?.state==='running')
 if(!musicEnabled)stopMusic()
 else startMusic(stage===0?'intro':'party')
 syncSound()
}
$('cakeBubble').onclick=()=>{if(stage===0)next(1)};$('lookLeft').onclick=()=>look(angle-1);$('lookRight').onclick=()=>look(angle+1);document.addEventListener('keydown',e=>{if(e.target.tagName!=="TEXTAREA"&&stage===4&&!panel.classList.contains('show')){if(e.key==='ArrowLeft')look(angle-1);if(e.key==='ArrowRight')look(angle+1)}});
$('cake').onclick=()=>{if(stage===0)next(1)};$('cake').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(stage===0)next(1)}};next(0);

async function api(url,body){
 const r=await fetch('/api/'+url,body?{method:'POST',headers:{'Content-Type':'application/json','X-Party':'1'},body:JSON.stringify(body)}:{})
 if(!r.ok)throw Error(r.status===429?'Bạn chờ một phút rồi thử lại nhé.':'Chưa kết nối được. Bạn thử lại nhé.')
 if(r.status!==204)return r.json()
}
api('room').then(p=>{
 const label=$('greeting')
 $('recipientName').textContent=p.name
 
 drawCandles(p.age)
 label.removeAttribute('textLength')
 if(label.getComputedTextLength()>194){
   label.setAttribute('lengthAdjust','spacingAndGlyphs')
   label.setAttribute('textLength','194')
 }
 $('cake').setAttribute('aria-label','Chạm vào bánh sinh nhật của '+p.name)
}).catch(()=>console.warn('Chưa tải được cấu hình phòng.'))
$('wish').onsubmit=async e=>{
 e.preventDefault()
 const b=e.target.querySelector('button'),field=$('words')
 if(!field.value.trim())return field.focus()
 b.disabled=true
 try{
   await api('wishes',{text:field.value.trim()})
   field.value=''
   $('result').textContent='Đã gửi điều ước ♡'
 }catch(err){$('result').textContent=err.message}
 finally{b.disabled=false}
}
const boxes=[...document.querySelectorAll('.secret-box')]
function showChoice(index){
 giftOpened=true
 boxes.forEach((b,i)=>{b.disabled=true;b.classList.toggle('opened',i===index)})
 $('giftPrompt').hidden=true
 $('giftReveal').classList.add('show')
}
const choiceKey='birthday.chosenBox.v1'
try{
 const saved=localStorage.getItem(choiceKey)
 if(['0','1','2'].includes(saved))showChoice(Number(saved))
}catch{}
boxes.forEach((b,index)=>b.onclick=async()=>{
 if(giftOpened||stage!==4||angle!==1)return
 giftOpened=true
 boxes.forEach(x=>x.disabled=true)
 $('giftError').hidden=true
 try{
   await api('gift',{box:index+1})
   showChoice(index)
   try{localStorage.setItem(choiceKey,String(index))}catch{}
   if(stage===4&&angle===1)confetti()
 }catch{
   $('giftError').hidden=false
   giftOpened=false
   boxes.forEach(x=>x.disabled=false)
 }
})
let finger
scene.addEventListener('touchstart',e=>{finger=e.target.closest('textarea,button')?null:e.touches[0]},{passive:true})
scene.addEventListener('touchend',e=>{
 if(!finger||stage!==4)return
 const t=e.changedTouches[0],dx=finger.clientX-t.clientX
 if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(t.clientY-finger.clientY))look(angle+Math.sign(dx))
 finger=null
})

function drawCandles(age){
 const shapes=[
 'M0-44C-17-44-17-6 0-6S17-44 0-44Z',
 'M-11-35L1-44V-6M-10-6H12',
 'M-12-34C-12-48 12-48 12-35Q12-28 3-21L-12-6H13',
 'M-11-40C8-54 22-25 0-25C22-25 11 4-12-10',
 'M7-6V-44L-14-17H14',
 'M11-44H-10L-12-27C18-38 19 4-12-9',
 'M10-44Q-12-42-12-17C-12 0 12-3 12-17S-12-31-12-17',
 'M-13-44H13L-5-6',
 'M0-26C-15-26-15-44 0-44S15-26 0-26C-17-26-17-6 0-6S17-26 0-26Z',
 'M-10-6Q12-8 12-33C12-50-12-47-12-33S12-19 12-33'
 ]
 const digits=String(age)
 if(!/^[0-9]{1,3}$/.test(digits))return
 const root=$('candles')
 root.replaceChildren()
 for(const [i,digit] of [...digits].entries()){
   const g=document.createElementNS(root.namespaceURI,'g')
   g.setAttribute('transform','translate('+((i-(digits.length-1)/2)*(digits.length===3?39:46))+' 0)')
   g.setAttribute('data-digit',digit)
   g.innerHTML='<circle class="candle-glow" cy="-64" r="64" fill="url(#light)"/>'+
    '<path d="M0-46V-58" stroke="#74563d" stroke-width="3"/>'+
    '<g stroke-linecap="round" stroke-linejoin="round" fill="none">'+
    ['#59774b','#fff0c5','#99b576'].map((color,k)=>'<path d="'+shapes[digit]+'" stroke="'+color+'" stroke-width="'+[14,11,3][k]+'" '+(k===2?'stroke-dasharray="1 7"':'')+'/>').join('')+'</g>'+
    '<g class="flame"><path d="M0-55C-13-56-7-69 0-80C3-71 15-57 0-55" fill="#ffac45"/><path d="M0-55Q-8-57 0-70Q9-56 0-55" fill="#fff9c9"/></g>'
   root.append(g)
 }
}
drawCandles(18)
