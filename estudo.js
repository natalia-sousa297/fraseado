// Área de estudo: treino do dia, treino de ouvido, afinador e progresso.
{
const F=window.fraseado,{st,save,mod,pretty,esc,toast,KM,KJ,Q,SC,INS,TNS,day,R,pick}=F,$=i=>document.getElementById(i);
const now=()=>location.hash.slice(1)||'gerador',mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const plural=(n,a,b)=>n+' '+(n===1?a:b);

/* ---------- Treino do dia ---------- */
const DUR=[120,180,120,180],STEP=['Aquecer','Frase','Acorde','Trocas'];
const seeded=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(),16777619);return n=>{h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;return(h>>>0)%n}};
const TROCAS=[['G','D'],['C','G'],['Am','F'],['Em','C'],['D','A'],['Bm','G'],['F','C'],['E','A'],['Dm','G7'],['C7M','Am7']],NOVOS=['Fadd9','Cadd9','Bm7','F7M','C#m','Bb','F#m','G7sus4','A9','Dm9','E7sus4','Cm','Bm7b5','D6'];
const okTr=t=>t&&t.d===day()&&t.ins===st.ins&&t.tn===st.tn&&Array.isArray(t.left)&&t.left.length===4&&F.okPh(t.ph);
let cur=0,tm=null,last=0;
function seqPh(ns,scale,root,tun){const n=ns.slice(0,32);return{scale,root,level:st.g.level,bars:Math.ceil(n.length/8),tun,notes:n.map((z,i)=>({t:i*2,d:i===n.length-1?16-(i*2)%16:2,s:z.s,f:z.f,a:''}))}}
function plan(){if(okTr(st.tr))return;const r=seeded(day()+st.ins),scale=['pmin','pmaj','min','maj'][r(4)],root=r(12),tun=F.tunOf(),L=st.g.level;
 let ph;if(st.ins==='b4'&&st.tn==='std'){const col=r(4),fr=L*5+r(5);ph=F.libRow(`L${col}-${fr}`).ph}else if(st.ins==='g'&&st.tn==='std')ph=F.libRow(`V${r(4)}-${L*5+r(5)}`).ph;else ph=F.generate({scale,root,level:L,bars:2,start:-1,tun});
 st.tr={d:day(),ins:st.ins,tn:st.tn,left:[...DUR],scale,root,ph,ch:NOVOS[r(NOVOS.length)],tc:r(TROCAS.length)};save()}
