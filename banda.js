// Ritmos, banda de acompanhamento, músicas e frases que seguem os acordes.
{
const F=window.fraseado,{st,save,mod,pretty,esc,toast,KM,KJ,Q,INS,pick}=F,$=i=>document.getElementById(i);

/* Cada linha tem 16 semicolcheias de um compasso 4/4.
 st: batida (D forte, d fraca, u para cima, x abafada) | p + f: polegar e dedos | arp: dedilhado
 k bumbo, s caixa, r aro, h chimbal (maiúscula = acento) | bs: baixo (1 tônica, 5 quinta, 3 terça, 8 oitava) */
const RIT={
 pop:{n:'Pop',bpm:92,st:'D...d.u...u.d.u.',k:'X.....x.X.....x.',s:'....X.......X...',h:'x.x.x.x.x.x.x.x.',bs:'1.....1.1...5...',tip:'A mão não para: no tempo 3 ela desce sem tocar as cordas.'},
 rock:{n:'Rock',bpm:116,st:'D.d.D.d.D.d.D.d.',k:'X.......X.x.....',s:'....X.......X...',h:'X.x.X.x.X.x.X.x.',bs:'1.1.1.1.1.1.1.1.',tip:'Tudo para baixo, com o punho solto e acento nos tempos.'},
 balada:{n:'Balada dedilhada',bpm:72,arp:'p.i.m.a.m.i.m.i.',k:'X.........x.....',s:'........X.......',h:'x...x...x...x...',bs:'1.......5.......',tip:'P é o polegar na corda grave. I, M e A são indicador, médio e anelar nas agudas.'},
 worship:{n:'Louvor',bpm:74,st:'D..ud.Du.ud.D.du',k:'X...X...X...X...',s:'....x.......x...',h:'..x...x...x...x.',bs:'1.1.1.1.1.1.1.1.',tip:'Comece fraco e cresça no refrão. A mão acompanha as semicolcheias.'},
 bossa:{n:'Bossa nova',bpm:66,p:'x...x...x...x...',f:'x..x..x...x..x..',k:'X..xX..xX..xX..x',r:'x..x..x...x..x..',h:'xxxxxxxxxxxxxxxx',bs:'1..55..11..55..1',tip:'O polegar marca o tempo e os dedos puxam as agudas juntos, em outro ritmo. Estude cada parte sozinha.'},
 samba:{n:'Samba',bpm:92,p:'x...x...x...x...',f:'x.x.xx.x.x.x.xx.',k:'x..xX..xx..xX..x',r:'x.x.xx.x.x.x.xx.',h:'XxxXXxxXXxxXXxxX',bs:'1..55..51..55..5',tip:'O acento cai no segundo tempo de cada par. Toque os dedos curtos, soltando a pressão.'},
 baiao:{n:'Baião',bpm:100,st:'D..u..d.D..u..d.',k:'X..x....X..x....',s:'......x.......x.',h:'XxXxXxXxXxXxXxXx',bs:'1..1..5.1..1..5.',tip:'A célula é longa, longa, curta. Conte 3, 3, 2 em semicolcheias.'},
 reggae:{n:'Reggae',bpm:76,cut:1,st:'....D.......D...',k:'........X.......',s:'........X.......',h:'x.x.x.x.x.x.x.x.',bs:'1.....5.1...5.3.',tip:'Toque só nos tempos 2 e 4 e solte os dedos logo depois, sem tirar da corda.'},
 funk:{n:'Funk',bpm:94,cut:1,st:'DxxuxuDxxuxuDxxu',k:'X..x..x...x..x..',s:'....X..x.x..X..x',h:'xxxxxxxxxxxxxxxx',bs:'1..1..8...1.5.8.',tip:'O abafado sai da mão esquerda, que só encosta nas cordas. A direita não para.'}};
if(!RIT[st.rit])st.rit='pop';
const on=(s,t)=>s&&s[t%16]!=='.'?s[t%16]:'';

/* Percussão sintetizada */
let noise,dr;
function kit(){const ac=F.ac();if(dr)return ac;noise=ac.createBuffer(1,ac.sampleRate*.4,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;dr=ac.createGain();dr.gain.value=.55;const c=ac.createDynamicsCompressor();dr.connect(c).connect(ac.destination);return ac}
function run(n,t,d){n.start(t);n.stop(t+d);F.live.add(n);n.onended=()=>F.live.delete(n)}
function nz(t,d,v,type,fq){const ac=kit(),s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type=type;f.frequency.value=fq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(dr);run(s,t,d)}
function tone(t,d,v,a,b,type='sine'){const ac=kit(),o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d*.7);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(dr);run(o,t,d)}
const DR={k:(t,v)=>{tone(t,.2,v,170,48);nz(t,.012,v*.4,'lowpass',3000)},s:(t,v)=>{nz(t,.17,v*.75,'bandpass',1900);tone(t,.09,v*.5,230,170,'triangle')},r:(t,v)=>{tone(t,.035,v*.6,1750,1500,'triangle');nz(t,.02,v*.3,'bandpass',2600)},h:(t,v)=>nz(t,.045,v*.3,'highpass',7500)};

/* Violão do acompanhamento: devolve a ação do acorde naquele tique, ou nada */
function guitar(R,x,T,left,cap){ // left: tiques até a troca de acorde
 const tk=T%16,ns=x.on.map(s=>x.T[s]+x.fr[s]+cap),top=ns.slice(-3),hit=(at,l,d,v,gap)=>l.forEach((m,i)=>F.pluck(m,at+i*gap,Math.max(.05,d-i*gap),v));
 const nxt=p=>{for(let i=1;i<=left;i++)if(i===left||p(T+i))return i;return left};
 if(R.arp){const c=on(R.arp,tk);if(!c)return;const m=c==='p'?ns[0]:top[Math.min('ima'.indexOf(c),top.length-1)];return(at,d)=>F.pluck(m,at,d*Math.min(left,8),c==='p'?.62:.5)}
 if(R.f){const p=on(R.p,tk),f=on(R.f,tk);if(!p&&!f)return;const n=nxt(t=>on(R.f,t));return(at,d)=>{if(p)F.pluck(ns[0],at,d*Math.min(left,4),.55);if(f)hit(at,top,d*Math.min(n,2.4),.42,.004)}}
 const c=on(R.st,tk);if(!c)return;const n=nxt(t=>on(R.st,t));
 return(at,d)=>c==='x'?hit(at,ns.slice(-4),.05,.3,.004):c==='u'?hit(at,ns.slice(-4).reverse(),R.cut?d*.9:d*n,.36,.009):hit(at,ns,R.cut?d*1.3:d*n,c==='D'?.52:.4,.011)}
function bassNote(R,c,T,first){const ch=on(R.bs,T)||(first?'1':'');if(!ch)return;const iv=Q[c.q].iv,b=28+mod((c.b??c.r)-28,12),x=ch==='5'?iv[2]??7:ch==='3'?(iv.includes(3)?3:iv.includes(4)?4:7):ch==='8'?12:0;
 let m=c.b!=null&&ch==='1'?b:28+mod(c.r-28,12)+x;if(m>45)m-=12;let l=1;while(l<8&&!on(R.bs,T+l))l++;return(at,d)=>F.voice(m,at,d*Math.min(l,6),.85)}

/* Monta a lista de eventos. segs: [{t,len,c:acorde,x:forma}] mix(): o que está ligado */
function arrange(segs,bars,R,mix,ph,cap=0){
 const notes=[];let si=0;
 for(let T=0;T<bars*16;T++){while(segs[si+1]&&segs[si+1].t<=T)si++;const g=segs[si],l=[],tk=T%16;
  const gt=guitar(R,g.x,T,g.t+g.len-T,cap),b=bassNote(R,g.c,T,T===g.t),k=ph?ph.notes.findIndex(n=>n.t===T):-1;
  if(gt)l.push(['gt',gt]);if(b)l.push(['bx',b]);for(const d in DR){const c=on(R[d],tk);if(c)l.push(['dr',at=>DR[d](at,c==='X'?.95:.6)])}
  if(k>=0)l.push(['ph',(at,d)=>F.sound(ph.notes,k,at,d,F.tunP(ph))]);
  notes.push({t:T,d:1,s:0,f:0,a:'',fn:(at,d)=>{const m=mix();for(const[q,f]of l)if(m[q])f(at,d)}})}
 return{bars,notes}}

/* ---------- Ritmos (aba Acordes) ---------- */
const ARW={d:'<svg class="i" viewBox="0 0 22 26"><path d="M11 3v19M5 16l6 6 6-6"/></svg>',u:'<svg class="i" viewBox="0 0 22 26"><path d="M11 23V4M5 10l6-6 6 6"/></svg>'};
const ritOpt=Object.entries(RIT).map(([k,r])=>`<option value="${k}">${r.n}</option>`).join('');
$('a-rit').innerHTML=$('s-rit').innerHTML=ritOpt;
const RP={solo:true,loop:true,count:true,state:on=>$('a-neckplay').textContent=on?'Parar':st.vl.view==='ritmos'?'Ouvir ritmo':'Ouvir',mark(k){document.querySelectorAll('#a-ritg .on').forEach(e=>e.classList.remove('on'));if(k>=0)$('a-ritg').firstChild.children[k]?.classList.add('on')}};
F.bpmRow('a',RP);
F.ritView=()=>{const R=RIT[st.rit];$('a-rit').value=st.rit;$('a-ritt').textContent=R.tip;
 $('a-ritg').innerHTML='<div class="rg">'+Array.from({length:16},(_,i)=>{const c=on(R.st,i),t=R.arp?on(R.arp,i).toUpperCase():R.f?[on(R.p,i)&&'P',on(R.f,i)&&'IMA'].filter(Boolean).join(' '):c==='x'?'×':c?ARW[c.toLowerCase()]:'';const say={D:'para baixo, forte',d:'para baixo',u:'para cima',x:'abafada'}[c]||t||'sem tocar';return`<div aria-label="${say}"><b style="${c==='D'?'color:var(--link)':''}${t.length>3?';font-size:13px':''}">${t}</b>${i%4?i%2?'·':'e':i/4+1}</div>`}).join('')+'</div>'};
$('a-rit').onchange=e=>{if(F.P.pl)F.stop();st.rit=e.target.value;RP.setBpm(RIT[st.rit].bpm);F.ritView();save()};
F.ritPlay=()=>{if(F.P.pl===RP)return F.stop();const x=F.getCur();RP.ph=arrange([{t:0,len:16,c:{r:x.r,q:x.q},x}],1,RIT[st.rit],()=>({gt:1}),null);F.play(RP)};

// nome do acorde como a pessoa escreveu, ou o nome padrão
const lab=c=>c.w?pretty(c.w):F.cname(c.r,c.q)+(c.b!=null&&c.b!==c.r?'/'+pretty(KJ[c.b]):'');
/* ---------- Frase que segue os acordes ---------- */
const MAJ=[0,2,4,5,7,9,11];
function keyOf(cs){let b=null;for(let r=0;r<12;r++){const s=new Set(MAJ.map(i=>(r+i)%12)),f=cs[0],l=cs.at(-1);let v=0;for(const c of cs)Q[c.q].iv.forEach((i,n)=>v+=s.has((c.r+i)%12)?0:n<3?-1:-.4);
  for(const[c,w]of[[f,.6],[l,.3]]){if(c.r===r&&!Q[c.q].m)v+=w;if(c.r===(r+9)%12&&Q[c.q].m)v+=w}if(!b||v>b.v)b={v,r}}
 const m=cs[0].r===(b.r+9)%12&&Q[cs[0].q].m;return m?{scale:'min',root:cs[0].r}:{scale:'maj',root:b.r}}
function follow(segs,bars,L,tun,ins){
 const cs=segs.map(s=>s.c),k=keyOf(cs),kp=new Set(F.SC[k.scale].iv.map(i=>(k.root+i)%12)),bass=ins!=='g',start=F.autoStart(k.scale,k.root,tun);
 const nm={...F.names(k.scale,k.root)};
 const pools=segs.map(({c})=>{const ct=Q[c.q].iv.map(i=>(c.r+i)%12);Object.assign(nm,Object.fromEntries(Object.entries(F.nm(c.r,c.q)).filter(([p])=>!nm[p])));
  // a nota da escala que choca com uma alteração do acorde sai de cena
  const ex=ct.filter(p=>!kp.has(p)),ok=pc=>ct.includes(pc)?ct.indexOf(pc):kp.has(pc)&&!ex.some(e=>mod(e-pc,12)===1||mod(pc-e,12)===1)?9:-1;return F.poolBy(ok,start,tun)});
 const mi=n=>F.midi(n,tun),near=(l,m)=>l.reduce((a,b)=>Math.abs(mi(b)-m)<Math.abs(mi(a)-m)?b:a),sg=t=>{let i=0;while(segs[i+1]&&segs[i+1].t<=t)i++;return i};
 const rh=F.rhythm(L,bars),seq=[];let m=null,dir=1,ps=-1;
 rh.forEach((x,j)=>{const i=sg(x.t),p=pools[i],c=cs[i],new_=i!==ps;ps=i;let n;
  const rt=p.filter(z=>(mi(z)%12)===(bass&&c.b!=null&&p.some(q=>mi(q)%12===c.b)?c.b:c.r)),ct=p.filter(z=>z.deg<9);
  if(m==null)n=bass?rt[0]:pick(rt.length>1?rt.slice(0,2):rt);
  else if(new_||j===rh.length-1)n=near(bass||j===rh.length-1?rt:ct,m);
  else{const nx=rh[j+1],ni=nx?sg(nx.t):i,at=p.indexOf(near(p,m));
   if(ni!==i&&L&&Math.random()<.65){const g=mi(near(pools[ni].filter(z=>mi(z)%12===cs[ni].r),m)),q=p.filter(z=>mi(z)!==g);n=near(q,g+(m>g?1:-1))}
   else{const q=Math.random();if(Math.random()<.28)dir=-dir;let s=q<.14?0:q<.66?1:q<.9?2:3;if(!L&&s===3)s=1;if(at+dir*s<0||at+dir*s>=p.length)dir=-dir;n=p[Math.max(0,Math.min(p.length-1,at+dir*s))];if(x.t%(L?8:4)===0||(bass&&L===0))n=near(ct,mi(n))}}
  m=mi(n);seq.push({t:x.t,d:x.d,s:n.s,f:n.f,a:''})});
 F.artic(seq,n=>pools[sg(n.t)].filter(z=>z.deg<9||kp.has(mi(z)%12)),L);
 return{...k,level:L,bars,notes:seq,tun,nm,ch:segs.map(s=>({t:s.t,l:lab(s.c)}))}}

/* ---------- Músicas ---------- */
const blank=()=>({id:Date.now(),name:'',seq:'',text:'',bpm:92,rit:'pop',reg:1,sp:true,capo:0,lv:1,fr:{},mix:{dr:1,gt:1,bx:1,ph:0}});
const MAXB=32;
const okSong=s=>s&&Number.isFinite(s.id)&&['name','seq','text'].every(k=>typeof s[k]==='string')&&s.bpm>=40&&s.bpm<=240&&!!RIT[s.rit]&&[1,5,9].includes(s.reg)&&s.capo>=0&&s.capo<8&&[0,1,2].includes(s.lv)&&!!s.fr&&typeof s.fr==='object'&&Object.values(s.fr).every(f=>Array.isArray(f)&&f.length===6&&f.every(Number.isInteger))&&!!s.mix;
st.songs=st.songs.filter(okSong);
if(!okSong(st.song))st.song={...blank(),name:'Exemplo',seq:st.vl.seq||'G D Em C',mix:{dr:1,gt:1,bx:1,ph:1}};
let B=null; // música analisada: {segs,bars,bad,cut}
function analyse(s){const raw=s.seq.replace(/\n/g,s.seq.includes('|')?' | ':' '),bs=(raw.includes('|')?raw.split('|').map(b=>b.trim().split(/[\s,]+/).filter(Boolean)).filter(b=>b.length):raw.split(/[\s,]+/).filter(Boolean).map(x=>[x]));
 const bad=[],segs=[],bars=bs.slice(0,MAXB);bars.forEach((b,i)=>{const n=Math.min(4,b.length),ln=n===3?[8,4,4]:Array(n).fill(16/n);let t=i*16;b.slice(0,4).forEach((x,j)=>{const c=F.parseCh(x);if(c)segs.push({t,len:ln[j],c:{...c,w:x[0].toUpperCase()+x.slice(1)},bar:i});else bad.push(x);t+=ln[j]});if(b.length>4)bad.push(b.slice(4).join(' '))});
 return{segs,bars:bars.length,bad,cut:bs.length>MAXB}}
const kk=c=>c.r+'|'+c.q+'|'+(c.b??'');
let alt={};
function forms(s,b){const sh=b.segs.map(g=>({...g.c,r:mod(g.c.r-s.capo,12),...(g.c.b!=null?{b:mod(g.c.b-s.capo,12)}:{})})),uq=sh.filter((c,i)=>sh.findIndex(d=>kk(d)===kk(c))===i);
 const p=F.chRoute(uq,{reg:s.reg,sp:s.sp});const map={};uq.forEach((c,i)=>{const f=s.fr[kk(c)],x=f&&F.voicings(c.r,c.q).find(z=>z.fr.join()===f.join());map[kk(c)]=x||p[i]});
 b.segs.forEach((g,i)=>{g.k=kk(sh[i]);g.x=map[g.k]});b.uq=uq.map(c=>({c,k:kk(c),x:map[kk(c)]}))}
const mixN=[['dr','Bateria'],['gt','Violão'],['bx','Baixo'],['ph','Frase']];
const S={solo:true,loop:true,count:true,ph:null,tab:null,state:on=>$('s-play').textContent=on?'Parar':'Tocar com a banda',
 mark(T){document.querySelectorAll('#s-tab .on').forEach(e=>e.classList.remove('on'));if(T<0){hi(-1);return}
  let i=0;while(B.segs[i+1]&&B.segs[i+1].t<=T)i++;hi(i);let k=-1;S.tab.notes.forEach((n,j)=>{if(n.t<=T&&n.t+n.d>T)k=j});if(k>=0)$('s-tab').querySelector(`[data-i="${k}"]`)?.classList.add('on')}};
let lastHi=-1;function hi(i){if(i===lastHi)return;lastHi=i;document.querySelectorAll('#s-chart .on').forEach(e=>e.classList.remove('on'));document.querySelectorAll('#s-chs .sel').forEach(e=>e.classList.remove('sel'));if(i<0)return;$('s-chart').querySelector(`[data-g="${i}"]`)?.classList.add('on');[...$('s-chs').children].find(e=>e.dataset.k===B.segs[i].k)?.classList.add('sel')}
F.bpmRow('s',S);{const f=S.setBpm;S.setBpm=x=>{f(x);st.song.bpm=S.bpm();save()}}
const mix=()=>{const m=st.song.mix;return{...m,bx:m.bx&&!(m.ph&&st.ins!=='g')}}; // a frase de baixo substitui o baixo da banda
function rebuild(){if(B.segs.length)S.ph=arrange(B.segs,B.bars,RIT[st.song.rit],mix,S.tab,st.song.capo)}
function phrase(){S.tab=B.segs.length?follow(B.segs,B.bars,st.song.lv,F.tunOf(),st.ins):null;st.song.ph=S.tab}
const okTab=p=>p&&p.bars===B.bars&&F.okTun(p.tun)&&p.tun.join()===F.tunOf().join()&&Array.isArray(p.notes)&&p.notes.every(n=>[n.t,n.d,n.s,n.f].every(Number.isInteger)&&n.t+n.d<=p.bars*16)&&p.ch?.length===B.segs.length&&p.ch.every((c,i)=>c.t===B.segs[i].t&&c.l===lab(B.segs[i].c));
function out(){const s=st.song;$('s-chart').innerHTML=Array.from({length:B.bars},(_,b)=>`<div>${B.segs.map((g,i)=>g.bar===b?`<span data-g="${i}">${esc(lab(g.c))}</span>`:'').join('')}</div>`).join('');lastHi=-1;
 $('s-hint').innerHTML=B.bad.length?`<b>Não reconheci: ${esc(B.bad.join(', '))}.</b> Exemplos aceitos: C, Am7, F7M, Bb, D/F#`:'Um acorde por compasso: <b>G D Em C</b>. Para dividir compassos, use barras: <b>G D | Em | C D</b>'+(B.cut?`<br>Uso os primeiros ${MAXB} compassos.`:'');
 $('s-chs').innerHTML=(B.uq||[]).map((u,i)=>`<div class="ch" data-k="${esc(u.k)}"><button data-p="${i}" aria-label="Ouvir ${esc(F.title(u.x))}"><strong>${esc(F.title(u.x))}</strong>${F.dia(u.x)}</button><p>${s.capo?`soa ${esc(F.cname(mod(u.x.r+s.capo,12),u.x.q))}, `:''}${F.txt(u.x)}</p><button data-a="${i}">Trocar forma</button></div>`).join('');
 const k=B.segs.length?keyOf(B.segs.map(g=>g.c)):null;$('s-key').textContent=k?F.keyName(k.scale,k.root):'–';
 const cp=B.segs.length?F.capo(B.segs.map(g=>g.c)):-1;$('s-capot').hidden=!(cp>0&&cp!==s.capo);if(cp>0)$('s-capot').textContent=`Com capotraste na casa ${cp}, esta música usa só acordes abertos: ${[...new Set(B.segs.map(g=>F.cname(mod(g.c.r-cp,12),g.c.q)))].join(', ')}.`;
 drawS()}
function drawS(){if($('musicas').hidden)return;if(S.tab)F.drawTab($('s-tab'),S.tab);else{$('s-tab').innerHTML='';$('s-tab').style.height=0}}
function calc(){const s=st.song;if(F.P.pl===S)F.stop();B=analyse(s);if(B.segs.length){forms(s,B);if(!okTab(s.ph))phrase();else S.tab=s.ph;rebuild()}else S.tab=null;out();save()}
function fill(){const s=st.song;$('s-name').value=s.name;$('s-seq').value=s.seq;$('s-text').value=s.text;$('s-rit').value=s.rit;$('s-reg').value=s.reg;$('s-lv').value=s.lv;$('s-ins').value=st.ins;$('s-capo').value=s.capo;$('s-sp').setAttribute('aria-pressed',s.sp);S.setBpm(s.bpm);
 $('s-mix').innerHTML=mixN.map(([k,n])=>`<button data-m="${k}" aria-pressed="${!!s.mix[k]}">${n}</button>`).join('')+'<button data-tog="count">Contagem</button>';$('s-mix').querySelector('[data-tog]').setAttribute('aria-pressed',!!st.count);
 $('s-pickl').hidden=!st.songs.length;$('s-pick').innerHTML=(st.songs.some(x=>x.id===s.id)?'':'<option value="">Música atual, não salva</option>')+st.songs.map(x=>`<option value="${+x.id}">${esc(x.name||'Sem nome')}</option>`).join('');$('s-pick').value=st.songs.some(x=>x.id===s.id)?s.id:'';$('s-del').hidden=!st.songs.some(x=>x.id===s.id)}
$('s-ins').innerHTML=Object.entries(INS).map(([k,x])=>`<option value="${k}">${x.n}</option>`).join('');$('s-capo').innerHTML='<option value="0">Sem</option>'+[1,2,3,4,5,6,7].map(n=>`<option value="${n}">Casa ${n}</option>`).join('');
const load=s=>{if(F.P.pl)F.stop();st.song=structuredClone(s);fill();calc()};
const dirty=()=>{const s=st.song,o=st.songs.find(x=>x.id===s.id),f=x=>JSON.stringify({...x,ph:0});return o?f(o)!==f(s):s.seq.trim()!==''&&s.name!=='Exemplo'};
const leave=n=>{const old=structuredClone(st.song),d=dirty();load(n);if(d)toast('A música anterior tinha mudanças não salvas.','Voltar a ela',()=>load(old))};
$('s-new').onclick=()=>{leave(blank());$('s-name').focus()};$('s-pick').onchange=e=>{const s=st.songs.find(x=>x.id===+e.target.value);if(s)leave(s)};
$('s-save').onclick=()=>{const s=st.song;if(!B.segs.length)return toast('Escreva pelo menos um acorde antes de salvar.');s.name=s.name.trim()||'Música sem nome';const i=st.songs.findIndex(x=>x.id===s.id),c=structuredClone(s);if(i>=0)st.songs[i]=c;else st.songs.unshift(c);save();fill();toast('Música salva.')};
$('s-del').onclick=()=>{const i=st.songs.findIndex(x=>x.id===st.song.id);if(i<0)return;const[s]=st.songs.splice(i,1);load(st.songs[0]||blank());toast('Música excluída.','Desfazer',()=>{st.songs.splice(i,0,s);load(s)})};
$('s-name').oninput=e=>{st.song.name=e.target.value;save()};$('s-text').oninput=e=>{st.song.text=e.target.value;save()};
let deb;$('s-seq').oninput=e=>{st.song.seq=e.target.value;clearTimeout(deb);deb=setTimeout(calc,400)};
$('s-play').onclick=()=>{if(F.P.pl===S)return F.stop();clearTimeout(deb);if(!B.segs.length||B.bad.length){calc();if(!B.segs.length)return toast('Escreva os acordes primeiro.')}F.play(S)};
$('s-rit').onchange=e=>{st.song.rit=e.target.value;S.setBpm(RIT[st.song.rit].bpm);if(B.segs.length)rebuild();save()};
$('s-reg').onchange=e=>{st.song.reg=+e.target.value;st.song.fr={};calc()};$('s-sp').onclick=()=>{st.song.sp=!st.song.sp;st.song.fr={};fill();calc()};
$('s-capo').onchange=e=>{st.song.capo=+e.target.value;calc()};
$('s-mix').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m){const m=st.song.mix;m[b.dataset.m]=m[b.dataset.m]?0:1;b.setAttribute('aria-pressed',!!m[b.dataset.m])}else{st.count=!st.count;F.toggles()}save()};
$('s-lv').onchange=e=>{st.song.lv=+e.target.value;st.song.ph=null;calc()};$('s-ins').onchange=e=>{$('g-ins').value=e.target.value;$('g-ins').onchange(e)};
$('s-gen').onclick=()=>{if(!B.segs.length)return;phrase();rebuild();if(F.P.pl===S)F.P.q=[];st.song.mix.ph=1;$('s-mix').querySelector('[data-m=ph]').setAttribute('aria-pressed',true);drawS();save()};
$('s-cp').onclick=()=>S.tab&&F.copy(F.ascii(S.tab),'Tablatura copiada.');
$('s-chs').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p){const x=B.uq[b.dataset.p].x;F.hear({...x,T:x.T.map(m=>m+st.song.capo)});return}
 const u=B.uq[b.dataset.a],s=st.song,l=F.voicings(u.c.r,u.c.q).filter(x=>x.on.length>3&&!(s.sp&&x.wide)&&!(u.c.b!=null&&x.bass!==u.c.b&&F.voicings(u.c.r,u.c.q).some(z=>z.bass===u.c.b))).sort((a,b)=>a.cost+Math.abs((a.pos||1)-s.reg)*1.2-b.cost-Math.abs((b.pos||1)-s.reg)*1.2).slice(0,12);
 if(l.length<2)return toast('Não há outra forma nesta região.');const i=l.findIndex(x=>x.fr.join()===u.x.fr.join());s.fr[u.k]=l[(i+1)%l.length].fr;const pl=F.P.pl===S;forms(s,B);rebuild();out();save();$('s-chs').querySelector(`[data-a="${b.dataset.a}"]`)?.focus({preventScroll:true})};
