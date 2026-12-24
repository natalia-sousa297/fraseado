// Trilha de aulas: do iniciante ao avançado, uma de cada vez.
{
const F=window.fraseado,{st,save,mod,esc,toast}=F,$=i=>document.getElementById(i);
if(!st.tri||!Number.isInteger(st.tri.b)||!Number.isInteger(st.tri.g))st.tri={b:0,g:0};
/* ex: n = notas [corda, casa, duração]; sc = escala; lib = frase pronta; ch = acordes; seq = música com a banda */
const row=l=>l.split(' ').map(x=>x.split('.').map(Number));
const T={b:[
['Som limpo nas cordas soltas','Apoie o polegar na corda mais grave ou no captador e puxe com o indicador e o médio, alternando. O dedo termina encostado na corda de cima.|Toque cada corda e deixe soar o tempo inteiro. Da grave para a aguda, elas são E, A, D e G.',{n:'0.0.4 1.0.4 2.0.4 3.0.4 3.0.4 2.0.4 1.0.4 0.0.4',bpm:60}],
['Tocar no tempo','O baixista é o relógio da banda. Ligue o som, bata o pé e conte de um a quatro em voz alta.|Ouça se a sua nota some dentro do clique. Quando some, você está no tempo.',{n:'0.0.4 0.0.4 0.0.4 0.0.4 1.0.4 1.0.4 1.0.4 1.0.4',bpm:70}],
['Um dedo por casa','Indicador na casa 1, médio na 2, anelar na 3 e mínimo na 4. Aperte perto do traste, não em cima dele.|Mantenha os dedos próximos das cordas, mesmo os que não estão tocando.',{n:'0.1.2 0.2.2 0.3.2 0.4.2 1.1.2 1.2.2 1.3.2 1.4.2 2.1.2 2.2.2 2.3.2 2.4.2 3.1.2 3.2.2 3.3.2 3.4.2',bpm:60}],
['A tônica de cada acorde','A tônica é a nota que dá nome ao acorde. Se o acorde é G, toque G.|Acompanhe a banda tocando só a tônica no começo de cada compasso. Parece pouco, mas é a base de tudo.',{seq:'G D Em C',rit:'balada',bpm:76}],
['Tônica e quinta','A quinta fica uma corda acima e duas casas à frente da tônica. Serve para acorde maior e menor.|Alterne as duas: tônica no tempo 1 e quinta no tempo 3.',{n:'0.3.4 0.3.4 1.5.4 1.5.4 1.3.4 1.3.4 2.5.4 2.5.4',bpm:76}],
['A oitava','A mesma nota mais aguda fica duas cordas acima e duas casas à frente. Use indicador e mínimo.|Abafe a corda do meio com a ponta do indicador.',{n:'0.3.2 2.5.2 0.3.2 2.5.2 0.5.2 2.7.2 0.5.2 2.7.2 1.3.2 3.5.2 1.3.2 3.5.2 1.5.2 3.7.2 1.5.2 3.7.2',bpm:80}],
['Pentatônica menor','Cinco notas que cabem em rock, blues, pop e louvor. Suba e desça sem pressa.|Diga o nome das notas enquanto toca. A tônica é A.',{sc:['pmin',9],bpm:66}],
['Sua primeira frase','Uma frase é uma ideia curta, com começo e fim. Ouça duas vezes, cante e só depois toque.',{lib:'L1-0'}],
['Arpejo maior e menor','Tônica, terça e quinta formam o acorde. A terça decide se ele é maior ou menor.|Aqui está G maior e depois G menor. Repare que só uma nota muda.',{n:'0.3.4 1.2.4 1.5.4 2.5.4 0.3.4 1.1.4 1.5.4 2.5.4',bpm:70}],
['Ligados','No hammer-on, toque a primeira nota e deixe o outro dedo cair na corda com força. A segunda soa sem puxar de novo.',{lib:'L1-5'}],
['Seguir a harmonia','Agora a linha muda junto com os acordes: tônica na troca e uma nota de aproximação antes dela.|Toque com a banda e perceba como a linha empurra para o próximo acorde.',{seq:'Am F C G',rit:'pop',bpm:80,ph:1}],
['Groove com notas abafadas','A nota fantasma é só o toque seco da corda, com a mão esquerda encostada sem apertar.|O silêncio e o abafado contam tanto quanto as notas.',{lib:'L1-10'}]],
g:[
['As seis cordas','Da grave para a aguda: E, A, D, G, B e E. Toque uma de cada vez, sem encostar nas vizinhas.|O violão descansa na perna e o polegar da mão esquerda fica atrás do braço.',{n:'0.0.4 1.0.4 2.0.4 3.0.4 4.0.4 5.0.4 4.0.4 3.0.4',bpm:60}],
['Em e Am','Dois acordes com quase a mesma forma. Toque corda por corda e corrija a que não soar.|Encoste só a ponta dos dedos, perto do traste.',{ch:'Em:022000 Am:x02210'}],
['Batida para baixo','Uma batida por colcheia, sempre para baixo e com o punho solto. Mude de acorde sem parar a mão direita.|Se a troca atrasar, toque as cordas soltas e siga. O ritmo vem antes do acorde perfeito.',{seq:'Em Am Em Am',rit:'rock',bpm:60}],
['C, G e D','Com estes três e o Em você já toca centenas de músicas.|Monte, solte e monte de novo dez vezes cada um.',{ch:'C:x32010 G:320003 D:xx0232'}],
['A primeira música','Quatro acordes que se repetem. A mão desce e sobe o tempo todo, mesmo quando não toca as cordas.',{seq:'G D Em C',rit:'pop',bpm:68}],
['F sem sofrer','A pestana leva tempo. Enquanto ela não vem, estas formas fazem o mesmo papel com menos esforço.|A última pede só uma pestana pequena, em duas cordas.',{ch:'F7M:xx3210 Fadd9:xx3213 F:x0321x F:xx3211'}],
['Dedilhado','Polegar na corda grave do acorde. Indicador, médio e anelar cuidam das cordas G, B e E.|Prenda o acorde e deixe todas as notas soando juntas.',{seq:'C Am F G',rit:'balada',bpm:62}],
['Valsa, em três tempos','Nem tudo é em quatro. Conte: um, dois, três, com o baixo no um e o acorde no dois e no três.',{seq:'G C D G',rit:'valsa',bpm:84}],
['CAGED','O mesmo C em cinco lugares do braço. Cada forma vem de um acorde aberto que você já conhece.|Procure a nota vermelha: é a tônica.',{caged:0}],
['Pentatônica menor','A escala mais usada em solos. Suba e desça com palhetada alternada.|A tônica é A, na casa 5 da corda grave.',{sc:['pmin',9],bpm:66}],
['Seu primeiro solo','Frase curta para tocar por cima de Am. Repita até sair sem olhar para o braço.',{lib:'V0-2'}],
['Bossa nova','Polegar no tempo e dedos em outro ritmo. Estude cada mão separada e junte devagar.|Os acordes com sétima dão a cor.',{seq:'Dm7 G7 C7M A7',rit:'bossa',bpm:52}]]};
const tk=()=>st.ins==='g'?'g':'b';let cur=null,cards=[];
const A={ph:null,tab:null,state:on=>$('x-play').textContent=on?'Parar':'Ouvir',mark(k){document.querySelectorAll('#x-tab .on').forEach(e=>e.classList.remove('on'));const p=A.tab;if(!p||k<0)return;let j=k;if(A.solo){j=-1;p.notes.forEach((n,i)=>{if(n.t<=k&&n.t+n.d>k)j=i})}$('x-tab').querySelector(`[data-i="${j}"]`)?.classList.add('on')}};
F.bpmRow('x',A);
function build(x){const g=tk()==='g',tun=g?F.INS.g.t:F.INS.b4.t;let ph=null,tab=null,ch=[],solo=false,bpm=x.bpm;
 if(x.n){let t=0;const n=row(x.n).map(([s,f,d])=>{const o={s,f,d,t,a:''};t+=d;return o});ph=tab={scale:'maj',root:7,level:0,bars:t/16,tun,notes:n}}
 if(x.sc){const p=F.pool(x.sc[0],x.sc[1],5,tun).filter(z=>g||z.f<9),i=p.findIndex(n=>!n.deg),u=p.slice(i),q=[...u,...u.slice(0,-1).reverse()],n=Math.ceil(q.length/8);ph=tab={scale:x.sc[0],root:x.sc[1],level:0,bars:n,tun,notes:q.map((z,k)=>({t:k*2,d:k===q.length-1?n*16-k*2:2,s:z.s,f:z.f,a:''}))}}
 if(x.lib){const l=F.libRow(x.lib);ph=tab=l.ph;bpm=Math.max(50,l.ph.bpm-20)}
 if(x.ch)ch=x.ch.split(' ').map(z=>{const[c,f]=z.split(':'),p=F.parseCh(c);return F.info(p.r,p.q,[...f].map(k=>k==='x'?-1:+k),F.INS.g.t)});
 if(x.caged!=null)ch=F.caged(x.caged,'').map(z=>z.full);
 if(x.seq){const a=F.analyse({seq:x.seq,rit:x.rit}),s=a.segs,R=F.RIT[x.rit],v=F.chRoute(s.map(z=>z.c),{reg:1,sp:true});s.forEach((z,i)=>z.x=v[i]);if(x.ph)tab=F.follow(s,a.bars,1,tun,'b4',R.mt);if(g)ch=v.filter((z,i)=>v.findIndex(w=>w.fr.join()===z.fr.join())===i);ph=F.arrange(s,a.bars,R,()=>({dr:1,gt:1,bx:!x.ph,ph:1}),tab);solo=true;if(!tab&&!g)tab={scale:'maj',root:0,level:0,bars:a.bars,tun,ch:s.map(z=>({t:z.t,l:F.songLab(z.c)})),notes:s.map(z=>{const o=mod(z.c.r-tun[0],12),n=o<6?{s:0,f:o}:{s:1,f:o-5};return{...n,t:z.t,d:z.len,a:''}})}}
 return{ph,tab,ch,solo,bpm}}
function list(){const k=tk(),d=st.tri[k];cur=null;$('x-one').hidden=true;$('x-list').hidden=false;
 $('x-list').innerHTML=`<div class="seg" style="grid-template-columns:1fr 1fr;max-width:420px;margin-top:14px"><button data-k="b" aria-pressed="${k==='b'}">Baixo</button><button data-k="g" aria-pressed="${k==='g'}">Violão e guitarra</button></div><p style="color:var(--soft)">${d>=T[k].length?'Você concluiu a trilha. Volte às aulas quando quiser.':`${d} de ${T[k].length} aulas concluídas.`}</p><ul class="hub">${T[k].map(([t],i)=>`<li>${i%4?'':`<h2 class="reg" style="font-size:18px">${['Primeiros passos','Tocando de verdade','Soltando a mão'][i/4]}</h2>`}${i>d?`<div class="lk" style="padding:14px 0;border-bottom:1px solid var(--line)"><b>${i+1}. ${esc(t)}</b><span>Conclua a aula ${i} para abrir</span></div>`:`<a href="#aulas" data-a="${i}"><div><b>${i+1}. ${esc(t)}</b><span>${i<d?'Concluída':'Próxima aula'}</span></div></a>`}</li>`).join('')}</ul>`}
function open(i){if(F.P.pl)F.stop();cur=i;const k=tk(),[t,d,x]=T[k][i],b=build(x);cards=b.ch;Object.assign(A,{ph:b.ph,tab:b.tab,solo:b.solo,loop:b.solo,count:true});$('x-list').hidden=true;$('x-one').hidden=false;
 $('x-n').textContent=`Aula ${i+1} de ${T[k].length}`;$('x-t').textContent=t;$('x-d').innerHTML=d.split('|').map(p=>`<p>${esc(p)}</p>`).join('');$('x-play').hidden=!b.ph;$('x-bpm').hidden=!b.ph;if(b.ph)A.setBpm(b.bpm);
 $('x-ok').textContent=i<st.tri[k]?'Próxima aula':'Concluir aula';$('x-ok').hidden=i<st.tri[k]&&i===T[k].length-1;
 $('x-chs').innerHTML=cards.map((c,j)=>`<div class="ch"><button data-p="${j}" aria-label="Ouvir ${esc(F.title(c))}"><strong>${esc(F.title(c))}</strong>${F.dia(c)}</button><p>${F.txt(c)}</p></div>`).join('');draw();scrollTo(0,0)}
function draw(){if($('aulas').hidden||cur==null)return;if(A.tab)F.drawTab($('x-tab'),A.tab);else{$('x-tab').innerHTML='';$('x-tab').style.height=0}}
$('x-play').onclick=()=>F.P.pl===A?F.stop():F.play(A);$('x-back').onclick=()=>{if(F.P.pl)F.stop();list();scrollTo(0,0)};
$('x-ok').onclick=()=>{const k=tk(),n=T[k].length;if(cur===st.tri[k]){st.tri[k]++;save();toast(st.tri[k]===n?'Trilha concluída. Parabéns!':'Aula concluída.')}if(F.P.pl)F.stop();if(cur+1<n)open(cur+1);else list()};
$('x-chs').onclick=e=>{const b=e.target.closest('[data-p]');if(b)F.hear(cards[b.dataset.p])};
$('x-list').onclick=e=>{const a=e.target.closest('[data-a]'),b=e.target.closest('[data-k]');if(a){e.preventDefault();open(+a.dataset.a)}if(b&&b.dataset.k!==tk()){$('g-ins').value=b.dataset.k==='g'?'g':'b4';$('g-ins').onchange({target:$('g-ins')});list()}};
F.onroute.push(v=>{if(v==='aulas')list()});F.onins.push(()=>{if(!$('aulas').hidden)list()});F.hooks.push(draw);
F.trilha=()=>[st.tri[tk()],T[tk()].length];F.TRI=T;F.buildLesson=build;
}
