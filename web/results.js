/* Results tables. The same sums as Results.kt and Tables.kt in the Android app: change both together. */
(()=>{'use strict';
const num=s=>s&&/\d/.test(s)&&/^-?\d{0,5}(\.\d{0,6})?$/.test(s)?parseFloat(s):null;
const clean=(s,signed)=>(signed&&/^\s*[-−]/.test(s)?'-':'')+digits(s);const words=s=>s.replace(/[\t\r\n]+/g,' ').slice(0,300);
const digits=s=>{const t=s.replace(/,/g,'.').replace(/[^0-9.]/g,''),d=t.indexOf('.');return d<0?t.slice(0,5):t.slice(0,Math.min(d,5))+'.'+t.slice(d+1).replace(/\./g,'').slice(0,6)};
const fixed=(x,d)=>{const n=Math.floor(Math.abs(x)*Math.pow(10,d)+.5+1e-7),s=String(n).padStart(d+1,'0');return(x<0&&n>0?'−':'')+(d?s.slice(0,-d)+'.'+s.slice(-d):s)};
const size=(x,n=4)=>{let p=Math.floor(Math.log10(Math.abs(x))+1e-12);if(Math.floor(Math.abs(x)/Math.pow(10,p)*Math.pow(10,n-1)+.5+1e-7)>=Math.pow(10,n))p++;return p};
const figures=(x,n=4)=>x===0?'0':fixed(x,Math.max(0,Math.min(9,n-1-size(x,n))));
const powers=x=>{if(x===0)return'0';const p=size(x);return fixed(x/Math.pow(10,p),3)+(p?' × 10'+[...String(p)].map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''):'')};
/* Every guide that is not a titration. The same as Tables.kt. */
const up=s=>[...s].map(c=>c==='-'?'⁻':c==='.'?'·':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
const line=p=>{const x=p.reduce((a,q)=>a+q[0],0)/p.length,y=p.reduce((a,q)=>a+q[1],0)/p.length,s=p.reduce((a,q)=>a+(q[0]-x)*(q[0]-x),0);if(s<1e-9)return null;const m=p.reduce((a,q)=>a+(q[0]-x)*(q[1]-y),0)/s;return[m,y-m*x]};
function sums(g,typed){const S=g.sheet,items=S.grid?S.grid.items:[],alerts=[],work=[],cells={},abs=Math.abs;let answer=null;
 const n=k=>num(typed[k]),t=k=>(typed[k]||'').replace(/\.$/,'').replace('-','−'),dp=k=>(t(k).split('.')[1]||'').length,places=(...k)=>Math.max(...k.map(dp)),see=(a,b)=>work.push([a,b]),warn=s=>alerts.push(s);
 const above=(k,name)=>{const x=n(k);if(x===0)warn(name+' cannot be 0.');return x!==null&&x>0?x:null};
 const burette=()=>{const a=n('i'),b=n('f');if((a!==null&&dp('i')!==2)||(b!==null&&dp('f')!==2))warn('Write burette readings to 2 decimal places, such as 24.50.');if(a===null||b===null)return null;
  if(a>50||b>50)warn('A 50 mL burette cannot read more than 50.00 mL.');if(b<=a){warn('The final reading must be larger than the first reading.');return null}return b-a};
 switch(g.id){
  case'dk014-1':items.forEach((name,i)=>{const v=above('v'+i,name+': the volume'),a=n('a'+i),b=n('b'+i);if(a===null||b===null)return;if(b<=a)return warn(name+': the beaker with water must be heavier than the empty beaker.');
   const m=fixed(b-a,places('a'+i,'b'+i));cells['m'+i]=m;see(name+': mass of water',`${t('b'+i)} − ${t('a'+i)} = ${m} g`);if(v===null)return;const d=(b-a)/v;cells['d'+i]=figures(d);see(name+': density',`${m} ÷ ${t('v'+i)} = ${figures(d)} g/mL`);
   if(d<.9||d>1.1)warn(name+': water is close to 1 g/mL. Check the masses and the volume.')});break;
  case'sk015-1':{const a=n('a'),b=n('b');if(a===null||b===null)break;const zinc=b-a;if(zinc<=0){warn('The crucible with zinc must be heavier than the empty crucible.');break}
   if(zinc<.1||zinc>.5)warn('The manual asks for about 0.25 g of zinc. Check your masses.');const z=fixed(zinc,places('a','b'));see('Mass of zinc',`${t('b')} − ${t('a')} = ${z} g`);
   const done=items.map((_,i)=>'c'+i).filter(k=>n(k)!==null);if(done.length===1)warn('Heat, cool and weigh again. You need two masses within 0.02 g.');
   if(done.length>1){const[p,q]=done.slice(-2),gap=abs(n(q)-n(p));if(gap>.02+1e-6)warn(`Your last two masses differ by ${fixed(gap,places(p,q))} g. Heat, cool and weigh again until they are within 0.02 g.`)}
   if(!done.length)break;const low=done.reduce((p,q)=>n(q)<n(p)?q:p),all=n(low)-a,chlorine=n(low)-b;if(chlorine<=0){warn('Zinc chloride must be heavier than the zinc you started with. Check your masses.');break}
   const zn=zinc/65.4,cl=chlorine/35.5,ratio=cl/zn,compound=fixed(all,places('a',low)),c=fixed(chlorine,places('a','b',low));see('Mass of zinc chloride, smallest mass',`${t(low)} − ${t('a')} = ${compound} g`);see('Mass of chlorine',`${compound} − ${z} = ${c} g`);
   see('Moles of Zn',`${z} ÷ 65.4 = ${powers(zn)} mol`);see('Moles of Cl',`${c} ÷ 35.5 = ${powers(cl)} mol`);see('Moles of Cl for 1 mole of Zn',`${powers(cl)} ÷ (${powers(zn)}) = ${fixed(ratio,2)}`);
   const whole=Math.floor(ratio+.5);if(whole>=1&&abs(ratio-whole)<=.2)see('Simplest formula',`1 : ${whole}, so ZnCl${whole===1?'':'₀₁₂₃₄₅₆₇₈₉'[whole%10]}`);else warn('The ratio is not close to a whole number. Water may be left in the solid, or some of it was lost.');answer=`1 : ${fixed(ratio,2)}`;break}
  case'sk015-4a':{const pts=[];items.forEach((name,i)=>{const T=n('t'+i);if(T===null)return;const h=above('h'+i,name+': the height');if(h!==null)pts.push([T,h])});if(items.some((_,i)=>(n('t'+i)||0)<-273.15))warn('No temperature can be below −273.15 °C.');
   const best=pts.length>1?line(pts):null;if(pts.length===2)warn('Use at least 3 temperatures for a straight line you can trust.');if(!best)break;const[m,b]=best;if(m<=0){warn('The air should get taller when it is hotter. Check your heights and temperatures.');break}
   see('Best straight line',`height = ${figures(m)} × T ${b<0?'−':'+'} ${figures(abs(b))}`);answer=fixed(-b/m,0);see('T when the height is 0',`${b<0?'':'−'}${figures(abs(b))} ÷ ${figures(m)} = ${answer} °C`);see('Accepted value','−273.15 °C');break}
  case'sk015-4b':{const a=n('a'),b=n('b'),T=n('t'),p=above('p','The pressure'),v=above('v','The volume');if(a!==null&&b!==null&&b<=a)warn('The flask with condensed liquid must be heavier than the empty flask.');if(T!==null&&T>105)warn('Water cannot get this hot. Check the temperature.');
   if(p!==null&&(p<600||p>850))warn('Air pressure is close to 760 mmHg. Check the reading and its unit.');if(v!==null&&v<100)warn('A 100 mL flask holds more than 100 mL when it is filled to the brim. Measure all of the water.');if(a===null||b===null||b<=a)break;
   const m=fixed(b-a,places('a','b'));see('Mass of gas',`${t('b')} − ${t('a')} = ${m} g`);if(T===null||p===null||v===null)break;const k=T+273.15,moles=p/760*(v/1000)/(.08206*k);see('Temperature',`${t('t')} + 273.15 = ${fixed(k,2)} K`);see('Pressure',`${t('p')} ÷ 760 = ${figures(p/760)} atm`);see('Volume',`${t('v')} ÷ 1000 = ${figures(v/1000)} L`);
   see('Moles of gas, PV ÷ RT',`${figures(p/760)} × ${figures(v/1000)} ÷ (0.08206 × ${fixed(k,2)}) = ${powers(moles)} mol`);answer=figures((b-a)/moles);see(S.answer,`${m} ÷ (${powers(moles)}) = ${answer} g/mol`);break}
  case'sk015-5c':{const v=burette();if(v===null)break;const all=5+v,acid=30/all,salt=2.5/all;see('Volume of water',`${t('f')} − ${t('i')} = ${fixed(v,2)} mL`);see('Total volume',`5.00 + ${fixed(v,2)} = ${fixed(all,2)} mL`);see('Concentration of HCl',`6.0 × 5.00 ÷ ${fixed(all,2)} = ${figures(acid)} M`);
   see('Concentration of SbCl₃',`0.50 × 5.00 ÷ ${fixed(all,2)} = ${figures(salt)} M`);see('Why these values','Only a trace of solid has formed, so hardly any SbCl₃ is used up');answer=figures(acid*acid/salt);see('Kc = [HCl]² ÷ [SbCl₃]',`${figures(acid)}² ÷ ${figures(salt)} = ${answer} M`);break}
  case'sk015-6a':items.forEach((name,i)=>{if((n('p'+i)||0)>14||(n('m'+i)||0)>14)warn(name+': pH goes from 0 to 14. Check your reading.');const p=i<4?n('m'+i):null;if(p===null||p>14)return;const h=Math.pow(10,-p);see(name+', [H⁺]',`10${up('-'+t('m'+i))} = ${powers(h)} M`);
   if(i>1){const c=i===2?.1:1;if(h<c)see(name+', how much is ionised',`${powers(h)} ÷ ${i===2?'0.1':'1.0'} × 100 = ${figures(h/c*100)} %`);else warn(name+': this pH is too low for a weak acid. Rinse the electrode and measure again.')}});break;
  case'sk015-6b':items.forEach((name,i)=>{const f=[n('p'+i),n('u'+i)].filter(x=>x!==null);if(f.some(x=>x>14))return warn(name+': pH goes from 0 to 14. Check your reading.');if(!f.length)return;if(f.length===2&&abs(f[0]-f[1])>1+1e-6)warn(name+': your two readings do not agree. Test it again.');
   const p=f.reduce((a,b)=>a+b,0)/f.length;cells['k'+i]=p<6.5?'Acidic':p>7.5?'Basic':'Neutral'});break;
  case'sk015-6c':{const v=burette();if(v!==null)see('Volume of NaOH',`${t('f')} − ${t('i')} = ${fixed(v,2)} mL`);const p=n('p');if(p===null)break;if(p<3.5||p>6)warn('The pH should be close to 4.7. Check that you mixed all of X with Y, and rinse the electrode.');
   if(p<=14){const h=Math.pow(10,-p);see('[H⁺]',`10${up('-'+t('p'))} = ${powers(h)} M`);see('Ka = [H⁺][CH₃COO⁻] ÷ [CH₃COOH]','The acid and its salt are equal, so Ka = [H⁺]');answer=powers(h)}break}
  case'sk025-1a':{const pts=[];let last=-1;items.forEach((name,i)=>{const c=(5-i)*.04;cells['c'+i]=fixed(c,2);const T=above('t'+i,name+': the time');if(T===null)return;cells['r'+i]=figures(1/T);see(`1 ÷ time for ${name}`,`1 ÷ ${t('t'+i)} = ${powers(1/T)} s⁻¹`);pts.push([c,1/T]);
    if(last>=0&&T<=n('t'+last))warn(`${name} should take longer than ${items[last]}, because it has less Na₂S₂O₃. Check your times.`);last=i});
   const best=pts.length>2?line(pts):null;if(best){see('Best straight line',`1 ÷ time = ${figures(best[0])} × concentration ${best[1]<0?'−':'+'} ${powers(abs(best[1]))}`);if(best[0]>0)answer=figures(best[0])}break}
  case'sk025-1b':for(const[k,r,set]of[['a','p','Without MnSO₄'],['b','q','With MnSO₄']]){let last=-1;items.forEach((name,i)=>{const T=above(k+i,name+': the time');if(T===null)return;cells[r+i]=figures(1/T,3);if(last>=0&&T>=n(k+last))warn(`${set}, ${name} should be faster than ${items[last]}. Check your times.`);last=i})}
   items.forEach((name,i)=>{const a=n('a'+i),b=n('b'+i);if(!a||!b)return;if(b>=a)warn(name+': the tube with MnSO₄ should be faster. Check that you did not swap the tubes.');else see(name+': with the catalyst',`${t('a'+i)} ÷ ${t('b'+i)} = ${fixed(a/b,1)} times faster`)});break;
  case'sk025-2a':{const m=above('m','The mass of water'),x=n('x'),y=n('y'),z=n('z');if(y!==null&&z!==null&&z>=y)warn('T3 must be lower than T2, because the water gives heat to the cup.');if(x!==null&&z!==null&&z<=x)warn('T3 must be higher than T1, because the cup warms up.');
   if(m!==null&&x!==null&&y!==null&&z!==null&&z<y&&z>x){const heat=m*4.18*(y-z);see('Heat lost by the water',`${t('m')} × 4.18 × (${t('y')} − ${t('z')}) = ${figures(heat)} J`);answer=figures(heat/(z-x));see(S.answer,`${figures(heat)} ÷ (${t('z')} − ${t('x')}) = ${answer} J/°C`)}break}
  case'sk025-2b':{const c=above('c','The heat capacity'),a=n('a'),b=n('b'),h=n('h');if(a===null||b===null)break;const start=(a+b)/2;see('Average temperature at the start',`(${t('a')} + ${t('b')}) ÷ 2 = ${fixed(start,2)} °C`);if(h===null)break;if(h<=start){warn('The highest temperature must be above the starting temperature.');break}
   const rise=h-start,water=50*4.18*rise;see('Temperature rise',`${t('h')} − ${fixed(start,2)} = ${fixed(rise,2)} °C`);see('Heat taken in by the solution, 50 g',`50 × 4.18 × ${fixed(rise,2)} = ${figures(water)} J`);if(c===null)break;const cup=c*rise;see('Heat taken in by the calorimeter',`${t('c')} × ${fixed(rise,2)} = ${figures(cup)} J`);
   see('Heat given out',`${figures(water)} + ${figures(cup)} = ${figures(water+cup)} J`);see('Moles of water made','1.0 × 25.00 ÷ 1000 = 0.02500 mol');const each=(water+cup)/25;answer='−'+figures(each);see(S.answer,`−${figures(water+cup)} ÷ 0.02500 ÷ 1000 = ${answer} kJ/mol`);
   if(each<40||each>70)warn('The accepted value is about −57 kJ/mol. Check your temperatures and the heat capacity.');break}
  case'sk025-3a':{const sy=['Zn','Mg','Al','Fe'],found=[];items.forEach((name,i)=>{const e=n('e'+i);if(e===null)return;if(e>3)warn(name+': this is more than 3 V. Type the reading in volts, not mV.');let cell=e,shown=t('e'+i);
    if(i===2){cell+=.0592/6;shown=fixed(cell,2);see(name+': E° cell, 2Al + 3Cu²⁺',`${t('e2')} + (0.0592 ÷ 6) × log(0.1² ÷ 0.1³) = ${shown} V`)}cells['s'+i]=fixed(.34-cell,2);see(`${name}: E° of ${sy[i]}`,`0.34 − ${shown} = ${fixed(.34-cell,2)} V`);found.push([sy[i],cell])});
   if(['e0','e1','e3'].some(k=>n(k)!==null))see('Nernst equation for Zn, Mg and Fe','Both solutions are 0.1 M, so log 1 = 0 and E° cell = E cell');if(found.length===4)answer=[['Cu',0],...found].sort((a,b)=>a[1]-b[1]).map(x=>x[0]).join(', ');break}
  case'sk025-3b':{const a=n('a'),b=n('b'),I=above('i','The current'),T=above('t','The time');if(a!==null&&b!==null&&b<=a)warn('The copper strip must be heavier after the electrolysis. Check that it was connected to the negative side.');if(I!==null&&I>5)warn('Type the current in A. 500 mA is 0.5 A.');if(T!==null&&T<120)warn('Type the time in seconds. 15 minutes is 900 s.');
   const Q=I!==null&&T!==null?I*T:null;if(Q!==null)see('Charge',`${t('i')} × ${t('t')} = ${figures(Q)} C`);if(a===null||b===null||b<=a)break;const m=fixed(b-a,places('a','b')),moles=(b-a)/63.5;see('Mass of copper made',`${t('b')} − ${t('a')} = ${m} g`);see('Moles of copper',`${m} ÷ 63.5 = ${powers(moles)} mol`);see('Moles of electrons',`2 × ${powers(moles)} = ${powers(moles*2)} mol`);
   if(Q!==null){const f=Q/(moles*2);answer=powers(f);see(S.answer,`${figures(Q)} ÷ (${powers(moles*2)}) = ${answer} C/mol`);see('Difference from 96 500 C/mol',`${fixed(abs(f-96500)/965,1)} % too ${f<96500?'small':'big'}`)}}}
 return{volumes:[],alerts,work,answer,cells}}
function tableText(g,v){const S=g.sheet,o=sums(g,v),G=S.grid;let s=`${g.title}: my results\n${g.course}, ${g.place}\n\n`;for(const f of S.fields)s+=`${f.label} (${f.unit})\t${v[f.key]||''}\n`;
 if(G){const cell=(q,i)=>(q.out?o.cells:v)[q.key+i]||'';s+=(S.fields.length?'\n':'')+G.title+'\n';if(G.across){s+='\t'+G.items.join('\t')+'\n';for(const q of G.lines)s+=q.label+'\t'+G.items.map((_,i)=>cell(q,i)).join('\t')+'\n'}
  else{s+='\t'+G.lines.map(q=>q.label).join('\t')+'\n';G.items.forEach((name,i)=>s+=name+'\t'+G.lines.map(q=>cell(q,i)).join('\t')+'\n')}}
 if(S.look.length){if(S.fields.length||G)s+='\n';s+='What I looked at\tWhat I saw\n';for(const i of S.look)s+=g.expect.t[i][0]+'\t'+(v['o'+i]||'')+'\n'}
 if(o.work.length)s+='\nWorking\n'+o.work.map(w=>`${w[0]}: ${w[1]}\n`).join('');if(o.answer!==null)s+=`\n${S.answer}: ${o.answer} ${S.unit}`.trimEnd()+'\n';if(v.end)s+=`\nMy conclusion\n${v.end}\n`;return s}
function outcome(g,typed){if(g.sheet.grid||g.sheet.look)return sums(g,typed);const S=g.sheet,n=k=>num(typed[k]),t=k=>(typed[k]||'').replace(/\.$/,''),alerts=[],work=[],see=(a,b)=>work.push([a,b]);let answer=null,two=true,average=null;
 const volumes=S.runs.map((name,r)=>{const run=name.length===1?'Run '+name:name;for(const k of['i'+r,'f'+r])if(n(k)!==null&&(t(k).split('.')[1]||'').length!==2)two=false;const a=n('i'+r),b=n('f'+r);if(a===null||b===null)return null;
  if(a>50||b>50)alerts.push(`${run}: a 50 mL burette cannot read more than 50.00 mL.`);if(b<=a){alerts.push(`${run}: the final reading must be larger than the first reading.`);return null}return b-a});
 if(!two)alerts.push('Write burette readings to 2 decimal places, such as 24.50.');
 const c=n('c'),m=n('m');if([c,m,n('n')].some(x=>x===0))alerts.push('A mass or a concentration cannot be 0.');
 if(S.runs[0]==='Gross'){const used=volumes.filter((v,i)=>i>0&&v!==null&&typed['u'+i]!=='0');if(used.length){const spread=Math.max(...used)-Math.min(...used);
  if(used.length===1)alerts.push('Use at least 2 close runs for your average.');
  if(spread>.1+1e-6)alerts.push(`Your runs differ by ${fixed(spread,2)} mL. Good repeats are within 0.10 mL. Repeat the titration, or ask your lecturer which run to leave out.`);
  average=used.reduce((a,b)=>a+b,0)/used.length;see('Average volume',(used.length>1?`(${used.map(v=>fixed(v,2)).join(' + ')}) ÷ ${used.length}`:fixed(used[0],2))+` = ${fixed(average,2)} mL`)}}
 const range=(lo,hi,text)=>{if(m!==null&&m>0&&(m<lo||m>hi))alerts.push(`The manual asks for ${text} g. Check your mass.`)};
 const standard=(mr,solid)=>{if(!m)return;const x=m/parseFloat(mr);answer=x/.25;see('Moles of '+solid,`${t('m')} ÷ ${mr} = ${powers(x)} mol`);see(S.answer,`${powers(x)} ÷ 0.250 L = ${figures(answer)} M`)};
 const titrate=(known,unknown,ratio,flask)=>{const v=average;if(v===null||!c)return;const a=c*(flask?25:v)/1000,b=a*ratio;answer=b/((flask?v:25)/1000);see('Moles of '+known,`${t('c')} × ${flask?'25.00':fixed(v,2)} ÷ 1000 = ${powers(a)} mol`);
  see('Moles of '+unknown,ratio===1?`1 to 1, so ${powers(b)} mol`:`${ratio} × ${powers(a)} = ${powers(b)} mol`);see(S.answer,`${powers(b)} ÷ (${flask?fixed(v,2):'25.00'} ÷ 1000) = ${figures(answer)} M`)};
 switch(g.id){
  case'dk014-2a':range(1.3,1.35,'1.3000 to 1.3500');standard('106.0','Na₂CO₃');break;
  case'sk015-2a':range(2.8,3.2,'about 3.00');standard('126.07','H₂C₂O₄·2H₂O');break;
  case'dk014-2b':titrate('Na₂CO₃ in 25 mL','HCl',2,true);break;
  case'sk015-2b':titrate('oxalic acid in 25 mL','NaOH',2,true);break;
  case'sk015-2c':case'sk015-3a':titrate('NaOH','HCl in 25 mL',1,false);break;
  case'dk014-3':{range(1.45,1.5,'1.4500 to 1.5000');const v=average;if(v!==null&&c){const a=c*v/1000;see('Moles of HCl',`${t('c')} × ${fixed(v,2)} ÷ 1000 = ${powers(a)} mol`);see('Moles of NaHCO₃ in 25 mL',`1 to 1, so ${powers(a)} mol`);see('Moles of NaHCO₃ in 250 mL',`10 × ${powers(a)} = ${powers(a*10)} mol`);
   const mass=a*10*84.01;see('Mass of NaHCO₃',`${powers(a*10)} × 84.01 = ${figures(mass)} g`);if(m){answer=mass/m*100;see('Percentage of NaHCO₃',`${figures(mass)} ÷ ${t('m')} × 100 = ${figures(answer)} %`);if(answer>100)alerts.push('More than 100% is not possible. Check your readings, the mass and the concentration.')}}break}
  case'sk015-3b':{const base=n('n'),found=[];if(c&&base)volumes.forEach((v,r)=>{if(v===null)return;const name=S.runs[r],start=c*25/1000,left=base*v/1000;if(left>=start){alerts.push(`${name}: more acid is left than you started with. Check your readings and concentrations.`);return}
   see(name+': HCl at the start',`${t('c')} × 25.00 ÷ 1000 = ${powers(start)} mol`);see(name+': HCl left',`${t('n')} × ${fixed(v,2)} ÷ 1000 = ${powers(left)} mol`);see(name+': HCl used by M',`${powers(start)} − ${powers(left)} = ${powers(start-left)} mol`);see(name+': moles of M',`${powers(start-left)} ÷ 2 = ${powers((start-left)/2)} mol`);
   const mass=n('w'+r);if(mass){const x=mass/((start-left)/2);found.push(x);see(name+': molar mass',`${t('w'+r)} ÷ (${powers((start-left)/2)}) = ${figures(x)} g/mol`)}});
   if(found.length){answer=found.reduce((a,b)=>a+b,0)/found.length;if(found.length>1)see('Average molar mass',`(${found.map(x=>figures(x)).join(' + ')}) ÷ 2 = ${figures(answer)} g/mol`)}}}
 return{volumes:volumes.map(v=>v===null?'':fixed(v,2)),alerts,work,answer:answer===null?null:figures(answer)}}
function text(g,v){if(g.sheet.grid||g.sheet.look)return tableText(g,v);const S=g.sheet,o=outcome(g,v),R=S.runs,row=(name,k)=>name+'\t'+R.map((_,i)=>v[k+i]||'').join('\t')+'\n';let s=`${g.title}: my results\n${g.course}, ${g.place}\n\n`;for(const f of S.fields)s+=`${f.label} (${f.unit})\t${v[f.key]||''}\n`;
 if(R.length){s+=`\n\t${R.join('\t')}\n`;if(S.masses)s+=row('Mass of metal (g)','w');s+=row('Final reading (mL)','f')+row('Initial reading (mL)','i')+`Volume used (mL)\t${o.volumes.join('\t')}\n`;if(R[0]==='Gross'){const off=R.filter((_,i)=>i>0&&v['u'+i]==='0');s+='Gross run not used in the average'+(off.length?`. Run ${off.join(' and ')} left out`:'')+'\n'}}
 if(o.work.length)s+='\nWorking\n'+o.work.map(w=>`${w[0]}: ${w[1]}\n`).join('');if(o.answer!==null)s+=`\n${S.answer}: ${o.answer} ${S.unit}\n`;return s}
const R={clean,words,outcome,text};if(typeof window!=='undefined')window.Results=R;if(typeof module!=='undefined'&&module.exports)module.exports=R})();
