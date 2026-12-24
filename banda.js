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
 sertanejo:{n:'Sertanejo',bpm:84,st:'D...d.uxu.d.D.u.',k:'X.....x.X.x.....',s:'....X.......X...',h:'x.x.x.x.x.x.x.x.',bs:'1.....5.1.1.5...',tip:'O × é a mão que abafa as cordas ao cair. Mantenha o resto da batida leve em volta dele.'},
 xote:{n:'Xote',bpm:72,p:'x.......x.......',f:'....x..x....x.x.',k:'X.....x.X.....x.',s:'....X.......X...',h:'x.x.x.x.x.x.x.x.',bs:'1.....1.5.....5.',tip:'Baixo no tempo forte e dedos no contratempo, sem pressa. Pense em dois para lá, dois para cá.'},
 vaneira:{n:'Vaneira',bpm:112,p:'x.......x.......',f:'...x..x....x..x.',k:'X..x..x.X..x..x.',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',bs:'1..1..5.1..1..5.',tip:'O balanço vem do contratempo que antecipa o tempo seguinte. Conte 3, 3, 2.'},
 marcha:{n:'Marchinha',bpm:124,p:'x...x...x...x...',f:'..x...x...x...x.',k:'X...X...X...X...',s:'..x...x...x...xx',h:'x...x...x...x...',bs:'1...5...1...5...',tip:'Baixo no tempo, acorde no contratempo, sempre curto e alegre.'},
 valsa:{n:'Valsa (3/4)',mt:'3',bpm:96,p:'x...........',f:'....x...x...',k:'X...........',r:'....x...x...',h:'x...x...x...',bs:'1...........',tip:'Um baixo e dois acordes leves: tum, tá, tá. O primeiro tempo é o único com peso.'},
 valsab:{n:'Valsa batida (3/4)',mt:'3',bpm:112,st:'D...d.u.d.u.',k:'X.......x...',s:'....x...x...',h:'x.x.x.x.x.x.',bs:'1.......5...',tip:'Acento só no tempo 1. As subidas são quase um carinho nas agudas.'},
 guarania:{n:'Guarânia (3/4)',mt:'3',bpm:92,p:'x...........',f:'....x.x.x.x.',k:'X.....x.....',r:'....x...x...',h:'x.x.x.x.x.x.',bs:'1...3...5...',tip:'Versão simplificada. O baixo caminha em três enquanto os dedos respondem em colcheias.'},
 seis:{n:'Balada 6/8',mt:'6',bpm:58,st:'D.d.d.D.d.u.',k:'X.......x...',s:'......X.....',h:'x.x.x.x.x.x.',bs:'1.....1...5.',tip:'São dois tempos grandes, com três colcheias cada. Conte: um, dois, três, quatro, cinco, seis.'},
 arp6:{n:'Dedilhado 6/8',mt:'6',bpm:54,arp:'p.i.m.a.m.i.',k:'X...........',s:'......X.....',h:'x.x.x.x.x.x.',bs:'1.....5.....',tip:'O anelar cai bem no segundo tempo grande. Deixe todas as notas soando juntas.'},
 funk:{n:'Funk',bpm:94,cut:1,st:'DxxuxuDxxuxuDxxu',k:'X..x..x...x..x..',s:'....X..x.x..X..x',h:'xxxxxxxxxxxxxxxx',bs:'1..1..8...1.5.8.',tip:'O abafado sai da mão esquerda, que só encosta nas cordas. A direita não para.'}};
if(!RIT[st.rit])st.rit='pop';
const on=(s,t)=>s&&s[t%s.length]!=='.'?s[t%s.length]:'',MT=k=>F.mt(RIT[k]);

/* Percussão sintetizada */
let noise,dr;
function kit(){const ac=F.ac();if(dr)return ac;noise=ac.createBuffer(1,ac.sampleRate*.4,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;dr=ac.createGain();dr.gain.value=.55;const c=ac.createDynamicsCompressor();dr.connect(c).connect(F.out());return ac}
function run(n,t,d){n.start(t);n.stop(t+d);F.live.add(n);n.onended=()=>F.live.delete(n)}
function nz(t,d,v,type,fq){const ac=kit(),s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type=type;f.frequency.value=fq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(dr);run(s,t,d)}
function tone(t,d,v,a,b,type='sine'){const ac=kit(),o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d*.7);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(dr);run(o,t,d)}
const DN={k:36,s:38,r:37,h:42},DR={k:(t,v)=>{tone(t,.2,v,170,48);nz(t,.012,v*.4,'lowpass',3000)},s:(t,v)=>{nz(t,.17,v*.75,'bandpass',1900);tone(t,.09,v*.5,230,170,'triangle')},r:(t,v)=>{tone(t,.035,v*.6,1750,1500,'triangle');nz(t,.02,v*.3,'bandpass',2600)},h:(t,v)=>nz(t,.045,v*.3,'highpass',7500)};

