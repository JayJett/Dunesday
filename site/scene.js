const $=id=>document.getElementById(id), quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
const {sin,cos,PI,random}=Math
let w,h,green=false,ctx,master,timer,amount=150
function world(on){green=on;document.body.classList.toggle('green',on)}
function paint(){
 w=innerWidth;h=$('sky').clientHeight
 for(const dark of [false,true]){
 const c=$(dark?'doom':'desert'),p=c.getContext('2d'),d=Math.min(1.5,devicePixelRatio,1900/Math.max(w,h))
 c.width=w*d;c.height=h*d;p.scale(d,d)
 function fill(g,colors){colors.forEach((x,i)=>g.addColorStop(i/(colors.length-1),x));p.fillStyle=g;p.fillRect(0,0,w,h)}
 fill(p.createLinearGradient(0,0,0,h*.65),dark?['#01080b','#07443a','#010b0d']:['#0a0a10','#58271e','#c46532','#ffbc67'])
 let x=w*.5,y=h*.17,r=Math.min(w*.113,h*.092)
 fill(p.createRadialGradient(x,y,r*.75,x,y,r*4),dark?['#61ffcda6','#00bb731a','#0000']:['#ffdb92','#ff721e55','#ff500000'])
 for(let i=0;i<1100;i++){p.fillStyle='rgba(255,250,219,'+random()*.48+')';p.fillRect(random()*w,random()*h*.44,random()*1.3,1)}
 if(dark){
 p.save();p.translate(x,y);p.rotate(-.43)
 for(let j=0;j<520;j++){
 p.beginPath();let a=random()*6.28,b=r*(1+random()**2*5)
 p.ellipse(0,0,b,b*(.35+random()*.13),.03*sin(j),a,a+random()*1.4)
 p.strokeStyle='rgba(149,255,209,'+random()*.19+')';p.stroke()
 }p.restore()}
 p.beginPath();p.arc(x,y,r,0,PI*2);p.fillStyle=dark?'#01090a':'#fff1bc';p.fill()
 p.strokeStyle=dark?'#bcffe8':'#fff7d9';p.lineWidth=2;p.stroke()
 if(dark){p.beginPath();p.moveTo(x-r*3,y+r*1.36);p.lineTo(x+r*3,y-r*1.36);p.stroke()}
 for(let j=0;j<9;j++){
 let top=h*(.39+.056*j),phase=j*4.35
 let grad=p.createLinearGradient(0,top-h*.07,0,top+h*.15)
 grad.addColorStop(0,dark?'#1e7066':'#ffb466');grad.addColorStop(.33,dark?'#082c2b':'#82361b');grad.addColorStop(1,'#07090a')
 p.beginPath();p.moveTo(0,h)
 for(let i=0;i<=w+2;i+=2){
 let u=i/w*7+phase,z=sin(u)+.33*sin(u*2.2)+.17*cos(u*3)
 p.lineTo(i,top+h*.048*z+(dark?sin(i*.06+j)*5+random()*5:sin(i*.085)*.65))}
 p.lineTo(w,h);p.fillStyle=grad;p.fill();p.fillStyle='rgba(6,7,9,'+j*.102+')';p.fill()
 }
 fill(p.createLinearGradient(0,0,0,h),['#0000','#0001','#08050655','#070909a6','#070909'])
 }
 $('dust').width=w;$('dust').height=h
}
paint()
let resize;onresize=()=>{clearTimeout(resize);resize=setTimeout(()=>{if(w!==innerWidth||Math.abs(h-$('sky').clientHeight)>100)paint()},160)}
const motes=Array.from({length:amount},()=>[random(),random(),random()]),dust=$('dust').getContext('2d')
let last=0,slow=0
function frame(t){
 if(t-last>39&&++slow>5){amount=Math.max(0,amount-35);slow=0}else if(t-last<26)slow=Math.max(0,slow-1)
 last=t;dust.clearRect(0,0,w,h);dust.fillStyle=green?'#a7ffdb':'#ffd997'
 for(let i=0;i<amount;i++){let [a,b,z]=motes[i],s=t*(.2+z)*.00004
 dust.globalAlpha=.24+.5*z;dust.fillRect(((a+s)%1)*w,((b+10-(green?s*2:s*.4)%1)%1)*h+9*sin(35*s+i),1+z*1.4,1+z)}
 if(green){
 dust.save();dust.translate(w*.5,h*.17);dust.rotate(-.43)
 for(let j=0;j<22;j++){const a=t*.0003+j*6.1,b=Math.min(w*.113,h*.092)*(1.25+j*.11)
 dust.globalAlpha=.18+.15*sin(j+t*.001);dust.strokeStyle='#b5ffe5';dust.beginPath();dust.ellipse(0,0,b,b*.44,0,a,a+.26);dust.stroke()}
 dust.restore()
 }else{
 for(let i=0;i<28;i++){const x=(t*.08+i*127)%(w+145)-145,y=h*(.39+(i%7)*.065)+5*sin(t*.002+i)
 dust.globalAlpha=.09;dust.fillRect(x,y,52+i*2,1)}
 }
 if(amount)requestAnimationFrame(frame)
}
if(!quiet){requestAnimationFrame(frame)
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){$('sky').style.setProperty('--dx',(e.clientX/w-.5)*12+'px');$('sky').style.setProperty('--dy',(e.clientY/h-.5)*10+'px')}},{passive:true})
 addEventListener('scroll',()=>{$('sky').style.setProperty('--dy',-Math.min(scrollY*.025,14)+'px')},{passive:true})
}
let buses={},prefs=JSON.parse(localStorage.soundChannels||'null')||{music:localStorage.dunesAudio==='on',effects:localStorage.dunesAudio==='on',tick:localStorage.dunesAudio==='on'}
function audioState(){
 const blocked=inCinema()||document.hidden
 if(master){
 master.gain.value=blocked?0:1
 for(const key in buses)buses[key].gain.value=prefs[key]?1:0
 }
 $('audio').textContent=inCinema()?'Cinema mode':Object.values(prefs).some(Boolean)?(master?'Sound on':'Sound ready'):'Sound off'
 $('quietNotice').hidden=!inCinema()
 $('quietNotice').textContent='Cinema mode · Audio muted'
}
function unlockSound(){
 if(!Object.values(prefs).some(Boolean)||inCinema())return
 if(!window.AudioContext&&!window.webkitAudioContext)return
 if(!master){
 ctx=new (window.AudioContext||window.webkitAudioContext)()
 master=ctx.createGain();master.connect(ctx.destination)
 for(let key in prefs){buses[key]=ctx.createGain();buses[key].connect(master)}
 audioState();score();timer=setInterval(score,6700)
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
function note(hz,duration,vol=.08,delay=0,end=hz,channel='effects'){
 if(!master||!prefs[channel]||document.hidden||inCinema())return
 let t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain()
 o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,t+duration)
 g.gain.value=0;g.gain.linearRampToValueAtTime(vol,t+Math.min(.16,duration*.25));g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g).connect(buses[channel]);o.start(t);o.stop(t+duration)
}
function score(){[55,82.41,110.3,green?130.81:146.83,220].forEach((f,i)=>note(f,8,.13/(1+i*.38),i*.47,f,'music'));note(103,2,.22,0,32,'music')}
document.addEventListener('visibilitychange',()=>{audioState();if(ctx&&document.hidden)ctx.suspend()})
document.addEventListener('pointerdown',unlockSound,{passive:true})
document.addEventListener('click',e=>{if(e.target.closest('button'))note(green?493:330,.19,.05)})

