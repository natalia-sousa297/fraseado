// Acordes para violão e guitarra: formas pelo braço, CAGED, sequências e acordes salvos.
{
const F=window.fraseado,{st,save,mod,pretty,esc,toast,KM,KJ,LT,LP,DEG}=F,$=i=>document.getElementById(i),v=st.vl;
const T=[40,45,50,55,59,64]; // E A D G B E, da mais grave à mais aguda
// iv: semitons, dg: graus, opt: a quinta pode ser omitida, m: família menor, alt: trocas comuns
const Q={'':{n:'maior',iv:[0,4,7],dg:[1,3,5],alt:['add9','6','7M','sus2','sus4']},
 m:{n:'menor',m:1,iv:[0,3,7],dg:[1,3,5],alt:['m7','madd9','m6','sus2']},
 7:{n:'com sétima',iv:[0,4,7,10],dg:[1,3,5,7],opt:1,alt:['9','7sus4','']},
 m7:{n:'menor com sétima',m:1,iv:[0,3,7,10],dg:[1,3,5,7],opt:1,alt:['m9','m','7sus4']},
 '7M':{n:'com sétima maior',iv:[0,4,7,11],dg:[1,3,5,7],opt:1,alt:['add9','6','']},
 add9:{n:'com nona',iv:[0,4,7,2],dg:[1,3,5,2],opt:1,alt:['sus2','7M','']},
 madd9:{n:'menor com nona',m:1,iv:[0,3,7,2],dg:[1,3,5,2],opt:1,alt:['m9','m7','m']},
 9:{n:'sétima e nona',iv:[0,4,7,10,2],dg:[1,3,5,7,2],opt:1,alt:['7','7sus4']},
 m9:{n:'menor, sétima e nona',m:1,iv:[0,3,7,10,2],dg:[1,3,5,7,2],opt:1,alt:['m7','madd9']},
 6:{n:'com sexta',iv:[0,4,7,9],dg:[1,3,5,6],opt:1,alt:['add9','7M','']},
 m6:{n:'menor com sexta',m:1,iv:[0,3,7,9],dg:[1,3,5,6],opt:1,alt:['m7','m']},
 sus2:{n:'com segunda, sem terça',iv:[0,2,7],dg:[1,2,5],alt:['add9','sus4','']},
 sus4:{n:'com quarta, sem terça',iv:[0,5,7],dg:[1,4,5],alt:['7sus4','sus2','']},
 '7sus4':{n:'sétima e quarta',iv:[0,5,7,10],dg:[1,4,5,7],opt:1,alt:['7','9']},
 '°':{n:'diminuto',m:1,iv:[0,3,6,9],dg:[1,3,5,7],alt:['m7b5']},
 m7b5:{n:'meio-diminuto',m:1,iv:[0,3,6,10],dg:[1,3,5,7],alt:['°','m7']},
 '+':{n:'aumentado',iv:[0,4,8],dg:[1,3,5],alt:['7','']},
 5:{n:'power chord',iv:[0,7],dg:[1,5],alt:['sus2','sus4','']}};
const QO=['','m','7','m7','7M','add9','madd9','9','m9','6','m6','sus2','sus4','7sus4','°','m7b5','+','5'];
const rn=(r,q)=>(Q[q].m?KM:KJ)[r],cname=(r,q)=>pretty(rn(r,q)+q),nm=(r,q)=>F.spell(rn(r,q),r,Q[q].iv,Q[q].dg);
const deg=(r,q,pc)=>{const i=mod(pc-r,12),k=Q[q].iv.indexOf(i);return Q[q].dg[k]===2&&!q.startsWith('sus')?'9':q==='°'&&i===9?'♭♭7':q==='+'&&i===8?'♯5':pretty(DEG[i])};

/* Digitação: dedos, pestana e dificuldade. fr: 6 casas, -1 = abafada */
function hand(fr){
 const p=fr.map((f,s)=>({f,s})).filter(x=>x.f>0),n=p.length;if(!n)return{fg:fr.map(()=>0),bar:null,n:0,span:0};
 const m=Math.min(...p.map(x=>x.f)),span=Math.max(...p.map(x=>x.f))-m,lo=p.filter(x=>x.f===m),up=n-lo.length,a=lo[0].s,b=lo.at(-1).s;
 const can=lo.length>1&&fr.slice(a,b+1).every(f=>f!==0),need=n>4||(can&&span>=2&&(up>=2||lo.length>2));
 if(n>4&&(!can||up>3))return null;
 const bar=can&&need?{f:m,a,b}:null,o=p.filter(x=>!bar||x.f!==m).sort((x,y)=>x.f-y.f||x.s-y.s),fg=fr.map(()=>0);let k=bar?1:0;
 if(bar)lo.forEach(x=>fg[x.s]=1);
 o.forEach((x,i)=>{k=Math.max(k+1,Math.min(4-(o.length-1-i),x.f-m+1));fg[x.s]=k});
 return{fg,bar,n:o.length+(bar?1:0),span,m}}
// Formas abertas consagradas: contam como confortáveis mesmo com dedos afastados
const CLASS=new Set('x32010 320003 xx0232 x02220 022100 x02210 022000 xx0231 x32310 x02020 320001 020100 xx0212 x21202 x02010 022030 xx0211 x32000 xx0222 x02120 320002 x32030 xx0230 x02200 xx0233 x02230 022200 xx3211 xx3210'.split(' '));
function info(r,q,fr){
 const h=hand(fr);if(!h)return null;const on=fr.map((f,s)=>f<0?-1:s).filter(s=>s>=0),inner=fr.slice(on[0],on.at(-1)+1).filter(f=>f<0).length;
 const cl=CLASS.has(fr.map(f=>f<0?'x':f).join('')),o=fr.map((f,s)=>({f,s,g:h.fg[s]})).filter(x=>x.g&&!(h.bar&&x.g===1)).sort((a,b)=>a.g-b.g);
 // mão torcida: dedos vizinhos em cordas distantes, ou na mesma casa com cordas no meio
 let tw=0;for(let i=1;i<o.length;i++){const g=Math.abs(o[i].s-o[i-1].s);tw+=Math.max(0,g-2)*.7+(o[i].f===o[i-1].f&&g>2?1.2:0);if(i>1&&(o[i].s-o[i-1].s)*(o[i-1].s-o[i-2].s)<0&&g>2)tw+=.6}
 const wide=h.bar?h.bar.b-h.bar.a+1:0,d=(wide>3?3.6:wide?1.6:0)+h.n*.6+(h.n>3?.6:0)+h.span*.5+(h.span>2?.8:0)+inner*.8+(wide>3&&h.m<3?.8:0)+(cl?0:tw);
 const bass=(T[on[0]]+fr[on[0]])%12,has5=fr.some((f,s)=>f>=0&&mod(T[s]+f-r,12)===Q[q].iv[2]);
 return{r,q,fr,...h,wide,d,on,inner,bass,inv:bass!==r,pos:h.m||0,open:fr.includes(0),cost:d+(bass!==r?1.6:0)+(6-on.length)*.75+(on.length<4?1.2:0)+inner+(Q[q].iv.length>3&&!has5?.4:0)-(cl&&bass===r?2:0),cl}}
const mem={};
function voicings(r,q){const K=r+'|'+q;if(mem[K])return mem[K];
 const iv=Q[q].iv,need=iv.filter((_,i)=>!(Q[q].opt&&Q[q].dg[i]===5)),ok=iv.map(i=>(r+i)%12),best=new Map(),fr=[];
 const rec=(s,lo,hi)=>{
  if(s===6){const on=fr.filter(f=>f>=0).length;if(on<3||lo>12)return;
   const pc=new Set(fr.map((f,i)=>f<0?-1:mod(T[i]+f-r,12)));if(!need.every(i=>pc.has(i)))return;
   const x=info(r,q,[...fr]);if(!x||x.inner>1||x.n>4)return;
   if(x.on.slice(0,-1).some((s,i)=>T[s]+x.fr[s]>=T[x.on[i+1]]+x.fr[x.on[i+1]]&&!x.open))return;
   const k=x.fr.map(f=>f>0?f:'').join()+(x.on.length===3?'t':''),b=best.get(k);if(!b||x.cost<b.cost)best.set(k,x);return}
  fr[s]=-1;rec(s+1,lo,hi);
  for(let f=0;f<=15;f++){if(!ok.includes((T[s]+f)%12))continue;const a=f?Math.min(lo,f):lo,b=f?Math.max(hi,f):hi;if(b-a>3)continue;fr[s]=f;rec(s+1,a,b)}
  fr[s]=-1};
 rec(0,99,0);return mem[K]=[...best.values()].sort((a,b)=>a.cost-b.cost)}

/* CAGED: formas abertas de origem e a versão reduzida, sem pestana */
const CG={'':{C:['x32010','xx201x'],A:['x02220','xx222x'],G:['320003','320xxx'],E:['022100','xx210x'],D:['xx0232','xx0232']},
 m:{C:['x3101x','x310xx'],A:['x02210','xx221x'],G:['31003x','310xxx'],E:['022000','xx200x'],D:['xx0231','xx0231']},
 7:{C:['x32310','x3231x'],A:['x02020','x0202x'],G:['320001','xx0001'],E:['020100','0x010x'],D:['xx0212','xx0212']}};
const CR={C:0,A:9,G:7,E:4,D:2},cfam=q=>q==='7'||q==='9'||q==='7sus4'?'7':Q[q].m?'m':'';
function caged(r,q){const k=cfam(q);return Object.entries(CG[k]).map(([s,[a,b]])=>{const d=mod(r-CR[s],12),mk=t=>info(r,k,[...t].map(c=>c==='x'?-1:+c+d));return{s,d,full:mk(a)||mk(b),easy:mk(b)}}).sort((a,b)=>a.d-b.d)}

/* Diagrama do acorde */
function dia(x){const W=162,sx=34,g=22,fy=30,rh=27,mx=Math.max(...x.fr),lo=mx<=4?1:x.m,R=Math.max(4,mx-lo+1),X=s=>sx+s*g,Y=f=>fy+(f-lo+.5)*rh,N=nm(x.r,x.q),h=[];
 for(let i=0;i<=R;i++)h.push(`<path d="M${sx} ${fy+i*rh}h${g*5}" stroke="var(--${i?'line':'ink'})" stroke-width="${!i&&lo===1?5:1.5}"/>`);
 for(let s=0;s<6;s++)h.push(`<path d="M${X(s)} ${fy}v${R*rh}" stroke="var(--line)" stroke-width="${2.4-s*.25}"/>`);
 if(lo>1)h.push(`<text x="11" y="${Y(lo)}" fill="var(--ink)">${lo}</text>`);
 if(x.bar)h.push(`<rect x="${X(x.bar.a)-10}" y="${Y(x.bar.f)-10}" width="${(x.bar.b-x.bar.a)*g+20}" height="20" rx="10" fill="var(--ink)"/>`);
 x.fr.forEach((f,s)=>{const pc=(T[s]+f)%12,l=v.lab==='d'?x.fg[s]:v.lab==='n'?N[pc]:deg(x.r,x.q,pc),root=f>=0&&pc===x.r;
  if(f<0)h.push(`<path d="M${X(s)-4} 10l8 8m0-8l-8 8" stroke="var(--soft)" stroke-width="2"/>`);
  else if(!f)h.push(v.lab==='d'?`<circle cx="${X(s)}" cy="14" r="5" fill="${root?'var(--red)':'none'}" stroke="var(--ink)" stroke-width="1.800"/>`:`<text x="${X(s)}" y="14" fill="var(--ink)">${l}</text>`);
  else h.push(`<circle cx="${X(s)}" cy="${Y(f)}" r="10.500" fill="${root?'var(--red)':'var(--ink)'}"/><text x="${X(s)}" y="${Y(f)+1}" fill="${root?'#fff':'var(--bg)'}">${l}</text>`)});
 return`<svg viewBox="0 0 ${W} ${fy+R*rh+4}" aria-hidden="true">${h.join('')}</svg>`}
const title=x=>cname(x.r,x.q)+(x.inv?'/'+nm(x.r,x.q)[x.bass]:'');
const lvl=x=>x.d<3.3?'fácil':x.d<5?'médio':'difícil';
const code=x=>x.fr.map(f=>f<0?'x':f).join(' ');
const txt=x=>[x.wide>3?'Pestana':x.wide?'Meia pestana':'Sem pestana',lvl(x),x.pos?'casa\u00a0'+x.pos:'cordas soltas'].join(', ');
const isSv=x=>st.chords.some(c=>c.root===x.r&&c.q===x.q&&c.fr.join()===x.fr.join());
let shown=[],cur=null,seqV=[],more=false,shape=null,jit=0;
function card(x,head,sub){const i=shown.push(x)-1;return`<div class="ch" data-i="${i}"><button data-p="${i}" aria-label="Ouvir ${esc(title(x))}, cordas da grave à aguda: ${code(x)}"><strong>${esc(head||title(x))}</strong>${dia(x)}</button><p>${sub||txt(x)}</p><button class="sv" data-s="${i}" aria-pressed="${isSv(x)}">${isSv(x)?'Salvo':'Salvar'}</button></div>`}

/* Som */
const cache={};let bus,drv;
function pluck(m,t,d,vol){const ac=F.ac();
 if(!bus){bus=ac.createGain();const lp=ac.createBiquadFilter(),c=ac.createDynamicsCompressor();lp.frequency.value=5200;bus.gain.value=.42;bus.connect(lp).connect(c).connect(ac.destination);
  drv=ac.createGain();drv.gain.value=1.1;const w=ac.createWaveShaper(),l2=ac.createBiquadFilter(),g=ac.createGain();w.curve=Float32Array.from({length:1025},(_,i)=>Math.tanh((i/512-1)*3.2));w.oversample='2x';l2.frequency.value=3000;g.gain.value=.3;drv.connect(w).connect(l2).connect(g).connect(c)}
 const s=ac.createBufferSource(),g=ac.createGain();s.buffer=cache[m]||(cache[m]=F.sample(m));g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+Math.max(.02,d-.06));g.gain.linearRampToValueAtTime(0,t+d);
 s.connect(g).connect(v.el?drv:bus);s.start(t);s.stop(t+d+.02);F.live.add(s);s.onended=()=>F.live.delete(s)}