/* Violão do acompanhamento: devolve a ação do acorde naquele tique, ou nada */
function guitar(R,x,T,left,cap){ // left: tiques até a troca de acorde
 const tk=T%F.mt(R).bl,ns=x.on.map(s=>x.T[s]+x.fr[s]+cap),top=ns.slice(-3),hit=(at,l,d,v,gap)=>l.forEach((m,i)=>F.pluck(m,at+i*gap,Math.max(.05,d-i*gap),v));
 const nxt=p=>{for(let i=1;i<=left;i++)if(i===left||p(T+i))return i;return left};
 if(R.arp){const c=on(R.arp,tk);if(!c)return;const m=c==='p'?ns[0]:top[Math.min('ima'.indexOf(c),top.length-1)];return(at,d)=>F.pluck(m,at,d*Math.min(left,8),c==='p'?.62:.5)}
 if(R.f){const p=on(R.p,tk),f=on(R.f,tk);if(!p&&!f)return;const n=nxt(t=>on(R.f,t));return(at,d)=>{if(p)F.pluck(ns[0],at,d*Math.min(left,4),.55);if(f)hit(at,top,d*Math.min(n,2.4),.42,.004)}}
 const c=on(R.st,tk);if(!c)return;const n=nxt(t=>on(R.st,t));
 return(at,d)=>c==='x'?hit(at,ns.slice(-4),.05,.3,.004):c==='u'?hit(at,ns.slice(-4).reverse(),R.cut?d*.9:d*n,.36,.009):hit(at,ns,R.cut?d*1.3:d*n,c==='D'?.52:.4,.011)}
function bassNote(R,c,T,first){const ch=on(R.bs,T)||(first?'1':'');if(!ch)return;const iv=Q[c.q].iv,b=28+mod((c.b??c.r)-28,12),x=ch==='5'?iv[2]??7:ch==='3'?(iv.includes(3)?3:iv.includes(4)?4:7):ch==='8'?12:0;
 let m=c.b!=null&&ch==='1'?b:28+mod(c.r-28,12)+x;if(m>45)m-=12;let l=1;while(l<8&&!on(R.bs,T+l))l++;return(at,d)=>F.voice(m,at,d*Math.min(l,6),.85)}
// posição de cada acorde quando o compasso é dividido entre n acordes
const cut=(n,k)=>{const{bl,bt}=MT(k);if(n===1)return[bl];if(bl===16)return n===3?[8,4,4]:Array(n).fill(16/n);if(n===2)return bt===6?[6,6]:[8,4];return Array(n).fill(12/n)};

/* Monta a lista de eventos. segs: [{t,len,c:acorde,x:forma}] mix(): o que está ligado */
function arrange(segs,bars,R,mix,ph,cap=0){
 const notes=[],{bl}=F.mt(R),at=new Map();let si=0;if(ph)ph.notes.forEach((n,i)=>at.set(n.t,i));
 for(let T=0;T<bars*bl;T++){while(segs[si+1]&&segs[si+1].t<=T)si++;const g=segs[si],l=[],tk=T%bl;
  const gt=guitar(R,g.x,T,g.t+g.len-T,cap),b=bassNote(R,g.c,T,T===g.t),k=at.get(T)??-1;
  if(gt)l.push(['gt',gt]);if(b)l.push(['bx',b]);for(const d in DR){const c=on(R[d],tk);if(c)l.push(['dr',(at,du)=>F.cap.l?F.cap.l.push([DN[d],at,du,c==='X'?.95:.6]):DR[d](at,c==='X'?.95:.6)])}
  if(k>=0)l.push(['ph',(at,d)=>F.sound(ph.notes,k,at,d,F.tunP(ph))]);
  notes.push({t:T,d:1,s:0,f:0,a:'',fn:(at,d)=>{const m=mix();for(const[q,f]of l)if(m[q]){F.cap.tr=q;const i=F.cap.l?.length;f(at,d);if(F.cap.l)for(let j=i;j<F.cap.l.length;j++)F.cap.l[j][4]=q}}})}
 return{bars,notes,...(R.mt?{mt:R.mt}:{})}}

/* ---------- Ritmos (aba Acordes) ---------- */
const ARW={d:'<svg class="i" viewBox="0 0 22 26"><path d="M11 3v19M5 16l6 6 6-6"/></svg>',u:'<svg class="i" viewBox="0 0 22 26"><path d="M11 23V4M5 10l6-6 6 6"/></svg>'};
const ritOpt=Object.entries(RIT).map(([k,r])=>`<option value="${k}">${r.n}</option>`).join('');
$('a-rit').innerHTML=$('s-rit').innerHTML=ritOpt;
const RP={solo:true,loop:true,count:true,state:on=>$('a-neckplay').textContent=on?'Parar':st.vl.view==='ritmos'?'Ouvir ritmo':'Ouvir',mark(k){document.querySelectorAll('#a-ritg .on').forEach(e=>e.classList.remove('on'));if(k>=0)$('a-ritg').firstChild.children[k]?.classList.add('on')}};
F.bpmRow('a',RP);
F.ritView=()=>{const R=RIT[st.rit];$('a-rit').value=st.rit;$('a-ritt').textContent=R.tip;
 $('a-ritg').innerHTML='<div class="rg">'+Array.from({length:F.mt(R).bl},(_,i)=>{const{bt}=F.mt(R),c=on(R.st,i),t=R.arp?on(R.arp,i).toUpperCase():R.f?[on(R.p,i)&&'P',on(R.f,i)&&'IMA'].filter(Boolean).join(' '):c==='x'?'×':c?ARW[c.toLowerCase()]:'';const say={D:'para baixo, forte',d:'para baixo',u:'para cima',x:'abafada'}[c]||t||'sem tocar';return`<div aria-label="${say}"><b style="${c==='D'?'color:var(--link)':''}${t.length>3?';font-size:13px':''}">${t}</b>${i%2?'·':bt===6?i/2+1:i%4?'e':i/4+1}</div>`}).join('')+'</div>'};
