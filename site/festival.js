// Director controls and synced cues. Only server-authorised actions can update the programme.
const cues={sand:'Initiate sandstorm',rift:'Open the rift',assemble:'Assemble',lunch:'Lunch is served',credits:'Roll credits',winner:'Reveal the winner',urgent:'Emergency broadcast',stop:'Stop current effect'}
function hostPanel(){
 $('actions').insertAdjacentHTML('afterbegin','<div class="tools"><button id="seating">Manage seats</button><button id="direct">Cinematic controls</button></div>')
 handle('seating',()=>seatBoard(tab))
 handle('direct',cueBoard)
}
function seatBoard(f){
 sheet('Manage seats','<div class="tools"><button id="first">Dune</button><button id="second">Doomsday</button></div><p>'+films[f]+' · Select a seat to edit.</p><div id="seated"></div><button id="returnHost">Host dashboard</button>')
 $(f==='F'?'first':'second').className='primary'
 for(const s of fSeatsFor(f)){
 const id=state.seats[s],p=person(id)
 let b=document.createElement('button')
 b.innerHTML='<b>'+s+'</b><span>'+esc(p?.name||'Available')+'</span>'
 b.onclick=()=>{if(state.seats[s]!==id){seatBoard(f);return}seatMenu(s,id)}
 $('seated').append(b)
 }
 $('first').onclick=()=>seatBoard('F');$('second').onclick=()=>seatBoard('E')
 handle('returnHost',()=>$('admin').click())
}
function seatMenu(s,current){
 const f=s[0],occupant=person(current)?.name
 const apply=async (question,args)=>{
 if(!confirm(question))return
 $('modal').close()
 const ok=await call('direct',s,host,JSON.stringify({current:current||'',...args}))
 if(ok){seatBoard(f);$('details').hidden=false;$('details').textContent='Seat map saved.'}
 else await call()
 }
 sheet(s+' · '+(occupant||'Available'),'<p>Changes apply to '+films[f]+' only. Any affected swap requests will close.</p><div id="pickGuest"></div><button id="backSeats">Back to seats</button>')
 const option=(label,fn)=>{let b=document.createElement('button');b.textContent=label;b.onclick=fn;$('pickGuest').append(b)}
 if(current)option('Release '+s,()=>apply('Remove '+occupant+' from '+s+'? Their profile and other screening stay intact.',{op:'clear'}))
 option('Add a new guest',()=>{const name=prompt('Guest name · enter a new name only')?.trim();if(name)apply('Assign '+s+' to '+name+(occupant?' and release '+occupant+' from this film':'')+'?',{op:'new',name})})
 for(let p of state.people.filter(p=>p.id!==current)){
 const from=seat(f,p.id)||'',swap=!!(from&&current)
 const args={op:'assign',guest:p.id,from}
 if(swap)option('Swap with '+p.name+' · '+from,()=>apply('Exchange '+p.name+'’s '+from+' with '+occupant+'’s '+s+'?',{...args,swap:'yes'}))
 option((from?'Move ':'Assign ')+p.name+(from?' from '+from:'')+(current?' · Replace':''),
 ()=>apply('Give '+s+' to '+p.name+'?'+(from?' This frees '+from+'.':'')+(current?' '+occupant+' will have no seat for this film.':''),args))
 }
 $('backSeats').onclick=()=>seatBoard(f)
}
function cueBoard(){
 sheet('Cinematic controls','<p>Plays on open invitations after a short countdown. Cinema mode keeps the sound off. Emergency messages go out immediately.</p><div id="cues"></div><button id="backHost">Host dashboard</button>')
 for(const [type,label] of Object.entries(cues)){
 const b=document.createElement('button');b.textContent=label
 b.onclick=async()=>{
 const msg=type==='urgent'?prompt('Message to all connected guests · 240 characters')?.trim():''
 if(type==='urgent'&&!msg)return
 const extra=type==='lunch'?' Uses the confirmed venue, or confirms the top vote if there is a single winner.':type==='winner'?' Uses the current film votes.':''
 if(type!=='stop'&&!confirm(label+' for everyone?'+extra+(msg?'\n'+msg:'')))return
 $('modal').close()
 if(await call('cast',type,host,msg||''))say(type==='stop'?'Stopped':type==='urgent'?'Broadcast sent':'Queued for the group')
 }
 $('cues').append(b)
 }
 handle('backHost',()=>$('admin').click())
}
let offsetMs=0,cueTimer,clearTimer,activeSignal='',castSand=-10000,castRift=-10000
const signalNow=()=>Date.now()+offsetMs
function silenceCue(){
 clearTimeout(cueTimer);clearTimeout(clearTimer)
 castSand=castRift=-10000
 $('projection').hidden=true;$('projection').replaceChildren()
}
function syncCue(){
 const q=state?.signal
 if(activeSignal===(q?.id||''))return
 silenceCue();activeSignal=q?.id||''
 if(!q||sessionStorage.dunesSeenCue===q.id)return
 const ttl=({urgent:300000,assemble:40000,lunch:30000,credits:24000,winner:18000})[q.type]||8000
 const run=()=>{
 if(activeSignal!==q.id||document.hidden)return
 const age=signalNow()-q.start
 if(age>=ttl)return
 if(playing||$('show').hidden){cueTimer=setTimeout(run,250);return}
 sessionStorage.dunesSeenCue=q.id
 const stage=$('projection'),visual=['sand','rift'].includes(q.type)
 if(!inCinema()){note(130,1.6,.16,0,40);buzz()}
 if(visual&&!quiet){
 if(q.type==='sand')castSand=performance.now()-age;else castRift=performance.now()-age
 }
 if(!visual&&$('modal').open)$('modal').close()
 const labels={sand:'Sandstorm',rift:'The rift is open',assemble:'Assemble',urgent:'From your host',winner:'The group chose',lunch:'Lunch is served',credits:'Dunesday'}
 stage.className='cue '+q.type;stage.hidden=false
 stage.innerHTML='<button aria-label="Dismiss broadcast">Close ×</button><div class="cueContent"><p>'+labels[q.type]+'</p><h2>'+esc(q.body||'')+'</h2></div>'
 stage.firstChild.onclick=silenceCue
 if(q.type==='credits'){
 const roles=['Executive producer of snacks','Keeper of the spice','Director of intermissions','Chief timeline officer','Head of cosmic affairs','Keeper of the tickets','Director of desert operations']
 stage.lastChild.innerHTML='<div class="crawl"><h2>DUNESDAY</h2><p>A Queensgate production</p>'+q.cast.map((n,i)=>'<div><small>'+roles[i%roles.length]+'</small><h3>'+esc(n)+'</h3></div>').join('')+'<h2>19.12.26</h2></div>'
 const crawl=stage.querySelector('.crawl')
 if(!quiet){const anim=crawl.animate([{transform:'translateY(95svh)'},{transform:'translateY(-105%)'}],{duration:ttl,easing:'linear',fill:'both'});anim.currentTime=Math.max(0,age)}
 }
 if(q.type==='winner'&&!quiet)stage.querySelector('h2').animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{delay:Math.max(0,1900-age),duration:800,fill:'both'})
 clearTimer=setTimeout(silenceCue,ttl-age)
 }
 cueTimer=setTimeout(run,Math.max(0,q.start-signalNow()))
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state){activeSignal='';syncCue();call()}})

