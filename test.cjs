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