$('a-rit').onchange=e=>{if(F.P.pl)F.stop();st.rit=e.target.value;RP.setBpm(RIT[st.rit].bpm);F.ritView();save()};
F.ritPlay=()=>{if(F.P.pl===RP)return F.stop();const x=F.getCur();RP.ph=arrange([{t:0,len:MT(st.rit).bl,c:{r:x.r,q:x.q},x}],1,RIT[st.rit],()=>({gt:1}),null);F.play(RP)};

// nome do acorde como a pessoa escreveu, ou o nome padrão
const lab=c=>c.w?pretty(c.w):F.cname(c.r,c.q)+(c.b!=null&&c.b!==c.r?'/'+pretty(KJ[c.b]):'');
/* ---------- Frase que segue os acordes ---------- */
const MAJ=[0,2,4,5,7,9,11];
function keyOf(cs){let b=null;for(let r=0;r<12;r++){const s=new Set(MAJ.map(i=>(r+i)%12)),f=cs[0],l=cs.at(-1);let v=0;for(const c of cs)Q[c.q].iv.forEach((i,n)=>v+=s.has((c.r+i)%12)?0:n<3?-1:-.4);
  for(const[c,w]of[[f,.6],[l,.3]]){if(c.r===r&&!Q[c.q].m)v+=w;if(c.r===(r+9)%12&&Q[c.q].m)v+=w}if(!b||v>b.v)b={v,r}}
 const m=cs[0].r===(b.r+9)%12&&Q[cs[0].q].m;return m?{scale:'min',root:cs[0].r}:{scale:'maj',root:b.r}}
function follow(segs,bars,L,tun,ins,mk){
 const cs=segs.map(s=>s.c),k=keyOf(cs),kp=new Set(F.SC[k.scale].iv.map(i=>(k.root+i)%12)),bass=ins!=='g',start=F.autoStart(k.scale,k.root,tun);
 const nm={...F.names(k.scale,k.root)};
 const pools=segs.map(({c})=>{const ct=Q[c.q].iv.map(i=>(c.r+i)%12);Object.assign(nm,Object.fromEntries(Object.entries(F.nm(c.r,c.q)).filter(([p])=>!nm[p])));
  // a nota da escala que choca com uma alteração do acorde sai de cena
  const ex=ct.filter(p=>!kp.has(p)),ok=pc=>ct.includes(pc)?ct.indexOf(pc):kp.has(pc)&&!ex.some(e=>mod(e-pc,12)===1||mod(pc-e,12)===1)?9:-1;return F.poolBy(ok,start,tun)});
 const mi=n=>F.midi(n,tun),near=(l,m)=>l.reduce((a,b)=>Math.abs(mi(b)-m)<Math.abs(mi(a)-m)?b:a),sg=t=>{let i=0;while(segs[i+1]&&segs[i+1].t<=t)i++;return i};
 const rh=F.rhythm(L,bars,mk),{bl,bt}=F.mt({mt:mk}),seq=[];let m=null,dir=1,ps=-1;
 rh.forEach((x,j)=>{const i=sg(x.t),p=pools[i],c=cs[i],new_=i!==ps;ps=i;let n;
  const rt=p.filter(z=>(mi(z)%12)===(bass&&c.b!=null&&p.some(q=>mi(q)%12===c.b)?c.b:c.r)),ct=p.filter(z=>z.deg<9);
  if(m==null)n=bass?rt[0]:pick(rt.length>1?rt.slice(0,2):rt);
  else if(new_||j===rh.length-1)n=near(bass||j===rh.length-1?rt:ct,m);
  else{const nx=rh[j+1],ni=nx?sg(nx.t):i,at=p.indexOf(near(p,m));
   if(ni!==i&&L&&Math.random()<.65){const g=mi(near(pools[ni].filter(z=>mi(z)%12===cs[ni].r),m)),q=p.filter(z=>mi(z)!==g);n=near(q,g+(m>g?1:-1))}
   else{const q=Math.random();if(Math.random()<.28)dir=-dir;let s=q<.14?0:q<.66?1:q<.9?2:3;if(!L&&s===3)s=1;if(at+dir*s<0||at+dir*s>=p.length)dir=-dir;n=p[Math.max(0,Math.min(p.length-1,at+dir*s))];if(x.t%(bl===12?bt:L?8:4)===0||(bass&&L===0))n=near(ct,mi(n))}}
  m=mi(n);seq.push({t:x.t,d:x.d,s:n.s,f:n.f,a:''})});
 F.artic(seq,n=>pools[sg(n.t)].filter(z=>z.deg<9||kp.has(mi(z)%12)),L);
 return{...k,level:L,bars,notes:seq,tun,nm,...(bl===12?{mt:mk}:{}),ch:segs.map(s=>({t:s.t,l:lab(s.c)}))}}