const T={ph:null,state:on=>$('t-play').textContent=on?'Parar exemplo':'Ouvir',mark(k){document.querySelectorAll('#t-tab .on').forEach(e=>e.classList.remove('on'));const p=T.tab;if(!p||k<0)return;let j=k;if(T.solo){j=-1;p.notes.forEach((n,i)=>{if(n.t<=k&&n.t+n.d>k)j=i})}$('t-tab').querySelector(`[data-i="${j}"]`)?.classList.add('on')}};
F.bpmRow('t',T);let cards=[];
function stepShow(){plan();if(F.P.pl===T)F.stop();const t=st.tr,g=st.ins==='g',tun=F.tunOf(),c=F.parseCh(t.ch),two=TROCAS[t.tc].map(F.parseCh);cards=[];T.tab=null;T.solo=false;T.loop=false;let ti,de;
 if(cur===0){ti=`${SC[t.scale].n} de ${F.keyName(t.scale,t.root)}`;de='Suba e desça devagar, com todas as notas no mesmo volume. Comece a 60 BPM e só aumente se estiver limpo.';const p=F.pool(t.scale,t.root,F.autoStart(t.scale,t.root,tun),tun),a=p.slice(Math.max(0,p.findIndex(n=>!n.deg)));const up=a.slice(0,9);T.tab=seqPh([...up,...up.slice(0,-1).reverse()].slice(0,16),t.scale,t.root,tun);T.setBpm(60)}
 if(cur===1){ti='Frase de hoje, em '+F.keyName(t.ph.scale,t.ph.root);de=t.ph.tip||'Ouça primeiro, cante a frase e depois toque. Divida em pedaços de quatro notas se travar.';T.tab=t.ph;T.setBpm(Math.max(50,(t.ph.bpm||80)-15))}
 if(cur===2){ti=(g?'Acorde novo: ':'Arpejo de ')+F.cname(c.r,c.q);
  if(g){de='Três formas do mesmo acorde. Monte uma, solte a mão e monte de novo, até sair sem olhar.';const l=[];for(const x of F.voicings(c.r,c.q)){if(x.wide||x.on.length<4)continue;if(l.every(y=>Math.abs(y.pos-x.pos)>2))l.push(x);if(l.length===3)break}cards=l.length?l:F.voicings(c.r,c.q).slice(0,3)}
  else{de=`As notas de ${F.cname(c.r,c.q)}: ${Object.entries(F.nm(c.r,c.q)).sort((a,b)=>mod(a[0]-c.r,12)-mod(b[0]-c.r,12)).map(x=>x[1]).join(', ')}. Diga o nome de cada uma enquanto toca.`;const iv=Q[c.q].iv,m=Q[c.q].m,p=F.poolBy(pc=>iv.indexOf(mod(pc-c.r,12)),F.autoStart(m?'min':'maj',c.r,tun),tun),a=p.slice(Math.max(0,p.findIndex(n=>!n.deg)));const s=[...a,...a.slice(1,-1).reverse()],o=[];while(o.length<16)o.push(s[o.length%s.length]);T.tab={...seqPh(o,m?'min':'maj',c.r,tun),nm:F.nm(c.r,c.q)}}T.setBpm(60)}
 if(cur===3){ti='Trocas: '+TROCAS[t.tc].join(' e ');const xs=F.chRoute(two,{reg:1,sp:true}),segs=[0,1,2,3].map(i=>({t:i*16,len:16,c:two[i%2],x:xs[i%2]}));T.solo=T.loop=true;
  if(g){de='Um compasso para cada acorde. Prepare os dedos no ar durante o tempo 4.';cards=xs;T.ph=F.arrange(segs,4,F.RIT.pop,()=>({dr:1,gt:1}),null)}
  else{de='Acompanhe a mudança dos acordes: a primeira nota de cada compasso é a tônica.';T.tab=F.follow(segs,4,st.g.level,tun,st.ins);T.ph=F.arrange(segs,4,F.RIT.pop,()=>({dr:1,gt:1,ph:1}),T.tab)}T.setBpm(70)}
 if(cur<3)T.ph=T.tab;T.count=true;
 $('t-t').textContent=ti;$('t-d').textContent=de;$('t-play').hidden=!T.ph;$('t-bpm').hidden=!T.ph;$('t-chs').innerHTML=cards.map((x,i)=>`<div class="ch"><button data-p="${i}" aria-label="Ouvir ${esc(F.title(x))}"><strong>${esc(F.title(x))}</strong>${F.dia(x)}</button><p>${F.txt(x)}</p></div>`).join('');
 drawT();tick()}
function drawT(){if(now()!=='treino')return;if(T.tab)F.drawTab($('t-tab'),T.tab);else{$('t-tab').innerHTML='';$('t-tab').style.height=0}}
function tick(){const l=st.tr.left;$('t-clock').textContent=mmss(Math.ceil(l[cur]));$('t-go').textContent=tm?'Pausar':l[cur]<=0?'Refazer':l[cur]<DUR[cur]?'Continuar':'Começar';$('t-next').hidden=cur===3;
 $('t-steps').innerHTML=STEP.map((n,i)=>`<li><button data-s="${i}" class="${l[i]<=0?'done':''}" aria-pressed="${i===cur}">${n}${l[i]<=0?'<span style="position:absolute;clip-path:inset(50%)"> concluída</span>':''}</button></li>`).join('')}
