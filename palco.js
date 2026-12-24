// Modo palco (letra rolando) e repertórios.
{
const F=window.fraseado,{st,save,mod,pretty,esc,toast}=F,$=i=>document.getElementById(i);
st.stage={sz:22,real:false,set:null,i:0,...(st.stage||{})};const G=st.stage;
const okSet=s=>s&&Number.isFinite(s.id)&&typeof s.n==='string'&&Array.isArray(s.ids)&&s.ids.length<200&&s.ids.every(Number.isFinite);
st.sets=st.sets.filter(okSet);
const curSet=()=>st.sets.find(x=>x.id===G.set),setSongs=s=>s.ids.map(id=>st.songs.find(x=>x.id===id)).filter(Boolean);

/* Letra com acordes por cima: cada palavra leva o seu acorde, então a linha pode quebrar sem desalinhar */
function pair(ch,ly){const cs=[...ch.matchAll(/[^\s|]+/g)].map(m=>[m.index,m[0]]);if(cs.length)ly=ly.padEnd(cs.at(-1)[0]+1);
 return'<p class="wl">'+[...ly.matchAll(/\s*\S+\s*|\s+/g)].map(w=>{const a=w.index,b=a+w[0].length,cu=cs.filter(c=>c[0]>=a&&c[0]<b),p=[a,...cu.map(c=>c[0]).filter(x=>x>a),b];
  return`<span class="wd">${p.slice(0,-1).map((x,i)=>`<span class="pc"><b>${esc((cu.find(c=>c[0]===x)||[])[1]||'')}</b><i>${esc(ly.slice(x,p[i+1]))||' '}</i></span>`).join('')}</span>`}).join('')+'</p>'}
const CHL=l=>`<p class="wl">${l.trim().split(/[\s|]+/).map(c=>`<b style="color:var(--link);margin-right:.8em;display:inline-block">${esc(c)}</b>`).join('')}</p>`;
function body(){const s=st.song,d=s.capo&&!G.real?-s.capo:0,B=F.getB();let h=`<h1>${esc(s.name||'Música sem nome')}</h1>`;const k=F.getKey(),set=curSet();
 h+=`<p style="color:var(--soft);font-size:16px">${[k?'Tom '+F.keyName(k.scale,k.root):'',s.capo?`capotraste na casa ${s.capo}${G.real?', acordes reais':', acordes como se tocam'}`:'',s.bpm+' BPM',F.RIT[s.rit].n].filter(Boolean).join(', ')}${set?`. ${esc(set.n)}, ${G.i+1} de ${setSongs(set).length}`:''}</p>`;
 if(d)F.setKN(B.parts.flatMap(p=>p.segs.map(g=>g.c)),d);const T=l=>{if(!d)return l;return F.trL(l,d)};
 if(s.text.trim()){const L=s.text.replace(/\t/g,'    ').split('\n');for(let i=0;i<L.length;i++){const l=L[i],m=F.isH(l);
   if(m&&!F.isL(m[1])){h+=`<h2>${esc(m[1])}</h2>`;if(F.isL(m[2]))h+=CHL(T(m[2]));else if(m[2].trim())h+=pair('',m[2])}
   else if(F.isL(l)){const n=L[i+1];if(n!=null&&n.trim()&&!F.isL(n)&&!F.isH(n)){h+=pair(T(l),n);i++}else h+=CHL(T(l))}
   else h+=l.trim()?pair('',l):'<p class="wl">&nbsp;</p>'}}
 else if(B.bars||B.parts.some(p=>p.bars))h+=s.ord.map(([p,n])=>{const a=B.parts[p];return a.bars?`<h2>${esc(s.parts[p].n)}${n>1?`, ${n} vezes`:''}</h2><div class="chart">${Array.from({length:a.bars},(_,b)=>`<div>${a.segs.map((g,i)=>g.bar===b?`<span data-g="${p}-${i}">${esc(d?pretty(F.trT(g.c.w,d)):F.songLab(g.c))}</span>`:'').join('')||'<span>%</span>'}</div>`).join('')}</div>`:''}).join('');
 else h+='<p style="margin-top:20px">Esta música ainda não tem acordes nem letra. Volte e escreva em Músicas.</p>';
 $('w-body').innerHTML=h;$('w-body').style.fontSize=G.sz+'px';$('w-real').hidden=!s.capo;$('w-real').setAttribute('aria-pressed',!!G.real);$('w-vel').value=s.vel;const n=set?setSongs(set).length:0;$('w-prev').hidden=$('w-next').hidden=n<2;$('w-prev').disabled=G.i<1;$('w-next').disabled=G.i>=n-1}
let roll=null,y=0,lt=0;const W=$('w-scroll');
function step(t){if(!roll)return;const dt=Math.min(100,t-lt)/1000;lt=t;if(Math.abs(W.scrollTop-y)>3)y=W.scrollTop;y+=dt*G.sz*(.12+st.song.vel*.13);W.scrollTop=y;if(y>=W.scrollHeight-W.clientHeight-1)return rollOff();roll=requestAnimationFrame(step)}
function rollOn(){y=W.scrollTop;if(y>=W.scrollHeight-W.clientHeight-1){W.scrollTop=0;y=0}lt=performance.now();roll=requestAnimationFrame(step);$('w-go').textContent='Pausar'}
function rollOff(){cancelAnimationFrame(roll);roll=null;$('w-go').textContent='Rolar'}
let lock=null;const awake=async on=>{try{if(on&&!lock&&navigator.wakeLock){const l=await navigator.wakeLock.request('screen');if(location.hash!=='#palco')return l.release();lock=l;l.onrelease=()=>lock===l&&(lock=null)}else if(!on&&lock){const l=lock;lock=null;await l.release()}}catch{}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&location.hash==='#palco')awake(true)});
$('w-go').onclick=()=>roll?rollOff():rollOn();$('w-exit').onclick=()=>location.hash=curSet()?'repertorio':'musicas';
$('w-band').onclick=()=>F.playS();$('w-sm').onclick=()=>{G.sz=Math.max(16,G.sz-2);body();save()};$('w-lg').onclick=()=>{G.sz=Math.min(48,G.sz+2);body();save()};$('w-real').onclick=()=>{G.real=!G.real;body();save()};
$('w-vel').oninput=e=>{st.song.vel=+e.target.value;const s=st.songs.find(x=>x.id===st.song.id);if(s)s.vel=st.song.vel;save()};
function go(i){const l=setSongs(curSet());if(!l[i])return;rollOff();G.i=i;F.leaveSong(l[i]);save();body();W.scrollTop=0}
$('w-prev').onclick=()=>go(G.i-1);$('w-next').onclick=()=>go(G.i+1);
$('s-stage').onclick=()=>{G.set=null;save();location.hash='palco'};$('s-sets').onclick=()=>location.hash='repertorio';
F.onmark.push((g,e,on)=>{$('w-band').textContent=on?'Parar':'Banda';document.querySelectorAll('#w-body .on').forEach(x=>x.classList.remove('on'));if(g){const x=$('w-body').querySelector(`[data-g="${g.p}-${g.i}"]`);x?.classList.add('on');if(x&&!roll){const r=x.getBoundingClientRect(),w=W.getBoundingClientRect();if(r.top<w.top+20||r.bottom>w.bottom-40)W.scrollTop+=r.top-w.top-w.height*.3}}});

