const token=localStorage.dunesToken ||= crypto.randomUUID(), films={F:'Dune: Part Three',E:'Avengers: Doomsday'}, times={F:'11:30 am',E:'4:50 pm'}
let state,tab='F',busy=false,reading=false,serial=0,notice,host='',playing=false
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const person=id=>state.people.find(p=>p.id===id), seat=(f,id=state.me)=>Object.keys(state.seats).find(s=>s[0]===f&&state.seats[s]===id)
function say(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(notice);notice=setTimeout(()=>$('toast').hidden=true,4300)}
async function call(act='read',v='',k='',expected=''){
 const poll=act==='read'
 if(busy||poll&&reading)return false
 if(poll)reading=true;else{busy=true;document.body.style.cursor='progress'}
 let n=++serial
 try{
 const res=await fetch('https://ivnovvdpkxrqsmsiqhid.supabase.co/rest/v1/rpc/dunesday',{method:'POST',headers:{apikey:'sb_publishable_M0qbqmzzz18bLLU9LcV4uw_X_XNRPlz','Content-Type':'application/json'},body:JSON.stringify({t:token,act,v,k,expected}),signal:AbortSignal.timeout(16000)})
 const data=await res.json()
 if(n!==serial)return false
 if(!res.ok){
 if(data.message==='Enter your name and code.'){state=null;localStorage.removeItem('dunesJoined');$('show').hidden=true;$('gate').hidden=false}
 throw Error(data.code==='P0001'?data.message:'Could not save. Refresh and try again.')}
 const changed=JSON.stringify(state)!==JSON.stringify(data)
 state=data;$('sync').textContent='● Live'
 if(changed)render()
 return true
 }catch(err){if(n===serial){$('sync').textContent='Offline · retrying';if(!poll||!state)say(err.name==='Error'?err.message:'Connection interrupted. Please try again.')}}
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
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;world(tab==='E');render();note(180,1,.13,0,55)})
function map(){
 const vmax=tab==='E',rows=vmax?'ABCDEFGHJKLMNP':'ABCDEFGHJKLMNPQ'
 let out='<svg viewBox="0 0 310 193" role="img" aria-label="Auditorium overview. Screen at top, our seats highlighted"><path d="M35 14 Q155 0 275 14" stroke="currentColor" fill="none"/><text x="155" y="24" fill="currentColor" text-anchor="middle" font-size="9" letter-spacing="3">SCREEN</text>'
 for(const [i,row] of [...rows].entries()){
 const y=32+i*10.7
 out+='<text x="4" y="'+(y+7)+'" fill="white" font-size="9">'+row+'</text>'
 for(let j=0;j<26;j++){
 if(vmax?(i===0?![2,6,10,14,18,22].includes(j):[4,9,16,21].includes(j)||row==='P'&&j<5):j>=24||i===13||i===14&&(j<5||j>22)||[0,5,6].includes(i)&&(j<2||j>21)||i===1&&(j===0||j===23))continue
 const hot=row===tab&&(vmax?[7,8,10,11,12,13,14].includes(j):[4,5,6,7,8,9].includes(j))
 out+='<rect x="'+(22+j*(vmax?10.6:11.5))+'" y="'+y+'" width="'+(vmax&&!i?18:8)+'" height="7" rx="1.6" fill="currentColor" opacity="'+(hot?1:.16)+'"/>'
 }}
 return out+'</svg>'
}
function render(){
 const f=tab,own=seat(f),me=person(state.me)
 $('hello').textContent='Welcome, '+me.name+'.'
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===f))
 let row=(f==='F'?[4,5,6,7,9,10]:[7,8,9,10,11,12,13]).map(n=>{
 let s=f+n,id=state.seats[s],p=person(id)
 return '<button class="'+(!id?'free':s===own||p.managed?'mine':'taken')+(s==='E9'?' aisle':'')+'" data-s="'+s+'">'+s+'<i>'+(p?s===own?'You':esc(p.name.slice(0,2)):'＋')+'</i></button>'}).join('')
 $('room').innerHTML='<h3>'+films[f]+'</h3>'+map()+'<div class="row">'+row+'</div><p>'+(own?'Your seat is <b class="accent">'+own+'</b>. Tap another seat to move, swap or book for a friend.':'Choose a seat for yourself or a friend.')+'</p>'+'<div class="flex">'+(own?'<button data-pass>Save souvenir pass ↓</button>':'')+'<button class="reserve" data-friend>Reserve for someone else</button></div>'+state.trades.map(t=>{
 let incoming=controls(state.seats[t.b])
 return '<hr><p>'+esc(person(state.seats[t.a]).name)+' offers '+t.a+' for '+esc(person(state.seats[t.b]).name)+'’s '+t.b+'</p><div class="flex">'+(incoming?'<button class="primary" data-accept="'+t.id+'">Accept</button>':'')+'<button data-cancel="'+t.id+'">'+(incoming?'Decline':'Cancel request')+'</button></div>'}).join('')
 $('crew').innerHTML=state.people.map(p=>'<div class="member"><div>'+esc(p.name)+(p.managed?'<small>Booked by you</small>':'')+(p.snack?'<small>'+esc(p.snack)+'</small>':'')+'</div><b>'+(seat('F',p.id)||'—')+' &nbsp; / &nbsp; '+(seat('E',p.id)||'—')+'</b></div>').join('')
 $('votes').innerHTML=['Dune','Doomsday'].map(v=>'<button data-v="'+v+'" class="'+(me.vote===v?'primary':'')+'">'+v+' · '+state.people.filter(p=>p.vote===v).length+'</button>').join('')
}
function modal(title,details,options){
 $('title').textContent=title;$('details').textContent=details;$('actions').replaceChildren()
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
 if(await call(act,s,k,id)){note(660,.55);say(act==='trade'?'Swap requested':act==='release'?'Seat released':s+' saved'+(name?' for '+name:''))}
 else call()
}
$('room').onclick=e=>{
 const d=e.target.closest('button')?.dataset;if(!d||busy)return
 if(d.accept||d.cancel){
 const t=state.trades.find(x=>x.id===(d.accept||d.cancel))
 if(!t)return
 const who=state.seats[controls(state.seats[t.b])?t.b:t.a]
 return call(d.accept?'accept':'cancel',t.id,who===state.me?'':who)
 }
 if('pass' in d)return pass()
 if('friend' in d){
 const free=Object.keys(state.seats).filter(s=>s[0]===tab&&!state.seats[s]).sort((a,b)=>+a.slice(1)- +b.slice(1))
 return modal('Reserve for a friend',free.length?'Choose a seat for '+films[tab]+'.':'All seats are taken for this film.',free.map(s=>[s,()=>reserve(s)]))
 }
 const s=d.s,id=state.seats[s],own=seat(tab),options=[]
 if(!id){
 options.push([own?'Move me from '+own+' to '+s:'Take '+s+' for myself',()=>book('seat',s)],['Reserve for someone else',()=>reserve(s)])
 }else if(controls(id)){
 if(id!==state.me)options.push(['Save their souvenir pass',()=>pass(id)])
 options.push(['Release '+s,()=>book('release',s,id===state.me?'':id,id)])
 }else{
 for(const p of state.people.filter(p=>controls(p.id)&&seat(tab,p.id))){
 const mine=seat(tab,p.id)
 options.push(['Offer '+mine+' for '+s+' · '+p.name,()=>book('trade',s,p.id===state.me?'':p.id,id)])
 }
 }
 modal(s+' · '+(id?person(id).name:'Available'),id&&!options.length?'Choose a free seat before requesting a swap.':films[tab]+' · '+times[tab],options)
}
$('votes').onclick=e=>{if(e.target.dataset.v)call('vote',e.target.dataset.v)}
$('snacks').onsubmit=async e=>{e.preventDefault();if(await call('snack',$('snack').value)){say('Snack saved');$('snack').value=''}}
$('admin').onclick=async()=>{
 host=host||prompt('Private host key')
 if(!host||!await call('host','',host)){host='';return}
 modal('Host controls','Resetting a guest also releases seats they booked for others.',state.people.map(p=>['Reset '+p.name,()=>{if(confirm('Remove '+p.name+' and their choices?'))call('reset',p.id,host).then(()=>call())}]))
}
function pass(id=state.me){
 let c=document.createElement('canvas');c.width=900;c.height=1200
 let p=c.getContext('2d'),color=tab==='F'?'#ffc897':'#9fe6cb'
 p.fillStyle='#080c0e';p.fillRect(0,0,900,1200);p.drawImage($(tab==='F'?'desert':'doom'),0,0,900,650)
 p.fillStyle=color;p.textAlign='center'
 for(let [text,y,size] of [['D U N E S D A Y',345,78],[films[tab],478,52],[person(id).name,654,58],[seat(tab,id),884,190],['SAT 19 DEC 2026   /   '+times[tab],992,38],['EVENT QUEENSGATE   ·   '+(tab==='F'?'IMAX':'V-MAX'),1056,32],['SOUVENIR ONLY   /   NO ADMISSION',1150,20]]){p.font=size+'px Georgia';p.fillText(text,450,y,820)}
 let a=document.createElement('a');a.download='Dunesday-'+seat(tab,id)+'.png';a.href=c.toDataURL();a.click()
}
function clock(){
 let s=Math.ceil((Date.parse('2026-12-19T11:30:00+13:00')-Date.now())/1000)
 if(s<=0){$('clock').textContent='Dunesday';return}
 $('clock').innerHTML=[Math.floor(s/86400),Math.floor(s/3600%24),Math.floor(s/60%60),s%60].map((n,i)=>'<span>'+String(n).padStart(2,'0')+'<small>'+['Days','Hours','Minutes','Seconds'][i]+'</small></span>').join('<i>:</i>')
}
clock();setInterval(clock,1000)
setInterval(()=>{if(state&&!document.hidden&&!playing)call()},3500)
if(localStorage.dunesJoined){$('gate').hidden=true;$('line').textContent='Returning to Queensgate…';$('intro').hidden=false;call().then(ok=>{if(ok)intro(!!localStorage.dunesSeen);else {$('intro').hidden=true;$('gate').hidden=false}})}