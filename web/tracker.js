/* Finds the printed card in a camera picture. Runs beside the page, and only on this device: pictures are measured and thrown away. */
'use strict';
if(typeof importScripts==='function')importScripts('lib/cv.js','lib/aruco.js');
const T=(()=>{
const AT=[[9,9],[157,9],[9,95],[157,95]],SIZE=44,MAX_ERROR=5;
const corners=id=>{const l=AT[id][0]-105,t=74-AT[id][1];return[[l,t],[l+SIZE,t],[l+SIZE,t-SIZE],[l,t-SIZE]]};
let finder=null,ratio=.8,sumA=0,sumB=0,last=null;

/** Small linear systems, solved with pivoting. */
function solve(A,b){const n=b.length;A=A.map((r,i)=>[...r,b[i]]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;if(Math.abs(A[p][c])<1e-14)return null;[A[c],A[p]]=[A[p],A[c]];
 for(let r=0;r<n;r++)if(r!==c){const f=A[r][c]/A[c][c];if(f)for(let k=c;k<=n;k++)A[r][k]-=f*A[c][k]}}return A.map((r,i)=>r[n]/r[i])}

/** Moves a corner to where the edges really cross, between pixels. */
function refine(g,w,h,x,y,win){let cx=x,cy=y;const at=(u,v)=>{const a=Math.floor(u),b=Math.floor(v),p=u-a,q=v-b,o=b*w+a;return g[o]*(1-p)*(1-q)+g[o+1]*p*(1-q)+g[o+w]*(1-p)*q+g[o+w+1]*p*q};
 for(let n=0;n<12;n++){if(cx<win+3||cy<win+3||cx>w-win-4||cy>h-win-4)return[x,y];let a=0,b=0,c=0,d=0,e=0;
  for(let j=-win;j<=win;j++)for(let i=-win;i<=win;i++){const px=cx+i,py=cy+j,gx=(at(px+1,py)-at(px-1,py))/2,gy=(at(px,py+1)-at(px,py-1))/2,m=Math.exp(-(i*i+j*j)/(win*win)),xx=gx*gx*m,xy=gx*gy*m,yy=gy*gy*m;a+=xx;b+=xy;c+=yy;d+=xx*i+xy*j;e+=xy*i+yy*j}
  const D=a*c-b*b;if(D<1e-6)break;const dx=(c*d-b*e)/D,dy=(a*e-b*d)/D;cx+=dx;cy+=dy;if(Math.hypot(cx-x,cy-y)>win)return[x,y];if(dx*dx+dy*dy<1e-4)break}
 return[cx,cy]}

function homography(W,P){const A=Array.from({length:8},()=>Array(8).fill(0)),b=Array(8).fill(0);const add=(r,v)=>{for(let i=0;i<8;i++){for(let j=0;j<8;j++)A[i][j]+=r[i]*r[j];b[i]+=r[i]*v}};
 W.forEach(([X,Y],i)=>{const x=P[i][0],y=P[i][1],u=X/100,v=Y/100;add([u,v,1,0,0,0,-x*u,-x*v],x);add([0,0,0,u,v,1,-y*u,-y*v],y)});const h=solve(A,b);if(!h)return null;h.push(1);for(const i of[0,3,6]){h[i]/=100;h[i+1]/=100}return h}

const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a);
function fromH(h){const s=2/(Math.hypot(h[0],h[3],h[6])+Math.hypot(h[1],h[4],h[7]))*(h[8]<0?-1:1);let a=[h[0]*s,h[3]*s,h[6]*s],b=[h[1]*s,h[4]*s,h[7]*s];const t=[h[2]*s,h[5]*s,h[8]*s];
 const c=cross(a,b),l=len(c);const z=c.map(v=>v/l);a=a.map(v=>v/len(a));let y=cross(z,a);const k=len(y);y=y.map(v=>v/k);a=cross(y,z);return{R:[a[0],y[0],z[0],a[1],y[1],z[1],a[2],y[2],z[2]],t}}
function spin(R,w){const a=len(w);if(a<1e-12)return R;const[x,y,z]=w.map(v=>v/a),s=Math.sin(a),c=Math.cos(a),n=1-c,Q=[c+x*x*n,x*y*n-z*s,x*z*n+y*s,y*x*n+z*s,c+y*y*n,y*z*n-x*s,z*x*n-y*s,z*y*n+x*s,c+z*z*n],r=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.push(Q[i*3]*R[j]+Q[i*3+1]*R[3+j]+Q[i*3+2]*R[6+j]);return r}
/** Moves a first guess until the drawn corners sit on the seen ones. P is in units of focal length. */
function settle(p,W,P){let{R,t}=p;for(let n=0;n<12;n++){const A=Array.from({length:6},()=>Array(6).fill(0)),b=Array(6).fill(0);
  W.forEach(([X,Y],i)=>{const x=R[0]*X+R[1]*Y,y=R[3]*X+R[4]*Y,z=R[6]*X+R[7]*Y,cx=x+t[0],cy=y+t[1],cz=z+t[2],u=cx/cz,v=cy/cz,q=1/cz;
   const rows=[[[-u*q*y,q*z+u*q*x,-q*y,q,0,-u*q],P[i][0]-u],[[-q*z-v*q*y,v*q*x,q*x,0,q,-v*q],P[i][1]-v]];
   for(const[r,e]of rows)for(let a=0;a<6;a++){for(let c=0;c<6;c++)A[a][c]+=r[a]*r[c];b[a]+=r[a]*e}});
  for(let a=0;a<6;a++)A[a][a]*=1+1e-6;const d=solve(A,b);if(!d)break;R=spin(R,d.slice(0,3));t=[t[0]+d[3],t[1]+d[4],t[2]+d[5]];if(len(d.slice(0,3))<1e-6&&len(d.slice(3))<1e-3)break}
 let e=0;W.forEach(([X,Y],i)=>{const z=R[6]*X+R[7]*Y+t[2];e+=(P[i][0]-(R[0]*X+R[1]*Y+t[0])/z)**2+(P[i][1]-(R[3]*X+R[4]*Y+t[1])/z)**2});return{R,t,e:Math.sqrt(e/W.length)}}

function quaternion(m){const r=m[0]+m[4]+m[8];let s;if(r>0){s=Math.sqrt(r+1)*2;return[(m[7]-m[5])/s,(m[2]-m[6])/s,(m[3]-m[1])/s,s/4]}
 if(m[0]>m[4]&&m[0]>m[8]){s=Math.sqrt(1+m[0]-m[4]-m[8])*2;return[s/4,(m[1]+m[3])/s,(m[2]+m[6])/s,(m[7]-m[5])/s]}
 if(m[4]>m[8]){s=Math.sqrt(1+m[4]-m[0]-m[8])*2;return[(m[1]+m[3])/s,s/4,(m[5]+m[7])/s,(m[2]-m[6])/s]}
 s=Math.sqrt(1+m[8]-m[0]-m[4])*2;return[(m[2]+m[6])/s,(m[5]+m[7])/s,s/4,(m[3]-m[1])/s]}

/** A web page is not told the lens. Tilted views of a flat card give it away, so learn it as frames come in. */
function learn(h,side){const s=1/side,a=[h[0]*s,h[3]*s,h[6]],b=[h[1]*s,h[4]*s,h[7]],k=1/(a[0]*a[0]+a[1]*a[1]+b[0]*b[0]+b[1]*b[1]);
 for(const[p,q]of[[(a[0]*b[0]+a[1]*b[1])*k*2,a[2]*b[2]*k*2],[(a[0]*a[0]+a[1]*a[1]-b[0]*b[0]-b[1]*b[1])*k,(a[2]*a[2]-b[2]*b[2])*k]]){sumA+=q*q;sumB-=p*q}
 // p + f² q = 0 for each pair
 if(sumA>4e-3){const f=Math.sqrt(Math.max(.01,sumB/sumA));if(f>.55&&f<1.35)ratio+=(f-ratio)*.1}if(sumA>.5){sumA*=.5;sumB*=.5}}

function find(data,w,h,now){finder=finder||new AR.Detector({dictionaryName:'GUIDEKIMIA',maxHammingDistance:2});
 const found=finder.detect({width:w,height:h,data}).filter(m=>m.id<4),g=finder.grey.data,W=[],S=[],used={};
 for(const m of found){if(used[m.id])continue;used[m.id]=1;const side=Math.min(...m.corners.map((c,i)=>Math.hypot(c.x-m.corners[(i+1)%4].x,c.y-m.corners[(i+1)%4].y))),win=Math.max(2,Math.min(5,Math.floor(side/12)));
  corners(m.id).forEach((c,i)=>{W.push(c);S.push(refine(g,w,h,m.corners[i].x,m.corners[i].y,win))})}
 if(!W.length)return null;const long=Math.max(w,h),C=S.map(([x,y])=>[x-w/2+.5,y-h/2+.5]);
 if(W.length>=12){const H=homography(W,C);if(H)learn(H,long)}
 const f=ratio*long,P=C.map(([x,y])=>[x/f,y/f]);let best=null;const tryIt=p=>{const r=settle(p,W,P);if(r.t[2]>0&&isFinite(r.e)&&(!best||r.e<best.e*.98))best=r};
 if(last&&now-last.time<400)tryIt(last);
 const H=homography(W,P);if(H){const p=fromH(H);tryIt(p);
  // One marker alone can be read as tilting either way, so try the mirrored tilt too.
  if(W.length===4&&!(last&&now-last.time<400)){const d=p.t.map(v=>v/len(p.t)),n=[p.R[2],p.R[5],p.R[8]],k=n[0]*d[0]+n[1]*d[1]+n[2]*d[2],m=n.map((v,i)=>2*k*d[i]-v).map(v=>-v),ax=cross(n,m),l=len(ax);if(l>1e-6)tryIt({R:spin(p.R,ax.map(v=>v/l*Math.atan2(l,n[0]*m[0]+n[1]*m[1]+n[2]*m[2]))),t:p.t})}}
 if(!best||best.e*f>MAX_ERROR)return null;last={...best,time:now};return{q:quaternion(best.R),t:best.t,f,w,h,n:W.length/4,ratio}}
return{find,reset(){last=null}}})();
if(typeof importScripts==='function')onmessage=({data:d})=>{let pose=null;try{pose=T.find(new Uint8ClampedArray(d.buf),d.w,d.h,d.time)}catch(e){}postMessage({pose,time:d.time,buf:d.buf},[d.buf])};
else if(typeof module!=='undefined')module.exports=T;