/* ---------- Músicas ---------- */
const MAXB=32,MAXT=256,PN=['Verso','Refrão','Ponte','Introdução','Final','Solo'];
const part=(n,seq='')=>({n,seq,ph:null});
const blank=()=>({id:Date.now(),name:'',parts:[part('Verso')],ord:[[0,1]],text:'',bpm:92,rit:'pop',reg:1,sp:true,capo:0,lv:1,vel:3,only:false,fr:{},mix:{dr:1,gt:1,bx:1,ph:0}});
// Aceita músicas salvas antes de existirem as partes
function normSong(o){if(!o||typeof o!=='object')return o;const s={vel:3,only:false,...o};if(!Array.isArray(s.parts)){s.parts=[{n:'Verso',seq:typeof s.seq==='string'?s.seq:'',ph:null}];s.ord=[[0,1]]}delete s.seq;delete s.ph;return s}
const I=Number.isInteger;
const okSong=s=>s&&Number.isFinite(s.id)&&['name','text'].every(k=>typeof s[k]==='string')&&s.name.length<200&&s.text.length<40000&&Array.isArray(s.parts)&&s.parts.length>0&&s.parts.length<13&&s.parts.every(p=>p&&typeof p.n==='string'&&p.n.length<60&&typeof p.seq==='string'&&p.seq.length<4000)&&Array.isArray(s.ord)&&s.ord.length>0&&s.ord.length<41&&s.ord.every(o=>Array.isArray(o)&&I(o[0])&&s.parts[o[0]]&&I(o[1])&&o[1]>0&&o[1]<9)&&s.bpm>=40&&s.bpm<=240&&typeof s.rit==='string'&&Object.hasOwn(RIT,s.rit)&&[1,5,9].includes(s.reg)&&I(s.capo)&&s.capo>=0&&s.capo<8&&[0,1,2].includes(s.lv)&&s.vel>=1&&s.vel<=10&&!!s.fr&&typeof s.fr==='object'&&Object.values(s.fr).every(f=>Array.isArray(f)&&f.length===6&&f.every(I))&&!!s.mix;
st.songs=st.songs.map(normSong).filter(okSong);st.song=normSong(st.song);
if(!okSong(st.song))st.song={...blank(),name:'Exemplo',parts:[part('Verso',st.vl.seq||'G D Em C')],mix:{dr:1,gt:1,bx:1,ph:1}};
let B=null,ap=0,tp=0; // B: análise; ap: parte em edição; tp: parte mostrada na tablatura
function analyse({seq,rit}){const raw=seq.replace(/\n/g,seq.includes('|')?' | ':' '),bs=(raw.includes('|')?raw.split('|').map(b=>b.trim().split(/[\s,]+/).filter(Boolean)).filter(b=>b.length):raw.split(/[\s,]+/).filter(Boolean).map(x=>[x]));
 const bl=RIT[rit]?MT(rit).bl:16,bad=[],segs=[],bars=bs.slice(0,MAXB);bars.forEach((b,i)=>{const w=b.slice(0,4),ln=cut(w.length,RIT[rit]?rit:'pop');let t=i*bl;w.forEach((x,j)=>{const c=F.parseCh(x);if(c)segs.push({t,len:ln[j],c:{...c,w:x[0].toUpperCase()+x.slice(1)},bar:i});else bad.push(x);t+=ln[j]});if(b.length>4)bad.push(b.slice(4).join(' '))});
 // acorde não reconhecido: o anterior continua soando
 segs.forEach((g,i)=>{const n=segs[i+1];g.len=(n?n.t:bars.length*bl)-g.t});if(segs[0]&&segs[0].t>0){segs[0].len+=segs[0].t;segs[0].t=0;segs[0].bar=0}
 return{segs,bars:segs.length?bars.length:0,bl,bad,cut:bs.length>MAXB}}
const kk=c=>c.r+'|'+c.q+'|'+(c.b??'');
function forms(s,b){const all=b.parts.flatMap(p=>p.segs),sh=all.map(g=>({r:mod(g.c.r-s.capo,12),q:g.c.q,...(g.c.b!=null?{b:mod(g.c.b-s.capo,12)}:{})})),uq=sh.filter((c,i)=>sh.findIndex(d=>kk(d)===kk(c))===i);
 const p=uq.length?F.chRoute(uq,{reg:s.reg,sp:s.sp}):[],map={};uq.forEach((c,i)=>{const f=s.fr[kk(c)],x=f&&F.voicings(c.r,c.q).find(z=>z.fr.join()===f.join());map[kk(c)]=x||p[i]});
 all.forEach((g,i)=>{g.k=kk(sh[i]);g.x=map[g.k]});b.uq=uq.map(c=>({c,k:kk(c),x:map[kk(c)]}))}
// Linha do tempo: partes na ordem, com repetições
function timeline(s,b){const tl=[];let t=0,bars=0;const seq=s.only?[[ap,1]]:s.ord;b.long=false;
 for(const[p,n]of seq)for(let r=1;r<=n;r++){const a=b.parts[p];if(!a.bars)continue;if(bars+a.bars>MAXT){b.long=true;break}tl.push({p,r,n,t});t+=a.bars*a.bl;bars+=a.bars}
 b.tl=tl;b.bars=bars;b.segs=tl.flatMap(e=>b.parts[e.p].segs.map((g,i)=>({...g,t:g.t+e.t,p:e.p,i})))}