function pause(){if(!tm)return;clearInterval(tm.i);F.practiced(tm.s);tm=null;F.P.timer=false;save()}
function start(){F.audio();if(st.tr.left[cur]<=0)st.tr.left[cur]=DUR[cur];last=Date.now();tm={s:0,i:setInterval(()=>{const n=Date.now(),d=Math.min((n-last)/1000,st.tr.left[cur]);last=n;tm.s+=d;st.tr.left[cur]-=d;
 if(st.tr.left[cur]<=0){pause();if(F.P.pl===T)F.stop();F.voice(64,F.ac().currentTime+.05,.5,.8);F.voice(69,F.ac().currentTime+.3,.9,.8);if(st.tr.left.every(x=>x<=0)){tick();toast('Treino de hoje concluído. Até amanhã!');return}if(cur<3){cur++;stepShow();start();toast(`Próxima etapa: ${STEP[cur]}.`)}}
 $('t-clock').textContent=mmss(Math.ceil(st.tr.left[cur]))},250)};F.P.timer=true;tick()}
$('t-go').onclick=()=>{if(tm){pause();if(F.P.pl===T)F.stop();tick()}else start()};
$('t-next').onclick=()=>{const r=!!tm;pause();cur++;stepShow();if(r)start()};
$('t-steps').onclick=e=>{const b=e.target.closest('[data-s]');if(b){pause();cur=+b.dataset.s;stepShow()}};
$('t-play').onclick=()=>F.P.pl===T?F.stop():F.play(T);
$('t-chs').onclick=e=>{const b=e.target.closest('[data-p]');if(b)F.hear(cards[b.dataset.p])};

/* ---------- Treino de ouvido ---------- */
const IVN=['','Segunda menor','Segunda maior','Terça menor','Terça maior','Quarta justa','Trítono','Quinta justa','Sexta menor','Sexta maior','Sétima menor','Sétima maior','Oitava'];
const EAR={mm:{n:'Maior ou menor',q:'O acorde é maior ou menor?',o:[['Maior',[0,4,7]],['Menor',[0,3,7]]]},
 i1:{n:'Intervalos, fácil',q:'Qual é o intervalo entre as duas notas?',iv:[3,4,5,7,12]},i2:{n:'Intervalos, todos',q:'Qual é o intervalo entre as duas notas?',iv:[1,2,3,4,5,6,7,8,9,10,11,12]},
 tp:{n:'Tipo de acorde',q:'Que tipo de acorde é este?',o:[['Maior',[0,4,7]],['Menor',[0,3,7]],['Com sétima (7)',[0,4,7,10]],['Sétima maior (7M)',[0,4,7,11]],['Menor com sétima (m7)',[0,3,7,10]],['Diminuto (°)',[0,3,6,9]]]}};
for(const k of['i1','i2'])EAR[k].o=EAR[k].iv.map(i=>[IVN[i],[0,i]]);
$('e-mode').innerHTML=Object.entries(EAR).map(([k,e])=>`<option value="${k}">${e.n}</option>`).join('');
let em='mm',qz=null,run=0;
function ask(){const e=EAR[em];let a;do a=R(e.o.length);while(e.o.length>4&&qz&&qz.a===a);qz={a,root:48+R(13),done:false};$('e-q').textContent=e.q;$('e-opts').innerHTML=e.o.map((x,i)=>`<button data-a="${i}">${x[0]}</button>`).join('');$('e-fb').textContent='';$('e-next').hidden=true;$('e-play').textContent='Ouvir';score()}
function score(){const s=st.ear[em]||{o:0,t:0};$('e-sc').textContent=s.t?`${s.o} acertos em ${s.t}, ${Math.round(s.o/s.t*100)}%. Sequência atual: ${run}.`:'Suas respostas ficam registradas aqui.'}
function playN(iv,root){F.stop();F.audio();const t=F.ac().currentTime+.06;if(iv.length===2){F.pluck(root,t,.8,.7);F.pluck(root+iv[1],t+.75,1.2,.7);[0,iv[1]].forEach(i=>F.pluck(root+i,t+2,1.8,.55))}else{iv.forEach((i,k)=>F.pluck(root+i,t+k*.018,2.2,.5));iv.forEach((i,k)=>F.pluck(root+i,t+2.3+k*.32,1.2,.6))}}
$('e-play').onclick=()=>{qz.heard=true;playN(EAR[em].o[qz.a][1],qz.root);$('e-play').textContent='Ouvir de novo'};
$('e-opts').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const i=+b.dataset.a,o=EAR[em].o;if(qz.done)return playN(o[i][1],qz.root);if(!qz.heard)return toast('Toque em “Ouvir” primeiro.');
 qz.done=true;const ok=i===qz.a,s=st.ear[em]||(st.ear[em]={o:0,t:0});s.t++;if(ok)s.o++;run=ok?run+1:0;b.classList.add(ok?'right':'wrong');$('e-opts').children[qz.a].classList.add('right');$('e-fb').textContent=ok?'Certo! Toque nas outras opções para comparar o som.':`Era ${o[qz.a][0].toLowerCase()}. Toque nas opções para comparar as duas.`;$('e-next').hidden=false;score();save()};