const strum=(x,t,d,gap=.022,vol=.6)=>x.on.forEach((s,i)=>pluck(T[s]+x.fr[s],t+i*gap,Math.max(.1,d-i*gap),vol));
function hear(x,arp){F.stop();F.audio();strum(x,F.ac().currentTime+.05,2.5,arp?.24:.03)}
const SP={solo:true,loop:true,state:on=>$('a-neckplay').textContent=on?'Parar':'Ouvir sequência',mark(k){const i=Math.floor(k/4);if(k>=0&&seqV[i]&&(SP.last!==i)){SP.last=i;select(seqV[i],i)}if(k<0)SP.last=-1}};

/* Telas */
function select(x,i){cur=x;document.querySelectorAll('#a-out .ch').forEach(e=>e.classList.toggle('sel',i!=null?+e.dataset.i===i:shown[e.dataset.i]===x));neck()}
function neck(){if(!cur)return;const el=$('a-neck'),x=cur,N=nm(x.r,x.q),big=el.clientWidth>700,d=[];
 let lo=0,hi=big?15:6;const mx=Math.max(...x.fr);if(!big&&mx>5){lo=Math.max(0,Math.min(...x.fr.filter(f=>f>0))-2);hi=lo+6}
 for(let s=0;s<6;s++)for(let f=lo;f<=hi;f++){const pc=(T[s]+f)%12,u=x.fr[s]===f;if(N[pc]&&(u||big||(lo&&f>=x.m&&f<=mx)))d.push({s,f,l:v.lab==='g'?deg(x.r,x.q,pc):N[pc],root:pc===x.r,dim:!u})}
 F.drawNeck(el,lo,hi,d,6)}