const mixN=[['dr','Bateria'],['gt','Violão'],['bx','Baixo'],['ph','Frase']],onmark=[];
const S={solo:true,loop:true,count:true,ph:null,tab:null,state:on=>{$('s-play').textContent=on?'Parar':'Tocar com a banda';onmark.forEach(f=>f(null,null,on))},
 mark(T){document.querySelectorAll('#s-tab .on').forEach(e=>e.classList.remove('on'));if(T<0){hi(null);return}
  let i=0;while(B.segs[i+1]&&B.segs[i+1].t<=T)i++;const g=B.segs[i];let j=0;while(B.tl[j+1]&&B.tl[j+1].t<=T)j++;const e=B.tl[j];if(!g||!e)return;hi(g,e);
  if(tp!==e.p&&st.song.mix.ph){tp=e.p;drawS()}const ph=st.song.parts[e.p].ph,x=T-e.t;if(tp!==e.p||!ph)return;let k=-1;ph.notes.forEach((n,q)=>{if(n.t<=x&&n.t+n.d>x)k=q});if(k>=0)$('s-tab').querySelector(`[data-i="${k}"]`)?.classList.add('on')}};
let last=null;function hi(g,e){const k=g?e.t+'|'+g.p+'-'+g.i:null;if(k===last)return;last=k;document.querySelectorAll('#s-chart .on').forEach(e=>e.classList.remove('on'));document.querySelectorAll('#s-chs .sel').forEach(e=>e.classList.remove('sel'));$('s-now').textContent=g&&st.song.parts.length>1?st.song.parts[g.p].n+(e.n>1?`, ${e.r}ª vez de ${e.n}`:''):'';if(!g)return;$('s-chart').querySelector(`[data-g="${g.p}-${g.i}"]`)?.classList.add('on');[...$('s-chs').children].find(e=>e.dataset.k===g.k)?.classList.add('sel');onmark.forEach(f=>f(g,e,true))}
F.bpmRow('s',S);{const f=S.setBpm;S.setBpm=x=>{f(x);st.song.bpm=S.bpm();save()}}
const mix=()=>{const m=st.song.mix;return{...m,bx:m.bx&&!(m.ph&&st.ins!=='g')}}; // a frase de baixo substitui o baixo da banda
function rebuild(){const s=st.song;timeline(s,B);if(!B.bars){S.ph=null;return}
 const notes=B.tl.flatMap(e=>(s.parts[e.p].ph?.notes||[]).map(n=>({...n,t:n.t+e.t})));S.ph=arrange(B.segs,B.bars,RIT[s.rit],mix,{tun:F.tunOf(),notes},s.capo)}
const rk=()=>RIT[st.song.rit].mt;
function phrase(i){const a=B.parts[i];st.song.parts[i].ph=a.bars?follow(a.segs,a.bars,st.song.lv,F.tunOf(),st.ins,rk()):null}
const okTab=(p,a)=>p&&p.bars===a.bars&&(p.mt||'')===(rk()||'')&&F.okTun(p.tun)&&p.tun.join()===F.tunOf().join()&&Array.isArray(p.notes)&&p.notes.length&&p.notes.every(n=>n&&[n.t,n.d,n.s,n.f].every(I)&&p.tun[n.s]&&n.f>=0&&n.f<25&&n.d>0&&['','h','s','t','x'].includes(n.a)&&(n.a!=='t'||I(n.u))&&n.t>=0&&n.t+n.d<=a.bars*a.bl)&&Object.hasOwn(F.SC,p.scale)&&I(p.root)&&F.KM[p.root]&&p.nm&&Object.values(p.nm).every(x=>typeof x==='string'&&/^[A-G][♯♭]*$/.test(x))&&p.ch?.length===a.segs.length&&p.ch.every((c,i)=>c.t===a.segs[i].t&&c.l===lab(a.segs[i].c));
const key=()=>{const c=B.parts.flatMap(p=>p.segs.map(g=>g.c));return c.length?keyOf(c):null};
function out(){const s=st.song,multi=s.parts.length>1,bad=B.parts.flatMap(p=>p.bad);
 $('s-chart').innerHTML=B.parts.map((a,p)=>!a.bars?'':(multi?`<h3 class="reg">${esc(s.parts[p].n)}</h3>`:'')+`<div class="chart">${Array.from({length:a.bars},(_,b)=>`<div>${a.segs.map((g,i)=>g.bar===b?`<span data-g="${p}-${i}">${esc(lab(g.c))}</span>`:'').join('')||'<span>%</span>'}</div>`).join('')}</div>`).join('');last=null;
 $('s-hint').innerHTML=bad.length?`<b>Não reconheci: ${esc(bad.join(', '))}.</b> Exemplos aceitos: C, Am7, F7M, Bb, D/F#`:'Um acorde por compasso: <b>G D Em C</b>. Para dividir compassos, use barras: <b>G D | Em | C D</b>'+(B.parts.some(p=>p.cut)?`<br>Uso os primeiros ${MAXB} compassos de cada parte.`:'')+(B.long?`<br>A música passou de ${MAXT} compassos. Reduza as repetições.`:'');
 $('s-chs').innerHTML=(B.uq||[]).map((u,i)=>`<div class="ch" data-k="${esc(u.k)}"><button data-p="${i}" aria-label="Ouvir ${esc(F.title(u.x))}"><strong>${esc(F.title(u.x))}</strong>${F.dia(u.x)}</button><p>${s.capo?`soa ${esc(F.cname(mod(u.x.r+s.capo,12),u.x.q))}, `:''}${F.txt(u.x)}</p><button data-a="${i}">Trocar forma</button></div>`).join('');
 const k=key(),cs=B.parts.flatMap(p=>p.segs.map(g=>g.c));$('s-key').textContent=k?F.keyName(k.scale,k.root):'–';
 const cp=cs.length?F.capo(cs):-1;$('s-capot').hidden=!(cp>0&&cp!==s.capo);if(cp>0)$('s-capot').textContent=`Com capotraste na casa ${cp}, esta música usa só acordes abertos: ${[...new Set(cs.map(c=>F.cname(mod(c.r-cp,12),c.q)))].join(', ')}.`;
 drawS()}
