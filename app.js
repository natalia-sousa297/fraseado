{
const $=i=>document.getElementById(i),R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)],mod=(a,b)=>((a%b)+b)%b;
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);

/* ---------- Teoria ---------- */
const SC={ // iv: semitons; dg: grau (para escrever o nome certo da nota)
 pmin:{n:'Pentatônica menor',m:1,iv:[0,3,5,7,10],dg:[1,3,4,5,7]},
 pmaj:{n:'Pentatônica maior',m:0,iv:[0,2,4,7,9],dg:[1,2,3,5,6]},
 blues:{n:'Escala blues',m:1,iv:[0,3,5,6,7,10],dg:[1,3,4,5,5,7]},
 min:{n:'Escala menor natural',m:1,iv:[0,2,3,5,7,8,10],dg:[1,2,3,4,5,6,7]},
 maj:{n:'Escala maior',m:0,iv:[0,2,4,5,7,9,11],dg:[1,2,3,4,5,6,7]},
 harm:{n:'Menor harmônica',m:1,iv:[0,2,3,5,7,8,11],dg:[1,2,3,4,5,6,7]},
 dor:{n:'Modo dórico',m:1,iv:[0,2,3,5,7,9,10],dg:[1,2,3,4,5,6,7]},
 mix:{n:'Modo mixolídio',m:0,iv:[0,2,4,5,7,9,10],dg:[1,2,3,4,5,6,7]}};
