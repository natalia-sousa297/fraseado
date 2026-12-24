// Compartilhar por link e exportar PDF, MIDI e texto.
{
const F=window.fraseado,{st,save,mod,pretty,esc,toast,mt}=F,$=i=>document.getElementById(i);
const HOME='https://natalia-sousa297.github.io/fraseado/',web=/github\.io$|^localhost$|^127\./.test(location.hostname),base=()=>web?location.href.split('#')[0]:HOME;

/* Arquivos */
async function saveFile(blob,name){name=plain(name).replace(/#/g,'s').replace(/[\\/:*?"<>|]+/g,' ').trim().slice(0,80)||'fraseado';if(!web)return toast('Baixar arquivos só funciona no endereço oficial do app.');
 const f=new File([blob],name,{type:blob.type});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}

/* Link: os dados vão depois do #, que o navegador não envia a nenhum servidor */
const b64=u=>{let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt());
const pipe=async(u,S,max=Infinity)=>{const r=new Blob([u]).stream().pipeThrough(S).getReader(),o=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>max){r.cancel();throw Error('grande')}o.push(value)}const z=new Uint8Array(n);let i=0;for(const c of o){z.set(c,i);i+=c.length}return z};
async function pack(o){const u=new TextEncoder().encode(JSON.stringify(o));try{return'z'+b64(await pipe(u,new CompressionStream('deflate-raw')))}catch{return'j'+b64(u)}}
async function unpack(s){const u=un64(s.slice(1));return JSON.parse(new TextDecoder().decode(s[0]==='z'?await pipe(u,new DecompressionStream('deflate-raw'),2e6):u))}
const slimPh=p=>({scale:p.scale,root:p.root,level:p.level,bars:p.bars,...(p.mt?{mt:p.mt}:{}),...(p.tun?{tun:p.tun}:{}),notes:p.notes.map(n=>({t:n.t,d:n.d,s:n.s,f:n.f,a:n.a,...(n.a==='t'?{u:n.u}:{})}))});
const slim=s=>({...s,only:false,parts:s.parts.map(p=>({n:p.n,seq:p.seq}))});
async function link(o,small){let s=await pack(o);if(s.length>7000&&small)s=await pack(small);return base()+'#c='+s}
async function send(o,title){const l=await link(o);if(l.length>30000)return toast('Isto ficou grande demais para um link. Compartilhe menos músicas de uma vez.');
 if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{return await navigator.share({title,text:title,url:l})}catch(e){if(e.name==='AbortError')return}
 F.copy(l,'Link copiado. Cole no WhatsApp ou onde quiser.')}