$('e-next').onclick=()=>{ask();$('e-play').onclick();$('e-play').focus()};$('e-mode').onchange=e=>{em=e.target.value;run=0;qz=null;ask()};

/* ---------- Afinador ---------- */
/* Altura da nota por autocorrelação normalizada: busca grossa a 1/4 da taxa, ajuste fino na taxa cheia */
function pitch(x,sr){let e=0;for(const v of x)e+=v*v;if(Math.sqrt(e/x.length)<.004)return null;
 const q=Math.max(1,Math.round(sr/12000)),n=Math.floor(x.length/q),y=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=0;j<q;j++)s+=x[i*q+j];y[i]=s/q}
 const nsdf=(a,l,W)=>{let r=0,m=0;for(let i=0;i<W;i++){const u=a[i],w=a[i+l];r+=u*w;m+=u*u+w*w}return m?2*r/m:0};
 const mx=Math.min(Math.floor(sr/q/27),n>>1),W=n-mx,c=[];for(let l=0;l<=mx;l++)c[l]=nsdf(y,l,W);
 let l=1;while(l<mx&&c[l]>0)l++;const pk=[];for(l=Math.max(l,3);l<mx;l++)if(c[l]>c[l-1]&&c[l]>=c[l+1]&&c[l]>0)pk.push(l);if(!pk.length)return null;
 const top=Math.max(...pk.map(p=>c[p]));if(top<.8)return null;const p0=pk.find(p=>c[p]>=top*.93),mxF=x.length>>1;
 // vários períodos aumentam a precisão
 let L=p0*q,k=1;const fine=(g,w)=>{let b=-1,bl=0;const v={};for(let i=Math.max(2,Math.floor(g-w));i<=Math.min(mxF-1,g+w);i++){v[i]=nsdf(x,i,x.length-mxF);if(v[i]>b){b=v[i];bl=i}}const a=v[bl-1],d=v[bl+1];return a==null||d==null?bl:bl+(a-d)/(2*(a-2*b+d))};
 L=fine(L,q*1.5);while(L*(k*2)<mxF-4&&k<8){k*=2;L=fine(L*k,Math.max(2,Math.min(q,L*.1)))/k}
 return{f:sr/L,c:top}}