const FIL=[['sp','Sem pestana',x=>!x.wide],['all','Todas',()=>true],['easy','Fáceis',x=>x.d<3.3],['ring','Cordas soltas no alto',x=>x.open&&x.pos>=4],['tri','Tríades em 3 cordas',x=>x.on.length===3&&!x.inner&&!x.open],['inv','Outro baixo',x=>x.inv&&x.on.length>3]];
const REG=[['Casas 0 a 4',0,4],['Casas 5 a 8',5,8],['Casas 9 a 12',9,12]];
function formas(){
 const f=FIL.find(z=>z[0]===v.f)||FIL[0],all=voicings(v.root,v.q).filter(f[2]);let any=0,hid=0;
 const h=REG.map(([t,a,b])=>{const l=all.filter(x=>x.pos>=a&&x.pos<=b);if(!l.length)return'';any=1;const w=more?l.slice(0,24):l.reduce((p,x)=>{if(p.length<6&&(x.cl||p.every(y=>y.fr.filter((f,s)=>f!==x.fr[s]).length>1)))p.push(x);return p},[]);hid+=l.length-w.length;return`<h2 class="reg">${t}</h2><div class="chs">${w.map(x=>card(x)).join('')}</div>`}).join('');
 const alt=`<div class="tip" style="margin-top:16px"><p><b>Experimente no lugar de ${esc(cname(v.root,v.q))}:</b></p><div class="row" style="margin-top:8px">${Q[v.q].alt.map(a=>`<button data-q="${a}" style="background:var(--bg)">${esc(cname(v.root,a))}</button>`).join('')}</div><p style="margin-top:8px">A troca muda a cor do acorde. Ouça com a melodia antes de decidir.</p></div>`;
 return alt+(any?h:'<p style="margin-top:20px">Não há formas deste acorde com esse filtro. Toque em “Todas” ou “Sem pestana”.</p>')+(hid&&!more?'<div style="margin-top:18px"><button id="a-more">Mostrar mais formas</button></div>':'')}