// Build the stereo room once. The direct strike and its reflections share the tick mute bus.
let knockRoom
function clockKnock(){
 if(!prefs.tick||inCinema()||!buses.tick)return
 if(!knockRoom){
 const rate=ctx.sampleRate,impulse=ctx.createBuffer(2,Math.ceil(rate*.55),rate)
 for(let ch=0;ch<2;ch++){
 const a=impulse.getChannelData(ch)
 let warm=0
 for(let i=Math.floor(.018*rate);i<a.length;i++){
 const t=i/rate-.018
 warm=.76*warm+.24*(Math.random()*2-1)
 a[i]=warm*Math.exp(-11*t)*Math.min(1,t*180)
 }
 }
 knockRoom=ctx.createConvolver();knockRoom.buffer=impulse
 const wet=ctx.createGain();wet.gain.value=.32
 knockRoom.connect(wet).connect(buses.tick)
 }
 const t=ctx.currentTime
 for(const [freq,level,life] of [[392,.072,.104],[826,.029,.059],[1391,.011,.028]]){
 const tone=ctx.createOscillator(),env=ctx.createGain()
 tone.frequency.setValueAtTime(freq*1.1,t);tone.frequency.exponentialRampToValueAtTime(freq,t+.012)
 env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(level,t+.002)
 env.gain.exponentialRampToValueAtTime(.00001,t+life)
 tone.connect(env);env.connect(buses.tick);env.connect(knockRoom)
 tone.start(t);tone.stop(t+life)
 }
}
