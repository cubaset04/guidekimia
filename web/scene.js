/* The 3D apparatus. Same shapes, sizes and timing as the Android app. */
(function(){
'use strict';
const {sin,cos,sqrt,PI,max,min,floor,hypot,acos,atan2}=Math;
const X=.9,GAP=1.2,BOND=1.7,PAN=.62,POT=2.7,LOST=500,UNIT=28,LABELS=6;
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>min(b,max(a,v));

// ---------- Matrices, column by column ----------
const mat=()=>new Float32Array(16);
function mul(o,a,b){const r=new Float32Array(16);for(let c=0;c<4;c++)for(let i=0;i<4;i++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+i]*b[c*4+k];r[c*4+i]=s}o.set(r);return o}
function identity(m){m.fill(0);m[0]=m[5]=m[10]=m[15]=1;return m}
function translate(m,x,y,z){for(let i=0;i<4;i++)m[12+i]+=m[i]*x+m[4+i]*y+m[8+i]*z}
function scale(m,x,y,z){for(let i=0;i<4;i++){m[i]*=x;m[4+i]*=y;m[8+i]*=z}}
function rotate(m,deg,x,y,z){const l=hypot(x,y,z)||1;x/=l;y/=l;z/=l;const a=deg*PI/180,s=sin(a),c=cos(a),n=1-c;
 mul(m,m,[x*x*n+c,y*x*n+z*s,x*z*n-y*s,0,x*y*n-z*s,y*y*n+c,y*z*n+x*s,0,x*z*n+y*s,y*z*n-x*s,z*z*n+c,0,0,0,0,1])}
function perspective(m,fov,asp,n,f){const t=1/Math.tan(fov*PI/360),r=1/(n-f);m.fill(0);m[0]=t/asp;m[5]=t;m[10]=(f+n)*r;m[11]=-1;m[14]=2*f*n*r}
function lookAt(m,ex,ey,ez,cx,cy,cz){let fx=cx-ex,fy=cy-ey,fz=cz-ez,l=1/hypot(fx,fy,fz);fx*=l;fy*=l;fz*=l;let sx=-fz,sy=0,sz=fx;l=1/hypot(sx,sy,sz);sx*=l;sz*=l;const ux=sy*fz-sz*fy,uy=sz*fx-sx*fz,uz=sx*fy-sy*fx;
 m.set([sx,ux,-fx,0,sy,uy,-fy,0,sz,uz,-fz,0,0,0,0,1]);translate(m,-ex,-ey,-ez)}

// ---------- Shapes ----------
const SEG=36;
const join=(...ms)=>{const v=[],i=[];for(const m of ms){const b=v.length/6;for(const x of m.v)v.push(x);for(const x of m.i)i.push(x+b)}return{v,i}};
function lathe(...o){const v=[],i=[];for(let k=0;k<o.length-1;k++){const[r0,y0]=o[k],[r1,y1]=o[k+1],len=max(1e-6,hypot(r1-r0,y1-y0)),nr=(y1-y0)/len,ny=-(r1-r0)/len,b=v.length/6;
 for(let s=0;s<=SEG;s++){const a=2*PI*s/SEG,c=cos(a),n=sin(a);v.push(r0*c,y0,r0*n,nr*c,ny,nr*n,r1*c,y1,r1*n,nr*c,ny,nr*n)}
 for(let s=0;s<SEG;s++)for(const q of[0,1,2,2,1,3])i.push(b+s*2+q)}return{v,i}}
const cyl=(r,a,b)=>lathe([0,a],[r,a],[r,b],[0,b]);
const rim=(r,y,w=.03)=>lathe([r+w,y-w],[r+w,y+w],[r-w,y+w],[r-w,y-w],[r+w,y-w]);
const sphere=(r,st=1)=>lathe(...Array.from({length:15},(_,k)=>{const a=PI*k/14;return[r*sin(a),-r*cos(a)*st]}));
function box(w,h,d,x,y,z){const v=[],i=[];for(const n of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const u=[n[1],n[2],n[0]],t=[n[2],n[0],n[1]],b=v.length/6;
 for(const[a,c]of[[-1,-1],[1,-1],[1,1],[-1,1]])v.push(x+(n[0]+a*u[0]+c*t[0])*w/2,y+(n[1]+a*u[1]+c*t[1])*h/2,z+(n[2]+a*u[2]+c*t[2])*d/2,...n);for(const q of[0,1,2,0,2,3])i.push(b+q)}return{v,i}}
function ruler(r,bot,top){const v=[],i=[];for(let l=0;l<=50;l++){const y=top-(top-bot)*l/50,sw=l%10===0?1.5:l%5===0?1.15:.7,h=l%10===0?.02:.012,b=v.length/6;
 for(let s=0;s<=5;s++){const a=-.55+sw*s/5,x=sin(a),z=cos(a);v.push(x*r,y-h,z*r,x,0,z,x*r,y+h,z*r,x,0,z)}for(let s=0;s<5;s++)for(const q of[0,1,2,2,1,3])i.push(b+s*2+q)}return{v,i}}
const VOL=[[0,0],[1,0],[1.25,.35],[1.2,.8],[.8,1.5],[.3,2],[.2,2.3],[.2,4.6],[.24,4.66]],VOL_IN=[[0,.05],[.95,.05],[1.19,.36],[1.14,.78],[.75,1.46],[.25,1.98],[.15,2.3],[.15,4.5]],
 TUBE_IN=[[0,.04],[.17,.09],[.26,.23],[.29,.43],[.29,2.9]],CRU_IN=[[0,.06],[.45,.06],[.67,.36],[.88,1.15]],CUP_IN=[[0,.05],[.8,.05],[1.14,2.35]];
const M={
 flaskGlass:lathe([0,0],[1.05,0],[1.18,.1],[1.15,.25],[.34,2],[.34,2.85],[.42,2.92]),flaskRims:join(rim(1.17,.12),rim(.4,2.92),rim(.34,2,.02)),
 flaskLiquid:lathe([0,.04],[1,.04],[1.11,.13],[1.08,.25],[.3,1.98]),disc:lathe([1,0],[0,0]),tile:box(2.9,.1,2.9,0,.05,0),
 standDark:join(box(2.5,.16,1.9,1.5,.08,-1.1),box(.52,.3,.3,0,6.4,-.12)),standRod:cyl(.07,0,9),standArm:box(1.86,.18,.2,.93,0,0),
 tube:lathe([.05,3.1],[.05,3.55],[.2,3.95],[.2,8.7],[.23,8.74]),tubeRim:rim(.21,8.72),tubeScale:ruler(.208,4,8.3),tubeLiquid:cyl(.165,0,1),
 tapBar:box(.8,.16,.16,.12,0,0),tapHandle:box(.1,.5,.16,0,0,0),funnel:lathe([.09,8.3],[.09,8.9],[.75,9.7]),
 beakerGlass:lathe([0,0],[.95,0],[1,.08],[1,2],[1.08,2.08]),beakerRims:join(rim(1,.06),rim(1.07,2.08)),
 pipetteGlass:lathe([.04,0],[.09,.5],[.09,1.9],[.34,2.2],[.34,3],[.09,3.3],[.09,4.7]),pipetteRims:join(rim(.345,2.6,.02),rim(.09,4.7,.02)),
 pipetteLiquid:lathe([.03,.05],[.06,.5],[.06,1.9],[.3,2.22],[.3,2.98],[.06,3.28],[.06,3.7],[0,3.7]),pipetteFiller:lathe([0,4.6],[.2,4.6],[.24,5.6],[0,5.6]),
 dropperTube:lathe([.03,0],[.1,.5],[.1,1.4]),dropperBulb:sphere(.3,1.5),drop:sphere(.1),
 balanceBody:box(2.8,.5,2.6,0,.25,0),balancePan:cyl(1.05,.5,PAN),balanceScreen:box(1.3,.26,.04,0,.25,1.31),powder:lathe([.6,.07],[0,.5]),rod:cyl(.06,0,3.2),column:cyl(1,0,1),
 volumetricGlass:lathe(...VOL),volumetricRims:join(rim(1.24,.35,.02),rim(.22,4.65),rim(.2,3.6,.025)),volumetricLiquid:lathe(...VOL_IN),cork:lathe([0,0],[.19,0],[.27,.5],[0,.5]),
 cylinderGlass:lathe([.75,0],[.75,.12],[.38,.14],[.38,3.4],[.43,3.46]),cylinderRims:join(rim(.75,.06,.04),rim(.42,3.46)),cylinderScale:ruler(.388,.5,3.1),
 rackBase:join(box(1,.12,1.1,0,.06,0),box(1,.18,.08,0,2.1,-.46)),rackPost:box(.1,2.2,.1,0,1.1,-.46),
 tubeGlass:lathe([0,0],[.2,.05],[.3,.2],[.34,.42],[.34,3],[.4,3.05]),tubeRims:join(rim(.38,3.05),rim(.33,.4,.012)),tubeInside:lathe(...TUBE_IN),paper:cyl(.38,.25,2.6),
 bathGlass:lathe([0,0],[1.95,0],[2,.08],[2,2.3],[2.08,2.38]),bathRims:join(rim(2,.06),rim(2.07,2.38)),bathWater:cyl(1.93,.07,1.9),ball:sphere(1),
 burner:lathe([0,0],[.62,0],[.62,.12],[.2,.3],[.17,.34],[.17,1.45],[.12,1.45]),flame:lathe([0,0],[.16,.12],[.2,.35],[.12,.8],[0,1.25]),litmus:box(.22,.9,.03,0,.45,0),
 dish:lathe([0,0],[.4,0],[.8,.3],[.92,.55],[.86,.55],[.74,.34],[.38,.08],[0,.08]),
 crucible:lathe([0,0],[.5,0],[.72,.35],[.95,1.2],[.9,1.2]),crucibleInside:lathe(...CRU_IN),lid:lathe([1.02,0],[1,.1],[.16,.2],[.16,.4],[0,.4]),metal:box(.42,.06,.16,0,0,0),
 plate:box(.34,2.5,.07,0,1.25,0),block:box(1,1,1,0,.5,0),cup:lathe([0,0],[.85,0],[1.2,2.4],[1.27,2.42]),cupLid:lathe([0,2.42],[1.32,2.42],[1.32,2.56],[0,2.56]),cupInside:lathe(...CUP_IN),
 foil:lathe([.4,2.5],[.47,2.55],[.45,2.95],[0,3]),band:rim(.45,2.66,.04),sheet:box(3,.04,3,0,.02,0),stroke:box(3.6,.02,.2,0,.05,0)
};
const rgb=(h,a=1)=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255,a];
const WHITE=rgb(0xFFFFFF),DARK=rgb(0x39424A),STEEL=rgb(0xD7DDE0),ORANGE=rgb(0xFF7A21),PURPLE=rgb(0x3D1145),RED=rgb(0xC3122F),WATER=rgb(0x9FDCFF,.88),FUNNEL=rgb(0xFFC93C,.85),BATH=rgb(0x7CCBFF,.34),
 BLUE_FLAME=rgb(0x3E8BFF,.6),YELLOW_FLAME=rgb(0xFF9F1C,.75),PORCELAIN=rgb(0xF4F1EA,.55),COPPER=rgb(0xC9713C),WOOD=rgb(0xE0B98A),GLASS=rgb(0xE6F7FF,.22);