function drawS(){if($('musicas').hidden)return;const s=st.song,ph=s.parts[tp]?.ph;$('s-tabt').textContent=s.parts.length>1?'Parte: '+s.parts[tp].n:'';if(ph)F.drawTab($('s-tab'),ph);else{$('s-tab').innerHTML='';$('s-tab').style.height=0}}
function calc(){const s=st.song;if(F.P.pl===S)F.stop();B={parts:s.parts.map(p=>analyse({seq:p.seq,rit:s.rit}))};forms(s,B);B.parts.forEach((a,i)=>{if(!okTab(s.parts[i].ph,a))phrase(i)});rebuild();out();save()}
function partsUI(){const s=st.song,m=s.parts.length>1;ap=Math.min(ap,s.parts.length-1);tp=ap;
 $('s-parts').innerHTML=s.parts.map((p,i)=>`<button data-pt="${i}" aria-pressed="${i===ap}">${esc(p.n||'Sem nome')}</button>`).join('')+(s.parts.length<12?'<button data-add>+ Parte</button>':'');
 $('s-pbox').hidden=!m;$('s-pn').value=s.parts[ap].n;$('s-seql').textContent=m?'Acordes desta parte':'Acordes';$('s-seq').value=s.parts[ap].seq;$('s-only').setAttribute('aria-pressed',!!s.only);
 $('s-ord').innerHTML=s.ord.map(([p,n],i)=>`<li><strong>${esc(s.parts[p].n||'Sem nome')}</strong><button data-o="-" data-i="${i}" aria-label="Menos uma vez"${n<2?' disabled':''}>−</button><span>${n}×</span><button data-o="+" data-i="${i}" aria-label="Mais uma vez"${n>7?' disabled':''}>+</button><button data-o="u" data-i="${i}" aria-label="Subir na ordem"${i?'':' disabled'}>↑</button><button data-o="x" data-i="${i}" aria-label="Tirar da ordem"${s.ord.length<2?' disabled':''}>×</button></li>`).join('');
 $('s-oadd').innerHTML=s.parts.map((p,i)=>`<button data-oa="${i}">+ ${esc(p.n||'Sem nome')}</button>`).join('')}
function fill(){const s=st.song;partsUI();$('s-name').value=s.name;$('s-text').value=s.text;$('s-rit').value=s.rit;$('s-reg').value=s.reg;$('s-lv').value=s.lv;$('s-ins').value=st.ins;$('s-capo').value=s.capo;$('s-sp').setAttribute('aria-pressed',s.sp);S.setBpm(s.bpm);
 $('s-mix').innerHTML=mixN.map(([k,n])=>`<button data-m="${k}" aria-pressed="${!!s.mix[k]}">${n}</button>`).join('')+'<button data-tog="count">Contagem</button>';$('s-mix').querySelector('[data-tog]').setAttribute('aria-pressed',!!st.count);
 $('s-pickl').hidden=!st.songs.length;$('s-pick').innerHTML=(st.songs.some(x=>x.id===s.id)?'':'<option value="">Música atual, não salva</option>')+st.songs.map(x=>`<option value="${+x.id}">${esc(x.name||'Sem nome')}</option>`).join('');$('s-pick').value=st.songs.some(x=>x.id===s.id)?s.id:'';$('s-del').hidden=!st.songs.some(x=>x.id===s.id)}