const KM=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'],KJ=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const DEG=['1','b2','2','b3','3','4','b5','5','b6','6','b7','7'],LT='CDEFGAB',LP=[0,2,4,5,7,9,11];
// Instrumentos e afinações (notas MIDI, da corda mais grave à mais aguda)
const BT=[28,33,38,43],INS={b4:{n:'Baixo de 4 cordas',t:BT},b5:{n:'Baixo de 5 cordas',t:[23,28,33,38,43]},g:{n:'Violão ou guitarra',t:[40,45,50,55,59,64]}};
const TNS={std:'Padrão',eb:'Meio tom abaixo',d:'Um tom abaixo',drop:'Drop D',dadgad:'DADGAD (só violão)'};
function tunOf(ins=st.ins,tn=st.tn){const t=INS[ins].t;if(tn==='eb')return t.map(x=>x-1);if(tn==='d')return t.map(x=>x-2);if(tn==='drop'&&ins!=='b5')return[t[0]-2,...t.slice(1)];if(tn==='dadgad'&&ins==='g')return[38,45,50,55,57,62];return t}
const tunP=p=>p.tun||BT,strN=m=>pretty(KJ[m%12]);
const LV=['Iniciante','Intermediário','Avançado'];
const pretty=s=>s.replace(/#/g,'♯').replace(/b/g,'♭');
const rootName=(sc,r)=>(SC[sc].m?KM:KJ)[r];
const keyName=(sc,r)=>pretty(rootName(sc,r))+(SC[sc].m?'m':'');
function spell(rn,r,iv,dg){const L=LT.indexOf(rn[0]),o={};iv.forEach((v,i)=>{const l=(L+dg[i]-1)%7,pc=(r+v)%12;let d=mod(pc-LP[l]+6,12)-6;o[pc]=LT[l]+(d>0?'♯'.repeat(d):'♭'.repeat(-d))});return o}
const names=(sc,r)=>spell(rootName(sc,r),r,SC[sc].iv,SC[sc].dg);
const midi=(n,tun=BT)=>tun[n.s]+n.f;
// Uma janela de 5 casas contém todas as notas; em cordas próximas, repete-se só a mais cômoda
function poolBy(ok,st,tun){const o=new Map();for(let s=0;s<tun.length;s++)for(let f=st;f<st+5;f++){const d=ok((tun[s]+f)%12);if(d>=0)o.set(tun[s]+f,{s,f,deg:d})}return[...o].sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
const pool=(sc,r,st,tun=BT)=>poolBy(pc=>SC[sc].iv.indexOf(mod(pc-r,12)),st,tun);

// Compassos: bl = semicolcheias por compasso, bt = por tempo (em 6/8 o tempo é a semínima pontuada)
const MT={4:{n:'4/4',bl:16,bt:4},3:{n:'3/4',bl:12,bt:4},6:{n:'6/8',bl:12,bt:6}},mt=p=>MT[p?.mt]||MT[4];

/* ---------- Gerador ---------- */
const CELLS=[ // blocos de meio compasso (8 semicolcheias); negativo = pausa
 [[4,4],[4,2,2],[2,2,4],[2,2,2,2],[6,2],[8],[4,-4]],
 [[2,2,2,2],[2,4,2],[4,2,2],[6,2],[-2,2,2,2],[2,2,-2,2],[2,2,4],[2,-2,2,2]],
 [[1,1,2,1,1,2],[2,1,1,2,2],[1,1,1,1,2,2],[3,1,2,1,1],[-1,1,2,1,1,2],[2,1,1,1,1,1,1],[1,1,2,-2,2],[1,2,1,2,2],[3,1,4],[1,1,1,1,4]]];
const C3=[[[4],[4],[2,2]],[[2,2],[4],[-2,2],[2,2]],[[1,1,2],[2,1,1],[1,1,1,1],[3,1],[2,2],[-1,1,2]]],C6=[[[6],[2,2,2],[4,2]],[[2,2,2],[4,2],[-2,2,2],[2,4]],[[2,1,1,2],[1,1,1,1,1,1],[1,1,2,2],[3,1,2],[-1,1,2,2]]];
// Compassos de três: três tempos (3/4) ou dois tempos de três colcheias (6/8)
function rhythm3(l,bars,m){const t3=m==='3',S=t3?C3[l]:C6[l],n=t3?3:2,on=()=>{let c;do c=pick(S);while(c[0]<0);return c},bar=()=>[on(),...Array.from({length:n-1},()=>pick(S))],A=bar(),o=[];
 for(let b=0;b<bars;b++){let c=b&&Math.random()<.4?bar():[...A];if(b===bars-1)c[n-1]=t3?[4]:[6];let t=b*12;for(const d of c.flat()){if(d>0)o.push({t,d});t+=Math.abs(d)}}
 return o}
function rhythm(l,bars,m){
 if(MT[m]?.bl===12)return rhythm3(l,bars,m);
 const half=()=>pick(CELLS[l]),first=()=>{let c;do c=half();while(c[0]<0);return c};
 const A=[first(),half()],o=[];
 for(let b=0;b<bars;b++){
  let c=b===0?A:b%2?[Math.random()<.6?A[0]:first(),half()]:(Math.random()<.7?A:[first(),half()]);
  if(b===bars-1)c=[c[0],pick(l===2?[[1,1,2,4],[2,2,4],[2,1,1,4]]:l===1?[[2,2,4],[4,4],[2,-2,4]]:[[4,4],[8],[2,2,4]])];
  let t=b*16;for(const d of c.flat()){if(d>0)o.push({t,d});t+=Math.abs(d)}}
 return o}
function autoStart(sc,r,tun=BT){const off=SC[sc].m?0:1,b=tun.length===5?1:0,c=[mod(r-tun[b],12)-off,mod(r-tun[b+1],12)-off].filter(x=>x>=0&&x<=9);return c.length?pick(c):mod(r-tun[b],12)}
function generate(g,rh){
 const tun=g.tun||BT,st=g.start<0?autoStart(g.scale,g.root,tun):g.start,p=pool(g.scale,g.root,st,tun),L=g.level,iv=SC[g.scale].iv;
 const roots=p.map((n,i)=>n.deg?-1:i).filter(i=>i>=0),chord=n=>[0,3,4,7].includes(iv[n.deg]);
 rh=rh||rhythm(L,g.bars,g.mt);const sb=mt(g).bl===16?8:mt(g).bt;
 let i=roots[0],dir=1;const seq=[],n=rh.length;
 rh.forEach((x,k)=>{
  if(k===0){if(Math.random()<.15)i=roots.at(-1)}
  else if(k===n-1)i=roots.reduce((a,b)=>Math.abs(b-i)<Math.abs(a-i)?b:a);
  else{
   const q=Math.random();if(Math.random()<.28)dir=-dir;
   let s=q<.12?0:q<.68?1:q<.9?2:3;if(L===0&&s===3)s=1;
   if(i+dir*s<0||i+dir*s>=p.length)dir=-dir;
   i=Math.max(0,Math.min(p.length-1,i+dir*s));
   if(x.t%sb===0&&!chord(p[i])&&Math.random()<.75){const c=[i+dir,i-dir].find(j=>p[j]&&chord(p[j]));if(c!=null)i=c}
  }
  seq.push({t:x.t,d:x.d,s:p[i].s,f:p[i].f,a:''})});
 artic(seq,()=>p,L);
 return{scale:g.scale,root:g.root,level:L,bars:g.bars,notes:seq,...(g.tun?{tun}:{}),...(mt(g)!==MT[4]?{mt:g.mt}:{})}}
/* Ligados, slides, fantasmas e trinados. pf(nota) devolve as notas permitidas ali */
function artic(seq,pf,L){const n=seq.length;
 const ph=[0,.32,.45][L],gx=[0,.09,.14][L];
 for(let k=1;k<n;k++){const a=seq[k-1],b=seq[k],near=a.t+a.d===b.t;
  if(k<n-1&&b.d<=2&&b.t%4&&Math.random()<gx){b.a='x';continue}
  if(near&&a.a!=='x'&&!(a.a&&seq[k-2]?.a)&&a.s===b.s&&a.f!==b.f){const q=Math.random();if(q<ph)b.a='h';else if(L&&q<ph+.1&&b.f)b.a='s'}
 }
 if(L===2)for(const b of seq)if(!b.a&&b.d>=4&&Math.random()<.18){const u=pf(b).find(z=>z.s===b.s&&z.f>b.f&&z.f<=b.f+2);if(u){b.a='t';b.u=u.f}}}

/* Biblioteca: converte a notação de frases.js em casas e cordas */
function parse(sc,[level,root,bpm,txt,tip],tun=BT){
 const bars=txt.split('|').length,ev=[];let t=0;
 txt.split(/[ |]+/).forEach(k=>{const[,a,b,d]=k.match(/^(-?\d+|x|r)([hst]?)\.(\d+)$/);ev.push({a,b,t,d:+d});t+=+d});
 if(t!==bars*16)throw Error('Compasso incompleto: '+txt);
 const iv=SC[sc].iv,N=iv.length,E=root<4?root+12:root,gt=tun.length===6;let best=null;
 for(let st=0;st<=12;st++)for(const base of gt?[E+36,E+48]:[E+24,E+36]){
  const P=pool(sc,root,st,tun),o=[];let ok=1,lost=0,pv=null;
  for(const e of ev){if(e.a==='r')continue;
   if(e.a==='x'){const q=pv||P[0];o.push({t:e.t,d:e.d,s:q.s,f:q.f,a:'x'});continue}
   const i=+e.a,m=base+12*Math.floor(i/N)+iv[mod(i,N)],q=P.find(z=>midi(z,tun)===m);if(!q){ok=0;break}
   const n={t:e.t,d:e.d,s:q.s,f:q.f,a:e.b},l=o.at(-1);
   if((e.b==='h'||e.b==='s')&&!(l&&l.a!=='x'&&l.s===n.s&&l.f!==n.f)){n.a='';lost++}
   if(e.b==='t'){const u=P.find(z=>z.s===n.s&&z.f>n.f&&z.f<=n.f+2);if(u)n.u=u.f;else{n.a='';lost++}}
   o.push(n);pv=q}
  const cost=lost*10+(gt?Math.abs(st-5):st+(base>E+24?3:0));if(ok&&(!best||cost<best.cost))best={cost,o}}
 if(!best)throw Error('Fora do alcance: '+txt);
 return{scale:sc,root,level,bars,bpm,tip,notes:best.o,...(gt?{tun}:{})}}
function transpose(p,r){
 const fs=p.notes.flatMap(n=>n.a==='x'?[]:[n.f,n.u||n.f]),lo=Math.min(...fs),hi=Math.max(...fs),d=mod(r-p.root,12);
 const c=[d,d-12].filter(x=>lo+x>=0&&hi+x<=19).sort((a,b)=>Math.abs(a)-Math.abs(b));const x=c.length?c[0]:d;
 return{...p,root:r,notes:p.notes.map(n=>({...n,f:Math.max(0,n.f+x),...(n.u?{u:n.u+x}:{})}))}}

/* ---------- Estado salvo ---------- */
const KEY='fraseado1',st={theme:'',g:{scale:'pmin',root:4,level:1,bars:2,start:-1,mt:'4'},keep:false,bpm:{g:90,l:80},ph:null,col:0,fr:0,click:true,loop:true,count:false,bass:true,train:0,m:{scale:'min',root:9,deg:false},saved:[],ins:'b4',tn:'std',left:false,songs:[],song:null,log:{},best:{},ear:{},tr:null,rit:'pop',lib:'b',snd:'real',sets:[],tri:{b:0,g:0},find:null,vl:{root:5,q:'',view:'formas',f:'sp',lab:'d',el:false,seq:'G D Em C',reg:5,sp:true},chords:[]};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
if(!INS[st.ins])st.ins='b4';if(!TNS[st.tn])st.tn='std';
if(!MT[st.g.mt])st.g.mt='4';for(const k of['a','s','t','x'])st.bpm[k]??=80;
// Diário de estudo: segundos praticados por dia
const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function practiced(s){if(s>=2){const k=day();st.log[k]=Math.round((st.log[k]||0)+Math.min(s,3600));save()}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const hist=[];
let tt;function toast(m,act,fn){const t=$('toast');t.textContent=m;if(act){const b=document.createElement('button');b.textContent=act;b.onclick=()=>{t.hidden=true;fn()};t.append(b)}t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,act?6000:2500)}
async function copy(s,m){try{await navigator.clipboard.writeText(s);toast(m)}catch{toast('O navegador não permitiu copiar.')}}

/* ---------- Áudio ---------- */
// Amostras gravadas: [nota, desvio em centésimos]. Enquanto não carregam, toca a corda sintetizada
const SND={b:[[25,6],[28,6],[31,-6],[34,-2],[37,-1],[40,-1],[43,-1],[46,-1],[49,0],[52,-2],[55,0]],a:[[38,-3],[40,-2],[43,-5],[46,-2],[49,-2],[52,-2],[55,-3],[58,-2],[61,-1],[64,1],[67,0],[70,2],[73,0]],e:[[37,0],[40,0],[42,0],[45,0],[48,0],[51,0],[54,-1],[57,0],[60,-3],[63,0],[66,0],[69,0],[72,-1],[75,6]]},real={};let sndP=null;
function loadSnd(){if(sndP||st.snd!=='real')return sndP;
 return sndP=Promise.all(Object.entries(SND).flatMap(([k,l])=>l.map(async([m,c])=>{try{const r=await fetch(`sons/${k}${m}.mp3`);if(!r.ok)return;const b=await ac.decodeAudioData(await r.arrayBuffer()),y=b.getChannelData(0);
  let pk=0;for(const v of y)pk=Math.max(pk,Math.abs(v));let o=0;while(o<y.length&&Math.abs(y[o])<pk*.05)o++;let e=0;const a=o,n=Math.min(y.length-a,b.sampleRate*.5|0);for(let i=0;i<n;i++)e+=y[a+i]**2;
  (real[k]??=[]).push({m:m+c/100,b,o:Math.max(0,o/b.sampleRate-.002),g:Math.min(1.6,.27/Math.sqrt(e/n))})}catch{}})))}
// som de uma nota: ins = b (baixo), a (violão), e (guitarra)
function src(m,ins='b'){const l=st.snd==='real'&&real[ins];if(l&&l.length>8){const x=l.reduce((a,b)=>Math.abs(b.m-m)<Math.abs(a.m-m)?b:a);return{b:x.b,r:2**((m-x.m)/12),o:x.o,g:x.g}}return{b:sample(m),r:1,o:0,g:1}}
let ac,out,mst;const cache={},live=new Set();
function audio(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=4500;mst=ac.createGain();mst.gain.value=.75;const lm=ac.createDynamicsCompressor();lm.threshold.value=-3;lm.knee.value=0;lm.ratio.value=20;lm.attack.value=.002;lm.release.value=.12;mst.connect(lm).connect(ac.destination);out=ac.createGain();out.gain.value=.8;out.connect(f).connect(c).connect(mst)}if(ac.state!=='running')ac.resume();loadSnd()}
function sample(m){if(cache[m])return cache[m];
 const sr=ac.sampleRate,P=sr/(440*2**((m-69)/12)),D=P-.5,N=Math.floor(D),fr=D-N,len=Math.floor(sr*2.6),b=ac.createBuffer(1,len,sr),y=b.getChannelData(0);
 let lp=0;const q=.18;for(let i=0;i<=N;i++){const v=(i/N<q?1-q:-q)+(Math.random()-.5)*.35;lp+=(v-lp)*.45;y[i]=lp}
 const g=.9965**(P/400);for(let i=N+2;i<len;i++){const a=y[i-N]*(1-fr)+y[i-N-1]*fr,c=y[i-N-1]*(1-fr)+y[i-N-2]*fr;y[i]=g*(a+c)/2}
 let pk=0;for(const v of y)pk=Math.max(pk,Math.abs(v));for(let i=0;i<len;i++)y[i]=y[i]/pk*Math.min(1,i/60);
 return cache[m]=b}
// cap: em vez de tocar, anota as notas (usado para exportar MIDI)
const cap={l:null};
function voice(m,t,d,v,soft,from,ins){if(cap.l)return cap.l.push([m,t,d,v]);const s=ac.createBufferSource(),g=ac.createGain(),z=src(m,ins);s.buffer=z.b;v*=z.g;s.playbackRate.value=z.r;
 g.gain.setValueAtTime(soft?0:v,t);if(soft)g.gain.linearRampToValueAtTime(v,t+.012);
 if(from!=null){s.playbackRate.setValueAtTime(z.r*2**((from-m)/12),t);s.playbackRate.linearRampToValueAtTime(z.r,t+Math.min(.09,d*.6))}
 g.gain.setValueAtTime(v,t+Math.max(.02,d-.03));g.gain.linearRampToValueAtTime(0,t+d);s.connect(g).connect(out);s.start(t,z.o);s.stop(t+d+.02);live.add(s);s.onended=()=>live.delete(s)}
function tock(t,hi){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=hi?1760:1175;g.gain.setValueAtTime(hi?.34:.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g).connect(mst);o.start(t);o.stop(t+.06);live.add(o);o.onended=()=>live.delete(o)}
function sound(ns,k,t,tk,tun=BT){const n=ns[k];if(n.fn)return n.fn(t,n.d*tk);const pv=ns[k-1],d=n.d*tk,m=midi(n,tun),I=tun.length===6?st.vl.el?'e':'a':'b';
 if(n.a==='x')return voice(m+7,t,.045,.45,0,null,I);
 if(n.a==='t'){const h=Math.min(tk/2,.09);let i=0;for(let x=0;x<d-.01;x+=h,i++)voice(i%2?tun[n.s]+n.u:m,t+x,Math.min(h,d-x),i?.6:.9,i>0,null,I);return}
 if(n.a==='s'&&pv)return voice(m,t,d,.8,1,midi(pv,tun),I);
 voice(m,t,d,n.a==='h'?.72:.9,n.a==='h',null,I)}

/* ---------- Tocador (um só som por vez) ---------- */
const P={pl:null};let timer,raf;
function stop(){clearInterval(timer);cancelAnimationFrame(raf);for(const s of live)try{s.stop()}catch{}live.clear();const p=P.pl;P.pl=null;if(p){if(!p.nolog&&!P.timer)practiced((Date.now()-P.t0)/1000);p.mark(-1);p.state(false)}}
function play(pl){stop();audio();Object.assign(P,{pl,t0:Date.now(),tick:pl.force||(st.count&&(!pl.solo||pl.count))?-(mt(pl.ph).bl/mt(pl.ph).bt===2?2:1)*mt(pl.ph).bl:0,next:ac.currentTime+.09,q:[],loops:0,end:0});pl.state(true);timer=setInterval(pump,25);pump();raf=requestAnimationFrame(frame)}
function pump(){const pl=P.pl;if(!pl)return;
 if(P.end){if(ac.currentTime>P.end)stop();return}
 if(P.next<ac.currentTime-.3)P.next=ac.currentTime+.05;
 while(P.next<ac.currentTime+.16){
  const ph=pl.ph,{bl,bt}=mt(ph),len=ph.bars*bl,tk=60/bt/pl.bpm();if(P.tick>=len)P.tick=0;const cl=(st.click||pl.force)&&!pl.solo;
  const T=P.tick,t=P.next;
  if(mod(T,bt)===0&&(T<0||cl))tock(t,mod(T,bl)===0);if(T===0)P.at0=t;
  let k=-1;if(T>=0){k=ph.notes.findIndex(n=>n.t===T);if(k>=0&&!pl.mute&&(st.bass||pl.solo))sound(ph.notes,k,t,tk,tunP(ph))}
  if(k>=0||!ph.notes.some(n=>n.t<T&&n.t+n.d>T))P.q.push([t,k,ph]);
  P.next+=tk;P.tick++;
  if(P.tick>=len){P.loops++;if(!pl.once&&(pl.loop||(!pl.solo&&(st.loop||st.train)))){P.tick=0;if(!pl.solo&&st.train&&P.loops%4===0)pl.setBpm(Math.min(240,pl.bpm()+st.train))}else{P.end=P.next;break}}
 }}
function frame(){const pl=P.pl;if(!pl)return;const now=ac.currentTime-(ac.outputLatency||0);let c;while(P.q.length&&P.q[0][0]<=now)c=P.q.shift();if(c&&c[2]===pl.ph)pl.mark(c[1]);raf=requestAnimationFrame(frame)}

/* ---------- Desenho ---------- */
function drawNeck(el,lo,hi,dots,N=4){const W=el.clientWidth;if(!W)return;
 const n=hi-lo+1,cw=W/n,sp=N>4?28:W>700?34:29,Z=N-1,top=20,H=top+sp*Z+46,lf=st.left,x=f=>lf?W-(f-lo+.5)*cw:(f-lo+.5)*cw,y=s=>top+(Z-s)*sp,h=[];
 el.setAttribute('viewBox',`0 0 ${W} ${H}`);el.style.height=H+'px';
 h.push(`<rect x="${lo?0:lf?-cw:cw}" y="4" width="${W}" height="${sp*Z+32}" fill="#4a2820"/>`);
 for(let f=lo;f<=hi;f++){const X=lf?W-(f-lo+1)*cw:(f-lo+1)*cw;
  if([3,5,7,9,15,17,19].includes(f))h.push(`<circle cx="${x(f)}" cy="${top+sp*Z/2}" r="6" fill="#d9b9ae" opacity=".5"/>`);
  if(f===12)h.push(`<circle cx="${x(f)}" cy="${top+sp*.5}" r="6" fill="#d9b9ae" opacity=".5"/><circle cx="${x(f)}" cy="${top+sp*(Z-.5)}" r="6" fill="#d9b9ae" opacity=".5"/>`);
  if(f<hi)h.push(`<rect x="${X-(f?1.5:3)}" y="4" width="${f?3:6}" height="${sp*Z+32}" fill="${f?'#8d6f66':'var(--soft)'}"/>`);
  h.push(`<text class="num" x="${x(f)}" y="${H-7}">${f||'solta'}</text>`)}
 for(let s=0;s<N;s++)h.push(`<rect x="0" y="${y(s)-(4.5-s*3/Z)/2}" width="${W}" height="${4.5-s*3/Z}" fill="#d8cfca"/>`);
 for(const d of dots)h.push(`<g data-k="${d.s}-${d.f}" opacity="${d.dim?.5:1}"><circle cx="${x(d.f)}" cy="${y(d.s)}" r="${d.dim?10:13}" fill="${d.dim?'#c9a89d':d.root?'#ff8a78':'#ffcb45'}"/>${d.dim?'':`<text x="${x(d.f)}" y="${y(d.s)+1}">${d.l}</text>`}</g>`);
 el.innerHTML=h.join('')}
function drawTab(el,ph){const W=el.clientWidth;if(!W)return;
 const g=ph.notes.some(n=>n.t%2||n.d%2)?1:2,per=W>700&&ph.bars>1?2:1,tun=tunP(ph),{bl,bt}=mt(ph),N=tun.length,Z=N-1,O=ph.ch?24:0,L=26,sp=27,bw=(W-L)/per,RH=sp*Z+76+O,rows=Math.ceil(ph.bars/per),h=[];
 const bx=b=>L+(b%per)*bw,by=b=>Math.floor(b/per)*RH+O,cw=(bw-16)/bl,X=t=>bx(Math.floor(t/bl))+14+(t%bl)*cw,Y=(t,s)=>by(Math.floor(t/bl))+46+(Z-s)*sp;
 el.setAttribute('viewBox',`0 0 ${W} ${rows*RH}`);el.style.height=rows*RH+'px';
 for(let b=0;b<ph.bars;b++){const y=by(b);
  if(b%per===0)for(let s=0;s<N;s++)h.push(`<text class="c" x="9" y="${y+46+(Z-s)*sp}">${strN(tun[s])}</text>`);
  for(let i=0;i<bl;i+=2)h.push(`<text class="c" x="${bx(b)+14+i*cw}" y="${y+12}">${bt===6?i/2+1:i%4?'e':i/4+1}</text>`);
  for(let s=0;s<N;s++)h.push(`<path d="M${bx(b)} ${y+46+s*sp}h${bw-2}" stroke="var(--line)"/>`);
  h.push(`<path d="M${bx(b)} ${y+46}v${sp*Z}M${bx(b)+bw-2} ${y+46}v${sp*Z}" stroke="var(--line)" stroke-width="2"/>`)}
 for(const c of ph.ch||[])h.push(`<text class="a" style="font-size:16px;text-anchor:start" x="${X(c.t)-7}" y="${by(Math.floor(c.t/bl))-10}">${esc(c.l)}</text>`);
 let e=0;const rest=(a,b)=>{while(a<b){const l=Math.min(b,(Math.floor(a/bl)+1)*bl)-a,x=X(a),y=Y(a,Z/2);h.push(`<g><title>pausa</title><circle cx="${x-3}" cy="${y-4}" r="3" fill="var(--link)"/><path d="M${x-3} ${y-3}q5 2 8-4l-5 16" fill="none" stroke="var(--link)" stroke-width="2"/></g>`);a+=l}};
 for(const n of ph.notes){if(n.t>e)rest(e,n.t);e=n.t+n.d;if(n.d>g&&n.a!=='x')h.push(`<path d="M${X(n.t)} ${Y(n.t,n.s)}h${n.d*cw-12}" stroke="var(--sus)" stroke-width="7" stroke-linecap="round"/>`)}
 rest(e,ph.bars*bl);
 ph.notes.forEach((n,k)=>{const x=X(n.t),y=Y(n.t,n.s),p=ph.notes[k-1],tx=n.a==='x'?'X':n.f,w=String(tx).length>1?22:15;
  if((n.a==='h'||n.a==='s')&&p){const same=Math.floor(p.t/bl/per)===Math.floor(n.t/bl/per),x0=same?X(p.t):x-18,m=(x0+x)/2;
   h.push(n.a==='h'?`<path d="M${x0} ${y-11}Q${m} ${y-22} ${x} ${y-11}" fill="none" stroke="var(--link)" stroke-width="1.800"/><text class="a" x="${m}" y="${y-23}">${n.f>p.f?'H':'P'}</text>`:`<path d="M${x-w/2-7} ${y+(n.f>p.f?7:-7)}L${x-w/2+1} ${y+(n.f>p.f?-7:7)}" stroke="var(--link)" stroke-width="2.500"/>`)}
  if(n.a==='t')h.push(`<text class="a" x="${x}" y="${y-18}">T</text>`);
  h.push(`<g data-i="${k}"><rect class="bg" x="${x-w/2}" y="${y-11}" width="${w}" height="22" rx="5"/><text x="${x}" y="${y+1}">${tx}</text></g>`)});
 el.innerHTML=h.join('')}
function ascii(ph){const o=[keyName(ph.scale,ph.root)+' - '+SC[ph.scale].n],tun=tunP(ph),N=tun.length,{bl}=mt(ph);
 for(let b=0;b<ph.bars;b++)for(let s=N-1;s>=0;s--){let r='';for(let t=b*bl;t<b*bl+bl;t++){const n=ph.notes.find(z=>z.t===t&&z.s===s),q=n&&(n.a==='h'?(n.f>ph.notes[ph.notes.indexOf(n)-1].f?'h':'p'):n.a==='s'?'/':'');r+=(n?q+(n.a==='x'?'x':n.a==='t'?n.f+'t':n.f):'').padEnd(3,'-')}o.push((s===N-1&&b?'\n':'')+strN(tun[s]).padEnd(2)+'|'+r+'|')}
 return o.join('\n')}
const rootOpts=sc=>KM.map((_,r)=>`<option value="${r}">${keyName(sc,r)}${sc==='min'||sc==='pmin'?` (${pretty(KJ[(r+3)%12])})`:''}</option>`).join('');

/* ---------- Componente: frase com braço, tablatura e controles ---------- */
const TOG=[['click','Clique'],['loop','Repetir'],['count','Contagem'],['bass','Som do instrumento']],players=[],hooks=[],onset=[],tg=([k,n])=>`<button data-tog="${k}">${n}</button>`;
function bpmRow(id,pl){
 Object.assign(pl,{bpm:()=>st.bpm[id],setBpm(v){v=Math.max(40,Math.min(240,Math.round(v)));st.bpm[id]=v;$(id+'-r').value=v;$(id+'-o').textContent=v+' BPM';save()}});
 $(id+'-bpm').innerHTML=`<div class="bpm"><output id="${id}-o" for="${id}-r"></output><button id="${id}-dn" aria-label="Diminuir 5 BPM">−</button><input type="range" id="${id}-r" min="40" max="240" aria-label="Andamento em BPM"><button id="${id}-up" aria-label="Aumentar 5 BPM">+</button></div>`;
 $(id+'-r').oninput=e=>pl.setBpm(+e.target.value);$(id+'-dn').onclick=()=>pl.setBpm(pl.bpm()-5);$(id+'-up').onclick=()=>pl.setBpm(pl.bpm()+5);
 pl.setBpm(pl.bpm())}
function player(id,onChange){
 const pl={ph:null};bpmRow(id,pl);
 $(id+'-player').innerHTML=`<div class="head"><h2 id="${id}-t"></h2><p id="${id}-s"></p></div>
 <div class="row"><button class="go" id="${id}-play" data-main>Ouvir frase</button>${TOG.slice(0,2).map(tg).join('')}<button id="${id}-sv">Salvar</button><button data-sh="${id}">Compartilhar</button><button id="${id}-ok" hidden></button></div>
 <svg class="tab" id="${id}-tab" role="img" aria-label="Tablatura"></svg><div id="${id}-chk" role="status" hidden></div>${id==='g'?'<div id="ed" class="tip" hidden></div>':''}<div class="notes" id="${id}-n"></div><p class="tip" id="${id}-tip" hidden></p>
 <details><summary>Mais opções</summary><div class="opts"><label>Transpor frase<select id="${id}-tr"></select></label><label>Acelerar a cada 4 voltas<select id="${id}-ac" data-train><option value="0">Desligado</option><option value="2">+2 BPM</option><option value="5">+5 BPM</option><option value="10">+10 BPM</option></select></label></div>
 <div class="row">${TOG.slice(2).map(tg).join('')}<button id="${id}-ck">Conferir com o microfone</button><button data-rec="${id}">Gravar junto</button><button id="${id}-ed">${id==='g'?'Editar notas':'Editar no gerador'}</button></div></details>`;
 pl.toggle=()=>P.pl===pl?stop():play(pl);$(id+'-play').onclick=pl.toggle;
 pl.state=on=>{for(const b of[$(id+'-play'),id==='g'&&$('g-play2')])if(b)b.textContent=on?'Parar':'Ouvir frase'};
 pl.mark=k=>{const n=pl.ph.notes[k];document.querySelectorAll(`#${id}-tab .on,#${id}-neck .on`).forEach(e=>e.classList.remove('on'));if(n){$(id+'-tab').querySelector(`[data-i="${k}"]`)?.classList.add('on');if(n.a!=='x')$(id+'-neck').querySelector(`[data-k="${n.s}-${n.f}"]`)?.classList.add('on')}};
 pl.draw=()=>{const ph=pl.ph,ns=ph.notes.filter(n=>n.a!=='x'),fs=ns.map(n=>n.f),a=Math.min(...fs),b=Math.max(...fs),nm=names(ph.scale,ph.root),tun=tunP(ph),N=pc=>nm[pc]||pretty(KJ[pc]);
  const lo=Math.max(0,a-1),hi=Math.max(b+1,lo+($(id+'-neck').clientWidth>700?11:6)),used=new Set(ns.map(n=>n.s+'-'+n.f)),dots=[];
  for(let s=0;s<tun.length;s++)for(let f=lo;f<=hi;f++){const pc=(tun[s]+f)%12,u=used.has(s+'-'+f);if(u||(nm[pc]&&f>=a&&f<=b))dots.push({s,f,l:N(pc),root:pc===ph.root,dim:!u})}
  drawNeck($(id+'-neck'),lo,hi,dots,tun.length);drawTab($(id+'-tab'),ph)};
 pl.best=()=>{const b=$(id+'-ok'),k=pl.ph?.key;b.hidden=!k;if(k)b.textContent=st.best[k]?`Recorde: ${st.best[k]} BPM`:'Consegui neste BPM'};
 $(id+'-ok').onclick=()=>{const k=pl.ph.key,v=pl.bpm(),o=st.best[k]||0;if(v>o){st.best[k]=v;save();pl.best();toast(o?`Novo recorde: ${v} BPM. O anterior era ${o}.`:`Recorde registrado: ${v} BPM.`)}else toast(`Seu recorde é ${o} BPM. Aumente o andamento e toque aqui quando conseguir.`)};
 pl.set=(ph)=>{pl.ph=ph;$(id+'-chk').hidden=true;onset.forEach(f=>f(pl));const ns=ph.notes.filter(n=>n.a!=='x'),fs=ns.map(n=>n.f),nm=names(ph.scale,ph.root),a=Math.min(...fs),b=Math.max(...fs);
  $(id+'-t').textContent=(ph.name?ph.name+', ':'')+keyName(ph.scale,ph.root)+', '+ph.bars+(ph.bars>1?' compassos':' compasso')+(mt(ph)===MT[4]?'':' em '+mt(ph).n);
  $(id+'-s').textContent=`${SC[ph.scale].n}, ${LV[ph.level].toLowerCase()}, ${a===b?'casa '+a:`casas ${a} a ${b}`}`;pl.best();
  const has=q=>ph.notes.some(n=>n.a===q),up=ph.notes.some((n,k)=>n.a==='h'&&n.f>ph.notes[k-1].f),dn=ph.notes.some((n,k)=>n.a==='h'&&n.f<ph.notes[k-1].f);
  const uq=[...new Set(ns.map(n=>midi(n,tunP(ph))%12))].sort((x,y)=>mod(x-ph.root,12)-mod(y-ph.root,12)).map(x=>nm[x]||pretty(KJ[x]));
  $(id+'-n').innerHTML=`<span>Notas da frase: <b>${uq.join(' ')}</b></span>`+[[up,'H','hammer-on'],[dn,'P','pull-off'],[has('s'),'/','slide'],[has('t'),'T','trinado'],[has('x'),'X','nota fantasma']].filter(z=>z[0]).map(z=>`<span><b>${z[1]}</b> ${z[2]}</span>`).join('');
  $(id+'-tip').hidden=!ph.tip;$(id+'-tip').textContent=ph.tip?'Como encaixar: '+ph.tip:'';
  $(id+'-tr').innerHTML=rootOpts(ph.scale);$(id+'-tr').value=ph.root;pl.draw();if(P.pl===pl){P.tick=0;P.q=[]}};
 $(id+'-tr').onchange=e=>{const o=pl.ph,n=transpose(o,+e.target.value);pl.set(n);onChange?.(n,o)};
 $(id+'-ac').onchange=e=>{st.train=+e.target.value;save();toggles()};
 $(id+'-sv').onclick=()=>{const p=pl.ph;st.saved.unshift({id:Date.now(),name:p.name?`${lb().c[st.col].nome}, ${p.name.toLowerCase()}`:`Frase em ${keyName(p.scale,p.root)}`,bpm:pl.bpm(),ph:{...p,name:undefined,key:undefined}});save();saved();toast('Frase salva em Estudo, Frases salvas.')};
 players.push(pl);return pl}
function toggles(){document.querySelectorAll('[data-tog]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tog==='loop'&&st.train?true:!!st[b.dataset.tog]));document.querySelectorAll('[data-train]').forEach(s=>s.value=st.train);$('keep').setAttribute('aria-pressed',st.keep);$('m-deg').setAttribute('aria-pressed',st.m.deg)}

/* ---------- Telas ---------- */
const G=player('g',(n,o)=>{hist.push(o);st.ph=n;st.g.root=n.root;$('root').value=n.root;save();$('undo').disabled=false});
const L=player('l');
document.querySelectorAll('[data-tog]').forEach(b=>b.onclick=()=>{const k=b.dataset.tog;if(k==='loop'&&st.train){st.train=0;st.loop=false}else st[k]=!st[k];save();toggles()});
const scOpts=Object.entries(SC).map(([k,s])=>`<option value="${k}">${s.n}</option>`).join('');
$('scale').innerHTML=$('m-scale').innerHTML=scOpts;
$('start').innerHTML='<option value="-1">Automática</option><option value="0">Cordas soltas</option>'+Array.from({length:12},(_,i)=>`<option value="${i+1}">Da casa ${i+1} em diante</option>`).join('');
function syncG(){$('root').innerHTML=rootOpts(st.g.scale);for(const k of['scale','root','level','bars','start','mt'])$(k).value=st.g[k]}
function setG(ph,push=true){if(push&&st.ph)hist.push(st.ph);st.ph=ph;$('undo').disabled=!hist.length;save();G.set(ph)}
function regen(){const o=st.ph,k=st.keep&&o&&o.bars===st.g.bars&&mt(o)===mt(st.g)?o.notes.map(n=>({t:n.t,d:n.d})):null;let n,i=0;const tun=tunOf();do n=generate({...st.g,tun},k);while(o&&i++<8&&JSON.stringify(n.notes)===JSON.stringify(o.notes));setG(n)}
for(const k of['scale','root','level','bars','start','mt'])$(k).onchange=e=>{st.g[k]=k==='scale'||k==='mt'?e.target.value:+e.target.value;if(k==='scale')syncG();regen()};
$('gen').onclick=regen;$('g-play2').onclick=G.toggle;
$('keep').onclick=()=>{st.keep=!st.keep;save();toggles()};
function openPh(p){Object.assign(st.g,{scale:p.scale,root:p.root,level:p.level,bars:p.bars,mt:p.mt||'4'});syncG();setG(p,false)}
$('undo').onclick=()=>{const p=hist.pop();if(p)openPh(p)};

// Bibliotecas: baixo e violão ou guitarra
const LIBS={b:{c:COLECOES,k:'L',t:BT},g:{c:COLECOES_G,k:'V',t:INS.g.t}},lb=()=>LIBS[st.lib]||LIBS.b;
function libRow(key){const m=/^([LV])(\d)-(\d+)$/.exec(key),x=m&&LIBS[m[1]==='L'?'b':'g'],c=x?.c[m[2]],f=c?.frases[m[3]];return f?{ph:{...parse(c.escala,f,x.t),key},n:`${c.nome}, frase ${+m[3]+1}`,lib:m[1]==='L'?'b':'g',c:+m[2],f:+m[3]}:null}
const bass=(c,i,g)=>`<svg viewBox="0 0 320 150" aria-hidden="true"><g transform="rotate(-9 110 80)"><path d="M30 78C24 40 54 20 88 26C116 31 126 42 144 36C160 30 178 8 196 18C208 27 184 46 176 62V92C190 100 200 114 186 122C168 130 150 114 132 119C108 127 92 140 64 132C38 124 34 104 30 78Z" fill="#2a1512" opacity=".28" transform="translate(5 8)"/><path d="M30 78C24 40 54 20 88 26C116 31 126 42 144 36C160 30 178 8 196 18C208 27 184 46 176 62V92C190 100 200 114 186 122C168 130 150 114 132 119C108 127 92 140 64 132C38 124 34 104 30 78Z" fill="${['#fff3dc','#2a1512','#f6c9a8','#f2d5f5'][i]}"/><path d="M100 60C112 48 134 54 150 48C164 42 176 26 184 28C186 36 170 48 168 62V92C178 102 184 112 176 114C158 114 144 104 126 108C112 110 100 116 96 104Z" fill="${['#c22d20','#fff3dc','#2a1512','#4a2820'][i]}"/><rect x="160" y="66" width="200" height="24" fill="#4a2820"/>${g?'<circle cx="124" cy="78" r="17" fill="#111"/>':''}${[190,218,245,271,296].map(x=>`<rect x="${x}" y="66" width="2.500" height="24" fill="#d9b9ae"/>`).join('')}${g?'':'<rect x="102" y="62" width="11" height="32" rx="3" fill="#111"/><rect x="134" y="62" width="11" height="32" rx="3" fill="#111"/>'}<rect x="54" y="62" width="15" height="32" rx="2" fill="#d8cfca"/><path d="${(g?[68,72,76,80,84,88]:[70,75.5,81,86.5]).map(y=>`M60 ${y}H360`).join('')}" stroke="#efe8e4" stroke-width="${g?1.1:1.5}"/><circle cx="120" cy="113" r="5" fill="#d8cfca"/><circle cx="104" cy="118" r="5" fill="#d8cfca"/></g></svg>`;
function lib(){const B=lb();if(!B.c[st.col])st.col=0;const c=B.c[st.col];if(!c.frases[st.fr])st.fr=0;document.querySelectorAll('#l-seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===(st.lib==='g'?'g':'b')));$('l-h').textContent=`60 frases prontas para ${st.lib==='g'?'violão e guitarra':'baixo'}`;
 $('cols').innerHTML=B.c.map((c,i)=>`<button class="col" style="--c:${c.cor}" data-c="${i}" aria-pressed="${i===st.col}">${bass(c.cor,i,st.lib==='g')}<span>${c.nome}</span></button>`).join('');
 $('chips').innerHTML=['Básico','Intermediário','Avançado'].map((n,l)=>`<p class="lv">${n}</p><div class="chips">${c.frases.map((f,i)=>f[0]===l?`<button data-f="${i}" aria-label="Frase ${i+1}" aria-pressed="${i===st.fr}">${i+1}</button>`:'').join('')}</div>`).join('');
 const p=parse(c.escala,c.frases[st.fr],B.t);p.name='Frase '+(st.fr+1);p.key=`${B.k}${st.col}-${st.fr}`;L.setBpm(p.bpm);L.set(p);save()}
$('l-seg').onclick=e=>{const b=e.target.closest('[data-l]');if(b){st.lib=b.dataset.l;st.col=st.fr=0;lib()}};
function openLib(key){const x=libRow(key);if(!x)return;st.lib=x.lib;st.col=x.c;st.fr=x.f;lib();location.hash='biblioteca'}
$('cols').onclick=e=>{const b=e.target.closest('[data-c]');if(b){st.col=+b.dataset.c;st.fr=0;lib();$('cols').children[st.col].focus({preventScroll:true})}};
$('chips').onclick=e=>{const b=e.target.closest('[data-f]');if(b){st.fr=+b.dataset.f;lib();$('chips').querySelector(`[data-f="${st.fr}"]`).focus({preventScroll:true})}};

const M={solo:true,ph:null,bpm:()=>100,state:on=>$('m-play').textContent=on?'Parar':'Ouvir escala',mark(k){const n=M.ph.notes[k];document.querySelectorAll('#m-neck .on').forEach(e=>e.classList.remove('on'));if(n)$('m-neck').querySelector(`[data-k="${n.s}-${n.f}"]`)?.classList.add('on')},
 draw(){const{scale,root,deg}=st.m,nm=names(scale,root),d=[],tun=tunOf();for(let s=0;s<tun.length;s++)for(let f=0;f<=12;f++){const pc=(tun[s]+f)%12;if(nm[pc])d.push({s,f,l:deg?pretty(DEG[mod(pc-root,12)]):nm[pc],root:pc===root})}drawNeck($('m-neck'),0,12,d,tun.length)}};
function map(){if(P.pl===M)stop();const m=st.m;$('m-scale').value=m.scale;$('m-root').innerHTML=rootOpts(m.scale);$('m-root').value=m.root;M.draw();toggles();save()}
$('m-scale').onchange=e=>{st.m.scale=e.target.value;map()};$('m-root').onchange=e=>{st.m.root=+e.target.value;map()};$('m-deg').onclick=()=>{st.m.deg=!st.m.deg;map()};
$('m-play').onclick=()=>{if(P.pl===M)return stop();const{scale,root}=st.m,tun=tunOf(),r=mod(root-tun[0],12),s0=Math.min(r,8),p=pool(scale,root,s0,tun),i=p.findIndex(n=>!n.deg),N=SC[scale].iv.length*(st.ins==='g'?2:1),up=p.slice(i,i+N+1),seq=[...up,...up.slice(0,-1).reverse()];
 M.ph={tun,bars:Math.ceil(seq.length/8),notes:seq.map((n,k)=>({s:n.s,f:n.f,t:k*2,d:2,a:''}))};play(M)};
$('m-gen').onclick=()=>{Object.assign(st.g,{scale:st.m.scale,root:st.m.root});syncG();location.hash='gerador';regen()};

function saved(){$('empty').hidden=st.saved.length>0;$('saved').innerHTML=st.saved.map((s,i)=>`<li><label>Nome<input type="text" id="sv-${+s.id}" data-n="${i}" value="${esc(s.name)}" maxlength="60"></label><button class="go" data-o="${i}">Abrir</button><button data-x="${i}">Excluir</button><p>${esc(keyName(s.ph.scale,s.ph.root))}, ${SC[s.ph.scale].n.toLowerCase()}, ${+s.ph.bars} ${s.ph.bars>1?'compassos':'compasso'}, ${+s.bpm} BPM</p></li>`).join('')}
$('saved').oninput=e=>{const i=e.target.dataset.n;if(i){st.saved[i].name=e.target.value;save()}};
$('saved').onclick=e=>{const{o,x}=e.target.dataset;if(o){const s=st.saved[o];if(st.ph)hist.push(st.ph);openPh({...s.ph,key:'S'+s.id});G.setBpm(s.bpm);location.hash='gerador'}
 if(x){const[s]=st.saved.splice(x,1);save();saved();toast('Frase excluída.','Desfazer',()=>{st.saved.splice(x,0,s);save();saved()})}};
$('exp').onclick=()=>{$('code').value=JSON.stringify({frases:st.saved,acordes:st.chords,musicas:st.songs,repertorios:st.sets,recordes:st.best,diario:st.log});copy($('code').value,'Código copiado.')};
const okCh=c=>c&&Number.isInteger(c.root)&&KM[c.root]&&typeof c.q==='string'&&Object.hasOwn(window.fraseado.Q,c.q)&&Array.isArray(c.fr)&&c.fr.length===6&&c.fr.every(f=>Number.isInteger(f)&&f>=-1&&f<=24)&&(c.T===undefined||(okTun(c.T)&&c.T.length===6));
const okTun=t=>Array.isArray(t)&&t.length>3&&t.length<7&&t.every(x=>Number.isInteger(x)&&x>15&&x<80);
const okPh=p=>p&&(p.tun===undefined||okTun(p.tun))&&(p.mt===undefined||p.mt==='3'||p.mt==='6')&&typeof p.scale==='string'&&Object.hasOwn(SC,p.scale)&&Number.isInteger(p.root)&&KM[p.root]&&LV[p.level]&&[1,2,4].includes(p.bars)&&Array.isArray(p.notes)&&p.notes.some(n=>n.a!=='x')&&p.notes.every(n=>[n.t,n.d,n.s,n.f].every(Number.isInteger)&&tunP(p)[n.s]&&n.t>=0&&n.d>0&&n.t+n.d<=p.bars*mt(p).bl&&n.f>=0&&n.f<=24&&['','h','s','t','x'].includes(n.a)&&(n.a!=='t'||Number.isInteger(n.u)))&&!'hs'.includes(p.notes[0].a||'-');
$('imp').onclick=()=>{try{const j=JSON.parse($('code').value),a=Array.isArray(j)?j:j.frases,c=j.acordes||[],m=(j.musicas||[]).map(window.fraseado.normSong),ss=j.repertorios||[];if(!ss.every(window.fraseado.okSet))throw 0;
 if(!a.every(s=>okPh(s.ph)&&s.bpm>=40&&s.bpm<=240&&Number.isFinite(s.id))||!c.every(okCh)||!m.every(window.fraseado.okSong))throw 0;
 const ids=new Set(st.saved.map(s=>s.id)),n=a.filter(s=>!ids.has(s.id)),k=c.filter(x=>!st.chords.some(y=>y.fr.join()===x.fr.join()&&y.root===x.root&&y.q===x.q));ms=new Set(st.songs.map(s=>s.id)),q=m.filter(s=>!ms.has(s.id));st.saved.push(...n);st.chords.push(...k);st.songs.push(...q);const si=new Set(st.sets.map(x=>x.id));st.sets.push(...ss.filter(x=>!si.has(x.id)));
 for(const[o,d,re,mx]of[[j.recordes,st.best,/^([LV][0-3]-\d+|S\d+)$/,240],[j.diario,st.log,/^\d{4}-\d\d-\d\d$/,86400]])for(const[a,b]of Object.entries(o||{}))if(re.test(a)&&b>0&&b<=mx)d[a]=Math.max(d[a]||0,+b);
 save();saved();hooks.forEach(f=>f());toast(n.length+k.length+q.length?`Itens restaurados: ${n.length+k.length+q.length}.`:'Tudo isso já estava salvo.')}catch{toast('Código inválido. Cole o texto completo que foi copiado.')}};

/* ---------- Ajustes ---------- */
const root=document.documentElement;if(st.theme)root.dataset.theme=st.theme;
$('c-theme').onchange=e=>{st.theme=e.target.value;if(st.theme)root.dataset.theme=st.theme;else delete root.dataset.theme;save()};
const opt=o=>Object.entries(o).map(([k,x])=>`<option value="${k}">${x.n||x}</option>`).join('');
$('c-ins').innerHTML=$('g-ins').innerHTML=opt(INS);$('c-tn').innerHTML=opt(TNS);
function syncC(){$('c-ins').value=$('g-ins').value=st.ins;$('c-tn').value=st.tn;$('c-left').setAttribute('aria-pressed',st.left);$('c-theme').value=st.theme;$('c-snd').value=st.snd}
$('c-snd').onchange=e=>{st.snd=e.target.value;save();if(ac)loadSnd()};
function setIns(){if(P.pl)stop();save();syncC();regen();map();onins.forEach(f=>f());draws()}
$('c-ins').onchange=$('g-ins').onchange=e=>{st.ins=e.target.value;setIns()};$('c-tn').onchange=e=>{st.tn=e.target.value;setIns()};
$('c-left').onclick=()=>{st.left=!st.left;save();syncC();onins.forEach(f=>f());draws()};
$('gear').onclick=()=>$('cfg').showModal();$('cclose').onclick=()=>$('cfg').close();
$('help').onclick=()=>$('dlg').showModal();$('dclose').onclick=()=>$('dlg').close();
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.target.closest('button,input,select,textarea,a,summary,dialog')){e.preventDefault();document.querySelector('main>section:not([hidden]) [data-main]')?.click()}});
const VIEWS=['gerador','biblioteca','acordes','musicas','estudo','treino','ouvido','afinador','progresso','mapa','salvas','aulas','gravacoes','repertorio','palco'],onroute=[],onins=[];
const draws=()=>{hooks.forEach(f=>f());G.draw();L.draw();M.draw()};
function route(){const v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'gerador';if(P.pl)stop();
 for(const s of VIEWS)$(s).hidden=s!==v;const tab=v==='repertorio'||v==='palco'?'musicas':VIEWS.indexOf(v)>4?'estudo':v;document.body.classList.toggle('stage',v==='palco');document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0);draws();onroute.forEach(f=>f(v))}
syncG();syncC();if(!okPh(st.ph))st.ph=generate({...st.g,tun:tunOf()});G.set(st.ph);$('undo').disabled=true;lib();map();saved();toggles();route();
addEventListener('hashchange',route);addEventListener('pagehide',()=>P.pl&&stop());
let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw){lw=innerWidth;draws()}});
if('serviceWorker'in navigator&&/^http/.test(location.protocol))try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch{}
window.fraseado={st,save,play,stop,P,toast,esc,spell,drawNeck,bpmRow,hooks,pretty,KM,KJ,LT,LP,DEG,mod,live,ac:()=>ac,generate,parse,transpose,SC,names,okPh,midi,sample,audio,INS,TNS,tunOf,tunP,strN,pool,rhythm,artic,sound,voice,poolBy,autoStart,drawTab,ascii,copy,practiced,day,route,onroute,onins,rootOpts,keyName,pick,R,toggles,G,L,openPh,setG,okTun,bassTun:BT,MT,mt,cap,out:()=>mst,src,real,loadSnd,libRow,openLib,LIBS,okCh,onset,players,LV,VIEWS};
}
