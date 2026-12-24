// Prática: conferir a frase pelo microfone, gravar, editar notas e achar o nome do acorde.
{
const F=window.fraseado,{st,save,mod,pretty,esc,toast,KJ,P,mt}=F,$=i=>document.getElementById(i);
const micErr=e=>e?.name==='NotAllowedError'?'O microfone está bloqueado. Libere o acesso nas permissões do site e tente de novo.':e?.name==='NotFoundError'?'Não encontrei um microfone neste aparelho.':'Não foi possível usar o microfone aqui. No endereço oficial do app, no navegador do celular, ele funciona.';
const getMic=()=>navigator.mediaDevices?.getUserMedia?navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}):Promise.reject({name:'sem'});
const nn=m=>pretty(KJ[mod(Math.round(m),12)]);

/* ---------- Conferir ---------- */
/* frames: [tempo, nota ou null]. Procura o atraso total (som, reação do aparelho) que mais combina */
function grade(ph,tk,t0,frames){
 const tun=F.tunP(ph),ns=ph.notes.map((n,i)=>({i,a:t0+n.t*tk,b:t0+(n.t+n.d)*tk,m:F.midi(n,tun),x:n.a==='x',tr:n.a==='t'?tun[n.s]+n.u:null,short:n.d*tk<.11})).filter(n=>!n.x);
 const same=(m,n)=>{const d=q=>Math.abs(mod(m-q+6,12)-6);return d(n.m)<.6||(n.tr!=null&&d(n.tr)<.6)},heard=frames.filter(f=>f[1]!=null);
 let off=0,bs=-1;for(let o=-.05;o<=.4;o+=.01){let s=0,j=0;for(const[t,m]of heard){const u=t-o;while(j<ns.length-1&&ns[j].b<=u)j++;if(u>=ns[j].a&&u<ns[j].b&&same(m,ns[j]))s++}if(s>bs+.5){bs=s;off=o}}
 return{off,notes:ns.map(n=>{const w=heard.filter(f=>f[0]-off>=n.a-.03&&f[0]-off<n.b+.03),ok=w.filter(f=>same(f[1],n)),need=Math.max(1,Math.min(3,Math.floor((n.b-n.a)/.05*.35)));
  if(n.short&&ok.length<need)return{i:n.i,r:'pass'};
  if(ok.length>=need)return{i:n.i,r:'ok'};
  if(w.length<Math.max(2,need))return{i:n.i,r:'mi'};
  const c={};w.forEach(f=>{const k=mod(Math.round(f[1]),12);c[k]=(c[k]||0)+1});return{i:n.i,r:'no',h:+Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0],w:mod(n.m,12)}})}}
let ck=null;
function ckEnd(){if(!ck)return;const c=ck;ck=null;clearInterval(c.i);c.s.getTracks().forEach(t=>t.stop());c.n.disconnect();$(c.id+'-ck').textContent='Conferir com o microfone';const box=$(c.id+'-chk');
 if(!c.done||c.t0==null){box.hidden=true;return}
 const g=grade(c.ph,60/mt(c.ph).bt/c.bpm,c.t0,c.fr),ev=g.notes.filter(n=>n.r!=='pass'),ok=ev.filter(n=>n.r==='ok').length,no=g.notes.filter(n=>n.r==='no'),mi=g.notes.filter(n=>n.r==='mi');
 for(const n of g.notes)if(n.r!=='pass')$(c.id+'-tab').querySelector(`[data-i="${n.i}"]`)?.classList.add(n.r);
 const pos=i=>{const n=c.ph.notes[i],{bl,bt}=mt(c.ph);return`compasso ${Math.floor(n.t/bl)+1}, tempo ${Math.floor(n.t%bl/bt)+1}`};
 box.innerHTML=!c.fr.some(f=>f[1]!=null)?'<p class="tip"><b>Não ouvi nenhuma nota.</b> Aproxime o aparelho do instrumento e tente de novo.</p>':`<div class="tip"><b>${ok} de ${ev.length} notas certas.</b>${no.length?`<p style="margin-top:8px">Diferentes: ${no.slice(0,6).map(n=>`${pos(n.i)}, ouvi ${nn(n.h)} no lugar de ${nn(n.w)}`).join('; ')}${no.length>6?'; e outras':''}.</p>`:''}${mi.length?`<p style="margin-top:8px">Não ouvi: ${mi.slice(0,6).map(n=>pos(n.i)).join('; ')}${mi.length>6?'; e outras':''}.</p>`:''}${ev.length<g.notes.length?'<p style="margin-top:8px">Notas rápidas demais para avaliar ficaram de fora. Diminua o andamento para incluí-las.</p>':''}${ok===ev.length?`<p style="margin-top:8px">Frase limpa a ${c.bpm} BPM.</p>`:''}<p style="margin-top:8px;color:var(--soft)">Confere a altura das notas, em qualquer oitava. Barulho em volta pode atrapalhar.</p></div>`;box.hidden=false}
