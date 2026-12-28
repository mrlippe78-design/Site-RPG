
const KEY="limiar.rpg.v1", CHAT="limiar.salao.v1";
const el=document.querySelector("#view"), note=document.querySelector("#announce");
const origins=["Vigia do Passo","Nascido das Salinas","Errante do Pinhal"], affinities=["Brasa","Maré","Pedra","Vento"];
const esc=(v="")=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean=(v,n)=>String(v??"").replace(/\s+/gu," ").trim().slice(0,n);
const get=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{note.textContent="O navegador não permitiu salvar.";return false}};
const pget=()=>{const p=get(KEY,{});return typeof p.name==="string"&&p.name?p:null};
const mget=()=>{const m=get(CHAT,[]);return Array.isArray(m)?m:[]};
const head=(t,d)=>'<h1>'+t+'</h1><p class="muted">'+d+'</p>';
const link=(t,r)=>'<a class="btn" href="#'+r+'">'+t+'</a>';
const opts=a=>'<option value="">Escolha</option>'+a.map(x=>'<option>'+esc(x)+'</option>').join("");
const views={
salao(p){
 const m=mget().filter(x=>x?.channel==="fogareiro"&&typeof x.text==="string").slice(-40);
 return head("Chat","Uma sala de conversa. O histórico desta prévia fica no navegador.")+
 '<section class="panel"><div class="messages" aria-label="Mensagens">'+(m.length?m.map(x=>'<p class="message"><strong>'+esc(x.author)+'</strong><br>'+esc(x.text)+'</p>').join(""):'<p class="muted">Ainda não há mensagens.</p>')+
 '</div>'+(p?'<form id="chat-form" class="composer"><textarea name="message" aria-label="Mensagem" rows="2" maxlength="280" required></textarea><button>Enviar</button></form>':link("Criar personagem para conversar","ficha"))+'</section>';
},
ficha(p){
 if(p)return head("Criar personagem","Você já tem um personagem neste navegador.")+'<section class="panel"><h2>'+esc(p.name)+'</h2>'+link("Abrir perfil","perfil")+'</section>';
 return head("Criar personagem","A afinidade é uma escolha permanente, sem roleta.")+
 '<form id="sheet-form" class="panel form"><label>Nome<input name="name" required minlength="2" maxlength="32"></label>'+
 '<label>Origem<select name="origin" required>'+opts(origins)+'</select></label>'+
 '<label>Afinidade<select name="affinity" required>'+opts(affinities)+'</select></label>'+
 '<label>História (opcional)<textarea name="bio" maxlength="160" rows="3"></textarea></label>'+
 '<p class="error" role="alert" hidden></p><button>Criar personagem</button></form>';
},
ranking(p){
 const wins=Number.isSafeInteger(p?.wins)?Math.max(0,p.wins):0;
 return head("Ranking","Esta prévia mostra só o registro deste navegador. O ranking entre jogadores ainda não está conectado.")+
 '<section class="panel">'+(p?'<table><thead><tr><th scope="col">Posição local</th><th scope="col">Personagem</th><th scope="col">Vitórias registradas</th></tr></thead><tbody><tr><td>1</td><td>'+esc(p.name)+'</td><td>'+wins+'</td></tr></tbody></table>':'<p>Nenhum personagem registrado neste navegador.</p>')+'</section>';
},
perfil(p){
 return head("Perfil",p?"Sua ficha na fronteira.":"Crie seu personagem para preencher o perfil.")+
 '<section class="panel">'+(p?'<h2>'+esc(p.name)+'</h2><p>Origem: '+esc(p.origin)+'</p><p>Afinidade: '+esc(p.affinity)+'</p>'+(p.bio?'<p>'+esc(p.bio)+'</p>':''):link("Criar personagem","ficha"))+'</section>';
},
codex(){
 return head("Códex","O essencial para conhecer o mundo e montar sua ficha.")+'<section class="panel">'+[
 ["O Limiar","É a fronteira entre as estradas conhecidas e terras que nenhum mapa consegue fixar. Quem atravessa é chamado de errante."],
 ["Origens","Vigias guardam o Passo. Nascidos das Salinas conhecem os caminhos costeiros. Errantes do Pinhal aprenderam a viver entre as árvores."],
 ["Afinidades","Brasa, Maré, Pedra e Vento são marcas do personagem. Você escolhe uma na criação. Não há sorteios nem troca posterior."],
 ["Como começar","Crie a ficha, confira o perfil e use o chat. Nesta prévia, os registros ficam no seu navegador."]
 ].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join("")+'</section>';
}};
const route=()=>Object.hasOwn(views,location.hash.slice(1))?location.hash.slice(1):"salao";
function render(focus=false){
 const r=route();
 for(const a of document.querySelectorAll("nav a")){if(a.hash==="#"+r)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")}
 el.innerHTML=views[r](pget());const m=el.querySelector(".messages");if(m)m.scrollTop=m.scrollHeight;
 if(focus)el.focus();
}
document.querySelector(".skip").addEventListener("click",e=>{e.preventDefault();el.focus()});
window.addEventListener("hashchange",()=>render(true));
window.addEventListener("storage",e=>{
 if(e.key!==KEY&&!(e.key===CHAT&&route()==="salao"))return;
 if(route()==="ficha"&&!pget())return;
 const old=el.querySelector("#chat-form textarea"),value=old?.value,focus=document.activeElement===old;
 render();const next=el.querySelector("#chat-form textarea");if(next&&old){next.value=value;if(focus)next.focus()}
});
el.addEventListener("submit",e=>{
 e.preventDefault();const form=e.target,f=new FormData(form);
 if(form.id==="sheet-form"){
  if(pget()){render();return}
  const name=clean(f.get("name"),32),origin=f.get("origin"),affinity=f.get("affinity");
  if(name.length<2||!origins.includes(origin)||!affinities.includes(affinity)){const error=form.querySelector(".error");error.hidden=false;error.textContent="Preencha nome, origem e afinidade.";return}
  if(save(KEY,{name,origin,affinity,bio:clean(f.get("bio"),160),wins:0})){note.textContent="Personagem criado.";location.hash="perfil"}
 }else if(form.id==="chat-form"){
  const p=pget(),text=clean(f.get("message"),280);if(!p||!text)return;
  if(save(CHAT,[...mget(),{channel:"fogareiro",author:p.name,text}].slice(-90))){render();el.querySelector("textarea")?.focus();note.textContent="Mensagem registrada."}
 }
});
render();
