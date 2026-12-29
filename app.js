'use strict';
const el=id=>document.getElementById(id), pool=el('pool'),ctx=pool.getContext('2d'),choice=el('focus');
ctx.scale(2,2);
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
el('toggle').onclick=()=>{running=!running;el('toggle').textContent=running?'Ⅱ Pause':'▶ Play'};
el('reset').onclick=()=>{world=new Lagoon();choice.value='';credit=0;controls()};
pool.onclick=e=>{
 const r=pool.getBoundingClientRect(), d=a=>Math.hypot(a.x-(e.clientX-r.left)*820/r.width,a.y-(e.clientY-r.top)*600/r.height);
 choice.value=world.school.reduce((a,b)=>d(a)<d(b)?a:b).id;
};
function dot(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function draw(a){
 ctx.clearRect(0,0,820,600);
 for(let i=0;i<620;i++)dot(ctx,(i*317.42)%820,(i*i*41.61)%600,i%3*.45+.25,'#8ef3ee33');
 for(const p of world.food){
  dot(ctx,p.x,p.y,7,'#91fd9730');dot(ctx,p.x,p.y,2.6,'#bfff9e');
 }
 for(const s of [...world.school,...world.hunters]){
  const fish=!!s.genes,color=fish?'hsl('+(158+s.family*3.8)+' 94% 75%)':'#ff876b';
  if(fish){
   ctx.globalAlpha=.35;
   s.trail.forEach((p,i)=>dot(ctx,p.x,p.y,5-i*.46,color));
   ctx.globalAlpha=1;
  }
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.angle);
  if(!fish)ctx.scale(1.6,1.6);
  if(s===a||s.cooldown){ctx.strokeStyle=s===a?'white':'coral';ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.stroke()}
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(10,0);
  ctx.quadraticCurveTo(3,12,-7,3);ctx.lineTo(-13,7);ctx.lineTo(-13,-7);ctx.lineTo(-7,-3);ctx.quadraticCurveTo(3,-12,10,0);ctx.fill();
  dot(ctx,4,0,2.5,'#052535');ctx.restore();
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
function frame(t){
 if(running){
 credit+=Math.min(t-last,150)*.03*el('speed').value;
 while(credit>=1){world.tick();credit--;if(!world.step)choice.value=''}
 }
 last=t;
 const leader=world.school.reduce((a,b)=>a.score>=b.score?a:b);
 const selected=choice.value===''?leader:world.school[+choice.value];
 el('gen').textContent=world.generation;el('time').textContent=Math.ceil((world.duration-world.step)/30)+'s';el('best').textContent=leader.score;
 draw(selected);inspect(selected);chart();requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