$('s-ins').innerHTML=Object.entries(INS).map(([k,x])=>`<option value="${k}">${x.n}</option>`).join('');$('s-capo').innerHTML='<option value="0">Sem</option>'+[1,2,3,4,5,6,7].map(n=>`<option value="${n}">Casa ${n}</option>`).join('');
$('s-rit').innerHTML=ritOpt;
const load=s=>{if(F.P.pl)F.stop();clearTimeout(deb);ap=0;st.song=structuredClone(s);fill();calc()};
const cmp=x=>JSON.stringify({...x,only:0,parts:x.parts.map(p=>({n:p.n,seq:p.seq}))});
const dirty=()=>{const s=st.song,o=st.songs.find(x=>x.id===s.id);return o?cmp(o)!==cmp(s):s.parts.some(p=>p.seq.trim())&&s.name!=='Exemplo'};
const leave=n=>{const old=structuredClone(st.song),d=dirty();load(n);if(d)toast('A música anterior tinha mudanças não salvas.','Voltar a ela',()=>load(old))};
$('s-new').onclick=()=>{leave(blank());$('s-name').focus()};$('s-pick').onchange=e=>{const s=st.songs.find(x=>x.id===+e.target.value);if(s)leave(s)};
$('s-save').onclick=()=>{const s=st.song;if(!B.bars&&!s.text.trim())return toast('Escreva os acordes ou a letra antes de salvar.');s.name=s.name.trim()||'Música sem nome';const i=st.songs.findIndex(x=>x.id===s.id),c=structuredClone(s);if(i>=0)st.songs[i]=c;else st.songs.unshift(c);save();fill();toast('Música salva.')};
$('s-del').onclick=()=>{const i=st.songs.findIndex(x=>x.id===st.song.id);if(i<0)return;const[s]=st.songs.splice(i,1);load(st.songs[0]||blank());toast('Música excluída.','Desfazer',()=>{st.songs.splice(i,0,s);load(s)})};
$('s-name').oninput=e=>{st.song.name=e.target.value;save()};$('s-text').oninput=e=>{st.song.text=e.target.value;save()};
let deb;$('s-seq').oninput=e=>{st.song.parts[ap].seq=e.target.value;clearTimeout(deb);deb=setTimeout(calc,400)};
const again=()=>{fill();calc()};
$('s-parts').onclick=e=>{const b=e.target.closest('button'),s=st.song;if(!b)return;clearTimeout(deb);if(b.dataset.pt)ap=+b.dataset.pt;else{const n=PN.find(n=>!s.parts.some(p=>p.n===n))||'Parte '+(s.parts.length+1);s.parts.push(part(n));ap=s.parts.length-1;if(s.ord.length<40)s.ord.push([ap,1])}again();if(!b.dataset.pt)$('s-seq').focus()};
$('s-pn').oninput=e=>{st.song.parts[ap].n=e.target.value;const v=e.target.value;partsUI();$('s-pn').value=v;out();save()};
$('s-pdel').onclick=()=>{const s=st.song,o=structuredClone(s);s.parts.splice(ap,1);s.ord=s.ord.filter(x=>x[0]!==ap).map(([p,n])=>[p>ap?p-1:p,n]);if(!s.ord.length)s.ord=[[0,1]];again();toast('Parte excluída.','Desfazer',()=>load(o))};
$('s-ord').onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=st.song,i=+b.dataset.i,o=b.dataset.o;if(o==='+')s.ord[i][1]++;if(o==='-')s.ord[i][1]--;if(o==='u')s.ord.splice(i-1,0,s.ord.splice(i,1)[0]);if(o==='x')s.ord.splice(i,1);again();const j=o==='u'?i-1:i;$('s-ord').querySelector(`[data-o="${o}"][data-i="${j}"]:not(:disabled)`)?.focus()};
$('s-oadd').onclick=e=>{const b=e.target.closest('[data-oa]');if(!b)return;if(st.song.ord.length>39)return toast('A ordem já tem 40 trechos.');st.song.ord.push([+b.dataset.oa,1]);again()};
$('s-only').onclick=()=>{st.song.only=!st.song.only;again()};
const playS=()=>{if(F.P.pl===S)return F.stop();clearTimeout(deb);calc();if(!B.bars)return toast(st.song.only?'Escreva os acordes desta parte primeiro.':'Escreva os acordes primeiro.');F.play(S)};
$('s-play').onclick=playS;
$('s-rit').onchange=e=>{const s=st.song;s.rit=e.target.value;const go=F.P.pl===S;S.setBpm(RIT[s.rit].bpm);calc();if(go&&B.bars)F.play(S)};
$('s-reg').onchange=e=>{st.song.reg=+e.target.value;st.song.fr={};calc()};$('s-sp').onclick=()=>{st.song.sp=!st.song.sp;st.song.fr={};again()};
$('s-capo').onchange=e=>{st.song.capo=+e.target.value;calc()};
$('s-mix').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m){const m=st.song.mix;m[b.dataset.m]=m[b.dataset.m]?0:1;b.setAttribute('aria-pressed',!!m[b.dataset.m])}else{st.count=!st.count;F.toggles()}save()};
$('s-lv').onchange=e=>{st.song.lv=+e.target.value;st.song.parts.forEach(p=>p.ph=null);calc()};$('s-ins').onchange=e=>{$('g-ins').value=e.target.value;$('g-ins').onchange(e)};
$('s-gen').onclick=()=>{if(!B.parts[tp].bars)return;phrase(tp);rebuild();if(F.P.pl===S)F.P.q=[];st.song.mix.ph=1;$('s-mix').querySelector('[data-m=ph]').setAttribute('aria-pressed',true);drawS();save()};
$('s-cp').onclick=()=>{const p=st.song.parts[tp].ph;p&&F.copy(F.ascii(p),'Tablatura copiada.')};
$('s-chs').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p){const x=B.uq[b.dataset.p].x;F.hear({...x,T:x.T.map(m=>m+st.song.capo)});return}
 const u=B.uq[b.dataset.a],s=st.song,l=F.voicings(u.c.r,u.c.q).filter(x=>x.on.length>3&&!(s.sp&&x.wide)&&!(u.c.b!=null&&x.bass!==u.c.b&&F.voicings(u.c.r,u.c.q).some(z=>z.bass===u.c.b))).sort((a,b)=>a.cost+Math.abs((a.pos||1)-s.reg)*1.2-b.cost-Math.abs((b.pos||1)-s.reg)*1.2).slice(0,12);
 if(l.length<2)return toast('Não há outra forma nesta região.');const i=l.findIndex(x=>x.fr.join()===u.x.fr.join());s.fr[u.k]=l[(i+1)%l.length].fr;forms(s,B);rebuild();out();save();$('s-chs').querySelector(`[data-a="${b.dataset.a}"]`)?.focus({preventScroll:true})};