/* Transposição, inclusive das linhas de acordes da cifra */
const CH=/^[A-G][#b♯♭]?/;
let KN={}; // nomes das notas no tom de destino
const trT=(w,d)=>{const c=F.parseCh(w);if(!c||!CH.test(w))return w;const n=KN[mod(c.r+d,12)]||F.rn(mod(c.r+d,12),c.q);return w.replace(CH,n).replace(/\/[A-G][#b♯♭]?$/,()=>'/'+(KN[mod(c.b+d,12)]||KJ[mod(c.b+d,12)]))};
const isL=l=>{const w=l.trim().split(/[\s|]+/).filter(Boolean);return w.length>0&&w.every(x=>CH.test(x)&&F.parseCh(x))};
const trL=(l,d)=>{let o='',pad=0;for(const p of l.match(/\s+|\S+/g)||[]){if(/\s/.test(p)){o+=p.length>1+pad&&pad>0?p.slice(pad):p;pad=0}else{const n=trT(p,d);pad=n.length-p.length;o+=n;if(pad<0){o+=' '.repeat(-pad);pad=0}}}return o.trimEnd()};
function trans(d){const s=st.song;clearTimeout(deb);const cs=analyse(s).segs.map(g=>({...g.c,r:mod(g.c.r+d,12)}));KN={};if(cs.length){const k=keyOf(cs);for(const[p,n]of Object.entries(F.names(k.scale,k.root)))KN[p]=n.replace(/♯/g,'#').replace(/♭/g,'b')}s.seq=s.seq.replace(/[^\s|,]+/g,w=>trT(w[0].toUpperCase()+w.slice(1),d));s.text=s.text.split('\n').map(l=>isL(l)?trL(l,d):l).join('\n');s.fr={};fill();calc()}
$('s-up').onclick=()=>trans(1);$('s-dn').onclick=()=>trans(-1);
$('s-from').onclick=()=>{const l=st.song.text.split('\n').filter(isL);if(!l.length)return toast('Não encontrei linhas só com acordes nessa cifra.');const o=st.song.seq;st.song.seq=l.flatMap(x=>x.trim().split(/[\s|]+/).filter(Boolean)).filter((x,i,a)=>x!==a[i-1]).slice(0,MAXB).join(' ');st.song.fr={};fill();calc();toast('Acordes copiados. Confira quantos compassos cada um dura.','Desfazer',()=>{st.song.seq=o;fill();calc()})};
F.onins.push(()=>{st.song.fr={};st.song.ph=null;fill();calc()});
F.hooks.push(drawS);
fill();calc();F.ritView();F.rchords(1);
Object.assign(F,{RIT,arrange,follow,keyOf,analyse,okSong,trL,isL,song:S,getB:()=>B});
}
