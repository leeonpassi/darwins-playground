'use strict';
class Lagoon {
  constructor(seed=42,scenario='reef') {
    this.scenario=scenario;
    this.charges=3;
    this.seed=seed;
    this.width=820; this.height=600;
    this.mutation=.12; this.density=70; this.danger=2;
    this.generation=1; this.duration=480; this.history=[];
    this.spawn(Array.from({length:32},(_,i)=>({
      genes:Array.from({length:37},()=>4*this.random()-2), family:i
    })));
  }
  random() {
    this.seed=(1664525*this.seed+1013904223)>>>0;
    return this.seed/4294967296;
  }
  point() {return {x:this.width*this.random(),y:this.height*this.random()}}
  spawn(parents) {
    this.step=0;
    this.school=parents.map(({genes,family},i)=>({
      ...this.point(),genes,family,id:i,angle:this.random()*Math.PI*2,
      score:0,food:0,hits:0,cooldown:0,hidden:[0,0,0,0,0],trail:[]
    }));
    this.food=[]; this.hunters=[];
    this.balance();
  }
  balance() {
    while(this.food.length<this.density)this.food.push(this.point());
    this.food.length=this.density;
    while(this.hunters.length<this.danger)this.hunters.push({...this.point(),angle:this.random()*6});
    this.hunters.length=this.danger;
  }
  feed(x,y) {
    if(!this.charges || !Number.isFinite(x+y))return false;
    this.charges--;
    for(const f of this.food.slice(0,10)){
      f.x=(x+this.width+this.random()*80-40)%this.width;
      f.y=(y+this.height+this.random()*80-40)%this.height;
    }
    return true;
  }
  get current(){
    return this.scenario==='tide'?1.65*Math.sin(this.step*Math.PI/120):0;
  }
  move(a,speed) {
    a.x=(a.x+Math.cos(a.angle)*speed+this.current+this.width)%this.width;
    a.y=(a.y+Math.sin(a.angle)*speed+this.height)%this.height;
  }
  nearest(a,items) {
    let d2=Infinity,dx=0,dy=0,item;
    for(const p of items) {
      let x=p.x-a.x,y=p.y-a.y;
      x-=this.width*Math.round(x/this.width);
      y-=this.height*Math.round(y/this.height);
      if(x*x+y*y<d2){dx=x;dy=y;item=p;d2=x*x+y*y}
    }
    const dist=Math.sqrt(d2), s=Math.sin(a.angle), c=Math.cos(a.angle);
    return {item,dist,front:(dx*c+dy*s)/(dist+1),side:(dy*c-dx*s)/(dist+1)};
  }
  tick() {
    this.balance();
    for(const h of this.hunters) {
      const t=this.nearest(h,this.school);
      h.angle+=Math.max(-.055,Math.min(.055,Math.atan2(t.side,t.front)));
      this.move(h,2.45);
    }
    for(const a of this.school) {
      const f=this.nearest(a,this.food), h=this.nearest(a,this.hunters);
      const alert=Math.max(0,1-h.dist/145);
      const input=[f.front,f.side,h.front*alert,h.side*alert,1];
      let k=0;
      const unit=xs=>Math.tanh(xs.reduce((sum,x)=>sum+x*a.genes[k++],0));
      a.hidden=a.hidden.map(()=>unit(input));
      const layer=[...a.hidden,1];
      const turn=unit(layer),speed=1.9+1.4*unit(layer);
      if(f.dist<11){Object.assign(f.item,this.point());a.food++;a.score+=5}
      if(a.cooldown>0)a.cooldown--;
      else if(h.dist<20){a.hits++;a.score-=8;a.cooldown=45}
      if(this.step%2===0){
        a.trail.unshift({x:a.x,y:a.y});
        if(a.trail.length>10)a.trail.pop();
      }
      // Smooth acceleration and yaw so a single neural output cannot reverse momentum.
      a.yaw=(a.yaw||0)*.65+turn*.19*.35
      a.speed=(a.speed??1.9)*.76+speed*.24
      a.angle+=a.yaw
      a.beat=((a.beat||0)+.18+.11*a.speed)%(2*Math.PI)
      this.move(a,a.speed);
    }
    if(++this.step>=this.duration)this.evolve();
  }
  evolve() {
    const ranked=[...this.school].sort((a,b)=>b.score-a.score);
    this.charges=3;
    this.history.push({generation:this.generation,best:ranked[0].score,
      families:new Set(ranked.map(a=>a.family)).size,
      meals:ranked.reduce((n,a)=>n+a.food,0),hits:ranked.reduce((n,a)=>n+a.hits,0),
      mean:ranked.reduce((n,a)=>n+a.score,0)/ranked.length});
    if(this.history.length>100)this.history.shift();
    this.generation++;
    this.spawn(ranked.map((a,i)=>{
      if(i<2)return a;
      const p=ranked[Math.floor(this.random()*8)], q=ranked[Math.floor(this.random()*8)];
      const cut=1+Math.floor(this.random()*36);
      const genes=p.genes.slice(0,cut).concat(q.genes.slice(cut)).map(w=>
        this.random()<this.mutation?Math.min(5,Math.max(-5,w+this.random()*1.8-.9)):w);
      return {genes,family:cut>18?p.family:q.family};
    }));
  }
}
if(typeof module!=='undefined')module.exports=Lagoon;