async function check(id,pl){if(ck)return F.stop();F.stop();if(rec)return toast('Pare a gravação primeiro.');F.audio();let s;try{s=await getMic()}catch(e){return toast(micErr(e))}
 if($(id+'-play').closest('section').hidden||ck){s.getTracks().forEach(t=>t.stop());return}
 F.stop();const ac=F.ac(),n=ac.createMediaStreamSource(s),a=ac.createAnalyser(),b=new Float32Array(4096),ph=pl.ph;a.fftSize=4096;n.connect(a);
 const c={id,ph,s,n,fr:[],bpm:pl.bpm(),t0:null,done:false};ck=c;P.at0=null;
 c.i=setInterval(()=>{a.getFloatTimeDomainData(b);const p=F.pitch(b,ac.sampleRate);c.fr.push([ac.currentTime-b.length/ac.sampleRate/2,p?69+12*Math.log2(p.f/440):null]);if(c.t0==null&&P.at0!=null&&ac.currentTime>=P.at0-.2)c.t0=P.at0},30);
 $(id+'-ck').textContent='Parar';const box=$(id+'-chk');box.innerHTML='<p class="tip">Use fone de ouvido. Depois da contagem, toque a frase uma vez junto com o clique.</p>';box.hidden=false;document.querySelectorAll(`#${id}-tab .ok,#${id}-tab .no,#${id}-tab .mi`).forEach(e=>e.classList.remove('ok','no','mi'));
 let last=-1;const end=ph.notes.length-1;
 F.play({ph,force:true,mute:true,once:true,bpm:()=>c.bpm,setBpm(){},state(on){if(!on){c.done=last>=end;const w=c.done?250:0;setTimeout(()=>ck===c&&ckEnd(),w)}},mark(k){if(k>=0)last=k;pl.mark(k)}})}
for(const pl of F.players){const id=pl===F.G?'g':'l';$(id+'-ck').onclick=()=>check(id,pl)}