const INKS={CLEAR:rgb(0xCFEBF8,.85),YELLOW:rgb(0xFFB400,.92),ORANGE:rgb(0xFF7A13,.92),BLUE:rgb(0x2E8FE6,.92),PURPLE:rgb(0x7A1FA2,.94),YOLK:rgb(0xF6C343,.97),WHITE:rgb(0xF4F6F7),PINK:rgb(0xF59BB6,.9),RED:rgb(0xC9462E,.9),BROWN:rgb(0xC98A3C,.92),MAUVE:rgb(0x9A6BC4,.92),
 GREEN:rgb(0x2F8F5B,.92),VIOLET:rgb(0x8A4FC8,.92),TEA:rgb(0x6B3F1D,.95),UMBER:rgb(0x5A4326,.97),MILK:rgb(0xF1F4F5,.97),FAINT:rgb(0xE9F0F2,.93),CREAM:rgb(0xF3EDC2,.98),STRAW:rgb(0xF4E3B0,.88),DEEP:rgb(0xD81B78,.94),SCARLET:rgb(0xE0312B,.92),AMBER:rgb(0xFFA11F,.92),
 LEAF:rgb(0x4FB84A,.92),LIME:rgb(0xB5C93A),TEAL:rgb(0x1F9E98,.94),RUSTY:rgb(0xE3B35C,.88),ROSE:rgb(0xE07A5F,.88),WINE:rgb(0x8E1B1B,.95),OIL:rgb(0xFFE9A8,.93),CHAR:rgb(0x2B211C),ZINC:rgb(0x9AA5AC),
 SOOT:rgb(0x2E2420),YOLKS:rgb(0xF2B21B),ORANGES:rgb(0xE8661B),BROWNS:rgb(0x6A4326),RUSTS:rgb(0xA5532A),BRICK:rgb(0xB23A22),PALES:rgb(0xF2DF6B)};
const lerp=(a,b,t)=>[0,1,2,3].map(i=>mix(a[i],b[i],t));
const LIQUIDS=[rgb(0xD9F1FB,.85),rgb(0xFFB400,.92),rgb(0xFF6A13,.94),rgb(0xFF6A13,.94)];
const shade=v=>{const i=min(1,floor(v));return[0,1,2,3].map(k=>mix(LIQUIDS[i][k],LIQUIDS[i+1][k],clamp(v-i,0,1)))};
function radius(o,y){for(let n=1;n<o.length;n++){const[r0,y0]=o[n-1],[r1,y1]=o[n];if(y<=y1&&y1>y0)return mix(r0,r1,clamp((y-y0)/(y1-y0),0,1))}return o[o.length-1][0]}