let mic=null,ua=null,hist=[],lastN=0;
function strs(){const t=F.tunOf();$('u-tun').textContent=`${INS[st.ins].n}, afinação ${TNS[st.tn].toLowerCase()}`;$('u-str').innerHTML=t.map((m,i)=>`<button data-m="${m}">${F.strN(m)}<span style="font-size:13px;color:var(--soft)"> ${i===t.length-1?'aguda':i?'':'grave'}</span></button>`).join('')}
function show(p){const box=document.querySelector('.tuner');if(!p){if(Date.now()-lastN>1500){$('u-pin').style.opacity=0;box.classList.remove('ok');$('u-msg').textContent='Toque uma corda por vez.'}return}
 lastN=Date.now();const m=69+12*Math.log2(p.f/440);if(hist.length&&Math.abs(m-hist.at(-1))>.7)hist=[];hist.push(m);if(hist.length>5)hist.shift();const s=[...hist].sort((a,b)=>a-b)[hist.length>>1],t=F.tunOf(),near=t.reduce((a,b)=>Math.abs(b-s)<Math.abs(a-s)?b:a),tg=Math.abs(near-s)<1.5?near:Math.round(s),c=(s-tg)*100;
 $('u-note').textContent=F.strN(tg);$('u-pin').style.opacity=1;$('u-pin').style.left=50+Math.max(-50,Math.min(50,c))*.96+'%';const ok=Math.abs(c)<=5;box.classList.toggle('ok',ok);
 $('u-msg').textContent=ok?'Afinada':c<0?`Aperte a corda: ${Math.round(-c)} centésimos abaixo`:`Solte a corda: ${Math.round(c)} centésimos acima`;document.querySelectorAll('#u-str button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.m===tg))}
function micOff(){if(!mic)return;clearInterval(mic.i);mic.s.getTracks().forEach(t=>t.stop());mic.n.disconnect();mic=null;$('u-go').textContent='Ligar microfone';$('u-pin').style.opacity=0;$('u-note').textContent='–';document.querySelector('.tuner').classList.remove('ok');$('u-msg').textContent='Microfone desligado.'}
let asking=false;
async function micOn(){if(asking)return;asking=true;F.stop();F.audio();try{if(!navigator.mediaDevices?.getUserMedia)throw{name:'sem'};
  const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});if(now()!=='afinador'){s.getTracks().forEach(t=>t.stop());return}
  const ac=F.ac(),n=ac.createMediaStreamSource(s),a=ac.createAnalyser();a.fftSize=8192;n.connect(a);const b=new Float32Array(8192);hist=[];lastN=Date.now();mic={s,n,i:setInterval(()=>{a.getFloatTimeDomainData(b);show(pitch(b,ac.sampleRate))},90)};s.getTracks()[0].onended=micOff;$('u-go').textContent='Desligar microfone';$('u-msg').textContent='Toque uma corda por vez.'}
 catch(e){$('u-msg').textContent=e.name==='NotAllowedError'?'O microfone está bloqueado. Libere o acesso nas permissões do site e tente de novo. Enquanto isso, afine de ouvido com as notas abaixo.':e.name==='NotFoundError'?'Não encontrei um microfone neste aparelho. Afine de ouvido com as notas abaixo.':'Não foi possível usar o microfone aqui. Afine de ouvido com as notas abaixo.'}finally{asking=false}}
$('u-go').onclick=()=>mic?micOff():micOn();
$('u-str').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;micOff();F.stop();F.audio();const m=+b.dataset.m;F.pluck(m,F.ac().currentTime+.04,2.5,.8);document.querySelectorAll('#u-str button').forEach(x=>x.setAttribute('aria-pressed',x===b))};

