'use strict';
const el=id=>document.getElementById(id), pool=el('pool'),ctx=pool.getContext('2d'),choice=el('focus');
ctx.scale(2,2);
const scenes={
 reef:{food:70,danger:2,target:100,description:'Sunlit reef'},
 tide:{food:50,danger:4,target:80,description:'Reversing current'},
 abyss:{food:28,danger:7,target:50,description:'Predator swarm'}
}
let placing=false,won=false
let world=new Lagoon(),running=true,last=performance.now(),credit=0;
choice.add(new Option('Follow leader',''));
world.school.forEach(a=>choice.add(new Option('Swimmer '+(a.id+1),a.id)));
function controls(){
  world.density=+el('density').value; world.danger=+el('danger').value;world.mutation=el('mutation').value/100;
  el('rate').value=el('mutation').value+'%';el('foods').value=world.density;el('count').value=world.danger;
  world.balance();
}
document.querySelectorAll('input').forEach(r=>r.oninput=controls);
controls();
el('toggle').onclick=()=>{last=performance.now();running=!running;el('toggle').textContent=running?'Ⅱ Pause':'▶ Play'};
el('reset').onclick=()=>{
 world=new Lagoon(42,el('scenario').value);choice.value='';credit=0;placing=won=false;controls()
};
el('scenario').onchange=()=>{
 const name=el('scenario').value, preset=scenes[name]
 pool.className=name
 el('density').value=preset.food;el('danger').value=preset.danger
 el('reset').click()
}
el('feed').onclick=()=>{placing=!placing;if(placing)pool.focus({preventScroll:true})}
pool.onkeydown=e=>{
 if(e.key==='Enter'&&placing){world.feed(410,300);placing=false}
}
el('save').onclick=()=>{
 const keys=['generation','best','mean','meals','hits','families']
 const csv=[keys.join(','),...world.history.map(row=>keys.map(k=>row[k]).join(','))].join('\n')
 const link=document.createElement('a')
 link.download=world.scenario+'-fitness.csv'
 link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
pool.onclick=e=>{
 const r=pool.getBoundingClientRect(), d=a=>Math.hypot(a.x-(e.clientX-r.left)*820/r.width,a.y-(e.clientY-r.top)*600/r.height);
 if(placing){
   world.feed((e.clientX-r.left)*820/r.width,(e.clientY-r.top)*600/r.height);placing=false;return
 }
 choice.value=world.school.reduce((a,b)=>d(a)<d(b)?a:b).id;
};
function dot(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function draw(a){
 ctx.clearRect(0,0,820,600);
 // Caustic light bands and kelp sway with the water.
 for(let i=0;i<8;i++){
   const x=i*128+32*Math.cos(i+world.step/90)
   ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+26,0);ctx.lineTo(x-142,600);ctx.lineTo(x-220,600)
   ctx.fillStyle='#a4feff07';ctx.fill()
 }
 for(let i=0;i<75;i++){
   const x=i*11,h=32+Math.sin(i*1.8)*18+70*Math.pow(Math.cos(i/11.7),8)
   ctx.lineWidth=4+i%5;ctx.strokeStyle=world.scenario==='abyss'?'#f4789855':'#44ae9f50'
   ctx.beginPath();ctx.moveTo(x,610);ctx.quadraticCurveTo(x-18,595-h/2,x+18*Math.sin(i+world.step/22),600-h);ctx.stroke()
 }
 ctx.lineWidth=1
 const drift=world.scenario==='tide'?65*(1-Math.cos(world.step*Math.PI/120)):0
 for(let i=0;i<360;i++)dot(ctx,(i*317.42+drift)%820,(600+(i*i*41.61)%600-world.step*.16)%600,i%3*.45+.25,'#8ef3ee44');
 for(const p of world.food){
  dot(ctx,p.x,p.y,7,'#91fd9730');dot(ctx,p.x,p.y,2.6,'#bfff9e');
 }
 for(const s of [...world.school,...world.hunters]){
  const fish=!!s.genes,color=fish?'hsl('+(158+s.family*3.8)+' 94% 75%)':'#ff876b';
  if(fish&&s===a){
   ctx.globalAlpha=.27;
   s.trail.forEach((p,i)=>dot(ctx,p.x,p.y,5-i*.46,color));
   ctx.globalAlpha=1;
  }
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.angle);
  if(!fish)ctx.scale(1.6,1.6);
  if(s===a||s.cooldown){ctx.strokeStyle=s===a?'white':'coral';ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.stroke()}
  const beat=fish?s.beat||0:world.step*.24
  const wag=4*Math.sin(beat)-7*(s.yaw||0)
  const shade=ctx.createLinearGradient(0,-6,0,6)
  shade.addColorStop(0,'#103649');shade.addColorStop(.4,color);shade.addColorStop(.8,fish?'#b5eadb':'#ffbb93');shade.addColorStop(1,'#427476')
  ctx.fillStyle=color;ctx.globalAlpha=.75
  ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(-16,7+wag);ctx.lineTo(-13,wag);ctx.lineTo(-16,-7+wag);ctx.closePath();ctx.fill()
  for(const side of [-1,1]){
    ctx.beginPath();ctx.moveTo(3,side*2);ctx.lineTo(-5,side*(8+Math.sin(beat)));ctx.lineTo(-3,side*2);ctx.fill()
  }
  ctx.globalAlpha=1;ctx.fillStyle=shade;ctx.beginPath();ctx.moveTo(11,0)
  ctx.bezierCurveTo(5,8,-2,5,-10,1+wag*.3);ctx.lineTo(-10,-1+wag*.3)
  ctx.bezierCurveTo(-2,-5,5,-8,11,0);ctx.fill()
  ctx.lineWidth=.8;ctx.strokeStyle='#13344e88'
  for(let j=-5;j<4;j+=3){ctx.beginPath();ctx.moveTo(j,-3);ctx.quadraticCurveTo(j-2,0,j,3);ctx.stroke()}
  for(const side of [-1,1]){dot(ctx,6,side*2,1.35,'#091e2e');dot(ctx,6.5,side*2,.4,'white')}
  ctx.restore();
 }
}
function inspect(a){
 const c=el('brain').getContext('2d');c.clearRect(0,0,520,216);
 let k=0;
 for(const [x,n,m] of [[55,5,5],[260,6,2]]){
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const w=a.genes[k++];c.strokeStyle=w>0?'#78ffce88':'#fb978388';
   c.lineWidth=Math.abs(w)*1.4;c.beginPath();c.moveTo(x,18+i*36);c.lineTo(x+205,m===2?60+j*80:18+j*36);c.stroke();
  }
 }
 for(let i=0;i<5;i++){
  dot(c,55,18+i*36,8,'#abc8e8');dot(c,260,18+i*36,6+Math.abs(a.hidden[i])*7,a.hidden[i]>0?'#78ffce':'#fb9783');
 }
 dot(c,260,198,7,'white');for(const y of [60,140])dot(c,465,y,11,'white');
 el('stats').textContent='#'+(a.id+1)+' · '+a.food+' meals · '+a.hits+' hits · '+a.score+' points';
}
function chart(){
 const h=world.history,c=el('chart').getContext('2d');c.clearRect(0,0,520,160);
 el('history').textContent=h.length?'Best '+h.at(-1).best+'  /  Mean '+h.at(-1).mean.toFixed(1):'Waiting for the first cohort…';
 const low=Math.min(0,...h.map(v=>v.mean)),high=Math.max(1,...h.map(v=>v.best));
 for(const key of ['mean','best']){
  c.strokeStyle=key==='best'?'#81f5cb':'#b198ff';c.lineWidth=4;c.beginPath();
  h.forEach((v,i)=>{
    const x=6+i*504/Math.max(h.length-1,5),y=150-140*(v[key]-low)/(high-low);
    c.lineTo(x,y);
  });c.stroke();
  if(h.length===1)dot(c,6,150-140*(h[0][key]-low)/(high-low),5,c.strokeStyle);
 }
}
function advance(){
 world.tick()
 if(!world.step){
   choice.value='';placing=false
   if(world.history.at(-1).mean>=scenes[world.scenario].target)won=true
 }
}
el('step').onclick=()=>{
 if(running)el('toggle').click()
 credit=0
 const target=world.generation+1
 while(world.generation<target)advance()
}
document.addEventListener('visibilitychange',()=>{last=performance.now()})
function frame(t){
 if(running){
 credit+=Math.max(0,Math.min(t-last,150))*.03*el('speed').value;
 while(credit>=1){advance();credit--}
 }
 last=t;
 const leader=world.school.reduce((a,b)=>a.score>=b.score?a:b);
 const selected=choice.value===''?leader:world.school[+choice.value];
 el('gen').textContent=world.generation;el('time').textContent=Math.ceil((world.duration-world.step)/30)+'s';el('best').textContent=leader.score;
 const preset=scenes[world.scenario]
 el('goal').textContent=preset.description+' · '+(won?'Goal reached! ':'Aim for ')+preset.target+' mean points in one generation'
 el('feed').disabled=!world.charges
 el('feed').setAttribute('aria-pressed',String(placing))
 el('feed').textContent=(placing?'Tap lagoon · ':'Place food · ')+world.charges
 el('diversity').textContent=new Set(world.school.map(a=>a.family)).size+' founder lineages remaining'
 el('save').disabled=!world.history.length
 draw(selected);inspect(selected);chart();requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
