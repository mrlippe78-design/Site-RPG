
import {initializeApp} from 'firebase/app';
import {getAuth,connectAuthEmulator,signInAnonymously,signOut} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator,collection,doc,getDocFromServer,getDocsFromServer,setDoc,addDoc,query,orderBy,limit,onSnapshot,serverTimestamp} from 'firebase/firestore';
const view=document.querySelector('#view'), status=document.querySelector('#notice');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opts=['Brasa','Maré','Pedra','Vento'];
const route=()=>['chat','ranking','ficha'].includes(location.hash.slice(1))?location.hash.slice(1):'chat';
const statusText=t=>{status.textContent=t};
let user=null, player=null, release=()=>{}, generation=0, busy=false, stopped=false;
if(location.origin!=='http://127.0.0.1:41991')throw Error('Only the local laboratory can connect.');
const app=initializeApp({apiKey:'demo-key-only',projectId:'demo-limiar',authDomain:'demo-limiar.invalid'});
const auth=getAuth(app);
connectAuthEmulator(auth,'http://127.0.0.1:41992',{disableWarnings:true});
const db=getFirestore(app);
connectFirestoreEmulator(db,'127.0.0.1',41993);
const ref=()=>doc(db,'players',user.uid);
function fault(e){
 if(e?.code==='resource-exhausted'){
   stopped=true;release();release=()=>{};
   statusText('Limite de uso atingido. Nenhuma nova consulta nesta sessão.');
 }else statusText('Não foi possível concluir. Confira se os emuladores locais estão ativos.');
}
function render(){
 release();release=()=>{};
 const current=++generation, r=route();
 for(const a of document.querySelectorAll('nav a')){
  if(a.hash==='#'+r)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 if(!user){view.innerHTML='<h1>Laboratório multiplayer</h1><section class="panel"><p>Só para testes locais. Não conecta ao Millennium nem ao Firebase real.</p><button id="enter" type="button">Entrar como testador</button></section>';return}
 const logout='<p><button type="button" id="leave">Sair do teste</button></p>';
 if(r==='ficha'){
  view.innerHTML='<h1>Ficha de teste</h1>'+logout+(player?'<section class="panel"><h2>'+esc(player.name)+'</h2><p>Afinidade: '+esc(player.affinity)+'</p></section>':
   '<form id="character" class="panel form"><label>Nome<input name="name" required minlength="2" maxlength="32"></label><label>Afinidade<select name="affinity">'+opts.map(x=>'<option>'+x+'</option>').join('')+'</select></label><button>Criar personagem</button></form>');
 }else if(r==='ranking'){
  view.innerHTML='<h1>Ranking</h1><p class="muted">Até 25 fichas. Vitórias offline não contam aqui.</p>'+logout+'<section id="rank" class="panel"><p>Carregando classificação…</p></section>';
  if(stopped){view.querySelector('#rank').textContent='Consulta pausada.';return}
  getDocsFromServer(query(collection(db,'players'),orderBy('score','desc'),limit(25))).then(s=>{
   if(current!==generation)return;
   const rows=s.docs.map(d=>d.data());let prev=null,place=0;
   view.querySelector('#rank').innerHTML=rows.length?'<table><thead><tr><th>Posição</th><th>Personagem</th><th>Pontos</th></tr></thead><tbody>'+rows.map((p,i)=>{if(p.score!==prev){prev=p.score;place=i+1}return '<tr><td>'+place+'</td><td>'+esc(p.name)+'</td><td>'+esc(p.score)+'</td></tr>'}).join('')+'</tbody></table>':'<p>Sem personagens.</p>';
  }).catch(e=>{if(current===generation){view.querySelector('#rank').textContent='Classificação indisponível.';fault(e)}});
 }else{
  view.innerHTML='<h1>Chat</h1><p class="muted">Últimas 40 mensagens. Sua ficha é necessária para enviar.</p>'+logout+
   '<section class="panel"><div class="messages" aria-label="Mensagens"></div>'+(player?'<form id="message" class="composer"><textarea name="text" aria-label="Mensagem" rows="2" required maxlength="280"></textarea><button>Enviar</button></form>':'<a href="#ficha">Crie seu personagem</a>')+'</section>';
  if(!stopped)release=onSnapshot(query(collection(db,'messages'),orderBy('at','desc'),limit(40)),s=>{
   if(current!==generation)return;
   const list=view.querySelector('.messages');
   list.innerHTML=s.size?s.docs.slice().reverse().map(d=>{const p=d.data();return '<p class="message"><strong>'+esc(p.author)+'</strong><br>'+esc(p.text)+'</p>'}).join(''):'<p>Ainda não há mensagens.</p>';
   list.scrollTop=list.scrollHeight;
  },e=>{if(current===generation)fault(e)});
 }
}
window.addEventListener('hashchange',render);
window.addEventListener('pagehide',()=>{release();release=()=>{}});
window.addEventListener('pageshow',e=>{if(e.persisted)render()});
view.addEventListener('click',async e=>{
 if(busy||!['enter','leave'].includes(e.target.id))return;
 busy=true;
 try{
  if(e.target.id==='leave'){await signOut(auth);user=null;player=null;statusText('Sessão encerrada.');render()}
  else {
   if(stopped)return;
   user=(await signInAnonymously(auth)).user;
   player=(await getDocFromServer(ref())).data()??null;
   statusText('');if(!player)location.hash='ficha';render();
  }
 }catch(e){fault(e)}finally{busy=false}
});
view.addEventListener('submit',async e=>{
 e.preventDefault();if(busy||!user||stopped)return;
 const form=e.target, f=new FormData(form);busy=true;
 try{
  if(form.id==='character'&&!player){
   const name=String(f.get('name')??'').trim(),affinity=f.get('affinity');
   if(name.length<2||name.length>32||!opts.includes(affinity)){statusText('Confira nome e afinidade.');return}
   const record={name,affinity,score:0};await setDoc(ref(),record);player=record;statusText('Ficha criada.');location.hash='chat';
  }else if(form.id==='message'&&player){
   const text=String(f.get('text')??'').trim();if(!text||text.length>280)return;
   await addDoc(collection(db,'messages'),{uid:user.uid,author:player.name,text,at:serverTimestamp()});form.reset();statusText('Mensagem enviada.');
  }
 }catch(e){fault(e)}finally{busy=false}
});
await auth.authStateReady();
try{
 user=auth.currentUser;
 if(user)player=(await getDocFromServer(ref())).data()??null;
}catch(e){fault(e)}
render();
