const token=localStorage.dunesToken ||= crypto.randomUUID(), films={F:'Dune: Part Three',E:'Avengers: Doomsday'}, times={F:'11:30 am',E:'4:50 pm'}
let state,tab='F',busy=false,reading=false,serial=0,notice,host='',playing=false
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const person=id=>state.people.find(p=>p.id===id), seat=(f,id=state.me)=>Object.keys(state.seats).find(s=>s[0]===f&&state.seats[s]===id)
function say(msg){$('toast').style.zIndex='10';$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(notice);notice=setTimeout(()=>$('toast').hidden=true,4300)}
async function call(act='read',v='',k='',expected=''){
 const poll=act==='read'
 if(busy||poll&&reading)return false
 if(poll)reading=true;else{busy=true;document.body.style.cursor='progress'}
 const sentAt=Date.now();let n=++serial
 try{
 const res=await fetch('https://ivnovvdpkxrqsmsiqhid.supabase.co/rest/v1/rpc/dunesday',{method:'POST',headers:{apikey:'sb_publishable_M0qbqmzzz18bLLU9LcV4uw_X_XNRPlz','Content-Type':'application/json'},body:JSON.stringify({t:token,act,v,k,expected}),signal:AbortSignal.timeout(16000)})
 const data=await res.json()
 if(n!==serial)return false
 if(data.problem){say(data.problem);return false}
 const issued=data.issuedKey;delete data.issuedKey
 if(!res.ok){
 if(data.message==='Enter your name and code.'){state=null;silenceCue();$('profile').hidden=true;localStorage.removeItem('dunesCopy');$('modal').close();localStorage.removeItem('dunesJoined');$('show').hidden=true;$('gate').hidden=false}
 throw Error(data.code==='P0001'?data.message:'Could not save. Refresh and try again.')}
 if(data.serverMs){offsetMs=data.serverMs-(Date.now()+sentAt)/2;delete data.serverMs}
 const changed=JSON.stringify(state)!==JSON.stringify(data)
 state=data;syncCue();$('alert').hidden=true;saveLocal();$('sync').textContent='● Live'
 if(changed)render()
 return issued||true
 }catch(err){if(n===serial){if(err.name!=='Error'){$('alert').hidden=false;$('alert').textContent='Connection lost · Checking again…'}$('sync').textContent='Offline · retrying';if(!poll||!state)say(err.name==='Error'?err.message:'Connection interrupted. Please try again.')}}
 finally{if(poll)reading=false;else{busy=false;document.body.style.cursor=''}}
 return false
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function intro(short=false){
 playing=true;$('gate').hidden=$('show').hidden=true;$('intro').hidden=false;scrollTo(0,0)
 const name=person(state.me).name
 for(let [line,shade,ms] of short?[[name+' returns.',false,1300]]:[['Six will cross the desert.',false,2850],['Seven will face Doom.',true,2900],['All must agree on lunch.',true,2600],[name+'\nWelcome to Dunesday.',false,3300]]){
 world(shade);note(110,2.5,.22,0,37);$('line').textContent=line
 const anim=$('line').animate([{opacity:0,transform:'scale(.94)'},{opacity:1,offset:.21},{opacity:1,offset:.8},{opacity:0,transform:'scale(1.06)'}],{duration:ms})
 if(quiet){anim.cancel();await wait(ms)}else await anim.finished
 }
 $('intro').hidden=true;playing=false;world(tab==='E');$('show').hidden=false;render();localStorage.dunesSeen='yes'
}
$('entry').onsubmit=async e=>{e.preventDefault();let b=e.target.querySelector('button');b.disabled=true;b.textContent='Checking your invitation…'
 if(await call('join',$('guest').value,$('code').value)){$('code').value='';localStorage.dunesJoined='yes';intro(!!localStorage.dunesSeen)}
 b.disabled=false;b.textContent='Begin the double feature →'}
$('replay').onclick=()=>intro()
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{if(tab!==b.dataset.tab)burst();tab=b.dataset.tab;world(tab==='E');render();if(!quiet)$('room').animate([{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:350});buzz();note(180,1,.13,0,55)})
function fSeats(){return Object.keys(state.seats).filter(s=>s[0]===tab).sort((a,b)=>Number(a.slice(1))-Number(b.slice(1)))}
function colour(id){return person(id)?.hue||'hsl('+((parseInt(id.slice(0,6),16)||0)%360)+' 68% 76%)'}
function map(){
 const vmax=tab==='E',rows=vmax?'ABCDEFGHJKLMNP':'ABCDEFGHJKLMNPQ'
 let out='<svg viewBox="0 0 310 193" role="img" aria-label="Auditorium overview. Screen at top, our seats highlighted"><path d="M35 14 Q155 0 275 14" stroke="currentColor" fill="none"/><text x="155" y="24" fill="currentColor" text-anchor="middle" font-size="9" letter-spacing="3">SCREEN</text>'
 for(const [i,row] of [...rows].entries()){
 const y=32+i*10.7
 out+='<text x="4" y="'+(y+7)+'" fill="white" font-size="9">'+row+'</text>'
 for(let j=0;j<26;j++){
 if(vmax?(i===0?![2,6,10,14,18,22].includes(j):[4,9,16,21].includes(j)||row==='P'&&j<5):j>=24||i===13||i===14&&(j<5||j>22)||[0,5,6].includes(i)&&(j<2||j>21)||i===1&&(j===0||j===23))continue
 const hot=row===tab&&(vmax?[7,8,10,11,12,13,14].includes(j):[4,5,6,7,8,9].includes(j))
 let index=(vmax?[7,8,10,11,12,13,14]:[4,5,6,7,8,9]).indexOf(j)
 let sid=fSeats()[index],guest=hot&&state.seats[sid]
 out+='<g transform="translate('+(22+j*(vmax?10.6:11.5))+' '+y+') scale('+(vmax&&!i?2.2:1)+' 1)" fill="'+(guest?colour(guest):'currentColor')+'" opacity="'+(hot?1:.21)+'"><rect x="1" width="6" height="5" rx="1.3"/><path d="M0 3H1V5.5H7V3H8V7H0Z"/></g>'
 }}
 return out+'</svg>'
}
function render(){
 const f=tab,own=seat(f),me=person(state.me)
 renderEvent()
 const available=Object.keys(state.seats).filter(s=>s.startsWith(tab)&&!state.seats[s]).length
 document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.tab===f);b.setAttribute('aria-pressed',b.dataset.tab===f)})
 let row=(f==='F'?[4,5,6,7,9,10]:[7,8,9,10,11,12,13]).map(n=>{
 let s=f+n,id=state.seats[s],p=person(id)
 return '<button class="'+(!id?'free':s===own||p.managed?'mine':'taken')+(s==='E9'?' aisle':'')+'" data-s="'+s+'" style="--seat:'+(id?readable(colour(id)):'var(--ink)')+'">'+s+'<i>'+(p?s===own?'You':esc(p.name.length>6?p.name.slice(0,4)+'…':p.name):'+')+'</i></button>'}).join('')
 $('room').innerHTML='<div class="availability">'+films[f]+' · '+(available?available+' free':'Full house')+'</div><button class="map" aria-label="Expand seating map">'+map()+'</button>'+'<div class="row">'+row+'</div><p>'+(own?'Your seat is <b class="accent">'+own+'</b>. Tap another seat to move, swap or book for a friend.':'Choose a seat for yourself or a friend.')+'</p>'+'<div class="flex">' + '<button class="reserve" data-friend>Reserve for someone else</button></div>'+state.trades.filter(t=>t.a[0]===tab).map(t=>{
 let incoming=controls(state.seats[t.b])
 return '<hr><p>'+esc(person(state.seats[t.a]).name)+' offers '+t.a+' for '+esc(person(state.seats[t.b]).name)+'’s '+t.b+'</p><div class="flex">'+(incoming?'<button class="primary" data-accept="'+t.id+'">Accept</button>':'')+'<button data-cancel="'+t.id+'">'+(incoming?'Decline':'Cancel request')+'</button></div>'}).join('')
 $('crew').innerHTML=state.people.map(p=>'<div class="member"><div><span class="dot" style="background:'+colour(p.id)+'"></span>'+esc(p.name)+(p.arrived?' ✓':'')+(p.manager?'<small>Booked by '+(p.managed?'you':esc(person(p.manager)?.name||'a guest'))+'</small>':'')+(p.snack?'<small>'+esc(p.snack.split('\n').join(' · '))+'</small>':'')+'</div><b>'+(seat('F',p.id)||'—')+' &nbsp; / &nbsp; '+(seat('E',p.id)||'—')+'</b></div>').join('')
 const items=(me.snack||'').split('\n').filter(Boolean)
 $('snackList').innerHTML=items.map((name,i)=>'<button data-remove="'+i+'"><span>'+esc(name)+'</span><b aria-hidden="true">×</b></button>').join('')
 $('snackList').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-label','Remove '+items[i]))
 $('votes').innerHTML=['Dune','Doomsday'].map(v=>'<button data-v="'+v+'" aria-pressed="'+(me.vote===v)+'" class="'+(me.vote===v?'primary':'')+'">'+v+' · '+state.people.filter(p=>p.vote===v).length+'</button>').join('')
}
function modal(title,details,options){
 $('modal').classList.remove('big');$('details').hidden=false;$('title').textContent=title;$('details').textContent=details;$('actions').replaceChildren()
 for(let [label,fn] of options){let b=document.createElement('button');b.textContent=label;b.className='primary';b.onclick=()=>{$('modal').close();fn()};$('actions').append(b)}
 $('modal').showModal()
}
function controls(id){return id===state.me||person(id)?.managed}
function reserve(s){
 const options=state.people.filter(p=>p.managed).map(p=>{
 let previous=seat(s[0],p.id)
 return [p.name+(previous?' · Move '+previous+' to '+s:' · Take '+s),()=>book('seat',s,p.id,'',p.name)]
 })
 modal('Reserve '+s,'Enter their name. You’ll manage this booking from this browser.',options)
 const form=document.createElement('form')
 form.innerHTML='<input aria-label="Friend’s name" placeholder="Their name" maxlength="24" required autocomplete="off"><button class="primary">Reserve '+s+'</button>'
 $('actions').prepend(form)
 form.onsubmit=e=>{e.preventDefault();const name=form.elements[0].value.trim();if(!name)return form.elements[0].focus();$('modal').close();book('reserve',s,name,'',name)}
 form.elements[0].focus()
}
async function book(act,s,k='',id='',name=''){
 if(await call(act,s,k,id)){note(660,.55);if(['seat','reserve'].includes(act))celebrate(document.querySelector('[data-s="'+s+'"]'));say(act==='trade'?'Swap requested':act==='release'?'Seat released':s+' saved'+(name?' for '+name:''))}
 else call()
}
$('room').onclick=e=>{
 const d=e.target.closest('button')?.dataset;if(!d||busy)return
 if(e.target.closest('.map')){modal(films[tab],'Tap any seat below the overview to book.',[]);$('modal').classList.add('big');$('actions').innerHTML=map();return}
 if(d.accept||d.cancel){
 const t=state.trades.find(x=>x.id===(d.accept||d.cancel))
 if(!t)return
 const who=state.seats[controls(state.seats[t.b])?t.b:t.a]
 return call(d.accept?'accept':'cancel',t.id,who===state.me?'':who)
 }
 if('pass' in d)return wallet()
 if('friend' in d){
 const free=Object.keys(state.seats).filter(s=>s[0]===tab&&!state.seats[s]).sort((a,b)=>+a.slice(1)- +b.slice(1))
 return modal('Reserve for a friend',free.length?'Choose a seat for '+films[tab]+'.':'All seats are taken for this film.',free.map(s=>[s,()=>reserve(s)]))
 }
 const s=d.s,id=state.seats[s],own=seat(tab),options=[]
 if(!id){
 options.push([own?'Move me from '+own+' to '+s:'Take '+s+' for myself',()=>book('seat',s)],['Reserve for someone else',()=>reserve(s)])
 }else if(controls(id)){
 if(id!==state.me)options.push(['View their ticket',()=>walletFor(id,tab)])
 options.push(['Release '+s,()=>book('release',s,id===state.me?'':id,id)])
 }else{
 for(const p of state.people.filter(p=>controls(p.id)&&seat(tab,p.id))){
 const mine=seat(tab,p.id)
 options.push(['Offer '+mine+' for '+s+' · '+p.name,()=>book('trade',s,p.id===state.me?'':p.id,id)])
 }
 }
 modal(s+' · '+(id?person(id).name+(person(id).manager?' · Booked by '+person(person(id).manager).name:''):'Available'),id&&!options.length?'Choose a free seat before requesting a swap.':films[tab]+' · '+times[tab],options)
}
$('votes').onclick=e=>{if(e.target.dataset.v)call('vote',person(state.me).vote===e.target.dataset.v?'':e.target.dataset.v)}
$('snacks').onsubmit=async e=>{e.preventDefault();const input=$('snack'),name=input.value
 if(!name.trim()){input.focus();return}
 if(await call('snack_add',name)){say('Snack added');if(input.value===name)input.value=''} }
