/* What happens when a student taps the apparatus. The Android app has the same rules in Play.kt: change both together. */
(function(){
'use strict';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k);
/** Tapping something close to the right thing also counts. */
const ALSO={DROPPER:['TUBE','FLASK'],TUBE:['DROPPER','BATH','PAPER'],TAP:['BURETTE'],BURETTE:['TAP'],FUNNEL:['BURETTE'],ROD:['BEAKER','CRUCIBLE'],PAPER:['TUBE'],FOIL:['FLASK'],POUR:['FUNNEL'],METAL:['FLASK','TILE','BALANCE'],LID:['CUP','CRUCIBLE'],THERMOMETER:['CUP','CYLINDER','BEAKER'],CRUCIBLE:['HOTPLATE','BALANCE','ROD'],BEAKER:['ROD','BALANCE'],BALANCE:['BEAKER','CRUCIBLE','METAL','FLASK','FOIL'],HOTPLATE:['CRUCIBLE','BEAKER'],PHMETER:['BEAKER','FLASK'],LITMUS:['TUBE'],CYLINDER:['THERMOMETER'],FLASK:['FOIL','POT'],POT:['FLASK','FOIL'],VOLUMETRIC:['STOPPER']};
const has=(a,x)=>(' '+(a.d||'')+' ').includes(' '+x+' ')||((x==='e'||x==='c')&&(' '+(a.d||'')+' ').includes(' ec '));

class Play{
 constructor(spec,step,now){this.spec=spec;this.step=step;this.r=spec.r||{};this.reset(now)}
 reset(now){this.at=now;this.i=0;this.over=false;this.o=0;this.shake=0;this.dropAt=-1e9;this.dropTube=0;this.a=this.spec.a.map(a=>({...a,p:0,go:0,started:false,g:(a.each||[]).map(()=>0),q:(a.each||[]).map(()=>0)}))}
 get done(){return !this.over&&this.i>=this.a.length}
 get now(){return this.a[this.i]}
 /** The tube to do next, for the ring on the screen. */
 get next(){const a=this.now;if(!a||!a.each)return -1;const n=a.g.findIndex(g=>g<.999);return a.each[n<0?a.each.length-1:n]}
 fail(text){this.over=true;for(const a of this.a)a.started=false;return{type:'over',text}}
 tap(at,tube,now){
  if(this.over)return null;const a=this.now;
  if(!a){const l=this.a[this.a.length-1];return l&&l.k==='tap'&&l.no&&!l.each&&l.at===at?(this.fall(l,now),this.fail(l.no)):null}
  if(a.w&&a.w[at])return this.fail(a.w[at]);
  if(at!==a.at&&!(ALSO[a.at]||[]).includes(at))return{type:'other',text:a.h};
  if(a.k==='run'){if(a.started)return null;a.started=true;return{type:'act',s:a.s}}
  if(a.k==='flow'){a.started=!a.started;if(a.started)return{type:'act',s:a.s};if(a.p>=a.lo)return this.finish(a);return{type:'other',text:a.early||a.h}}
  if(a.each){let n=tube>=0&&at!=='DROPPER'?a.each.indexOf(tube):a.g.findIndex(g=>g<.999);if(n<0)return{type:'other',text:tube>=0&&a.no||a.h};if(a.g[n]>=.999)return null;a.g[n]=Math.min(1,a.g[n]+1/a.n);if(a.g[n]>.999)a.g[n]=1;this.dropTube=a.each[n];this.fall(a,now);return{type:'act',s:a.s}}
  if(a.go>=.999){if(a.no){this.fall(a,now);return this.fail(a.no)}return null}
  a.go+=1/a.n;if(a.go>.999)a.go=1;this.fall(a,now);return{type:'act',s:a.s}}
 fall(a,now){this.dropAt=now;if(a.mo)this.shake=now+900}
 finish(a){a.started=false;a.p=a.k==='flow'?a.p:1;this.i++;return{type:this.i>=this.a.length?'done':'part',text:a.ok,s:'good'}}
 /** Moves everything on. Gives back what the student should be told, or null. */
 tick(now){const dt=clamp((now-this.at)/1000,0,.1);this.at=now;
  if(this.over){this.o=Math.min(1,this.o+dt*1.4);return null}
  const a=this.now;if(!a)return null;const t=a.t||.7;
  if(a.k==='run'){if(!a.started)return null;a.p=Math.min(1,a.p+dt/t);return a.p>=1?this.finish(a):null}
  if(a.k==='flow'){if(!a.started)return null;a.p+=dt*a.r*(a.p>a.lo-.18?.5:1);return a.p>a.hi?this.fail(a.no):null}
  const step=dt/a.n/t;if(a.each){for(let n=0;n<a.q.length;n++)a.q[n]=Math.min(a.g[n],a.q[n]+step);return a.q.every(q=>q>=.999)?this.finish(a):null}
  a.p=Math.min(a.go,a.p+step);return a.p>=.999?this.finish(a):null}
 /** How far one kind of change has come, 0 to 1, or [none] when no action moves it. */
 part(x,none,tube=-1){let n=0,v=0;for(const a of this.a)if(has(a,x)){n++;const j=a.each&&tube>=0?a.each.indexOf(tube):-1;
   let p=a.each?(tube<0?a.q.reduce((s,q)=>s+q,0)/a.q.length:j<0?0:a.q[j]):a.p;
   if(a.k==='flow'&&x==='c'){const on=clamp((p-a.lo+.05)/.05,0,1);p=a.fl&&a.started&&p>.3&&on<1?Math.max(on,.55*Math.max(0,Math.sin(this.at/150))):on}
   if(a.k==='run'&&x!=='e')p=ease(p);v+=p}
  return n?v/n:none}
 moves(x){return this.a.some(a=>has(a,x))}
 put(name){for(const a of this.a)if(a.put===name)return ease(a.p);return 1}
 /** Is the flame, hot plate or power supply on? */
 get lit(){const a=this.now,b=this.a[this.i-1];if(this.over)return this.a[Math.min(this.i,this.a.length-1)].heat===1;if(this.r.lit)return !(this.a[0]&&this.a[0].off&&this.i>0);
  if(a&&a.heat)return a.started;if(this.a.some((q,n)=>q.off&&n<this.i))return false;return this.a.some((q,n)=>(q.on||q.heat&&q.at==='BURNER')&&n<this.i)||!!(a&&a.on&&a.started)}
 /** Is liquid running now? */
 get flowing(){const a=this.now;return !this.over&&!!a&&a.k!=='tap'&&a.started&&has(a,'e')}
 get busy(){const a=this.now;return !!a&&(a.started||(a.k==='tap'&&(a.each?a.q.some((q,n)=>q<a.g[n]):a.p<a.go)))}
}
window.Play=Play;
})();
