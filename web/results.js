/* Results tables. The same sums as Results.kt in the Android app: change both together. */
(()=>{'use strict';
const num=s=>{if(!s||s==='.'||!/^\d{0,5}(\.\d{0,6})?$/.test(s))return null;return parseFloat(s[0]==='.'?'0'+s:s)};
const clean=s=>{const t=s.replace(/,/g,'.').replace(/[^0-9.]/g,''),d=t.indexOf('.');return d<0?t.slice(0,5):t.slice(0,Math.min(d,5))+'.'+t.slice(d+1).replace(/\./g,'').slice(0,6)};
const fixed=(x,d)=>{const n=Math.floor(Math.abs(x)*Math.pow(10,d)+.5+1e-7),s=String(n).padStart(d+1,'0');return(x<0&&n>0?'−':'')+(d?s.slice(0,-d)+'.'+s.slice(-d):s)};
const size=x=>{let p=Math.floor(Math.log10(Math.abs(x))+1e-12);if(Math.floor(Math.abs(x)/Math.pow(10,p)*1000+.5+1e-7)>=10000)p++;return p};
const figures=x=>x===0?'0':fixed(x,Math.max(0,Math.min(9,3-size(x))));
const powers=x=>{if(x===0)return'0';const p=size(x);return fixed(x/Math.pow(10,p),3)+(p?' × 10'+[...String(p)].map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''):'')};
function outcome(g,typed){const S=g.sheet,n=k=>num(typed[k]),t=k=>(typed[k]||'').replace(/\.$/,''),alerts=[],work=[],see=(a,b)=>work.push([a,b]);let answer=null,two=true,average=null;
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
   if(found.length){answer=found.reduce((a,b)=>a+b,0)/found.length;if(found.length>1)see('Average molar mass',`(${found.map(figures).join(' + ')}) ÷ 2 = ${figures(answer)} g/mol`)}}}
 return{volumes:volumes.map(v=>v===null?'':fixed(v,2)),alerts,work,answer:answer===null?null:figures(answer)}}
function text(g,v){const S=g.sheet,o=outcome(g,v),R=S.runs,row=(name,k)=>name+'\t'+R.map((_,i)=>v[k+i]||'').join('\t')+'\n';let s=`${g.title}: my results\n${g.course}, ${g.place}\n\n`;for(const f of S.fields)s+=`${f.label} (${f.unit})\t${v[f.key]||''}\n`;
 if(R.length){s+=`\n\t${R.join('\t')}\n`;if(S.masses)s+=row('Mass of metal (g)','w');s+=row('Final reading (mL)','f')+row('Initial reading (mL)','i')+`Volume used (mL)\t${o.volumes.join('\t')}\n`;if(R[0]==='Gross'){const off=R.filter((_,i)=>i>0&&v['u'+i]==='0');s+='Gross run not used in the average'+(off.length?`. Run ${off.join(' and ')} left out`:'')+'\n'}}
 if(o.work.length)s+='\nWorking\n'+o.work.map(w=>`${w[0]}: ${w[1]}\n`).join('');if(o.answer!==null)s+=`\n${S.answer}: ${o.answer} ${S.unit}\n`;return s}
const R={clean,outcome,text};if(typeof window!=='undefined')window.Results=R;if(typeof module!=='undefined'&&module.exports)module.exports=R})();