$('snackList').onclick=async e=>{
 const b=e.target.closest('button')
 if(b&&await call('snack_remove',b.querySelector('span').textContent))say('Snack removed')
}
function walletFor(id,f){wallet();const i=tickets().findIndex(t=>t.id===id&&t.f===f),strip=$('actions').firstChild;if(i>0)strip.scrollLeft=strip.children[i].offsetLeft-strip.children[0].offsetLeft}
function pass(id=state.me,film=tab,share=false){
 const grade=state.editions?.[id+film]
 if(!grade)return walletFor(id,film)
 const c=document.createElement('canvas');c.width=1000;c.height=1460
 const p=c.getContext('2d'),dune=film==='F',paper=dune?'#ffdaac':'#adf4d0',ink='#101617'
 const logo=document.querySelector('[data-tab="'+film+'"] img')
 const label=(str,x,y,size,weight=600,align='left',max=850)=>{
 p.textAlign=align;p.font=weight+' '+size+'px Inter, Arial, sans-serif';p.fillText(str,x,y,max)}
 p.fillStyle=paper;p.fillRect(0,0,1000,1460)
 p.drawImage($(dune?'desert':'doom'),0,0,1000,540)
 p.fillStyle=dune?'#1c0905ce':'#020f0dd8';p.fillRect(0,0,1000,540)
 p.fillStyle=paper;label('D U N E S D A Y',64,84,34);label('SAT 19 DEC 2026',936,84,34,600,'right')
 if(logo.complete&&logo.naturalWidth){
 p.save()
 if(!dune){
 const tmp=document.createElement('canvas');tmp.width=554;tmp.height=230
 const q=tmp.getContext('2d');q.drawImage(logo,0,142,554,230,0,0,554,230)
 const px=q.getImageData(0,0,554,230)
 for(let i=0;i<px.data.length;i+=4)px.data[i+3]=Math.min(255,(255-Math.min(px.data[i],px.data[i+1],px.data[i+2]))*4)
 q.putImageData(px,0,0);p.drawImage(tmp,120,160,760,316)
 }else p.drawImage(logo,0,177,1193,330,52,176,896,248)
 p.restore()
 }
 paintFinish(p,grade)
 p.fillStyle=ink;label(films[film],64,647,61,650)
 label('Event Cinemas Queensgate',64,717,42,500)
 label('Lower Hutt, Wellington',64,771,34,400)
 label('START · NZDT',64,892,26);label('FORMAT',460,892,26);label('ROW',800,892,26)
 label(times[film],64,963,58);label(dune?'IMAX':'V-Max',460,963,58);label(film,800,963,58)
 p.setLineDash([13,12]);p.lineWidth=3;p.strokeStyle='#16232166';p.beginPath();p.moveTo(0,1030);p.lineTo(1000,1030);p.stroke()
 label('GUEST',64,1124,27);label('SEAT',936,1124,27,600,'right')
 label(person(id).name,64,1240,72,650,'left',565);label(seat(film,id),936,1240,110,700,'right',245)
 label(serialNo(id,film)+(Date.now()>=finish(film)?'   /   SCREENED':''),500,1320,27,550,'center')
 label('Souvenir only  ·  Use the cinema booking for entry',500,1380,30,450,'center')
 let a=document.createElement('a');a.download='Dunesday-'+seat(film,id)+'.png';a.href=c.toDataURL()
 if(share&&navigator.share)c.toBlob(async blob=>{const file=new File([blob],a.download,{type:'image/png'});try{if(navigator.canShare?.({files:[file]}))return await navigator.share({files:[file],title:'Dunesday'});a.click()}catch(e){if(e.name!=='AbortError')a.click()}})
 else a.click()
}
const url='https://jayjett.github.io/Dunesday/'
const dayTime=time=>Date.parse('2026-12-19T'+time+':00+13:00')
const dates={F:dayTime('11:30'),E:dayTime('16:50')}
const timeLabel=t=>new Date(t).toLocaleTimeString('en-NZ',{timeZone:'Pacific/Auckland',hour:'numeric',minute:'2-digit'})
const buzz=()=>!inCinema()&&navigator.vibrate?.(18)
let lastSecond=null
const chapterTitles=['DUNESDAY IS UPON US','THE FINAL HOURS','THE SKY FRACTURES','THE STORM GATHERS','THE DUNES STIR']
const eventMidnight=dayTime('00:00')
function tick(){
 const now=Date.now(),second=Math.floor(now/1000)
 const days=Math.ceil((eventMidnight-now)/86400000)
 const title=days<0?'DUNESDAY HAS PASSED':chapterTitles[Math.min(4,days)]
 if($('chapter').textContent!==title)$('chapter').textContent=title
 let lunch=state?.event?.time
 countdownEvents(now);finale(now);undoView()
 let upcoming=[[dates.F,'Dune'],...(lunch?[[dayTime(lunch),'Lunch']]:[]),[dates.E,'Doomsday']].find(([at])=>at>now)
 if(!upcoming){$('clock').textContent='Dunesday';$('next').textContent='Queensgate · 19 December';return}
 let [at,label]=upcoming,s=Math.max(0,Math.ceil((at-now)/1000))
 if(lastSecond!==null&&lastSecond!==second&&master&&!document.hidden&&!$('show').hidden&&ctx.state==='running')clockKnock()
 lastSecond=second
 $('next').textContent=label+' · '+timeLabel(at)+' NZDT'
 if(!$('clock').children.length)$('clock').innerHTML=['Days','Hours','Minutes','Seconds'].map(u=>'<span><b></b><small>'+u+'</small></span>').join('<i>:</i>')
 ;[Math.floor(s/86400),Math.floor(s/3600%24),Math.floor(s/60%60),s%60].forEach((n,i)=>{
 const el=$('clock').querySelectorAll('b')[i],digits=String(n).padStart(2,'0')
 if(el.textContent===digits)return
 el.textContent=digits
 if(!quiet&&!document.hidden&&!$('show').hidden)el.animate([{transform:'translateY(-12%)',opacity:.45},{transform:'none',opacity:1}],{duration:260,easing:'ease-out'})
 })
}
function tickets(){
 return [person(state.me),...state.people.filter(p=>p.managed)].flatMap(p=>['F','E'].filter(f=>seat(f,p.id)).map(f=>({name:p.name,id:p.id,f,s:seat(f,p.id),serial:serialNo(p.id,f),end:finish(f),grade:state.editions?.[p.id+f]})))
}
function saveLocal(){
 try{localStorage.dunesCopy=JSON.stringify({saved:Date.now(),ev:programme(),rows:tickets().map(({name,f,s,serial,end,grade})=>({name,f,s,serial,end,grade}))})}catch{}
}
function serialNo(id,f){return 'DD26–'+f+'–'+id.replaceAll('-','').slice(0,8).toUpperCase()}
function itinerary(ev){
 return '<h3>Saturday 19 December</h3><p>'+esc(ev.meet||'Event Cinemas Queensgate')+'</p><p><b>11:30 am</b><br>Dune: Part Three · IMAX</p><p><b>'+(ev.time?timeLabel(dayTime(ev.time)):'Interval')+'</b><br>'+esc(ev.lunch||'Lunch between films')+'</p><p><b>4:50 pm</b><br>Avengers: Doomsday · V-Max</p><p>Drinks afterwards · TBC</p>'
}
function programme(){return {...state.event,lunch:state.places.find(p=>p.id===state.event.venue)?.name}}
function card({name,f,s,serial,end,grade},i,offline=false,ev=programme()){
 const brand=document.querySelector('[data-tab="'+f+'"] .logo').outerHTML
 return '<article class="ticket '+f+' '+(grade||'')+'"><div class="flip" role="button" tabindex="0" aria-label="Flip ticket for '+s+'"><div class="face"><div class="art"><header><strong>DUNESDAY</strong><span>Sat 19 Dec 2026</span></header>'+brand+'</div><h3>'+films[f]+'</h3><p class="venue">Event Cinemas Queensgate<br>Lower Hutt, Wellington</p><div class="facts"><span>'+times[f]+' NZDT</span><span>'+(f==='F'?'IMAX':'V-Max')+'</span><span>Row '+f+'</span></div><div class="stub"><span>'+esc(name)+'</span><b>'+s+'</b></div>'+(grade?'<span class="tier">✦ '+grade+'</span>':'')+'<small>'+esc(serial||s)+' · Souvenir only</small><small>Tap for itinerary ↻</small>'+(Date.now()>=(end||finish(f))?'<b class="stamp">SCREENED</b>':'')+'</div><div class="back">'+itinerary(ev)+'<small>Tap to return ↻</small></div></div>'+(offline?'':'<div class="flex"><button data-save="'+i+'">Save</button><button data-send="'+i+'">Share</button></div>')+'</article>'
}
document.addEventListener('click',e=>{let f=e.target.closest('.flip');if(f){f.classList.toggle('turned');note(390,.2);buzz()}})
document.addEventListener('keydown',e=>{if(e.target.matches('.flip')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}})
function collector(name,serial,seats){
 return '<article class="ticket collector"><div class="art">D U N E S D A Y</div><h3>Double feature complete</h3><p>'+esc(name)+'</p><b>IMAX '+seats.F+' · V-Max '+seats.E+'</b><p>Queensgate · 19 Dec 2026</p><small>'+serial+' · Souvenir only</small></article>'
}
function saveCollector(id){
 const c=document.createElement('canvas');c.width=1080;c.height=1350
 const p=c.getContext('2d')
 p.drawImage($('desert'),0,0,1080,1350);p.save();p.beginPath();p.moveTo(720,0);p.lineTo(1080,0);p.lineTo(1080,1350);p.lineTo(360,1350);p.closePath();p.clip();p.drawImage($('doom'),0,0,1080,1350);p.restore()
 p.fillStyle='#06090866';p.fillRect(0,0,1080,1350);p.fillStyle='#fff1d1';p.textAlign='center'
 for(const [y,size,label] of [[130,34,'19 DEC 2026   /   QUEENSGATE'],[515,112,'DUNESDAY'],[604,38,'D O U B L E   F E A T U R E'],[823,68,person(id).name],[935,39,'Dune: Part Three   ·   IMAX   '+seat('F',id)],[1010,39,'Avengers: Doomsday   ·   V-Max   '+seat('E',id)],[1190,44,'✦   COMPLETE   ✦'],[1290,24,serialNo(id,'X')+'   /   SOUVENIR ONLY']]){
 p.font=size+'px Georgia';p.fillText(label,540,y,966)}
 let a=document.createElement('a');a.download='Dunesday-Collector.png';a.href=c.toDataURL();a.click()
}
function completed(list){return list.filter(t=>t.f==='F'&&list.some(q=>q.name===t.name&&q.f==='E'&&Date.now()>=(q.end||finish('E'))))}
function specials(list,offline=false){
 return completed(list).map(t=>{let e=list.find(v=>v.f==='E'&&v.name===t.name)
 return '<div class="awardPass">'+collector(t.name,t.serial?.replace('–F–','–X–')||'DD26',{F:t.s,E:e.s})+(offline?'':'<button data-award="'+t.id+'">Save collector’s ticket</button>')+'</div>'}).join('')
}
function wallet(focus=-1){
 const list=tickets()
 modal('My tickets',list.length?'Swipe between tickets. Tap a seal to reveal the finish.':'Choose a seat to create your ticket.',[])
 $('actions').innerHTML='<div class="strip">'+list.map((t,i)=>t.grade?card(t,i):'<article class="ticket sealed '+t.f+'"><div class="art">'+document.querySelector('[data-tab="'+t.f+'"] .logo').outerHTML+'</div><h3>'+esc(t.name)+'</h3><p>'+times[t.f]+' · '+t.s+' · '+(t.f==='F'?'IMAX':'V-Max')+'</p><button data-open="'+i+'"><span>✦</span>Reveal ticket</button><small>'+t.serial+'</small></article>').join('')+specials(list)+'</div>'
 const strip=$('actions').firstChild
 if(focus>=0&&strip.children[focus]){
 const chosen=strip.children[focus]
 strip.scrollLeft=chosen.offsetLeft-strip.children[0].offsetLeft
 chosen.classList.add('unveiled')
 note(110,.77,.18,0,440);note(660,1,.09,.46);buzz()
 }
 $('actions').querySelectorAll('button').forEach(b=>b.onclick=async()=>{
 if(b.dataset.award)return saveCollector(b.dataset.award)
 const t=list[b.dataset.open??b.dataset.save??b.dataset.send]
 if(!t||seat(t.f,t.id)!==t.s){$('modal').close();say('Seat changed. Reopen your tickets.');return}
 if(b.hasAttribute('data-open')){
 if(busy)return
 b.disabled=true;b.textContent='Breaking the seal…'
 const ok=await call('unseal',t.f,'',t.id)
 if(!$('modal').open||!b.isConnected)return
 if(!ok){b.disabled=false;b.textContent='Retry reveal';return}
 const index=tickets().findIndex(x=>x.id===t.id&&x.f===t.f)
 if(index<0)return wallet()
 wallet(index);return
 }
 pass(t.id,t.f,b.hasAttribute('data-send'))
 })
}
function paintFinish(p,grade){
 const inks={Standard:['#a9a8a6','#f4f2f1','#b6bec6'],Rare:['#93e2ff','#e0bcfa','#adebdd','#fcbbcf'],Epic:['#ad98fc','#ffe1f6','#8bcee7','#d4a5fe'],Legendary:['#f1a831','#fff5c2','#e7b347','#ffe4a4'],Mythic:['#ff9952','#ffe1aa','#b4fde3','#66c8ae']}
 const stops=inks[grade]
 if(!stops)return
 const g=p.createLinearGradient(0,540,1000,1460)
 stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c))
 p.fillStyle=g;p.fillRect(0,540,1000,920)
 p.fillStyle='#131518';p.font='650 26px Inter,Arial';p.textAlign='right';p.fillText(grade.toUpperCase(),932,777)
 if(grade==='Epic'||grade==='Mythic'){
 p.fillStyle='#ffffffa0';for(let i=0;i<160;i++){p.beginPath();p.arc(seed(i)*1000,540+seed(i+56)*920,seed(i+8)*2.7,0,tau);p.fill()}
 }
}
function offline(){
 let cache=JSON.parse(localStorage.dunesCopy||'null')
 if(!cache?.rows.length){$('gate').hidden=false;return}
 $('offline').hidden=false;$('gate').hidden=true
 $('offline').innerHTML='<h2>Saved tickets</h2><p>Offline · Last confirmed '+esc(new Date(cache.saved).toLocaleString('en-NZ'))+'</p>'+cache.rows.map((t,i)=>card(t,i,true,cache.ev||{})).join('')+specials(cache.rows,true)+'<button onclick="location.reload()">Reconnect</button>'
}
function calendar(id=state.me){
 const list=tickets().filter(t=>t.id===id)
 if(!list.length)return say('Choose your seat first.')
 const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const entries=list.flatMap(({f,s})=>['BEGIN:VEVENT','UID:dunesday-'+id+'-'+f+'@jayjett.github.io','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(dates[f]),'SUMMARY:'+films[f]+' · Seat '+s,'LOCATION:Event Cinemas Queensgate','DESCRIPTION:'+(f==='F'?'IMAX':'V-Max')+' · Row '+f+' · Seat '+s,'END:VEVENT'])
 let a=document.createElement('a');a.download='Dunesday.ics';a.href=URL.createObjectURL(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Dunesday//NZ//EN',...entries,'END:VCALENDAR',''].join('\r\n')],{type:'text/calendar;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('calendar').onclick=()=>{
 const ids=[...new Set(tickets().map(t=>t.id))]
 if(ids.length<=1)return calendar(ids[0])
 modal('Add to calendar','Choose whose screenings to download.',ids.map(id=>[person(id).name,()=>calendar(id)]))
}
$('wallet').onclick=wallet
$('share').onclick=async()=>{
 try{if(navigator.share)return await navigator.share({title:'Dunesday',text:'Dunesday · 19 December at Queensgate',url})
 await navigator.clipboard.writeText(url);say('Invitation link copied')}
 catch(e){if(e.name!=='AbortError')modal('Share invite',url,[])}
}
function renderEvent(){
 refreshExtras()
 tick()
 const list=tickets(),places=state.places||[],ev=state.event||{},place=places.find(p=>p.id===ev.venue)
 $('wallet').textContent='My tickets'+(list.length?' · '+list.map(t=>t.s).join(' / '):'')
 $('news').hidden=!ev.announcement;$('news').textContent=ev.announcement||''
 $('interval').textContent=ev.time?timeLabel(dayTime(ev.time)):'Interval'
 $('decision').textContent=place?'Lunch confirmed · '+place.name:'Add a place or tap to vote. Tap again to withdraw.'
 if(place){const a=document.createElement('a');a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(place.name+' Queensgate Lower Hutt');a.target='_blank';a.rel='noopener';a.textContent='Directions ↗';$('decision').append(a)}
 $('places').innerHTML=places.map(p=>'<button data-place="'+p.id+'" aria-pressed="'+(state.choice===p.id)+'" style="--percent:'+100*p.votes/Math.max(1,places.reduce((n,q)=>n+q.votes,0))+'%"><span>'+(state.choice===p.id?'✓ ':'')+esc(p.name)+'</span><b>'+p.votes+'</b></button>').join('')
 const full=Object.values(state.seats).every(Boolean)
 if(full&&!localStorage.dunesFull&&!$('show').hidden){localStorage.dunesFull='yes';say('Full house. Everyone’s in.');celebrate($('wallet'))}
 if(!full)localStorage.removeItem('dunesFull')
}
$('places').onclick=e=>{let b=e.target.closest('button');if(b)call('lunch',b.dataset.place)}
$('suggest').onsubmit=async e=>{e.preventDefault();if(await call('suggest',$('idea').value)){$('idea').value='';say('Suggestion and vote saved')}}
function celebrate(el){
 buzz();if(quiet||!el)return
 el.animate([{transform:'scale(.94)'},{transform:'scale(1.09)',boxShadow:'0 0 26px var(--ink)'},{transform:'none'}],{duration:520,easing:'ease-out'})
}
async function issue(id){
 if(!confirm('Generate a single-use recovery key? Any previous key for this profile will expire.'))return
 const key=await call(id?'hostbackup':'backup','',id?host:'',id||'')
 if(typeof key==='string'){
 modal('Save this key privately',key,[])
 const info=document.createElement('p');info.textContent='Use once with the invite code to move this booking to another browser. Keep it private.';$('actions').append(info)
 const b=document.createElement('button');b.textContent='Copy key';b.onclick=async()=>{try{await navigator.clipboard.writeText(key);b.textContent='Copied'}catch{b.textContent='Select the key above to copy'}};$('actions').append(b)
 }
}
$('backup').onclick=()=>issue()
$('recover').onclick=()=>{
 modal('Recover my booking','Enter your single-use key and invite code. This signs out the original browser. Missing your key? Ask the host for a new one.',[])
 $('actions').innerHTML='<form><input inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="6-digit recovery key" aria-label="Recovery key" required autocomplete="off"><input type="password" placeholder="Invite code" aria-label="Invite code" required><button>Recover booking</button></form>'
 $('actions').firstChild.onsubmit=async e=>{e.preventDefault();const [key,code]=e.target.elements;$('modal').close()
 if(await call('recover',key.value,code.value)){localStorage.dunesJoined='yes';intro(true)}
 }
}
$('admin').onclick=async()=>{
 if(!host){
 modal('Host access','Enter your six-digit host key.',[])
 $('actions').innerHTML='<form><input type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" aria-label="Host key" placeholder="Host key" autocomplete="off" required><button class="primary">Unlock</button></form>'
 const form=$('actions').firstChild
 form.onsubmit=e=>{e.preventDefault();host=form.elements[0].value;form.reset();$('modal').close();$('admin').click()}
 form.elements[0].focus();return
 }
 if(!host||!await call('host','',host)){host='';return}
 const edit=(act,label,val)=>{let v=prompt(label,val||'');if(v!==null)call(act,v,host).then(ok=>{if(ok)say('Updated for everyone')})}
 modal('Host dashboard','',[
 ['Change meeting point',()=>edit('meet','Meeting point or address',state.event.meet)],
 ['Set cinema end times',()=>{let f=prompt('Dune ends · 24-hour Wellington time',state.event.endF);if(!f)return;let e=prompt('Doomsday ends · 24-hour Wellington time',state.event.endE);if(e)call('ends',f,host,e).then(ok=>{if(ok)say('Cinema times saved')})}],
 ['Award Early Bird',()=>modal('First reservation','Choose the first booker from the original group.',state.people.filter(p=>!p.proxy).map(p=>[p.name,()=>call('early',p.id,host)]))],
 ['Post or clear announcement',()=>edit('announce','Announcement · up to 240 characters. Leave empty to clear.',state.event.announcement)],
 ['Set lunch time',()=>edit('time','Wellington time e.g. 14:30. Leave empty to clear.',state.event.time)],
 ['Confirm lunch venue',()=>modal('Lunch','Choose a suggestion.',[...state.places.map(p=>[p.name,()=>call('venue',p.id,host)]),['Clear selection',()=>call('venue','',host)]])],
 ['Issue recovery key',()=>modal('Recover a booking','Verify the guest first. Share the key with them privately.',state.people.filter(p=>!p.proxy).map(p=>[p.name,()=>issue(p.id)]))],
 ['Reset booking',()=>modal('Reset guest','This also releases seats booked for others.',state.people.map(p=>['Reset '+p.name,()=>{if(confirm('Remove '+p.name+' and their bookings?'))call('reset',p.id,host).then(()=>call())}]))]
 ])
 $('actions').insertAdjacentHTML('afterbegin','<div id="dashboard"></div><h3>Event controls</h3>')
 hostPanel();dashboard()
}
let taps=0
$('clock').onclick=()=>{if(++taps%3===0){say(green?'The multiverse has approved your parking.':'The spice must flow. So must the frozen Coke.');[110,165,220,330].forEach((f,i)=>note(f,.6,.1,i*.14));celebrate($('clock'))}}
$('snack').oninput=e=>{if(/spice|shawarma/i.test(e.target.value))say('Secret menu unlocked.')}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
window.addEventListener('online',()=>{if(!$('offline').hidden)location.reload();else if(state)call()})
window.addEventListener('offline',()=>{$('alert').hidden=false;$('alert').textContent='Offline · Showing last confirmed seats'})
audioState()
function clockLoop(){
 tick()
 setTimeout(clockLoop,1001-Date.now()%1000)
}
clockLoop()
document.addEventListener('visibilitychange',()=>{lastSecond=null;if(!document.hidden)tick()})
setInterval(()=>{if(state&&!document.hidden&&!playing)$('dashboard')&&$('modal').open?call('host','',host):call()},3500)
if(Date.now()>=dates.F)tab='E'
if(localStorage.dunesJoined){$('gate').hidden=true;$('loading').hidden=false
 ;(navigator.onLine?call():Promise.resolve(false)).then(ok=>{$('loading').hidden=true;if(ok)intro(!!localStorage.dunesSeen);else offline()})}