// Randomised sky choreography. Draw behind the seating controls.
let evening=false,approach=0,pressure=0,drift=0,skySeed=random()*4200
let flyAt=5500+random()*12000,shootAt=2400+random()*5500,meteorCount=1,collisionAt=80000+random()*150000
function living(t){
 const p=pen,clash=(t-collisionAt)/8500
 if(clash>1)collisionAt=t+145000+random()*210000
 p.save()
 if(evening){
 const x=.78*w,y=.102*h,r=Math.min(w,h)*.039
 glow(x,y,r*2.7,green?'#83ffd032':'#ffce952e')
 p.save();p.translate(x,y);p.rotate(-.36);p.fillStyle=green?'#a6ffe1':'#ffe3b8'
 p.beginPath();p.arc(0,0,r,0,tau);p.clip();p.fill()
 p.fillStyle='#0c1118aa';p.beginPath();p.arc(r*.39,-r*.17,r*.97,0,tau);p.fill()
 p.globalAlpha=.17;p.fillStyle='#222'
 for(let i=0;i<14;i++){p.beginPath();p.arc(r*(seed(i)-.5)*2,r*(seed(i+82)-.5)*2,r*.18*seed(i+21),0,tau);p.fill()}
 p.restore()
 }
 const ship=(t-flyAt)/14800
 if(ship>1){flyAt=t+24000+random()*50000;skySeed=random()*4000}
 if(ship>0&&ship<1){
 p.save()
 const dir=seed(skySeed)>.5?1:-1
 p.translate(w*(.5+dir*(ship-.5)*1.4),h*(.309+.04*sin(4*ship)+seed(skySeed+2)*.04))
 p.scale(dir*Math.min(1,w/560),Math.min(1,w/560))
 const trail=p.createLinearGradient(-154,0,-14,0);trail.addColorStop(0,'transparent');trail.addColorStop(1,green?'#66ffde':'#ffb46d')
 p.fillStyle=trail;p.fillRect(-150,-1,134,1.8)
 p.fillStyle='#0d1115';p.strokeStyle=green?'#85d4bc':'#dfb28a';p.lineWidth=.7
 p.beginPath();p.moveTo(-25,3);p.lineTo(-20,-1);p.lineTo(-29,-9);p.lineTo(3,-4);p.lineTo(29,1);p.lineTo(7,4);p.closePath();p.fill();p.stroke()
 p.fillStyle='#fff0cb';p.fillRect(-21,0,7,1.5);p.fillRect(9,-1,3,1);p.restore()
 }
 if(t>shootAt+4000){shootAt=t+5000+random()*18000;meteorCount=random()<.35+pressure*.25?12:1}
 for(let j=0;j<meteorCount;j++){
 let k=(t-shootAt-j*218)/1050
 if(k<0||k>1)continue
 let x=w*(.09+seed(shootAt+j)*.95-.31*k),y=h*(.02+.15*seed(shootAt+j+7)+.23*k)
 p.save();p.globalAlpha=sin(PI*k);const g=p.createLinearGradient(x,y,x+.095*w,y-.071*h)
 g.addColorStop(0,'#fff');g.addColorStop(1,'transparent');p.strokeStyle=g;p.lineWidth=1.3;p.beginPath();p.moveTo(x,y);p.lineTo(x+.095*w,y-.071*h);p.stroke()
 glow(x,y,5,'#ecffef');p.restore()
 }
 if(!green){
 const depth=4+Math.min(1,t/120000+drift)*Math.min(h*.066,48)
 for(let j=0;j<3;j++){
 p.fillStyle=['#c7864680','#a4612de0','#633414'][j];p.beginPath();p.moveTo(0,h)
 for(let x=0;x<=w+6;x+=6)p.lineTo(x,h-depth*(1-j*.25+.12*sin(x/w*11+j+t*.00045)+.14*cos(x/w*6-j))+seed(x)*1.6)
 p.lineTo(w,h);p.closePath();p.fill()
 }
 }else{
 p.save();p.globalAlpha=(.15+.59*approach)*(.83+sin(t*.0018)*.16)
 for(let j=0;j<1+Math.floor(approach*6);j++){
 const sign=j%2?-1:1
 arcStrike(w*(.49+sign*.11),h*.16,w*(.5+sign*(.21+seed(j+27)*.39)),h*(.01+seed(j+39)*.35),j*32,1)
 }p.restore()
 }
 if(clash>=0&&clash<1){
 p.save();p.globalAlpha=sin(PI*clash)*.96
 const mid=w*(.5+.16*sin(clash*tau));p.beginPath();p.moveTo(green?0:w,0)
 for(let y=0;y<=h+8;y+=8)p.lineTo(mid+sin(y*.018+t*.002)*17+seed(y)*12,y)
 p.lineTo(green?0:w,h);p.clip();p.drawImage($(green?'desert':'doom'),0,0,w,h);p.restore()
 p.globalAlpha=sin(PI*clash);glow(mid,h*.25,w*.5,'#d8ffd086');arcStrike(mid,0,mid,h,77,1)
 }
 p.restore()
}
function countdownEvents(now){
 const seconds=(dates.F-now)/1000,until=(dates.E-now)/1000
 approach=ease(1-until/432000);pressure=ease(1-seconds/43200)
 const target=$('dispatch'),morning=seconds>0&&seconds<=86400
 document.body.classList.toggle('intense',morning&&seconds<=43200)
 document.body.classList.toggle('critical',morning&&seconds<=3600)
 document.body.classList.toggle('prepare',morning&&seconds<=600)
 if(!morning||!state){target.hidden=true;return}
 target.hidden=false
 const me=person(state.me),where=state.event.meet
 const title=seconds<=600?'Final preparations':seconds<=3600?'One hour to Arrakis':seconds<=21600?'Mission briefing · '+me.name:seconds<=43200?'Signal intensifying':'Incoming transmission'
 const body=seconds<=600?'Check your seat, collect your snacks and silence your phone.':seconds<=3600?'Rendezvous · '+where:seconds<=21600?'Your orders are ready.':seconds<=43200?'The dunes are moving. An anomaly is approaching.':'A signal has crossed the desert. Coordinates enclosed.'
 const key=title+body
 if(target.dataset.key!==key){target.dataset.key=key;target.innerHTML='<strong>'+esc(title)+'</strong><span>'+esc(body)+'</span>'}
 target.onclick=()=>{if(seconds>21600)modal('Transmission 01','19.12.26 · Lower Hutt. A second world is breaking through. Return six hours before the first screening for your orders.',[])
 else {const rows=tickets().map(t=>'<p>'+esc(t.name)+' · '+times[t.f]+' · '+t.s+'</p>').join('')
 sheet('Briefing for '+me.name,'<p>'+esc(where)+'</p>'+(rows||'<p>Choose your seats before arrival.</p>')+'<p>Supplies · '+esc(me.snack||'Pack your favourite snack')+'</p><button id="briefTickets">My tickets</button>')
 handle('briefTickets',wallet)}}
}