/* Repertórios */
let open=null;
function sets(){const l=st.sets;$('k-out').innerHTML=l.length?l.map((s,i)=>{const so=setSongs(s),o=open===s.id;return`<details class="kset" data-i="${i}"${o?' open':''} style="border-bottom:1px solid var(--line)"><summary style="color:var(--ink);font-size:18px;min-height:60px">${esc(s.n||'Sem nome')}<span style="color:var(--soft);font-size:15px;font-weight:400">${so.length} ${so.length===1?'música':'músicas'}</span></summary>
 <label>Nome<input type="text" id="kn-${+s.id}" data-k="n" maxlength="60" value="${esc(s.n)}"></label><ol class="ord" style="margin-top:10px">${so.map((x,j)=>`<li style="grid-template-columns:minmax(0,1fr) 44px 44px"><strong>${j+1}. ${esc(x.name)}</strong><button data-k="u" data-j="${j}" aria-label="Subir ${esc(x.name)}"${j?'':' disabled'}>↑</button><button data-k="x" data-j="${j}" aria-label="Tirar ${esc(x.name)}">×</button></li>`).join('')}</ol>
 ${st.songs.length?`<label style="margin-top:12px">Incluir música<select data-k="add"><option value="">Escolha</option>${st.songs.filter(x=>!s.ids.includes(x.id)).map(x=>`<option value="${+x.id}">${esc(x.name)}</option>`).join('')}</select></label>`:'<p style="margin-top:12px">Salve suas músicas em Músicas para incluí-las aqui.</p>'}
 <div class="row" style="margin-block:14px"><button class="go" data-k="go"${so.length?'':' disabled'}>Abrir no palco</button><button data-k="sh"${so.length?'':' disabled'}>Compartilhar</button><button data-k="del">Excluir repertório</button></div></details>`}).join(''):'<p style="margin-top:12px">Junte as músicas de um culto, show ou ensaio e passe de uma para outra no palco. Toque em “Novo” para começar.</p>'}
$('k-new').onclick=()=>{const s={id:Date.now(),n:'Repertório '+(st.sets.length+1),ids:[]};st.sets.unshift(s);open=s.id;save();sets();$('kn-'+s.id).select()};
$('k-out').addEventListener('toggle',e=>{const s=st.sets[e.target.dataset?.i];if(s&&e.target.open)open=s.id;else if(s&&open===s.id)open=null},true);
$('k-out').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.closest('.kset').dataset.i,s=st.sets[i],k=b.dataset.k,ids=setSongs(s).map(x=>x.id),j=+b.dataset.j;
 if(k==='go'){G.set=s.id;G.i=0;F.leaveSong(setSongs(s)[0]);save();location.hash='palco';return}
 if(k==='sh')return F.shareSet(s,setSongs(s));
 if(k==='u'){ids.splice(j-1,0,ids.splice(j,1)[0]);s.ids=ids}if(k==='x'){ids.splice(j,1);s.ids=ids}
 if(k==='del'){st.sets.splice(i,1);toast('Repertório excluído. As músicas continuam salvas.','Desfazer',()=>{st.sets.splice(i,0,s);save();sets()})}save();sets()};
$('k-out').oninput=e=>{if(e.target.dataset.k==='n'){const s=st.sets[e.target.closest('.kset').dataset.i];s.n=e.target.value;e.target.closest('.kset').querySelector('summary').firstChild.textContent=s.n||'Sem nome';save()}};
$('k-out').onchange=e=>{if(e.target.dataset.k==='add'&&e.target.value){const s=st.sets[e.target.closest('.kset').dataset.i];s.ids=[...setSongs(s).map(x=>x.id),+e.target.value];save();sets()}};
F.onroute.push(v=>{if(v==='palco'){body();W.scrollTop=0;awake(true)}else{rollOff();awake(false)}if(v==='repertorio')sets()});
Object.assign(F,{okSet,stageBody:body,pair});
}