/* ---------- Gravações: microfone e banda no mesmo arquivo, guardados no aparelho ---------- */
let dbp;const db=()=>dbp??=new Promise((ok,no)=>{const r=indexedDB.open('fraseado',1);r.onupgradeneeded=()=>r.result.createObjectStore('rec',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>{dbp=null;no(r.error)}});
const tx=async(m,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('rec',m),q=f(t.objectStore('rec'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})};
let rec=null,wait=false;const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
async function record(what){if(rec)return recStop();if(wait)return;wait=true;F.stop();F.audio();let s;
 try{if(!window.MediaRecorder)throw{name:'sem'};s=await getMic()}catch(e){wait=false;return toast(micErr(e))}wait=false;
 const ac=F.ac(),d=ac.createMediaStreamDestination(),n=ac.createMediaStreamSource(s),g=ac.createGain(),dl=ac.createDelay(1),b=ac.createGain();
 // o que se toca chega atrasado; a banda é atrasada no arquivo pela mesma medida aproximada
 dl.delayTime.value=Math.min(.4,(ac.outputLatency||.03)+(ac.baseLatency||.01)+.02);g.gain.value=1.4;b.gain.value=.7;n.connect(g).connect(d);F.out().connect(dl);dl.connect(b).connect(d);
 let r;try{r=new MediaRecorder(d.stream)}catch(e){s.getTracks().forEach(t=>t.stop());return toast(micErr())}
 const ch=[],t0=Date.now(),name=what==='s'?st.song.name||'Música':what==='g'?'Frase do gerador':'Frase da biblioteca';r.ondataavailable=e=>e.data.size&&ch.push(e.data);
 r.onstop=async()=>{clearInterval(rec.i);s.getTracks().forEach(t=>t.stop());n.disconnect();F.out().disconnect(dl);const x=rec;rec=null;$('recbar').hidden=true;const dur=(Date.now()-t0)/1000;if(dur<1||!ch.length)return;
  try{await tx('readwrite',o=>o.put({id:t0,name,dur,blob:new Blob(ch,{type:r.mimeType||'audio/webm'})}));toast('Gravação guardada.','Ouvir',()=>location.hash='gravacoes');if(!$('gravacoes').hidden)recs()}catch{toast('Não consegui guardar a gravação neste navegador.')}};
 rec={r,i:setInterval(()=>{const t=(Date.now()-t0)/1000;$('rec-t').textContent='Gravando '+mmss(t);if(t>600)recStop()},250)};s.getTracks()[0].onended=recStop;r.start(1000);$('rec-t').textContent='Gravando 0:00';$('recbar').hidden=false;
 if(what==='s')F.playS();else(what==='g'?F.G:F.L).toggle();toast('Use fone de ouvido para o som da banda não entrar duas vezes.')}
function recStop(){if(!rec)return;F.stop();if(rec.r.state!=='inactive')rec.r.stop()}
$('rec-x').onclick=recStop;document.querySelectorAll('[data-rec]').forEach(b=>b.onclick=()=>record(b.dataset.rec));
let urls=[];
async function recs(){let l;try{l=(await tx('readonly',o=>o.getAll())).sort((a,b)=>b.id-a.id)}catch{$('r-out').innerHTML='<p style="margin-top:12px">Este navegador não permite guardar gravações aqui.</p>';return}
 urls.forEach(URL.revokeObjectURL);urls=l.map(x=>URL.createObjectURL(x.blob));
 $('r-out').innerHTML=l.length?`<ul class="saved recs">${l.map((x,i)=>`<li><label>Nome<input type="text" id="rn-${+x.id}" data-n="${i}" maxlength="80" value="${esc(x.name)}"></label><button data-d="${i}">Baixar</button><button data-x="${i}">Excluir</button><p>${new Date(x.id).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}, ${mmss(x.dur)}</p><audio controls preload="metadata" src="${urls[i]}"></audio></li>`).join('')}</ul><p style="margin-top:14px;color:var(--soft)">As gravações ficam só neste aparelho e não entram na cópia de segurança. Baixe as que quiser guardar.</p>`:'<p style="margin-top:12px">Nenhuma gravação ainda. Em uma música ou em uma frase, toque em “Gravar junto”.</p>';
 $('r-out').onchange=e=>{const i=e.target.dataset.n;if(i){l[i].name=e.target.value;tx('readwrite',o=>o.put(l[i])).catch(()=>toast('Não consegui salvar o nome.'))}};
 $('r-out').onclick=async e=>{const{d,x}=e.target.dataset;if(d){const y=l[d];F.saveFile(y.blob,`${y.name}.${/mp4|aac/.test(y.blob.type)?'m4a':/ogg/.test(y.blob.type)?'ogg':'webm'}`)}
  if(x){const y=l[x];await tx('readwrite',o=>o.delete(y.id));recs();toast('Gravação excluída.','Desfazer',async()=>{await tx('readwrite',o=>o.put(y));recs()})}}}

/* ---------- Editor de notas (gerador) ---------- */
let ed=null; // índice da nota escolhida
const E=$('ed'),TEC={'':'Normal',h:'Ligado',s:'Slide',t:'Trinado',x:'Abafada'};
const fix=ns=>ns.map((n,k)=>{const p=ns[k-1],o={...n};if((o.a==='h'||o.a==='s')&&!(p&&p.a!=='x'&&p.s===o.s&&p.f!==o.f&&p.t+p.d===o.t))o.a='';if(o.a==='t'){if(o.f>22)o.a='';else if(!(o.u>o.f&&o.u<=o.f+2))o.u=o.f+2}if(o.a!=='t')delete o.u;return o});
function put(ns,i){const g=F.G.ph,n={...g,notes:fix(ns)};delete n.key;delete n.tip;if(!F.okPh(n))return toast('Essa mudança deixaria a frase sem notas.');ed=Math.max(0,Math.min(ns.length-1,i));if(P.pl===F.G)F.stop();F.setG(n);show()}
function show(){const on=ed!=null;E.hidden=!on;$('g-tab').classList.toggle('edit',on);$('g-ed').textContent=on?'Fechar editor':'Editar notas';document.querySelectorAll('#g-tab .ed').forEach(e=>e.classList.remove('ed'));if(!on)return;const ph=F.G.ph,n=ph.notes[ed],T=F.tunP(ph),nx=ph.notes[ed+1],end=nx?nx.t:ph.bars*mt(ph).bl;$('g-tab').querySelector(`[data-i="${ed}"]`)?.classList.add('ed');
 const foc=document.activeElement?.dataset?.e,s=(k,l,v,a,b)=>`<div class="st"><span>${l} <b>${v}</b></span><button data-e="${k}-" aria-label="${a}">−</button><button data-e="${k}+" aria-label="${b}">+</button></div>`,D={1:'¼ de tempo',2:'½ tempo',3:'¾ de tempo',4:'1 tempo'};
 E.innerHTML=`<div class="row" style="margin:0"><button data-e="p" aria-label="Nota anterior">‹</button><strong style="flex:1;text-align:center">Nota ${ed+1} de ${ph.notes.length}: ${n.a==='x'?'abafada':nn(F.midi(n,T))}</strong><button data-e="n" aria-label="Próxima nota">›</button></div>
 <div class="g4">${s('f','Casa',n.f,'Uma casa abaixo','Uma casa acima')}${s('s','Corda',nn(T[n.s]),'Mesma nota na corda mais grave','Mesma nota na corda mais aguda')}${s('d','Duração',mt(ph).bt===4&&D[n.d]||n.d+' partes','Mais curta','Mais longa')}<label style="font-weight:400">Técnica<select data-e="a">${Object.entries(TEC).map(([k,x])=>`<option value="${k}"${k===n.a?' selected':''}>${x}</option>`).join('')}</select></label></div>
 <div class="row"><button data-e="split"${n.d<2?' disabled':''}>Dividir em duas</button><button data-e="add"${end<=n.t+n.d?' disabled':''}>Preencher pausa</button><button data-e="del">Apagar nota</button><button data-e="u">Desfazer</button></div><p style="margin-top:10px;font-size:15px">Toque em um número da tablatura para escolher a nota.</p>`;
 if(foc)E.querySelector(`[data-e="${foc}"]`)?.focus({preventScroll:true})}
function beep(){const ph=F.G.ph;if(P.pl||!ph.notes[ed])return;F.audio();F.sound([{...ph.notes[ed],a:ph.notes[ed].a==='x'?'x':''}],0,F.ac().currentTime+.03,.12,F.tunP(ph))}
E.onclick=e=>{const k=e.target.closest('button')?.dataset.e;if(!k)return;const ph=F.G.ph,ns=ph.notes.map(n=>({...n})),n=ns[ed],nx=ns[ed+1],T=F.tunP(ph),end=nx?nx.t:ph.bars*mt(ph).bl;
 if(k==='p'||k==='n'){ed=mod(ed+(k==='n'?1:-1),ns.length);show();return beep()}
 if(k==='u'){$('undo').click();ed=Math.min(ed,F.G.ph.notes.length-1);return show()}
 if(k==='f+'||k==='f-'){n.f+=k==='f+'?1:-1;if(n.f<0||n.f>22)return toast('Fim do braço.')}
 if(k==='s+'||k==='s-'){const s=n.s+(k==='s+'?1:-1);if(s<0||s>=T.length)return toast('Não há mais cordas desse lado.');const f=F.midi(n,T)-T[s];if(f<0||f>22)return toast('Essa nota não existe na corda ao lado.');n.s=s;n.f=f}
 if(k==='d-'){if(n.d<2)return toast('Já é a menor duração.');n.d--}
 if(k==='d+'){if(n.t+n.d<end)n.d++;else if(nx&&nx.d>1){n.d++;nx.t++;nx.d--}else return toast(nx?'A próxima nota já é a mais curta. Apague-a para ter espaço.':'A frase termina aqui.')}
 if(k==='split'){const h=Math.ceil(n.d/2);ns.splice(ed+1,0,{...n,t:n.t+h,d:n.d-h,a:n.a==='x'?'x':''});n.d=h}
 if(k==='add')ns.splice(ed+1,0,{t:n.t+n.d,d:Math.min(4,end-n.t-n.d),s:n.s,f:n.f,a:''});
 if(k==='del')ns.splice(ed,1);
 put(ns,k==='split'||k==='add'?ed+1:ed);if(k!=='del'&&k[0]!=='d')beep()};
E.onchange=e=>{if(e.target.dataset.e!=='a')return;const ns=F.G.ph.notes.map(n=>({...n})),v=e.target.value;ns[ed].a=v;if(v==='t')ns[ed].u=ns[ed].f+2;const o=fix(ns)[ed].a;put(ns,ed);if(o!==v)toast('Ligado e slide pedem a nota anterior na mesma corda, em outra casa e sem pausa.');else beep()};
$('g-tab').addEventListener('click',e=>{const g=e.target.closest('[data-i]');if(ed!=null&&g){ed=+g.dataset.i;show();beep()}});
$('g-ed').onclick=()=>{ed=ed==null?0:null;show();if(ed!=null)E.scrollIntoView({block:'nearest'})};
$('l-ed').onclick=()=>{const p={...F.L.ph};delete p.name;delete p.key;F.stop();F.openPh(p);F.G.setBpm(F.L.bpm());location.hash='gerador';setTimeout(()=>{ed=0;show();E.scrollIntoView({block:'center'})},60)};
F.hooks.push(()=>setTimeout(()=>ed!=null&&show()));
F.onset.push(pl=>{if(pl===F.G&&ed!=null)setTimeout(()=>{if(ed==null)return;ed=Math.min(ed,F.G.ph.notes.length-1);show()})});

/* ---------- Achar acorde pelas casas marcadas ---------- */
if(!Array.isArray(st.find?.fr)||st.find.fr.length!==6)st.find={fr:[-1,3,2,0,1,0],at:1};
/* Nomes possíveis para um conjunto de notas; o baixo decide a ordem */
function identify(fr,T){const on=fr.map((f,s)=>f<0?null:T[s]+f).filter(x=>x!=null);if(!on.length)return{pcs:[],l:[]};const pcs=[...new Set(on.map(m=>m%12))],b=on[0]%12,l=[];
 for(const r of pcs)for(const[q,x]of Object.entries(F.Q)){const w=x.iv.map(i=>(r+i)%12),five=(r+x.iv[2])%12;if(!pcs.every(p=>w.includes(p)))continue;const miss=w.filter(p=>!pcs.includes(p));if(miss.length&&!(x.opt&&miss.length===1&&miss[0]===five&&x.dg[2]===5))continue;l.push({r,q,b,c:(r===b?0:2)+miss.length+x.iv.length*.1+(q==='°'&&r!==b?1:0)})}
 return{pcs:on.map(m=>m%12).filter((p,i,a)=>a.indexOf(p)===i),b,l:l.sort((a,b)=>a.c-b.c).slice(0,5)}}
const fname=x=>F.cname(x.r,x.q)+(x.b!==x.r?'/'+F.nm(x.r,x.q)[x.b]:'');
F.acharV=()=>{const T=F.GT(),{fr,at}=st.find,l=identify(fr,T),ss=[5,4,3,2,1,0],cols=[0,1,2,3,4].map(i=>at+i);
 const grid=`<div class="row" style="margin-top:4px"><span style="flex:1">Marque onde estão os dedos.</span><button data-fa="-"${at<2?' disabled':''} aria-label="Casas mais perto da pestana">−</button><b>Casas ${at} a ${at+4}</b><button data-fa="+"${at>10?' disabled':''} aria-label="Casas mais perto do corpo">+</button></div>
 <div class="fgrid"><span></span><span>solta</span>${cols.map(c=>`<span>${c}</span>`).join('')}${ss.map(s=>`<span>${F.strN(T[s])}</span><button data-fs="${s}" data-ff="${fr[s]===0?-1:0}" aria-pressed="${fr[s]===0}" aria-label="Corda ${6-s}, ${fr[s]===0?'solta, toque para abafar':fr[s]<0?'abafada, toque para soltar':'tocada na casa '+fr[s]+', toque para deixar solta'}">${fr[s]===0?'○':fr[s]<0?'×':'·'}</button>${cols.map(c=>`<button data-fs="${s}" data-ff="${c}" aria-pressed="${fr[s]===c}" aria-label="Corda ${6-s}, casa ${c}">${fr[s]===c?nn(T[s]+c):''}</button>`).join('')}`).join('')}</div>
 <div class="row" style="margin-top:12px"><button data-fc>Limpar</button></div>`;
 const out=l.l.length?`<h2 class="reg">${esc(fname(l.l[0]))}</h2><p style="margin-top:6px">Notas: ${l.pcs.map(p=>F.nm(l.l[0].r,l.l[0].q)[p]).join(', ')}, da grave para a aguda.</p><div class="row" style="margin-top:12px"><button data-fv="0">Ver outras formas</button><button data-fk="0">Salvar acorde</button></div>${l.l.length>1?`<p style="margin-top:16px">Também pode ser: ${l.l.slice(1).map((x,i)=>`<button data-fv="${i+1}">${esc(fname(x))}</button>`).join(' ')}</p>`:''}`:l.pcs.length?`<p class="tip" style="margin-top:20px">${l.pcs.length<2?'Marque pelo menos duas notas diferentes.':`As notas ${l.pcs.map(p=>pretty(KJ[p])).join(', ')} não formam um dos acordes que o app conhece.`}</p>`:'<p class="tip" style="margin-top:20px">Nenhuma corda tocada ainda.</p>';
 F.found=l.l;return grid+out};
F.acharCur=()=>{const T=F.GT(),{fr}=st.find,l=identify(fr,T).l[0],on=fr.map((f,s)=>f<0?-1:s).filter(s=>s>=0);if(!on.length)return null;const r=l?l.r:(T[on[0]]+fr[on[0]])%12,q=l?l.q:'',x=F.info(r,q,[...fr],T);return x||{r,q,fr:[...fr],T,on,m:Math.min(...fr.filter(f=>f>0),99),pos:0}};
F.acharClick=b=>{const d=b.dataset,f=st.find;if(d.fa)f.at+=d.fa==='+'?1:-1;else if(d.ff!=null){const v=+d.ff;f.fr[d.fs]=f.fr[d.fs]===v&&v>0?-1:v}else if('fc'in d)f.fr=[-1,-1,-1,-1,-1,-1];else if(d.fv!=null){const x=F.found[d.fv];Object.assign(st.vl,{root:x.r,q:x.q,view:'formas',f:'all'});F.rchords();return true}else if(d.fk!=null){const x=F.found[0],T=F.GT(),y=F.info(x.r,x.q,[...f.fr],T);if(!y){toast('Essa forma pede mais de quatro dedos.');return true}if(!st.chords.some(c=>c.root===x.r&&c.q===x.q&&c.fr.join()===f.fr.join()))st.chords.push({root:x.r,q:x.q,fr:[...f.fr],...(T.join()==='40,45,50,55,59,64'?{}:{T:[...T]})});save();toast('Acorde salvo.');return true}else return false;
 save();F.rchords();const s=d.ff!=null?`[data-fs="${d.fs}"][data-ff="${d.ff}"]`:d.fa?`[data-fa="${d.fa}"]`:null;const el=(s&&document.querySelector('#a-out '+s))||(d.ff!=null?document.querySelector(`#a-out [data-fs="${d.fs}"]`):null);el?.focus({preventScroll:true});return true};

F.onroute.push(v=>{if(rec&&v!=='palco')recStop();if(ed!=null&&v!=='gerador'){ed=null;show()}if(v==='gravacoes')recs()});
addEventListener('pagehide',recStop);
Object.assign(F,{grade,identify,micErr,getMic,record,recStop});
}