function cagedV(){const k=cfam(v.q),c=caged(v.root,v.q),nb=k!==v.q?`<p class="tip" style="margin-top:16px">O CAGED parte do acorde básico, então aqui aparece ${esc(cname(v.root,k))}. Depois acrescente a cor de ${esc(cname(v.root,v.q))} na aba Formas.</p>`:'';
 const ks=k==='m'?'m':k;
 return nb+`<p style="margin-top:16px">O mesmo acorde em cinco lugares. Cada desenho vem de um acorde aberto que você já conhece, deslocado pelo braço. A versão reduzida usa menos cordas.</p>`+c.map(z=>`<h2 class="reg">Forma de ${z.s+ks}${z.d?`, ${z.d} ${z.d>1?'casas':'casa'} acima`:', posição aberta'}</h2><div class="chs">${card(z.full,'Completa')}${z.full.fr.join()===z.easy.fr.join()?'':card(z.easy,'Reduzida')}</div>`).join('')}

const ALIAS={maj7:'7M',M7:'7M','7+':'7M',maj:'',M:'',min:'m',min7:'m7','-':'m','-7':'m7',dim:'°',dim7:'°','º':'°','o':'°','ø':'m7b5','m7(b5)':'m7b5','m7(5-)':'m7b5','m7/5-':'m7b5',aug:'+','(#5)':'+',4:'sus4',sus:'sus4',2:'sus2','(9)':'add9','(add9)':'add9','7(9)':'9','7/9':'9','m7(9)':'m9','m7/9':'m9','m(add9)':'madd9','m(9)':'madd9','7/4':'7sus4','7(4)':'7sus4'};
function parseCh(s){const m=s.replace(/♯/g,'#').replace(/♭/g,'b').match(/^([A-Ga-g])([#b]?)(.*)$/);if(!m)return null;let q=m[3].replace(/\/[A-G][#b]?$/,'');q=ALIAS[q]??q;return Object.hasOwn(Q,q)?{r:mod(LP[LT.indexOf(m[1].toUpperCase())]+(m[2]==='#')-(m[2]==='b'),12),q}:null}
const list=()=>v.seq.split(/[\s,|]+/).filter(Boolean).slice(0,16);
function route(cs){ // caminho de menor movimento da mão entre os acordes
 const move=(a,b)=>Math.abs((a.pos||1)-(b.pos||1))*.7+a.fr.reduce((t,f,s)=>t+(f<0||b.fr[s]<0?.5:Math.min(4,Math.abs(f-b.fr[s]))*.25),0);
 const L=cs.map(c=>{let l=voicings(c.r,c.q).filter(x=>x.on.length>3&&!(v.sp&&x.wide));if(!l.length)l=voicings(c.r,c.q);
  return l.map(x=>({x,c:x.cost*.6+(x.inv?.8:0)+Math.abs((x.pos||1)-v.reg)*1.3+(jit?Math.random()*jit:0)})).sort((a,b)=>a.c-b.c).slice(0,40)});
 let prev=L[0].map(n=>({c:n.c,p:[n.x]}));
 for(const l of L.slice(1))prev=l.map(n=>{let b=null,bc=1e9;for(const p of prev){const c=p.c+move(p.p.at(-1),n.x);if(c<bc){bc=c;b=p}}return{c:bc+n.c,p:[...b.p,n.x]}});
 return prev.reduce((a,b)=>a.c<b.c?a:b).p}
const OPEN={'':[0,2,4,7,9],m:[9,4,2],7:[0,2,4,7,9,11],m7:[9,4,2],'7M':[0,2,7,9],sus2:[2,9],sus4:[2,4,9],add9:[0,7]};
function capo(cs){const ok=(c,k)=>(OPEN[c.q]||[]).includes(mod(c.r-k,12));if(cs.every(c=>ok(c,0)))return'';for(let k=1;k<8;k++)if(cs.every(c=>ok(c,k)))return`<p class="tip" style="margin-top:16px"><b>Com capotraste na casa ${k}</b>, você toca só com acordes abertos: ${esc(cs.map(c=>cname(mod(c.r-k,12),c.q)).join('  '))}</p>`;return''}
function seqVw(){const w=list(),cs=w.map(parseCh),bad=w.filter((_,i)=>!cs[i]);if(!w.length||bad.length){seqV=[];return`<p class="tip" style="margin-top:16px">${bad.length?'Não reconheci: '+esc(bad.join(', '))+'. ':''}Escreva os acordes como em: C G Am F7M Bm7 D/F#</p>`}
 seqV=route(cs);const sl=w.some(x=>/\/[A-G]/.test(x));
 return`<p style="margin-top:16px">Formas escolhidas para a mão andar pouco. Cada acorde dura um compasso.${sl?' O baixo indicado depois da barra não é considerado.':''}</p>`+capo(cs)+`<div class="chs">${seqV.map(x=>card(x)).join('')}</div>`}
function salvosV(){const l=st.chords.map(c=>info(c.root,c.q,c.fr)).filter(Boolean);return l.length?`<div class="chs">${l.map(x=>card(x)).join('')}</div>`:'<p style="margin-top:16px">Nenhum acorde salvo ainda. Toque em “Salvar” abaixo de um diagrama para montar seu repertório.</p>'}
function render(keep){
 const w=v.view;shown=[];$('a-pick').hidden=w==='seq'||w==='salvos';$('a-seqbox').hidden=w!=='seq';$('a-again').hidden=$('a-sp').hidden=w!=='seq';$('a-arp').hidden=w==='seq';$('a-fil').hidden=w!=='formas';
 document.querySelectorAll('#a-seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===w));$('a-sp').setAttribute('aria-pressed',v.sp);$('a-el').setAttribute('aria-pressed',v.el);
 $('a-root').innerHTML=KM.map((_,r)=>`<option value="${r}">${pretty(rn(r,v.q))}</option>`).join('');$('a-root').value=v.root;$('a-q').value=v.q;$('a-lab').value=v.lab;$('a-reg').value=v.reg;
 $('a-fil').innerHTML=FIL.map(f=>`<button data-f="${f[0]}" aria-pressed="${f[0]===v.f}">${f[1]}</button>`).join('');
 $('a-neckplay').textContent=w==='seq'?'Ouvir sequência':'Ouvir';
 $('a-out').innerHTML={formas,caged:cagedV,seq:seqVw,salvos:salvosV}[w]();
 const same=keep&&cur&&shown.find(x=>x.fr.join()===cur.fr.join()&&x.r===cur.r&&x.q===cur.q);select(same||shown[0]||cur||voicings(v.root,v.q)[0]);save()}
const go=k=>{if(F.P.pl===SP)F.stop();render(k)};
$('a-q').innerHTML=QO.map(q=>`<option value="${q}">${q?pretty(q)+', ':''}${Q[q].n}</option>`).join('');
const PRE=['G D Em C','C G Am F','Am F C G','F Bb C7 F','Bm G D A','Dm7 G7 C7M A7','E B C#m A','Cm Ab Eb Bb'];
$('a-pre').innerHTML='<option value="">Escolher</option>'+PRE.map(p=>`<option>${p}</option>`).join('');
$('a-seq').value=v.seq;F.bpmRow('a',SP);
$('a-seg').onclick=e=>{const b=e.target.closest('[data-v]');if(b){v.view=b.dataset.v;more=false;go()}};
$('a-root').onchange=e=>{v.root=+e.target.value;more=false;go()};$('a-q').onchange=e=>{v.q=e.target.value;more=false;go()};
$('a-lab').onchange=e=>{v.lab=e.target.value;const p=seqV;if(v.view==='seq'){const s=cur;shown=[];document.querySelectorAll('#a-out .chs').forEach(d=>d.innerHTML=p.map(x=>card(x)).join(''));select(s);save()}else render(1)};
$('a-fil').onclick=e=>{const b=e.target.closest('[data-f]');if(b){v.f=b.dataset.f;more=false;go()}};
let deb;$('a-seq').oninput=e=>{v.seq=e.target.value;$('a-pre').value='';clearTimeout(deb);deb=setTimeout(()=>{jit=0;go()},350)};
$('a-pre').onchange=e=>{if(e.target.value){v.seq=$('a-seq').value=e.target.value;jit=0;go()}};
$('a-reg').onchange=e=>{v.reg=+e.target.value;jit=0;go()};$('a-sp').onclick=()=>{v.sp=!v.sp;go()};$('a-again').onclick=()=>{jit=5;go()};
$('a-el').onclick=()=>{v.el=!v.el;$('a-el').setAttribute('aria-pressed',v.el);save()};
$('a-arp').onclick=()=>cur&&hear(cur,1);
$('a-neckplay').onclick=()=>{if(v.view!=='seq')return cur&&hear(cur);if(F.P.pl===SP)return F.stop();if(!seqV.length)return toast('Escreva os acordes primeiro.');
 SP.last=-1;SP.ph={bars:seqV.length,notes:seqV.flatMap((x,i)=>[0,4,8,12].map(t=>({t:i*16+t,d:4,s:0,f:0,a:'',fn:(at,d)=>strum(x,at,d+.03,.014,t?.42:.62)})))};F.play(SP)};
$('a-out').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{p,s,q}=b.dataset;
 if(b.id==='a-more'){more=true;return render(1)}
 if(q!=null){v.q=q;more=false;return go()}
 if(p!=null){select(shown[p],+p);hear(shown[p])}
 if(s!=null){const x=shown[s],i=st.chords.findIndex(c=>c.root===x.r&&c.q===x.q&&c.fr.join()===x.fr.join());
  if(i>=0){const[c]=st.chords.splice(i,1);toast('Acorde retirado dos salvos.','Desfazer',()=>{st.chords.splice(i,0,c);go(1)})}else{st.chords.push({root:x.r,q:x.q,fr:x.fr});toast('Acorde salvo.')}
  save();if(v.view==='salvos')render(1);else{const on=isSv(x);b.setAttribute('aria-pressed',on);b.textContent=on?'Salvo':'Salvar'}}};
Object.assign(F,{Q,voicings,caged,info,hand,parseCh,route,T,rchords:render});
F.hooks.push(()=>{if(!$('acordes').hidden){if(v.view==='salvos')render(1);else neck()}});
render();
}