/* ---------- Progresso ---------- */
const ago=n=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-n);return d};
function streak(){let n=0,i=st.log[day()]>=60?0:1;while(st.log[day(ago(i))]>=60){n++;i++}return n}
function progress(){const w=[6,5,4,3,2,1,0].map(i=>({d:ago(i),s:st.log[day(ago(i))]||0})),mx=Math.max(600,...w.map(x=>x.s)),min=s=>s>0&&s<60?'<1':Math.round(s/60),tot=w.reduce((a,x)=>a+x.s,0),all=Object.values(st.log).reduce((a,x)=>a+x,0);
 const b=Object.entries(st.best).map(([k,v])=>{if(k[0]!=='S'){const x=F.libRow(k);return x&&{k,v,n:x.n}}const s=st.saved.find(x=>'S'+x.id===k);return s&&{k,v,n:s.name}}).filter(Boolean).sort((a,b)=>b.v-a.v);
 const e=Object.entries(st.ear).filter(([k,s])=>EAR[k]&&s.t);
 $('p-out').innerHTML=`<div class="big"><div><b>${streak()}</b><span>${streak()===1?'dia seguido':'dias seguidos'}</span></div><div><b>${min(tot)}</b><span>minutos em 7 dias</span></div><div><b>${min(all)}</b><span>minutos no total</span></div></div>
 <h2>Últimos 7 dias</h2><div class="week">${w.map(x=>`<div><span>${x.s?min(x.s)+' min':''}</span><i style="height:${x.s/mx*110}px"></i><span>${['dom','seg','ter','qua','qui','sex','sáb'][x.d.getDay()]}</span></div>`).join('')}</div>
 <p style="margin-top:12px;color:var(--soft)">Conta o tempo com o som tocando ou com o relógio do treino ligado. Um dia vale para a sequência a partir de 1 minuto.</p>
 <h2 class="reg">Recordes de andamento</h2>${b.length?`<ul class="saved">${b.map(x=>`<li><strong>${esc(x.n)}</strong><strong>${+x.v} BPM</strong><button data-b="${esc(x.k)}">Praticar</button></li>`).join('')}</ul>`:'<p style="margin-top:8px">Nenhum recorde ainda. Em uma frase da biblioteca ou salva, toque em “Consegui neste BPM” quando sair limpa.</p>'}
 <h2 class="reg">Ouvido</h2>${e.length?`<ul class="saved">${e.map(([k,s])=>`<li><strong>${EAR[k].n}</strong><strong>${Math.round(s.o/s.t*100)}%</strong><span>${plural(+s.t,'resposta','respostas')}</span></li>`).join('')}</ul>`:'<p style="margin-top:8px">Responda no treino de ouvido para ver seus acertos aqui.</p>'}`}
$('p-out').onclick=e=>{const k=e.target.dataset?.b;if(!k)return;if(k[0]!=='S'){F.openLib(k);F.L.setBpm(st.best[k])}else{const s=st.saved.find(x=>'S'+x.id===k);if(s){F.openPh({...s.ph,key:k});F.G.setBpm(st.best[k]);location.hash='gerador'}}};

/* ---------- Página inicial do estudo ---------- */
function hub(){plan();const d=st.tr.left.filter(x=>x<=0).length,k=streak();
 const[ta,tn]=F.trilha();$('hub').innerHTML=[['aulas','Trilha de aulas',ta>=tn?'Concluída':ta?`${ta} de ${tn} aulas concluídas`:`${tn} aulas, do começo ao avançado`],['treino','Treino do dia',d===4?'Concluído hoje':d?`${d} de 4 etapas concluídas`:'10 minutos: aquecimento, frase, acorde e trocas'],['ouvido','Treino de ouvido','Maior ou menor, intervalos e tipos de acorde'],['afinador','Afinador',`Pelo microfone, para ${INS[st.ins].n.toLowerCase()}`],['gravacoes','Gravações','Ouça você tocando junto com a banda'],['progresso','Progresso',k?plural(k,'dia seguido','dias seguidos')+' de estudo':'Dias de estudo e recordes de andamento'],['mapa','Mapa da escala','Todas as notas no braço, da corda solta à casa 12'],['salvas','Frases salvas',st.saved.length?plural(st.saved.length,'frase guardada','frases guardadas'):'Nenhuma por enquanto']].map(([h,t,s])=>`<li><a href="#${h}"><div><b>${t}</b><span>${s}</span></div></a></li>`).join('')}
F.onroute.push(v=>{if(v!=='treino')pause();if(v!=='afinador')micOff();if(v==='estudo')hub();if(v==='treino'){plan();const i=st.tr.left.findIndex(x=>x>0);cur=i<0?0:i;stepShow()}if(v==='ouvido')ask();if(v==='afinador')strs();if(v==='progresso')progress()});
F.onins.push(()=>{pause();const v=now();if(v==='treino'){cur=0;stepShow()}if(v==='afinador')strs();if(v==='estudo')hub()});
F.hooks.push(drawT);
addEventListener('pagehide',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)micOff()});
Object.assign(F,{pitch,streak});
F.route();F.receive();
}