const VERTEX=`uniform mat4 uMvp;uniform mat4 uMv;attribute vec3 aPos;attribute vec3 aNor;varying vec3 vNor;varying vec3 vEye;varying float vY;
void main(){vNor=mat3(uMv[0].xyz,uMv[1].xyz,uMv[2].xyz)*aNor;vEye=(uMv*vec4(aPos,1.0)).xyz;vY=aPos.y;gl_Position=uMvp*vec4(aPos,1.0);}`;
const FRAGMENT=`precision highp float;uniform vec4 uColour;uniform float uGlass;uniform float uCut;uniform float uLit;varying vec3 vNor;varying vec3 vEye;varying float vY;
void main(){if(vY>uCut)discard;vec3 n=normalize(vNor);vec3 v=normalize(-vEye);if(dot(n,v)<0.0)n=-n;vec3 l=normalize(vec3(-0.35,0.8,0.55));
float light=mix(1.0,0.62+0.42*max(dot(n,l),0.0),uLit);float shine=pow(max(dot(reflect(-l,n),v),0.0),40.0)*(0.12+0.6*uGlass)*uLit;
float edge=pow(1.0-abs(dot(n,v)),2.5)*0.55*uGlass;float a=clamp(uColour.a+edge+shine*uGlass,0.0,1.0);vec3 c=min(uColour.rgb*light+shine,vec3(1.0));gl_FragColor=vec4(c*a,a);}`;

// ---------- Where the card is ----------
const Card={W:210,H:148,SIZE:44,AT:[[9,9],[157,9],[9,95],[157,95]],
 blend(a,b,k){const d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=d<0?-1:1,r=a.map((v,i)=>v+(b[i]*s-v)*k),n=hypot(...r);return n<1e-6?b.slice():r.map(v=>v/n)},
 view(q,t){const[x,y,z,w]=q,r=[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)];
  return[r[0],-r[3],-r[6],0,r[1],-r[4],-r[7],0,r[2],-r[5],-r[8],0,t[0],-t[1],-t[2],1]},
 projection(f,iw,ih,w,h,n,a){const s=max(w/iw,h/ih);return[2*s*f/w,0,0,0,0,2*s*f/h,0,0,0,0,-(a+n)/(a-n),-1,0,0,-2*a*n/(a-n),0]}};
const SCENE_TO_CARD=[UNIT,0,0,0,0,0,UNIT,0,0,-UNIT,0,0,-.9*UNIT,122,0,1];

