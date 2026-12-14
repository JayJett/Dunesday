// All programme times use Wellington summer time on 19 December.
function finish(f){return dayTime(state?.event?.['end'+f]||(f==='F'?'15:00':'20:20'))}
function inCinema(now=Date.now()){return ['F','E'].some(f=>now>=dates[f]&&now<finish(f))}
const fx=$('weather'),pen=fx.getContext('2d'),tau=PI*2
let blast=-9000,burrow=-9000,vortex=-9000,press,lim=1,slowFrames=0,prevFrame=0
function burst(){blast=performance.now();note(190,1.55,.19,0,28);note(52,1.1,.12,.21,490)}
const ease=x=>Math.max(0,Math.min(1,x))
function skyTime(){
 const a=new Intl.DateTimeFormat('en-NZ',{timeZone:'Pacific/Auckland',hourCycle:'h23',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date())
 const hour=+a.find(p=>p.type==='hour').value+a.find(p=>p.type==='minute').value/60
 evening=hour>=18||hour<6
 const daylight=ease(Math.min((hour-5)/2,(22-hour)/2))
 document.documentElement.style.setProperty('--brightness',(.63+.51*daylight).toFixed(2))
 document.documentElement.style.setProperty('--night',((1-daylight)*.44).toFixed(2))
}
skyTime();setInterval(skyTime,60000)
const seed=i=>Math.abs(sin(i*18.436)*43758.54)%1
function arcStrike(x,y,u,v,seedId,depth){
 let n=depth?28:12
 pen.beginPath();pen.moveTo(x,y)
 for(let j=1;j<=n;j++){
 let a=j/n,b=x+(u-x)*a+(seed(seedId+j)-.5)*w*(depth?.11:.045)*sin(PI*a),c=y+(v-y)*a
 pen.lineTo(b,c)
 }
 pen.lineWidth=depth?1.65:.8;pen.strokeStyle='#ceffef';pen.stroke()
 if(depth)for(let j=1;j<4;j++)arcStrike(x+(u-x)*j/5,y+(v-y)*j/5,x+(u-x)*j/5+(seed(seedId+j)-.5)*w*.48,y+(v-y)*(j/5+.26),seedId+20*j,0)
}
function glow(x,y,r,color){
 const bg=pen.createRadialGradient(x,y,0,x,y,r)
 bg.addColorStop(0,color);bg.addColorStop(1,'transparent');pen.fillStyle=bg;pen.fillRect(x-r,y-r,2*r,2*r)
}
function atmosphere(t){
 if(document.hidden||quiet)return
 requestAnimationFrame(atmosphere)
 if(t-prevFrame>40&&prevFrame>0)slowFrames++;else slowFrames=Math.max(0,slowFrames-1)
 if(slowFrames>4){lim=Math.max(.25,lim*.65);slowFrames=0}
 prevFrame=t
 if(fx.width!==w||fx.height!==h){fx.width=w;fx.height=h}
 pen.clearRect(0,0,w,h);living(t)
 const m=(t-blast)/1550,r=t-castRift<8000?(t-castRift)/8000:(t-vortex)/3100,z=(t-burrow)/3600
 const cycle=t%23000,storm=sin(PI*ease((cycle-2600)/7800)),shift=sin(PI*ease(m))
 fx.classList.toggle('peak',m<1||r<1||z<1||t-castSand<8000)
 const sand=Math.max(!green?storm:0,shift,sin(PI*ease((t-castSand)/8000)));drift=Math.min(.92,drift+sand*.00023)
 if(sand>.005){
 pen.save();pen.globalAlpha=sand*.45
 for(let i=0;i<6;i++)glow(w*((i*.19+t*.00018)%1),h*(.35+seed(i)*.59),Math.max(w*.31,h*.38),'#d4792a97')
 pen.globalAlpha=.38*sand;pen.fillStyle='#ffcb83'
 for(let i=0;i<570*lim;i++){
 const a=seed(i+132),x=((seed(i+9)+t*.00027*(1+a))%1)*w,y=seed(i+43)*h+sin(x*.008+t*.002+i*.02)*22
 pen.fillRect(x,y,1+a*a*8,.4+a)
 }pen.restore()}
 if(green&&cycle>5600&&cycle<6800){
 pen.save();pen.globalAlpha=sin(PI*(cycle-5600)/1200)**2*.85
 pen.shadowBlur=10;pen.shadowColor='#00ffb3'
 const k=Math.floor(t/23000)*89
 arcStrike(w*(.08+.8*seed(k+9)),0,w*(.05+.87*seed(k)),h*.59,k,1)
 glow(w*.5,h*.15,w*.65,'#2de7a22c');pen.restore()
 }
 if(m>=0&&m<1||r>=0&&r<1){
 const special=r>=0&&r<1,phase=special?r:m
 pen.save();pen.translate(w/2,h*(special?.17:.46));pen.globalAlpha=sin(PI*phase)
 const tint=green?'#97ffdd':'#ffbd68',rad=Math.max(w,h)
 glow(0,0,rad*.54,green?'#48ffc877':'#ffb34188')
 pen.strokeStyle=tint
 for(let j=0;j<4;j++){
 pen.beginPath();pen.lineWidth=2-j*.35
 pen.ellipse(0,0,rad*phase*(.56+j*.15),rad*phase*(.56-j*.1),-.35-phase,0,tau);pen.stroke()
 }
 for(let i=0;i<235*lim;i++){
 const a=seed(i)*tau+phase*(special?3:.35),d=(.06+phase**1.8*seed(i+1))*rad,l=d*(1.03+seed(i+3)*.13)
 pen.beginPath();pen.moveTo(cos(a)*d,sin(a)*d);pen.lineTo(cos(a)*l,sin(a)*l);pen.lineWidth=seed(i+4)*2;pen.stroke()
 }pen.restore()
 }
 if(z>=0&&z<1){
 const x=w*(1.3-1.6*z),y=h*.43
 pen.save();pen.globalAlpha=sin(z*PI)
 for(let j=0;j<68;j++){
 let f=j/68,xx=x+w*.37*f,yy=y+sin(f*7+z*14)*h*.034
 pen.fillStyle=j%3===0?'#ffb36e':'#572910';pen.beginPath();pen.ellipse(xx,yy,w*.016,h*(.04-.025*f),.12,PI,tau);pen.fill()
 }
 pen.fillStyle='#f5ac61'
 for(let j=0;j<330*lim;j++)pen.fillRect(x+w*seed(j)*.49,y-75*seed(j+30)*sin(z*PI)+sin(j+z*23)*21,3,2)
 pen.restore()
 }
}
if(!quiet)requestAnimationFrame(atmosphere)
document.addEventListener('visibilitychange',()=>{if(!quiet&&!document.hidden){prevFrame=0;requestAnimationFrame(atmosphere)}})
function tilt(dx,dy){
 if(quiet)return
 const root=document.documentElement.style
 root.setProperty('--leanX',dx*10+'deg');root.setProperty('--leanY',dy*-9+'deg')
 root.setProperty('--glint',50+dx*46+'%')
 $('sky').style.setProperty('--dx',-dx*11+'px');$('sky').style.setProperty('--dy',-dy*12+'px')
}
let motion=false,baseBeta=null
function orient(e){
 if(!motion||e.gamma==null||e.beta==null)return
 baseBeta??=e.beta
 const clamp=x=>Math.max(-1,Math.min(1,x))
 tilt(clamp(e.gamma/25),clamp((e.beta-baseBeta)/25))
}
async function enableMotion(){
 if(quiet)return say('Reduce Motion is on.')
 if(motion){motion=false;localStorage.dunesMotion='off';tilt(0,0);return say('Tilt off')}
 try{
 const sensor=window.DeviceOrientationEvent
 if(!sensor||sensor.requestPermission&&await sensor.requestPermission()!=='granted')return say('Motion unavailable. Drag across a ticket instead.')
 motion=true;localStorage.dunesMotion='on';baseBeta=null;say('Tilt enabled')
 }catch{say('Motion unavailable. Drag across a ticket instead.')}
}
motion=localStorage.dunesMotion==='on'&&!!window.DeviceOrientationEvent
addEventListener('deviceorientation',orient)
document.addEventListener('pointermove',e=>{if(e.target.closest('.ticket'))tilt(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1)})
function readable(c){if(!c.startsWith('#'))return c
 const [a,b,d]=c.slice(1).match(/../g).map(x=>parseInt(x,16))
 return a*.299+b*.587+d*.114<120?'color-mix(in srgb,'+c+' 50%,white)':c}
function skyHit(e){
 if(e.target.closest('button,dialog,input,form,a')||playing||!state)return false
 return Math.hypot(e.clientX-innerWidth/2,e.clientY-innerHeight*.17)<Math.max(50,Math.min(w*.14,h*.12))||!!e.target.closest('#clock')
}
document.addEventListener('pointerdown',e=>{
 if(!skyHit(e))return
 if(green)press=setTimeout(()=>{vortex=performance.now();note(54,2,.23,0,612);unlock('rift','Keeper of the rift')},750)
 else{burrow=performance.now();note(87,2.4,.24,0,25);unlock('worm','Sandwalker')}
})
for(let ev of ['pointerup','pointercancel','scroll'])addEventListener(ev,()=>clearTimeout(press),{passive:true})
let lastScene=''
function finale(now){
 audioState()
 if(!state||playing||$('show').hidden)return
 const next=[[dates.F,'Dune: Part Three'],...(state.event?.time?[[dayTime(state.event.time),'Lunch']]:[]),[dates.E,'Avengers: Doomsday']].find(([t])=>now>=t-(t===dates.F||t===dates.E?60000:10000)&&now<t+4500)
 if(!next){if(lastScene)world(tab==='E');$('finale').hidden=true;lastScene='';return}
 const [at,title]=next,n=Math.ceil((at-now)/1000),key=title+Math.max(n,0)
 if(key===lastScene)return
 lastScene=key
 if(n>0&&title!=='Lunch'){world(title==='Avengers: Doomsday')}
 const el=$('finale');el.hidden=false;el.classList.toggle('counting',n>0)
 el.innerHTML='<span>'+title+'</span><strong>'+(n>0?n:title==='Lunch'?'Lunch time':'Enjoy the film')+'</strong><small>'+(n>0?'':'Cinema mode · Sound off')+'</small>'
 if(title==='Lunch')el.lastChild.textContent=''
 if(!quiet)el.querySelector('strong').animate([{transform:'scale(1.19)',opacity:.1},{transform:'scale(1)',opacity:1}],{duration:420})
 if(n<=0)burst()
 if(n>0&&n<=10&&!inCinema())note(120-n*5,.3,.14,0,42)
}
function sheet(title,body){
 modal(title,'',[]);$('details').hidden=true;$('actions').innerHTML=body
}
function handle(id,fn){$(id).onclick=()=>{$('modal').close();fn()}}
$('audio').onclick=()=>{
 sheet('Sound & motion','<div class="settings">'+Object.keys(prefs).map((k,i)=>'<label>'+['Music','Sound effects','Countdown tick'][i]+'<input type="checkbox" data-sound="'+k+'" '+(prefs[k]?'checked':'')+'></label>').join('')+'</div><p>Automatic cinema mode · '+times.F+'–'+timeLabel(finish('F'))+' and '+times.E+'–'+timeLabel(finish('E'))+' NZDT</p><button id="motion">'+(motion?'Disable':'Enable')+' device tilt</button>')
 $('actions').querySelectorAll('[data-sound]').forEach(el=>el.onchange=()=>{
 const hadMusic=prefs.music,started=!!master
 prefs[el.dataset.sound]=el.checked;localStorage.soundChannels=JSON.stringify(prefs);unlockSound();audioState()
 if(started&&!hadMusic&&prefs.music)score()
 if(el.dataset.sound==='effects'&&el.checked)note(400,.19)
 })
 handle('motion',enableMotion)
}
$('install').onclick=()=>modal('Add to iPhone','Open Dunesday in Safari. Tap Share (or More, then Share), scroll to Add to Home Screen, turn on Open as Web App if shown, then tap Add. Save your recovery key first in case the new window asks you to sign in.',[])
$('profile').onclick=()=>{
 const me=person(state.me)
 sheet('My profile','<form id="editProfile"><label>Display name<input id="newname" required maxlength="24"></label><label>Personal colour<input type="color" id="newcolour"></label><div class="palette">'+['#ffc28a','#9de8c7','#94bbff','#eab0ff','#ffaaaa','#f5df83'].map(c=>'<button type="button" aria-label="Choose '+c+'" data-hue="'+c+'" style="background:'+c+'"></button>').join('')+'</div><button class="primary">Save profile</button></form><button id="badges">My discoveries · '+Object.keys(earned()).length+'</button><button id="inbox">Swap updates</button><button id="motion">'+(motion?'Disable':'Enable')+' device tilt</button>')
 $('newname').value=me.name
 $('newcolour').value=me.hue||'#ffc28a'
 $('actions').querySelectorAll('[data-hue]').forEach(b=>b.onclick=()=>$('newcolour').value=b.dataset.hue)
 $('editProfile').onsubmit=async e=>{e.preventDefault();let name=$('newname').value,c=$('newcolour').value;$('modal').close();if(await call('profile',name,c))say('Profile updated')}
 handle('badges',discoveries);handle('inbox',inbox);handle('motion',enableMotion)
}
$('here').onclick=()=>call('arrive')
$('undo').onclick=async()=>{if(state.undo&&await call('undo',state.undo.id))say('Seat change undone')}
function undoView(){
 let u=state?.undo
 $('undo').hidden=!u||Date.parse(u.expires)<=Date.now()
 if(!$('undo').hidden)$('undo').textContent='Undo · '+u.name+' · '+(u.before?'Restore '+u.before:'Release '+u.after)
}
let latest=0
function refreshExtras(){
 const ev=state.event,me=person(state.me)
 $('profile').hidden=false
 $('profile').textContent=me.name
 $('profile').style.color=readable(colour(me.id))
 $('spot').textContent=ev.meet
 $('directions').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(ev.meet)
 $('here').textContent=me.arrived?'Checked in ✓ · Undo':'I’m here'
 const unread=state.alerts.filter(a=>!a.seen)
 $('updates').hidden=!unread.length
 $('updates').textContent=unread.length+' swap update'+(unread.length===1?'':'s')+' · View'
 if(unread.length&&unread[0].id>latest){
 latest=unread[0].id
 if(!$('show').hidden){say(unread[0].body);note(590,.36);buzz()}
 }
 undoView();checkBadges()
 if($('dashboard')&&$('modal').open)dashboard()
}
$('updates').onclick=inbox
function inbox(){
 const items=state.alerts
 modal('Swap updates',items.length?'Latest first':'No swap updates yet.',state.trades.map(tr=>['View '+tr.a+' ↔ '+tr.b,()=>{document.querySelector('[data-tab="'+tr.a[0]+'"]').click();$('room').scrollIntoView()}]))
 items.forEach(item=>{let p=document.createElement('p');p.textContent=(item.seen?'':'● ')+item.body;$('actions').append(p)})
 if(items.some(i=>!i.seen))call('seen',String(items[0].id))
}
function earned(){return JSON.parse(localStorage['honours:'+state.me]||'{}')}
function unlock(k,name){
 if(!state||earned()[k])return
 localStorage['honours:'+state.me]=JSON.stringify({...earned(),[k]:name})
 if(!$('show').hidden&&!playing){clearTimeout(unlock.timer);unlock.timer=setTimeout(()=>say('Unlocked · '+name),1450)}
}
function checkBadges(){
 const me=person(state.me)
 if(state.event.first===me.id)unlock('first','The Early Bird')
 if(seat('F')&&seat('E'))unlock('double','Double Trouble')
 if(state.people.some(p=>p.managed))unlock('provider','The Provider')
 if((me.snack||'').split('\n').length>=3)unlock('snacks','Bottomless Appetite')
 if(me.diplomat)unlock('swap','The Diplomat')
 if(me.arrived&&seat('F')&&seat('E')&&Date.now()>=finish('E'))unlock('survive','Dunesday Survivor')
 const saved='prediction:'+me.id
 if(Date.now()<dates.F)localStorage[saved]=me.vote||''
 if(Date.now()>=finish('E')){
 let tally=state.people.reduce((n,p)=>n+(p.vote==='Dune'?1:p.vote==='Doomsday'?-1:0),0)
 if(tally&&localStorage[saved]===(tally>0?'Dune':'Doomsday'))unlock('oracle','The Oracle')
 }
}
function discoveries(){
 checkBadges()
 const all=Object.values(earned())
 sheet('My discoveries','<p>'+all.length+' of 10 discovered on this device.</p><div class="medals">'+all.map(x=>'<div>✦ '+esc(x)+'</div>').join('')+'</div><p>'+(all.length<10?'Some secrets are hidden in the sky.':'The collection is complete.')+'</p>'+(['F','E'].filter(f=>Date.now()>=finish(f)&&seat(f)).map(f=>'<button data-review="'+f+'">My review · '+films[f]+'</button>').join('')))
 $('actions').querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>{
 const key='review:'+state.me,notes=JSON.parse(localStorage[key]||'{}'),f=b.dataset.review
 let val=prompt('One-line review · saved on this device only',notes[f]||'')
 if(val?.trim()){notes[f]=val.trim();localStorage[key]=JSON.stringify(notes);if(notes.F&&notes.E)unlock('critic','The Critic');discoveries()}
 })
}
function dashboard(){
 const people=state.people,missing=['F','E'].map(f=>fSeatsFor(f).filter(s=>!state.seats[s]))
 const todo=[...missing.map((a,i)=>a.length?'Open seats · '+a.join(', '):''),!state.event.venue?'Confirm lunch venue':'',!state.event.time?'Set lunch time':'',!state.event.first?'Identify first booker':'',state.pending?state.pending+' pending swaps':''].filter(Boolean)
 $('dashboard').innerHTML='<div class="hostStats"><b>'+people.filter(p=>p.arrived).length+'/'+people.length+' here</b><b>'+(6-missing[0].length)+'/6 IMAX</b><b>'+(7-missing[1].length)+'/7 V-Max</b></div><p>'+todo.map(esc).join('<br>')+'</p><small>Tap a guest to check them in or out</small>'+people.map(p=>'<button data-check="'+p.id+'"><span>'+(p.arrived?'✓ ':'')+esc(p.name)+'</span><span>'+(seat('F',p.id)||'—')+' / '+(seat('E',p.id)||'—')+'</span></button>').join('')
 $('dashboard').querySelectorAll('[data-check]').forEach(b=>b.onclick=async()=>{if(await call('checkin',b.dataset.check,host))dashboard()})
}
function fSeatsFor(f){return Object.keys(state.seats).filter(s=>s[0]===f).sort((a,b)=>+a.slice(1)- +b.slice(1))}