/* Transposição, inclusive das linhas de acordes da cifra */
const CH=/^[A-G][#b♯♭]?/;
let KN={}; // nomes das notas no tom de destino
const trT=(w,d)=>{const c=F.parseCh(w);if(!c||!CH.test(w))return w;const n=KN[mod(c.r+d,12)]||F.rn(mod(c.r+d,12),c.q);return w.replace(CH,n).replace(/\/[A-G][#b♯♭]?$/,()=>'/'+(KN[mod(c.b+d,12)]||KJ[mod(c.b+d,12)]))};
const HD=/^\s*\[([^\]]{1,40})\]\s*(.*)$/; // [Refrão] ou [Intro] G D Em
const words=l=>l.trim().split(/[\s|]+/).filter(Boolean);
const isL=l=>{const w=words(l);return w.length>0&&w.every(x=>CH.test(x)&&F.parseCh(x))};
const trL=(l,d)=>{let o='',pad=0;for(const p of l.match(/\s+|\S+/g)||[]){if(/\s/.test(p)){o+=p.length>1+pad&&pad>0?p.slice(pad):p;pad=0}else{const n=trT(p,d);pad=n.length-p.length;o+=n;if(pad<0){o+=' '.repeat(-pad);pad=0}}}return o.trimEnd()};
const trX=(l,d)=>{const h=l.match(HD);return h&&isL(h[2])?l.slice(0,l.length-h[2].length)+trL(h[2],d):isL(l)?trL(l,d):l};
function setKN(cs,d){KN={};const c=cs.map(c=>({...c,r:mod(c.r+d,12)}));if(c.length){const k=keyOf(c);for(const[p,n]of Object.entries(F.names(k.scale,k.root)))KN[p]=n.replace(/♯/g,'#').replace(/♭/g,'b')}}
function trans(d){const s=st.song;clearTimeout(deb);setKN(s.parts.flatMap(p=>analyse({seq:p.seq,rit:s.rit}).segs.map(g=>g.c)),d);for(const p of s.parts)p.seq=p.seq.replace(/[^\s|,]+/g,w=>trT(w[0].toUpperCase()+w.slice(1),d));s.text=s.text.split('\n').map(l=>trX(l,d)).join('\n');s.fr={};again()}
$('s-up').onclick=()=>trans(1);$('s-dn').onclick=()=>trans(-1);
/* Da cifra para as partes: títulos entre colchetes viram partes, na ordem em que aparecem */
function fromText(t){const secs=[];let cur=null;for(const l of t.split('\n')){const h=l.match(HD);if(h&&!isL(h[1])){cur={n:h[1].trim(),w:[]};secs.push(cur);if(isL(h[2]))cur.w.push(...words(h[2]))}else if(isL(l)){if(!cur){cur={n:'Verso',w:[]};secs.push(cur)}cur.w.push(...words(l))}}
 const parts=[],ord=[];for(const s of secs){const nm=s.n[0].toUpperCase()+s.n.slice(1),i=parts.findIndex(p=>p.n.toLowerCase()===nm.toLowerCase()),seq=s.w.filter((x,i,a)=>x!==a[i-1]).slice(0,MAXB).join(' ');let j=i;if(i<0){if(!seq||parts.length>11)continue;j=parts.push(part(nm,seq))-1}if(ord.length&&ord.at(-1)[0]===j&&ord.at(-1)[1]<8)ord.at(-1)[1]++;else if(ord.length<40)ord.push([j,1])}
 return parts.length?{parts,ord}:null}
$('s-from').onclick=()=>{const r=fromText(st.song.text);if(!r)return toast('Não encontrei linhas só com acordes nessa cifra.');const o=structuredClone(st.song);Object.assign(st.song,r,{fr:{}});ap=0;again();toast(r.parts.length>1?`Separei ${r.parts.length} partes. Confira os compassos de cada acorde.`:'Acordes copiados. Confira quantos compassos cada um dura.','Desfazer',()=>load(o))};
F.onins.push(()=>{st.song.fr={};st.song.parts.forEach(p=>p.ph=null);again()});
F.hooks.push(drawS);
fill();calc();F.ritView();F.rchords(1);
Object.assign(F,{RIT,arrange,follow,keyOf,analyse,normSong,okSong,trL,isL,isH:l=>l.match(HD),trT,setKN,fromText,song:S,playS,getB:()=>B,getKey:key,songLab:lab,leaveSong:leave,loadSong:load,refill:fill,onmark,dirty,blank,part,ritOpt});
}
