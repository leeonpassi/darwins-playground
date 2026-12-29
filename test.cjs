const assert=require('node:assert/strict'), Lagoon=require('./engine');
const w=new Lagoon(),b=new Lagoon();
const genes=w.school.map(a=>a.genes.slice());
assert.equal(w.nearest({x:1,y:1,angle:0},[{x:819,y:1}]).dist,2);
for(let i=0;i<w.duration;i++){w.tick();b.tick()}
assert.deepEqual(w,b);
assert.equal(w.generation,2);
assert(genes.some(g=>g.every((v,i)=>v===w.school[0].genes[i])));
assert(w.school.some(a=>!genes.some(g=>g.every((v,i)=>v===a.genes[i]))));
w.danger=0;w.density=10;
for(let i=0;i<5000;i++)w.tick();
assert(w.school.every(a=>a.x>=0&&a.x<820&&a.y>=0&&a.y<600&&Number.isFinite(a.angle)));
assert.equal(w.hunters.length,0);
console.log('Passed determinism, wrap, elite survival, offspring variation and bounds');
const tide=new Lagoon(42,'tide'),still=new Lagoon()
for(let i=0;i<60;i++){tide.tick();still.tick()}
assert(tide.current>1.6)
assert.notEqual(tide.school[0].x,still.school[0].x)
for(let i=0;i<3;i++)assert(tide.feed(0,0))
assert(!tide.feed(0,0))
assert(tide.food.every(f=>f.x>=0&&f.x<820&&f.y>=0&&f.y<600))
assert.equal(tide.food.length,70)
while(tide.generation===1)tide.tick()
assert.equal(tide.charges,3)
const row=tide.history[0]
assert.equal(row.families,32)
assert.equal(row.mean,(5*row.meals-8*row.hits)/32)
console.log('Passed tide physics, food charge limits, recharge and fitness accounting')
const swim=new Lagoon()
for(let t=0;t<60;t++){
 const prior=swim.school.map(a=>a.speed??1.9)
 swim.tick()
 swim.school.forEach((a,i)=>{
  assert(Math.abs(a.speed-prior[i])<=.673)
  assert(Math.abs(a.yaw)<=.19)
 })
}