/* PDF: desenho direto, sem biblioteca */
const plain=s=>String(s).replace(/♯/g,'#').replace(/♭/g,'b').replace(/°/g,'\u00b0').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/[–—]/g,'-').replace(/…/g,'...').replace(/\t/g,'    ');
const enc=s=>[...plain(s)].map(c=>{const k=c.charCodeAt(0);return'()\\'.includes(c)?'\\'+c:k<32||(k>126&&k<160)||k>255?'?':c}).join('');
const HW='278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' ').map(Number);
const wid=(s,z,f)=>[...plain(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'')].reduce((t,c)=>t+(f===3?600:(HW[c.charCodeAt(0)-32]||556)*(f===2?1.07:1)),0)*z/1000;
class Pdf{constructor(){this.pg=[];this.add()}
 add(){this.c=[];this.pg.push(this.c);this.y=52}
 need(h){if(this.y+h>800)this.add()}
 t(x,y,s,z=11,f=1,al=0,col='0 0 0'){const w=al?wid(s,z,f):0;this.c.push(`BT ${col} rg /F${f} ${z} Tf ${(x-w*al).toFixed(2)} ${(842-y).toFixed(2)} Td (${enc(s)}) Tj ET`)}
 l(a,b,c,d,w=.6,g=.6){this.c.push(`${g} G ${w} w ${a.toFixed(2)} ${(842-b).toFixed(2)} m ${c.toFixed(2)} ${(842-d).toFixed(2)} l S`)}
 r(x,y,w,h,g=1){this.c.push(`${g} g ${x.toFixed(2)} ${(842-y-h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`)}
 o(x,y,r,fill,g=0){const k=r*.5523,Y=842-y,p=[[x+r,Y],[x+r,Y+k,x+k,Y+r,x,Y+r],[x-k,Y+r,x-r,Y+k,x-r,Y],[x-r,Y-k,x-k,Y-r,x,Y-r],[x+k,Y-r,x+r,Y-k,x+r,Y]].map(a=>a.map(v=>v.toFixed(2)).join(' '));this.c.push(`${g} g ${g} G .9 w ${p[0]} m ${p.slice(1).map(a=>a+' c').join(' ')} ${fill?'f':'S'}`)}
 blob(){const n=this.pg.length,ob=['<</Type/Catalog/Pages 2 0 R>>',`<</Type/Pages/Count ${n}/Kids[${this.pg.map((_,i)=>`${6+i*2} 0 R`).join(' ')}]>>`,...['Helvetica','Helvetica-Bold','Courier'].map(f=>`<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`)];
  this.pg.forEach((c,i)=>{const s=c.join('\n')+`\nBT .45 g /F1 9 Tf 40 24 Td (Fraseado) Tj ET\nBT .45 g /F1 9 Tf 540 24 Td (${i+1}/${n}) Tj ET`;ob.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 3 0 R/F2 4 0 R/F3 5 0 R>>>>/Contents ${7+i*2} 0 R>>`,`<</Length ${s.length}>>stream\n${s}\nendstream`)});
  let o='%PDF-1.4\n',x=[];ob.forEach((b,i)=>{x.push(o.length);o+=`${i+1} 0 obj\n${b}\nendobj\n`});const p=o.length;o+=`xref\n0 ${ob.length+1}\n0000000000 65535 f \n${x.map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')}trailer<</Size ${ob.length+1}/Root 1 0 R>>\nstartxref\n${p}\n%%EOF`;
  return new Blob([Uint8Array.from(o,c=>c.charCodeAt(0))],{type:'application/pdf'})}}
function tabPdf(p,ph){const tun=F.tunP(ph),N=tun.length,{bl,bt}=mt(ph),per=ph.bars>1?2:1,sp=12,bw=(515-14)/per,cw=(bw-14)/bl;
 for(let r=0;r<ph.bars;r+=per){p.need(sp*N+44);const y0=p.y+22+(ph.ch?14:0),Y=s=>y0+(N-1-s)*sp;for(let s=0;s<N;s++)p.t(46,Y(s)+3.5,F.strN(tun[s]),9,1,.5,'.35 .35 .35');
  for(let b=r;b<Math.min(ph.bars,r+per);b++){const x0=54+(b-r)*bw;for(let s=0;s<N;s++)p.l(x0,Y(s),x0+bw,Y(s));p.l(x0,Y(N-1),x0,Y(0),1,.3);p.l(x0+bw,Y(N-1),x0+bw,Y(0),1,.3);
   for(let i=0;i<bl;i+=2)p.t(x0+12+i*cw,y0-9,bt===6?i/2+1:i%4?'e':i/4+1,7.5,1,.5,'.45 .45 .45');
   for(const c of ph.ch||[])if(Math.floor(c.t/bl)===b)p.t(x0+8+(c.t%bl)*cw,y0-20,c.l,11,2);
   ph.notes.forEach((n,k)=>{if(Math.floor(n.t/bl)!==b)return;const x=x0+12+(n.t%bl)*cw,pv=ph.notes[k-1],s=(n.a==='h'?(n.f>pv.f?'h':'p'):n.a==='s'?'/':'')+(n.a==='x'?'x':n.a==='t'?n.f+'t':n.f),w=wid(s,10,2);p.r(x-w/2-1,Y(n.s)-5,w+2,10);p.t(x,Y(n.s)+3.6,s,10,2,.5)})}
  p.y=y0+sp*(N-1)+24}}
function diaPdf(p,x,X0,Y0){const g=11,rh=14,mx=Math.max(...x.fr),lo=mx<=4?1:x.m,R=Math.max(4,mx-lo+1),X=s=>X0+(st.left?5-s:s)*g,Y=f=>Y0+26+(f-lo+.5)*rh;p.t(X0+27.5,Y0,F.title(x),12,2,.5);
 for(let i=0;i<=R;i++)p.l(X0,Y0+26+i*rh,X0+55,Y0+26+i*rh,!i&&lo===1?2.4:.6,i?.6:0);for(let s=0;s<6;s++)p.l(X(s),Y0+26,X(s),Y0+26+R*rh);if(lo>1)p.t(X0-14,Y(lo)+3,lo,9);
 if(x.bar)p.l(X(x.bar.a),Y(x.bar.f),X(x.bar.b),Y(x.bar.f),9,0);
 x.fr.forEach((f,s)=>{if(f<0)p.t(X(s),Y0+20,'x',9,1,.5);else if(!f)p.o(X(s),Y0+17,2.6,false);else{p.o(X(s),Y(f),5,true);p.t(X(s),Y(f)+2.8,x.fg[s],8,2,.5,'1 1 1')}})}
function phPdf(ph,bpm){const p=new Pdf();p.t(40,p.y,F.keyName(ph.scale,ph.root)+', '+F.SC[ph.scale].n,20,2);p.y+=20;p.t(40,p.y,`${bpm} BPM, ${mt(ph).n}, ${F.LV[ph.level].toLowerCase()}`,11);p.y+=16;tabPdf(p,ph);p.need(20);p.t(40,p.y,'h: hammer-on  p: pull-off  /: slide  t: trinado  x: nota abafada',9,1,0,'.4 .4 .4');return p.blob()}
function songPdf(){const s=st.song,B=F.getB(),k=F.getKey(),p=new Pdf(),W=515;p.t(40,p.y,s.name||'Música sem nome',20,2);p.y+=20;p.t(40,p.y,[k?'Tom '+F.keyName(k.scale,k.root):'',s.bpm+' BPM',F.RIT[s.rit].n,s.capo?`capotraste na casa ${s.capo}`:''].filter(Boolean).join(', '),11);p.y+=26;
 if(s.parts.length>1){const o=s.ord.map(([i,n])=>s.parts[i].n+(n>1?` ${n}x`:'')).join(', ');let l='Ordem: ';for(const w of o.split(' ')){if(wid(l+w,11,1)>W){p.t(40,p.y,l,11);p.y+=15;l=''}l+=w+' '}p.t(40,p.y,l,11);p.y+=22}
 B.parts.forEach((a,i)=>{if(!a.bars)return;p.need(60);if(s.parts.length>1){p.t(40,p.y,s.parts[i].n,13,2);p.y+=10}for(let r=0;r<a.bars;r+=4){p.need(36);for(let b=r;b<Math.min(a.bars,r+4);b++){const x=40+(b-r)*W/4;p.l(x,p.y,x,p.y+26,1,.2);p.l(x+W/4,p.y,x+W/4,p.y+26,1,.2);const g=a.segs.filter(z=>z.bar===b);if(!g.length)p.t(x+W/8,p.y+18,'%',13,2,.5);g.forEach((z,j)=>p.t(x+(j+.5)*W/4/g.length,p.y+18,F.songLab(z.c),g.length>2?10:13,2,.5))}p.y+=32}p.y+=14});
 if(B.uq?.length){p.need(130);p.t(40,p.y,'Formas dos acordes',13,2);p.y+=22;B.uq.forEach((u,i)=>{const c=i%6;if(!c&&i)p.y+=108;if(!c)p.need(104);diaPdf(p,u.x,54+c*85,p.y)});p.y+=118}
 if(s.mix.ph)s.parts.forEach(q=>{if(!q.ph||!q.ph.notes?.length)return;p.need(110);p.t(40,p.y,'Frase'+(s.parts.length>1?': '+q.n:''),13,2);p.y+=6;tabPdf(p,q.ph);p.y+=8});
 if(s.text.trim()){p.need(80);p.t(40,p.y,'Letra e cifra',13,2);p.y+=18;const M=85;for(const l0 of s.text.split('\n')){let l=plain(l0);do{p.need(13);p.t(40,p.y,l.slice(0,M),10,3);p.y+=13;l=l.slice(M)}while(l)}}
 return p.blob()}

/* MIDI: formato 1, 480 pulsos por semínima */
function midiFile(ev,bpm,m,name){const Q=480,qpm=bpm*m.bt/4,vl=n=>{const o=[n&127];while(n>>=7)o.unshift(n&127|128);return o},be=(n,k)=>Array.from({length:k},(_,i)=>n>>>8*(k-1-i)&255),tx=s=>[...plain(s).normalize('NFD').replace(/[^\x20-\x7e]/g,'')].map(c=>c.charCodeAt(0)).slice(0,100);
 const trk=e=>{let l=0;const o=[];e.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);for(const[t,d]of e){o.push(...vl(t-l),...d);l=t}o.push(0,255,47,0);return[77,84,114,107,...be(o.length,4),...o]},us=Math.round(6e7/qpm);
 const T=[trk([[0,[255,3,...vl(tx(name).length),...tx(name)],0],[0,[255,81,3,...be(us,3)],0],[0,[255,88,4,m.bl===16?4:m.bt===6?6:3,m.bt===6?3:2,24,8],0]])];
 const P={ph:['Frase',0,ev.bass?33:ev.el?27:25],bx:['Baixo',1,33],gt:['Violao',2,ev.el?27:25],dr:['Bateria',9,0]};
 for(const[k,[n,ch,pg]]of Object.entries(P)){const l=ev.l.filter(x=>x[4]===k);if(!l.length)continue;const e=[[0,[255,3,...vl(n.length),...tx(n)],0],...(ch===9?[]:[[0,[192|ch,pg],0]])],sec=Q*qpm/60,open={};
  l.sort((a,b)=>a[1]-b[1]);for(const[m,t,d,v]of l){const a=Math.max(0,Math.round(t*sec)),b=Math.max(a+10,Math.round((t+d)*sec));const o=open[m];if(o&&o[0]>a)o[0]=Math.max(o.a+1,a);const off=[b,[128|ch,m,0],0];off.a=a;open[m]=off;e.push([a,[144|ch,m,Math.max(1,Math.min(127,Math.round(v*120)))],1],off)}T.push(trk(e))}
 return new Blob([Uint8Array.from([77,84,104,100,0,0,0,6,0,1,...be(T.length,2),...be(Q,2),...T.flat()])],{type:'audio/midi'})}
function capture(f){F.cap.l=[];try{f();return F.cap.l}finally{F.cap.l=null;F.cap.tr=null}}
function phMidi(ph,bpm){const tk=60/mt(ph).bt/bpm,l=capture(()=>ph.notes.forEach((n,k)=>{const i=F.cap.l.length;F.sound(ph.notes,k,n.t*tk,tk,F.tunP(ph));for(let j=i;j<F.cap.l.length;j++)F.cap.l[j][4]='ph'}));return midiFile({l,bass:F.tunP(ph).length<6,el:st.vl.el},bpm,mt(ph),'Frase')}
function songMidi(){const s=st.song,ph=F.song.ph,tk=60/mt(ph).bt/s.bpm,l=capture(()=>ph.notes.forEach(n=>n.fn(n.t*tk,tk)));return midiFile({l,bass:st.ins!=='g',el:st.vl.el},s.bpm,mt(ph),s.name||'Musica')}

/* Janela de compartilhar */
const D=$('shd');function menu(t,p,items){$('sht').textContent=t;$('shp').textContent=p;$('shb').innerHTML=items.map((x,i)=>`<button data-i="${i}"${i?'':' class="go"'}>${x[0]}</button>`).join('')+'<button data-i="x">Cancelar</button>';$('shb').onclick=async e=>{const i=e.target.dataset?.i;if(i==null)return;D.close();if(items[i])try{await items[i][1]()}catch(e){toast('Não foi possível concluir. Tente de novo.')}};D.showModal()}
document.addEventListener('click',e=>{const k=e.target.closest('[data-sh]')?.dataset.sh;if(!k)return;
 if(k==='a'){const x=F.getCur();if(!x)return toast('Escolha um acorde primeiro.');return send({t:'a',d:{root:x.r,q:x.q,fr:x.fr,...(x.T.join()==='40,45,50,55,59,64'?{}:{T:x.T})}},'Acorde '+F.title(x)+' no Fraseado')}
 if(k==='s'){const s=st.song;if(!F.getB().parts.some(p=>p.bars)&&!s.text.trim())return toast('Escreva os acordes ou a letra primeiro.');const n=s.name||'Música';return menu('Compartilhar música','O link leva os acordes, a letra e os ajustes. Quem receber abre direto no app.',[['Enviar link',()=>send({t:'m',d:slim(s)},n+' no Fraseado')],['Baixar PDF',()=>saveFile(songPdf(),n+'.pdf')],['Baixar MIDI',()=>F.song.ph?saveFile(songMidi(),n+'.mid'):toast('Escreva os acordes primeiro.')]])}
 const pl=k==='g'?F.G:F.L,ph=pl.ph,n='Frase em '+pretty(F.keyName(ph.scale,ph.root));menu('Compartilhar frase','Quem receber o link abre a frase no gerador, com som e tablatura.',[['Enviar link',()=>send({t:'f',d:{bpm:pl.bpm(),ph:slimPh(ph)}},n+' no Fraseado')],['Copiar tablatura',()=>F.copy(F.ascii(ph),'Tablatura copiada.')],['Baixar PDF',()=>saveFile(phPdf(ph,pl.bpm()),plain(n)+'.pdf')],['Baixar MIDI',()=>saveFile(phMidi(ph,pl.bpm()),plain(n)+'.mid')]])});
const shareSet=(s,l)=>send({t:'r',d:{n:s.n,m:l.map(slim)}},`Repertório ${s.n} no Fraseado`);

/* Receber: só entra o que passa na validação, e nada é trocado sem a pessoa confirmar */
const cleanSong=o=>{const s=F.normSong(o);if(!F.okSong(s))throw 0;return{id:s.id,name:s.name,parts:s.parts.map(p=>F.part(p.n,p.seq)),ord:s.ord.map(x=>[x[0],x[1]]),text:s.text,bpm:+s.bpm,rit:s.rit,reg:s.reg,sp:!!s.sp,capo:s.capo,lv:s.lv,vel:+s.vel,only:false,fr:s.fr,mix:{dr:+!!s.mix.dr,gt:+!!s.mix.gt,bx:+!!s.mix.bx,ph:+!!s.mix.ph}}};
let uid=Date.now();const fresh=s=>({...s,id:++uid});
async function receive(){const m=location.hash.match(/^#c=([zj][\w-]+)$/);if(!m)return;let o;history.replaceState(null,'',location.pathname+location.search+'#gerador');F.route();
 try{o=await unpack(m[1]);const d=o.d;
  if(o.t==='f'){if(!F.okPh(d.ph)||!(d.bpm>=40&&d.bpm<=240))throw 0;const ph=slimPh(d.ph);menu('Você recebeu uma frase',`${F.keyName(ph.scale,ph.root)}, ${F.SC[ph.scale].n.toLowerCase()}, ${+d.bpm} BPM.`,[['Abrir no gerador',()=>{const old=F.G.ph;F.openPh(ph);F.G.setBpm(+d.bpm);location.hash='gerador';toast('Frase aberta.','Voltar à anterior',()=>F.openPh(old))}]])}
  else if(o.t==='m'){const s=cleanSong(d);menu('Você recebeu uma música',`${s.name||'Sem nome'}, com ${s.parts.length} ${s.parts.length>1?'partes':'parte'}. Ela abre sem apagar as suas.`,[['Abrir em Músicas',()=>{location.hash='musicas';F.leaveSong(fresh(s))}]])}
  else if(o.t==='r'){if(typeof d.n!=='string'||d.n.length>60||!Array.isArray(d.m)||!d.m.length||d.m.length>60)throw 0;const l=d.m.map(cleanSong);menu('Você recebeu um repertório',`${d.n}, com ${l.length} ${l.length>1?'músicas':'música'}. Tudo entra como novo, sem mexer no que você já tem.`,[['Salvar repertório',()=>{const n=l.map(fresh);st.songs.push(...n);st.sets.unshift({id:++uid,n:d.n,ids:n.map(x=>x.id)});save();F.refill();location.hash='repertorio';toast('Repertório salvo.')}]])}
  else if(o.t==='a'){if(!F.okCh(d))throw 0;const T=d.T||[40,45,50,55,59,64],x=F.info(d.root,d.q,d.fr,T);if(!x)throw 0;menu('Você recebeu um acorde',`${F.title(x)}, ${F.txt(x).toLowerCase()}.`,[['Salvar acorde',()=>{if(!st.chords.some(c=>c.root===d.root&&c.q===d.q&&c.fr.join()===d.fr.join()))st.chords.push({root:d.root,q:d.q,fr:[...d.fr],...(d.T?{T:[...d.T]}:{})});st.vl.view='salvos';save();F.rchords();location.hash='acordes'}]])}
  else throw 0}catch{toast('Este link está incompleto ou não é do Fraseado.')}}
addEventListener('hashchange',receive);
Object.assign(F,{saveFile,shareSet,pack,unpack,slim,slimPh,phPdf,songPdf,phMidi,songMidi,receive,plain});
}