class Scene{
 constructor(canvas,clock){this.play=null;this.canvas=canvas;this.clock=clock||(()=>performance.now());this.step=null;this.stepStart=0;this.pose=null;this.flat=false;this.hidden=false;this.covered=.3;this.yaw=.18;this.pitch=.24;this.still=false;
  this.at=new Float32Array(LABELS*2);this.proj=mat();this.viewM=mat();this.model=mat();this.mv=mat();this.mvp=mat();this.q=null;this.t=[0,0,0];this.shownAt=0;this.was=false;
  this.start();canvas.addEventListener('webglcontextlost',e=>e.preventDefault());canvas.addEventListener('webglcontextrestored',()=>this.start())}
 start(){const g=this.g=this.canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:!!this.keep});if(!g)throw new Error('no webgl');
  const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VERTEX],[g.FRAGMENT_SHADER,FRAGMENT]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);g.attachShader(p,h)}
  g.bindAttribLocation(p,0,'aPos');g.bindAttribLocation(p,1,'aNor');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)&&!g.isContextLost())throw new Error('shader');
  this.p=p;this.u={};for(const n of['uMvp','uMv','uColour','uGlass','uCut','uLit'])this.u[n]=g.getUniformLocation(p,n);
  this.b={};for(const n in M){const v=g.createBuffer(),i=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,v);g.bufferData(g.ARRAY_BUFFER,new Float32Array(M[n].v),g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,i);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(M[n].i),g.STATIC_DRAW);this.b[n]={v,i,n:M[n].i.length}}}
 show(s,play){this.stepStart=this.clock();this.step=s;this.play=play||null}
 draw(){const g=this.g,w=this.canvas.width,h=this.canvas.height,now=this.clock(),s=this.step,at=this.at.fill(NaN);
  g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.depthMask(true);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  if(!s||this.hidden||!this.camera(s,w,h,now)){this.was=false;return at}
  if(!this.was)this.shownAt=now;this.was=true;this.apparatus(s,now);
  if(this.flat||now-this.shownAt>800){const mark=(i,x,y)=>{const p=this.project(x,y,w,h);at[i*2]=p[0];at[i*2+1]=p[1]};
   if(s.names){const st=s.names.some(n=>n.length>2)?.95:0;s.names.forEach((_,i)=>s.show.includes('DISHES')?mark(i,dishX(i),(s.show.includes('FIRE')?3.3:1.3)+i*st):mark(i,tubeX(s,i),3.7+i*st))}
   else{if(s.label)mark(0,s.label[1],s.label[2]);if(s.label2)mark(1,s.label2[1],s.label2[2])}}
  return at}
 camera(s,w,h,now){const has=p=>s.show.includes(p);
  if(this.flat){this.q=null;perspective(this.proj,36,w/h,1,100);const up=identity(mat());translate(up,this.side||0,this.covered-(this.play?this.top||.1:.1),0);mul(this.proj,up,this.proj);
   const tall=has('BURETTE')||has('PIPETTE')||has('POUR')||has('WATER_POT'),wide=has('CELL')||has('PLATING')||has('PH_METER')||(s.tubes||[]).length>4;
   const r=(tall?28:wide?25:21)*(this.play&&!this.side?max(1,(tall?.6:.46)/max(.2,1-this.covered-(this.top||.1))):1),e=tall?4.3:3,y=this.yaw,x=this.pitch;lookAt(this.viewM,1.2+sin(y)*cos(x)*r,e+sin(x)*r,cos(y)*cos(x)*r,1.2,e,0);return true}
  const p=this.pose;if(!p){this.q=null;return false}
  // When the card goes out of view, keep the apparatus where it was, and inside the screen.
  const held=now-p.time>LOST,off=held?Card.nudge(p,1.2,has('BURETTE')||has('PIPETTE')||has('POUR')||has('WATER_POT')?4.3:2.4,w,h,this.covered,this.side||0):[0,0];
  if(!this.q){this.q=p.q.slice();this.t=p.t.slice()}else{const k=held?.12:.3;this.q=Card.blend(this.q,p.q,k);for(let i=0;i<3;i++)this.t[i]+=(p.t[i]+(off[i]||0)-this.t[i])*k}
  this.proj.set(Card.projection(p.f,p.w,p.h,w,h,40,6000));mul(this.viewM,Card.view(this.q,this.t),SCENE_TO_CARD);return true}
 paint(n,c,o){const g=this.g,m=this.b[n];o=o||{};mul(this.mv,this.viewM,this.model);mul(this.mvp,this.proj,this.mv);
  g.uniformMatrix4fv(this.u.uMvp,false,this.mvp);g.uniformMatrix4fv(this.u.uMv,false,this.mv);g.uniform4fv(this.u.uColour,c);g.uniform1f(this.u.uGlass,o.glass||0);g.uniform1f(this.u.uCut,o.cut===undefined?100:o.cut);g.uniform1f(this.u.uLit,o.lit===undefined?1:o.lit);
  g.bindBuffer(g.ARRAY_BUFFER,m.v);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,m.i);g.vertexAttribPointer(0,3,g.FLOAT,false,24,0);g.vertexAttribPointer(1,3,g.FLOAT,false,24,12);g.drawElements(g.TRIANGLES,m.n,g.UNSIGNED_SHORT,0)}
 project(x,y,w,h){const v=this.viewM,p=this.proj,a=[0,1,2,3].map(i=>v[i]*x+v[4+i]*y+v[12+i]),b=[0,1,2,3].map(i=>p[i]*a[0]+p[4+i]*a[1]+p[8+i]*a[2]+p[12+i]*a[3]);return b[3]<=0?[NaN,NaN]:[(b[0]/b[3]+1)/2*w,(1-b[1]/b[3])/2*h]}
 apparatus(s,now){
  const g=this.g,m=this.model,has=p=>s.show.includes(p),still=this.still,paint=(n,c,o)=>this.paint(n,c,o),tubes=s.tubes||[],rims={lit:0},glass={glass:1};
  const q=this.play,R=q?q.r:{},c=q?q.part('c',1):0,moved=q&&now<q.shake;
  const loop=5600,time=now-this.stepStart,k=q?0:still?1:min(1,(time%loop)/(loop*.78)),e=q?q.part('e',1)+(s.show.includes('VOLUMETRIC')?q.o*.2:0):k*k*(3-2*k),grow=still||this.flat?1:min(1,(now-this.shownAt)/900),rise=max(.001,1-Math.pow(1-grow,3));
  g.useProgram(this.p);g.enableVertexAttribArray(0);g.enableVertexAttribArray(1);g.enable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  const flask=has('FLASK'),onTile=has('TILE'),flaskY=has('WATER_POT')?POT+.12:has('BALANCE')?PAN:onTile?.1:has('CROSS')?.05:0,level=mix(...s.flask,e);
  const late=q?c:clamp((e-.72)*5,0,1),turns=q?c:s.colour[1]>1&&s.colour[0]<2?late:e;
  const pair=R.ink||s.ink,over=x=>q&&q.o&&R.x?lerp(x,INKS[R.x],q.o):x;
  const inked=pair?over(lerp(INKS[pair[0]],INKS[pair[1]],pair[0]===pair[1]?0:late)):null,liquid=inked||over(shade(mix(...s.colour,turns))),water=inked||WATER;
  const place=(x=X,y=0,z=0)=>{identity(m);scale(m,1,rise,1);translate(m,x,y,z)},sc=(x,y,z)=>scale(m,x,y,z),tr=(x,y,z)=>translate(m,x,y,z),ro=(d,x,y,z)=>rotate(m,d,x,y,z);
  const hover=(p,h)=>p>=1?0:(1-p)*h+(p<=0&&!still?sin(now/300)*.06:0),dipped=q?hover(q.part('dip',1),1.7):0;
  const placeFlask=()=>{place(X,flaskY+(q?hover(q.part('low',1),1.5):0));if((q?moved:s.swirl)&&!still){ro(sin(now/170)*2,1,0,0);ro(cos(now/170)*2,0,0,1)}};
  const lift=has('BALANCE')||has('HOTPLATE')?PAN:0,volumetric=mix(...s.volumetric,e),measured=mix(...s.cylinder,e),inBeaker=mix(...s.inside,e),tubeY=(has('BATH')?.15:.12)+dipped;
  const share=i=>q?q.part('e',1,i):still?1:clamp(k*tubes.length-i,0,1),tubeR=i=>q&&R.tubes&&R.tubes[i]||{},tubeLevel=i=>.1+(tubeR(i).lv!==undefined?tubeR(i).lv:mix(...tubes[i].level,share(i)))*2.5;
  const turn=i=>q?q.part('c',1,i):0,tubeInk=i=>{const t=tubeR(i),a=INKS[t.a||tubes[i].ink],b=INKS[t.b||t.a||tubes[i].ink],v=turn(i);return t.v?(v<.5?lerp(a,INKS[t.v],v*2):lerp(INKS[t.v],b,v*2-1)):lerp(a,b,v)};
  // Bubbles go up, solids come down, smoke spreads.
  const later=[],bubbles=(...a)=>later.push(()=>rising(...a)),rising=(x,y0,y1,w,n,col=WHITE)=>{for(let i=0;i<n;i++){const v=still?(i+.5)/n:(now/900+i*.618)%1,a=i*2.4;place(x+cos(a)*w*(.3+.7*((i*.37)%1)),mix(y0,y1,v),sin(a)*w*(.3+.7*((i*.37)%1)));sc(.06,.06,.06);paint('ball',col)}};
  const solids=(x,y0,y1,w,amount,col)=>{if(amount<=.02)return;const n=Math.ceil(amount*12);later.push(()=>{for(let i=0;i<n;i++){const v=still?1:min(1,((now/2600+i*.618)%1)*1.6),a=i*2.4,d=w*(.25+.7*((i*.37)%1));place(x+cos(a)*d,mix(y1,y0+.08,v),sin(a)*d);sc(.055,.055,.055);paint('ball',col)}
   place(x,y0+.05);sc(w,.02+amount*.2,w);paint('column',col)})};
  const smoke=(x,y,amount,col,w=.4)=>{const n=Math.ceil(amount*12);for(let i=0;i<n;i++){const v=still?(i+.5)/n:(now/2200+i/n)%1,a=i*2.4;place(x+cos(a)*w*v+sin(v*5+i)*.12,y+v*2.6,sin(a)*w*v);const z=.12+v*.3;sc(z,z,z);paint('ball',[col[0],col[1],col[2],col[3]*(1-v)*amount],rims)}};
  const stream=(x,y0,y1,col)=>{place(x,y1);sc(.06,max(.01,y0-y1),.06);paint('column',col)};
  const placeVol=()=>{place();if((q?moved:s.shake)&&!still)ro(sin(now/(q?130:260))*14,0,0,1)},placeTube=i=>{place(tubeX(s,i),tubeY);if((q?moved:s.shake)&&!still)ro(sin(now/(q?60:110)+i)*6,0,0,1)},placeHeated=()=>{place(X-1.5,2.35);ro(-55,0,0,1)};
  const pipe=(x0,y0,x1,y1)=>{identity(m);sc(1,rise,1);tr(x0,y0,0);ro(atan2(x0-x1,y1-y0)*180/PI,0,0,1);sc(.06,hypot(x1-x0,y1-y0),.06);paint('column',STEEL)};
  const fire=(x,y,size,t,c)=>{const sway=still?0:sin(t/90)*.07+sin(t/53)*.05;identity(m);sc(1,rise,1);tr(x,y,0);sc(size,size*(1+sway),size);paint('flame',c,rims)};
  const pool=(inside,outline,ink,y)=>{paint(inside,ink,{cut:y});const r=radius(outline,y);tr(0,y,0);sc(r,1,r);paint('disc',ink)};
  // Solid things first.
  if(has('BALANCE')){place();paint('balanceBody',WHITE);paint('balancePan',STEEL);paint('balanceScreen',PURPLE)}
  if(has('HOTPLATE')){place();paint('balanceBody',DARK);paint('balancePan',STEEL);place(X-.8,.25,1.32);sc(.16,.16,.06);paint('ball',!q||q.lit?ORANGE:STEEL)}
  if(has('CROSS')){place();paint('sheet',WHITE);for(const a of[45,-45]){place();ro(a,0,1,0);paint('stroke',PURPLE)}}
  if(has('CRUCIBLE')){place(X,lift);{const left=q?(R.pow==='ZINC'&&q.moves('c')?mix(R.from||1,R.left||0,c):q.part('w',1)):1;if((has('POWDER')||R.pow)&&left>.03){sc(.85*Math.sqrt(left),.8*left,.85*Math.sqrt(left));paint('powder',R.pow?INKS[R.pow]:s.ink?INKS[s.ink[0]]:STEEL);place(X,lift)}
    if(R.bub&&(q.flowing||moved||(q.busy)))bubbles(X,lift+.12,lift+max(.3,inBeaker),.5,14)}
   if(R.wet&&c<1)pool('crucibleInside',CRU_IN,INKS.FAINT,.1+.28*(1-c));
   if(inBeaker>.1)pool('crucibleInside',CRU_IN,water,inBeaker);
   if(has('ROD')){const t=still?0:now/240;place(X+cos(t)*.15,lift+.1,sin(t)*.15);ro(-14,0,0,1);paint('rod',STEEL)}
   if(has('LID')){place(X,lift+1.2+(q?hover(q.put('LID'),1.3):0));paint('lid',WHITE)}}
  if(has('METAL')){const bed=onTile?.14:lift+.04;
   if(flask&&!q)for(let i=0;i<6;i++){place(X+cos(i*1.05)*.45,flaskY+.08+i*.012,sin(i*1.05)*.45);ro(i*70,0,1,0);paint('metal',STEEL)}
   else if(flask){const z=R.eat?1-c:1,up=q?hover(q.put('METAL'),3.6):0;if(z>.03)later.push(()=>{for(let i=0;i<6;i++){place(X+cos(i*1.05)*(up?.12:.45),flaskY+.08+i*(up?.1:.012)+up,sin(i*1.05)*(up?.12:.45));ro(i*70,0,1,0);sc(z,z,z);paint('metal',INKS.ZINC)}});if(R.bub&&!up&&z>.03)bubbles(X,flaskY+.1,flaskY+.6,.7,16)}
   else if(s.ink&&s.ink[0]==='ORANGE'){place(X,bed);ro(20,0,1,0);sc(4.4,1,2.6);if(moved)tr(sin(now/60)*.02,0,0);paint('metal',COPPER)}
   else for(const z of[-.4,.4]){place(X,bed,z);ro(12,0,1,0);sc(3.6,1,1.7);paint('metal',STEEL)}}
  if(has('CUP')&&inBeaker>.05){place();pool('cupInside',CUP_IN,water,inBeaker)}
  if(has('THERMOMETER')){if(has('WATER_POT'))place(X+1.5,POT+.5,.3);else place(X+.3,lift+.35,.1);ro(-6,0,0,1);paint('rod',WHITE);sc(.13,.13,.13);paint('ball',RED)}
  if(has('PH_METER')){const f=flask?.6:.35;place(X,f);sc(.13,3,.13);paint('column',PURPLE);place(X+2.55);sc(1.25,1.9,.5);paint('block',WHITE);place(X+2.55,1.05,.27);sc(.95,.55,.04);paint('block',PURPLE);pipe(X,f+3,X+.9,4.1);pipe(X+.9,4.1,X+2.55,1.9)}
  if(has('FOIL')){placeFlask();if(q)tr(0,hover(q.put('FOIL'),1.4),0);paint('foil',STEEL);paint('band',ORANGE)}
  if(has('WATER_POT')){place();paint('burner',DARK);place(X,POT-.1);sc(2.2,.1,2.2);paint('column',DARK);for(let a=0;a<3;a++){place(X+cos(a*2.094+.5)*2,0,sin(a*2.094+.5)*2);sc(.07,POT,.07);paint('column',DARK)}
   place(X,POT);paint('bathRims',WHITE,rims);if(flask){place(X+2.45,0,-.6);paint('standRod',STEEL);place(X,POT+2.35);ro(13.8,0,1,0);sc(1.36,1,1);paint('standArm',DARK)}}
  if(q&&q.lit&&R.boil)bubbles(X,POT+.1,POT+1.8,1.5,16,INKS.CLEAR);
  if(has('AIR_TUBE')){place(X-.13,.3);sc(.05,.3,.05);tr(0,5.4*(R.air?mix(...R.air,c):1),0);paint('column',DARK);place(X+.13,1.1,.05);sc(.8,1.1,.8);paint('rod',WHITE);sc(.12,.1,.12);paint('ball',RED);for(const b of[2.7,3.9]){place(X,b);sc(.27,.07,.16);paint('column',ORANGE)}}
  if(has('CELL')){for(const d of[-1,1]){const x=X+d*1.35,ink=INKS[s.ink?s.ink[d<0?0:1]:'CLEAR'];place(x);paint('beakerRims',WHITE,rims);place(x,.06);sc(.94,1.4,.94);paint('column',ink);place(x+d*.35,.4);paint('plate',d<0?STEEL:COPPER);pipe(x+d*.35,2.8,X+d*.5,4.4)}
   pipe(X-.8,.7,X-.8,2.6);pipe(X-.8,2.6,X+.8,2.6);pipe(X+.8,2.6,X+.8,.7);place(X,4);sc(1.5,1.2,.4);paint('block',WHITE);place(X,4.4,.22);sc(1.15,.55,.04);paint('block',PURPLE)}
  if(has('PLATING')){place();paint('beakerRims',WHITE,rims);place(X,.06);sc(.94,1.4,.94);paint('column',INKS.BLUE);place(X-.5,.4);sc(.13,2.5,.13);paint('column',DARK);place(X+.5,.4);paint('plate',COPPER);
   place(X,4);sc(1.9,1.2,.6);paint('block',DARK);place(X,4.35,.32);sc(1.2,.5,.04);paint('block',!q||q.lit?ORANGE:STEEL);if(q&&R.plate){const z=R.done?1:q.moves('c')?c:0;if(z>.02)later.push(()=>{place(X+.5,.4);sc(1+z*.25,.42,1+z*1.6);paint('plate',lerp(COPPER,INKS.BRICK,.6))});if(q.lit)bubbles(X-.5,.5,1.45,.26,8)}pipe(X-.5,2.8,X-.7,4.05);pipe(X+.5,2.8,X+.7,4.05)}
  if(has('RACK')){const w=(tubes.length-1)*gap(s)+1.3;place();sc(w,1,1);paint('rackBase',WOOD);for(const d of[-1,1]){place(X+d*(w/2-.05));paint('rackPost',WOOD)}}
  tubes.forEach((t,i)=>{placeTube(i);paint('tubeRims',WHITE,rims);if(t.stopper){tr(0,2.9,0);sc(1.5,1,1.5);paint('cork',DARK);placeTube(i)}
   const w=tubeR(i),v=turn(i),y=tubeLevel(i),wrapping=q&&q.moves('wrap'),paper=t.wrapped&&(!wrapping||q.part('wrap',0,i)>.5);
   if(paper)paint('paper',DARK);else if((w.lv||max(...t.level)>0)&&y>.11){
    if(!q){pool('tubeInside',TUBE_IN,INKS[t.ink],y);return}
    const low=.1+(w.lb!==undefined?w.lb:t.level[0]===t.level[1]?.35:t.level[0])*2.5,split=w.l&&y>low+.03&&!(w.v&&v>.12&&v<.88&&q.moves('c'))&&!(w.v&&moved);
    if(split){const top=max(y,low+.12);pool('tubeInside',TUBE_IN,INKS[w.l],top);placeTube(i);sc(1.05,1,1.05);pool('tubeInside',TUBE_IN,tubeInk(i),low)}else pool('tubeInside',TUBE_IN,tubeInk(i),y);
    if(w.s){const z=w.on?1:w.un?1-v:v*(w.f||1);solids(tubeX(s,i),tubeY,tubeY+y*.92,.28,z,INKS[w.s])}
    if(w.dew){for(let j=0;j<7;j++){place(tubeX(s,i)+cos(j*2.2)*.27,tubeY+2.2+(j%4)*.17,.1+Math.abs(sin(j*2.2))*.2);sc(.055,.07,.055);paint('ball',INKS.BLUE)}}}
   else if(q&&w.dew)for(let j=0;j<7;j++){place(tubeX(s,i)+cos(j*2.2)*.27,tubeY+2.2+(j%4)*.17,.1+Math.abs(sin(j*2.2))*.2);sc(.055,.07,.055);paint('ball',INKS.BLUE)}});
  if(has('VOLUMETRIC')){placeVol();paint('volumetricRims',WHITE,rims);if(volumetric>.06)pool('volumetricLiquid',VOL_IN,WATER,volumetric);if(has('STOPPER')){placeVol();tr(0,4.45,0);paint('cork',ORANGE)}}
  if(has('CYLINDER')){const w=has('AIR_TUBE')?1.8:1;place();sc(w,1,w);paint('cylinderRims',WHITE,rims);if(w===1){place(X,.14);sc(.33,max(.01,measured),.33);paint('column',WATER)}}
  if(has('BATH')){place();paint('bathRims',WHITE,rims);place(X+1.45,.3,-.5);ro(-8,0,0,1);paint('rod',WHITE);sc(.13,.13,.13);paint('ball',RED)}
  if(has('LITMUS')){place(X+.05,3.25,.1);ro(-20,0,0,1);paint('litmus',R.litmus?lerp(RED,INKS[R.litmus],c):RED)}
  if(has('PH_PAPER'))tubes.forEach((_,i)=>{const dipP=q?sin(PI*clamp(q.a.length?q.a[0].q[i]||0:0,0,1)):0;place(tubeX(s,i)+.05,3.25-dipP*1.2,.1);ro(-20,0,0,1);paint('litmus',R.paper?lerp(INKS.YOLK,INKS[R.paper[i]],q.part('c',0,i)):INKS.YOLK)});
  if(has('DISHES'))for(const i of[0,1]){place(dishX(i));paint('dish',WHITE);place(dishX(i),.22);const z=q?has('FIRE')||!q.moves('e')?1:q.part('e',1,i):1;if(z>.05){sc(.6*z,1,.6*z);paint('disc',INKS.CLEAR)}}
  if(has('BUNSEN')){place(X-1.35);paint('burner',DARK);placeHeated();paint('tubeRims',WHITE,rims);paint('tubeInside',R.hot?lerp(INKS[R.hot[0]],INKS[R.hot[1]],c):INKS.WHITE,{cut:.45});
   if(has('DELIVERY')){place(X+1.95);paint('tubeRims',WHITE,rims);paint('tubeInside',R.lime?lerp(WATER,INKS[R.lime],c):WATER,{cut:1.4});const up=q?q.part('lift',0)*2.1:0;pipe(X+.75,4.1,X+1.35,4.52+up*.5);pipe(X+1.35,4.52+up*.5,X+1.95,4.2+up);pipe(X+1.95,4.2+up,X+1.95,.7+up);if(q&&q.lit&&c>.12&&up<.3)bubbles(X+1.95,.7,1.35,.14,7)}
   if(q&&q.lit&&R.hot&&c>.1){placeHeated();for(let i=0;i<5;i++){placeHeated();tr(0,.3+((now/700+i*.21)%1)*.5,0);sc(.05,.05,.05);paint('ball',WHITE)}}}
  if(s.model)this.molecule(s.model,now,rise,q&&q.a.length?c*s.model.ends.length:99);
  if(onTile){place(q&&q.moves('put')&&s.tileSlides?mix(4.6,X,q.put('TILE')):s.tileSlides&&!still&&!q?mix(4.6,X,min(1,time/800)):X);paint('tile',WHITE)}
  if(has('BURETTE')){place();paint('standDark',DARK);place(X+1.5,0,-1.1);paint('standRod',STEEL);place(X,6.4);ro(36.3,0,1,0);paint('standArm',DARK);place(X,3.75);paint('tapBar',ORANGE);place(X+.5,3.75);if(q?q.flowing&&q.now.at==='TAP':s.drops==='BURETTE')ro(90,1,0,0);paint('tapHandle',ORANGE);
   const f=mix(...s.burette,e);if(f>.002){place(X,4);sc(1,f*4.3,1);paint('tubeLiquid',WATER)}place();paint('tubeRim',WHITE,rims)}
  if(has('BEAKER')){place(X,lift);paint('beakerRims',WHITE,rims);if(has('POWDER')||R.pow){const z=R.pow?1-c:q?q.part('w',1):1;if(z>.03){sc(Math.sqrt(z),z,Math.sqrt(z));paint('powder',WHITE)}if(R.bub&&(q.flowing||moved))bubbles(X,lift+.12,lift+max(.2,inBeaker),.6,14)}if(has('ROD')){const t=still?0:now/240;place(X+cos(t)*.3,lift+.1,sin(t)*.3);ro(-14,0,0,1);paint('rod',STEEL)}
   if(inBeaker>.01){place(X,lift+.06);sc(.94,inBeaker,.94);paint('column',water)}}
  if(has('PIPETTE')){place(X,3.15);paint('pipetteLiquid',WATER);paint('pipetteFiller',RED);paint('pipetteRims',WHITE,rims)}
  // Over tubes, the dropper moves along the row.
  const target=q?max(0,min(tubes.length-1,q.next>=0?q.next:q.dropTube)):min(tubes.length-1,floor(k*tubes.length)),dropX=tubes.length?tubeX(s,target):X;
  if(has('DROPPER')){place(dropX,3.4);paint('dropperTube',s.dropInk?INKS[s.dropInk]:ORANGE);place(dropX,5.2);paint('dropperBulb',PURPLE)}
  if(flask){placeFlask();paint('flaskRims',WHITE,rims);if(level>.05){paint('flaskLiquid',liquid,{cut:level});const r=level<.25?1.1:mix(1.08,.3,(level-.25)/1.73);tr(0,level,0);sc(r,1,r);paint('disc',liquid)}}
  if(q){const a=q.now,colour=s.dropInk?INKS[s.dropInk]:has('DROPPER')?ORANGE:inked||WATER,f=(now-q.dropAt)/420;
   if(f>=0&&f<1&&(has('DROPPER')||tubes.length)){const i=q.dropTube,x=tubes.length?tubeX(s,i):X,to=flask?.75:tubes.length?tubeY+tubeLevel(i):.45,l=q.a[Math.min(q.i,q.a.length-1)];if(l&&l.s==='pour')stream(x,4.4,to,tubes.length?lerp(tubeInk(i),WHITE,.15):colour);else if(l&&l.s==='drop'){place(x,mix(has('DROPPER')?3.35:4.2,to,f*f));paint('drop',colour)}}
   if(q.flowing&&a.s!=='bubble'&&a.at!=='BURNER'){const at=a.at,to=flask?.75:tubes.length?tubeY+tubeLevel(0):at==='POUR'?volumetric:lift+.12;
    if(at==='TAP')for(let i=0;i<4;i++){const v=now/420+i/4,u=v-floor(v);place(X,mix(3.05,to,u*u));paint('drop',WATER)}
    else if(at==='PIPETTE')stream(X,3.12,to,WATER);else if(at==='POUR')stream(X,4.2,max(.2,volumetric),WATER);else if(at==='FUNNEL')stream(X,8.4,4+e*4.3,WATER);
    else if(at==='FLASK'&&!has('FOIL'))stream(X,4.6,flaskY+max(.1,level),pair?INKS[pair[0]]:WATER);else if(at==='TUBE')stream(tubeX(s,0),4.4,to,lerp(tubeInk(0),WHITE,.15));else if(['BEAKER','CRUCIBLE','CUP','CYLINDER','VOLUMETRIC'].includes(at))stream(X,at==='VOLUMETRIC'?6.2:4.4,lift+max(.12,at==='CYLINDER'?measured:at==='VOLUMETRIC'?volumetric:inBeaker),WATER)}}
  if(!q&&s.drops&&k<1){const from={BURETTE:3.05,PIPETTE:3.1,FUNNEL:4.25}[s.drops]||3.35,to=flask?.75:tubes.length?tubeY+tubeLevel(target):s.drops==='FUNNEL'?volumetric:.45,ink=s.dropInk?INKS[s.dropInk]:s.drops==='DROPPER'?ORANGE:WATER;
   if(s.count){const v=k*s.count,f=(v-floor(v))*1.5;if(f<1){place(dropX,mix(from,to,f*f));paint('drop',ink)}}
   else for(let i=0;i<3;i++){const v=now/620+i/3,f=v-floor(v);place(dropX,mix(from,to,f*f));paint('drop',ink)}}
  if(later.length){g.disable(g.DEPTH_TEST);later.forEach(f=>f());g.enable(g.DEPTH_TEST)}
  // Clear glass last, without hiding what is behind it.
  g.depthMask(false);
  if(has('BURETTE')){place();paint('tube',GLASS,glass);paint('tubeScale',PURPLE,rims)}
  if(has('BUNSEN')){placeHeated();paint('tubeGlass',GLASS,glass);if(has('DELIVERY')){place(X+1.95);paint('tubeGlass',GLASS,glass)}if(!q||q.lit)fire(X-1.35,1.45,1,now,BLUE_FLAME)}
  if(has('CRUCIBLE')){place(X,lift);paint('crucible',PORCELAIN)}
  if(has('CUP')){place();paint('cup',PORCELAIN);if(has('LID')){if(q)tr(0,hover(q.put('LID'),1.5),0);paint('cupLid',PORCELAIN)}}
  if(has('WATER_POT')){if(!q||q.lit)fire(X,1.45,.8,now,BLUE_FLAME);place(X,POT);paint('bathWater',BATH);paint('bathGlass',GLASS,glass)}
  if(has('AIR_TUBE')){place(X-.13,.3);sc(.1,4.4,.1);paint('column',GLASS,glass)}
  if(has('CELL'))for(const d of[-1,1]){place(X+d*1.35);paint('beakerGlass',GLASS,glass)}
  if(has('PLATING')){place();paint('beakerGlass',GLASS,glass)}
  if(has('FIRE'))for(const i of[0,1]){const z=q&&q.moves('e')?q.part('e',1,i):1;if(z>.05){fire(dishX(i),.3,2*z,now+i*700,YELLOW_FLAME);if(q&&R.smoke)smoke(dishX(i),2.6,R.smoke[i]*z,[.1,.08,.07,.75])}}
  if(q&&typeof R.smoke==='number'&&q.lit)smoke(X,lift+1.4,R.smoke,[1,1,1,.55]);
  if(has('BATH')){place();paint('bathWater',BATH);paint('bathGlass',GLASS,glass)}
  tubes.forEach((t,i)=>{if(!t.wrapped||(q&&q.moves('wrap')&&q.part('wrap',0,i)<=.5)){placeTube(i);paint('tubeGlass',GLASS,glass);const w=tubeR(i),z=w.g?(w.on||q.a.length===0?1:turn(i)):0;if(z>.02){placeTube(i);sc(1.02,1,1.02);paint('tubeGlass',[.80,.83,.86,.95*z],{glass:1,cut:tubeLevel(i)+.25})}}});
  if(has('VOLUMETRIC')){placeVol();paint('volumetricGlass',GLASS,glass)}
  if(has('CYLINDER')){place();if(has('AIR_TUBE')){tr(0,.14,0);sc(.6,max(.01,measured),.6);paint('column',BATH);place();sc(1.8,1,1.8);paint('cylinderGlass',GLASS,glass)}else{paint('cylinderGlass',GLASS,glass);paint('cylinderScale',PURPLE,rims)}}
  if(has('FUNNEL')){place(X,has('VOLUMETRIC')?-4:0);paint('funnel',FUNNEL)}
  if(has('POUR')){place(X+1.75,6);ro(68,0,0,1);sc(.8,.8,.8);paint('beakerRims',WHITE,rims);paint('beakerGlass',GLASS,glass)}
  if(has('BEAKER')){place(X,lift);paint('beakerGlass',GLASS,glass)}
  if(has('PIPETTE')){place(X,3.15);paint('pipetteGlass',GLASS,glass)}
  if(flask){placeFlask();paint('flaskGlass',GLASS,glass)}
  g.depthMask(true)}
 molecule(md,now,rise,shown){let nth=0;const m=this.model,middle=()=>{identity(m);translate(m,X,3.2,0);scale(m,rise,rise,rise);rotate(m,14,1,0,0);rotate(m,this.still?28:now%14400/40,0,1,0)};
  for(const[x,y,z,c,two]of md.ends){const grow=clamp(shown-nth++,0,1);if(grow<.02)continue;for(const side of two?[-1,1]:[0]){middle();translate(m,0,side*.15,0);const a=acos(clamp(y,-1,1))*180/PI;if(a>.1){const up=a>179.9;rotate(m,a,up?1:z,0,up?0:-x)}scale(m,.09,BOND*grow,.09);this.paint('column',STEEL)}
   middle();translate(m,x*BOND*grow,y*BOND*grow,z*BOND*grow);scale(m,.38,.38,.38);this.paint('ball',rgb(c))}
  middle();scale(m,.56,.56,.56);this.paint('ball',rgb(md.centre))}
}
/** Everything that can be tapped: name, number, x, bottom, top, half width. Sizes are in scene units. */
Scene.spots=s=>{const o=[],h=p=>s.show.includes(p),add=(at,x,a,b,r=.4,i=-1)=>o.push({at,i,x,a,b,r}),lift=h('BALANCE')||h('HOTPLATE')?PAN:0,flask=h('FLASK')?(h('WATER_POT')?POT+.12:h('BALANCE')?PAN:0):0,tubes=s.tubes||[];
 if(s.model)add('MODEL',X,2.4,4,1.2);
 tubes.forEach((_,i)=>{add('TUBE',tubeX(s,i),.3,3,.36,i);if(h('PH_PAPER'))add('PAPER',tubeX(s,i)+.1,3.3,4.1,.25,i)});
 if(h('DROPPER'))add('DROPPER',tubes.length?NaN:X,3.8,5.4,.35);if(h('BURETTE')){add('TAP',X+.35,3.6,3.9,.45);add('BURETTE',X,4.6,8.4,.25)}if(h('FUNNEL'))add('FUNNEL',X,h('VOLUMETRIC')?4.6:8.5,h('VOLUMETRIC')?5.6:9.6,.7);
 if(h('FLASK'))add('FLASK',X,flask+.4,flask+2.4,.9);if(h('TILE')&&!h('METAL'))add('TILE',X+(s.tileSlides?1.7:1.2),0,.2,.7);if(h('BEAKER'))add('BEAKER',X,lift+.3,lift+1.8,.9);if(h('ROD'))add('ROD',X-.5,lift+2.1,lift+3.1,.4);
 if(h('PIPETTE'))add('PIPETTE',X,7.8,8.7,.4);if(h('BALANCE'))add('BALANCE',X,.05,.4,1.3);if(h('HOTPLATE'))add('HOTPLATE',X-.6,.05,.4,.9);if(h('VOLUMETRIC'))add('VOLUMETRIC',X,.4,3.6,.8);if(h('STOPPER'))add('STOPPER',X,4.5,5,.3);if(h('POUR'))add('POUR',X+1,6.2,7,.9);
 if(h('CYLINDER'))add('CYLINDER',X+(h('AIR_TUBE')?.55:0),.4,3.2,.45);if(h('AIR_TUBE'))add('THERMOMETER',X+.13,h('CYLINDER')?3.8:1.2,4.6,.35);
 if(h('BATH'))add('BATH',X+1.5,.3,2,.4);if(h('BUNSEN'))add('BURNER',X-1.35,.1,1.5,.5);if(h('DELIVERY'))add('DELIVERY',X+1.45,3.5,4.8,.6);if(h('LITMUS'))add('LITMUS',X+.2,3.3,4.1,.35);
 if(h('DISHES'))for(const i of[0,1])add('DISH',dishX(i),.1,.7,.9,i);if(h('CRUCIBLE'))add('CRUCIBLE',X,lift+.2,lift+1.1,.8);if(h('LID'))add('LID',X,h('CUP')?2.6:lift+1.4,h('CUP')?4:lift+2.8,.9);if(h('CUP'))add('CUP',X,.4,2.1,1);
 if(h('METAL'))add('METAL',X,h('FLASK')?3.6:lift+.1,h('FLASK')?4.4:lift+.4,.8);if(h('THERMOMETER'))add('THERMOMETER',h('WATER_POT')?X+1.5:X+.5,lift+2.7,lift+3.5,.35);if(h('PH_METER'))add('PHMETER',X+2.55,.3,1.8,.7);if(h('FOIL'))add('FOIL',X,flask+2.6,flask+4.2,.5);
 if(h('WATER_POT')){add('BURNER',X,.1,1.7,.5);add('POT',X+1.5,POT+.3,POT+1.9,.4)}if(h('CELL'))add('METER',X,4.1,5.1,.8);if(h('PLATING'))add('SUPPLY',X,4.1,5.1,1);return o};
const dishX=i=>X+(i*2-1)*1.15,gap=s=>s.show.includes('BATH')?.8:s.tubes.length>4?.88:GAP,tubeX=(s,i)=>X+(i-(s.tubes.length-1)/2)*gap(s);
/** How far to move the apparatus (right, down, in mm) so that its middle stays in the free part of the screen. */
Card.nudge=(p,x,y,w,h,midY,midX)=>{const v=Card.view(p.q,p.t),c=SCENE_TO_CARD,a=[0,1,2].map(i=>c[i]*x+c[4+i]*y+c[12+i]),e=[0,1,2].map(i=>v[i]*a[0]+v[4+i]*a[1]+v[8+i]*a[2]+v[12+i]),far=-e[2];if(far<40)return[0,0];
 const m=Card.projection(p.f,p.w,p.h,w,h,40,6000),sx=m[0]*e[0]/far,sy=m[5]*e[1]/far;return[(clamp(sx,midX-(midX?.06:.3),midX+(midX?.06:.3))-sx)*far/m[0],-(clamp(sy,midY-.2,midY+.2)-sy)*far/m[5]]};
window.TubeX=tubeX;window.Scene=Scene;window.Card=Card;window.LOST_MS=LOST;
})();
