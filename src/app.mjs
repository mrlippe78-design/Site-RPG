
import {PETS,LANES,MAX_TURNS,startTrial,stepTrial} from "./expedition.mjs";
import {CONTRACTS,count,medals,recordVictory,claimContract} from "./journey.mjs";
import {PET_ART} from "./pet-art.mjs";
let trial=null, serial=0;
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
pets,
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
 '<section class="panel">'+(p?'<h2>'+esc(p.name)+'</h2><p>Origem: '+esc(p.origin)+'</p><p>Afinidade: '+esc(p.affinity)+'</p>'+(p.bio?'<p>'+esc(p.bio)+'</p>':'')+journal(p):link("Criar personagem","ficha"))+'</section>';
},
codex(){
 return head("Códex","O essencial para conhecer o mundo e montar sua ficha.")+'<section class="panel"><label>Buscar no Códex<input type="search" id="codex-search" placeholder="Ex.: afinidades ou origens"></label><p id="codex-empty" class="muted" hidden>Nenhuma entrada encontrada.</p>'+[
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
el.addEventListener("input",e=>{
 if(e.target.id!=="codex-search")return;
 const norm=x=>x.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("pt-BR");
 const q=norm(e.target.value.trim()), entries=[...el.querySelectorAll("details")];
 for(const entry of entries)entry.hidden=!norm(entry.textContent).includes(q);
 el.querySelector("#codex-empty").hidden=entries.some(entry=>!entry.hidden);
});
el.addEventListener("click",handlePlay);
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


const petName=id=>PETS.find(x=>x.id===id);
const btn=(text,key,value,disabled=false)=>'<button type="button" data-'+key+'="'+value+'"'+(disabled?' disabled':'')+'>'+text+'</button>';
function journal(p){
 return '<details><summary>Jornada e missões</summary><p>Vitórias registradas: '+count(p.wins)+'.</p>'+
 CONTRACTS.map(c=>'<p>'+c.title+': '+Math.min(count(p.wins),c.goal)+'/'+c.goal+' · '+c.coins+' marcos</p>'+
 (p.claimed?.includes(c.id)?'<p>Recompensa recebida.</p>':btn('Resgatar '+c.title,'claim',c.id,count(p.wins)<c.goal))).join("")+
 '</details><details><summary>Inventário</summary><p>Marcos: '+count(p.coins)+'.</p><p>'+(medals(p).join(" · ")||"Nenhum item conquistado.")+'</p></details>';
}
function pets(p){
 const title=head("Pets","Escolha um companheiro e leve-o à Sentinela. Sua afinidade não muda.");
 if(!p)return title+'<section class="panel">'+link("Criar personagem","ficha")+'</section>';
 const active=petName(p.pet);
 return title+'<div class="pet-grid">'+PETS.map(x=>'<article class="panel pet"><img src="'+PET_ART[x.id]+'" alt="" width="84" height="84"><h2>'+x.name+'</h2><p>'+x.description+'</p><p class="muted">Vínculo: '+count(p.bondXp?.[x.id])+' XP</p>'+btn(x===active?"Pet ativo":"Escolher "+x.name,"pet",x.id,x===active)+'</article>').join("")+
 '</div>'+(active?'<section class="panel" aria-label="Prova da Sentinela"><h2>Prova da Sentinela</h2>'+battle(active,p)+'</section>':'');
}
function battle(pet,p){
 const t=trial?.state;
 if(!t||t.petId!==pet.id)return '<p>Três faixas, '+MAX_TURNS+' turnos. Leia o aviso antes de agir.</p>'+btn("Iniciar prova","play","start");
 if(t.status!=="playing")return '<p class="result">'+(t.status==="won"?(p.lastWin===trial.id?"Vitória! +10 XP de vínculo.":"Vitória, mas o navegador não gravou a recompensa."):"A Sentinela segurou a passagem.")+'</p>'+btn("Tentar de novo","play","start");
 return '<p>'+pet.name+': '+t.hp+' PV · Sentinela: '+t.enemyHp+' PV · Energia: '+t.energy+'/4</p><p class="hint">Turno '+t.turn+'/'+MAX_TURNS+' · '+t.cue.kind+' ('+t.cue.damage+' de dano)</p><div class="choice">'+
 LANES.map((x,i)=>btn(x+(i===t.lane?" · atual":"")+(t.cue.lanes.includes(i)?" · perigo":""),"lane",i,Math.abs(i-t.lane)!==1)).join("")+
 '</div><div class="choice">'+btn("Atacar","play","strike")+btn("Defender","play","guard")+btn(pet.skillName+" (2 energia)","play","skill",t.energy<2)+'</div>'+
 (t.log.length?'<p class="muted">'+esc(t.log.at(-1).text)+'</p>':"");
}
function handlePlay(e){
 const b=e.target.closest("button");if(!b||b.disabled)return;
 const p=pget();if(!p)return;
 const {claim,pet,play,lane}=b.dataset;
 if(claim){const next=claimContract(p,claim);if(next===p||!save(KEY,next))return;render();el.querySelector("details")?.setAttribute("open","");el.querySelector("summary")?.focus();note.textContent="Recompensa recebida.";return;}
 if(pet){if(!petName(pet)||!save(KEY,{...p,pet}))return;trial=null;render();el.querySelector('[data-play=start]')?.focus();return;}
 if(play==="start"&&petName(p.pet)){trial={id:Date.now()+"-"+(++serial)+"-"+Math.random().toString(36).slice(2),state:startTrial(p.pet)};render();el.querySelector('[data-play=strike]')?.focus();return;}
 if((play||lane!=null)&&trial?.state.petId===p.pet&&trial.state.status==="playing"){
  const next=stepTrial(trial.state,lane!=null?{type:"move",lane:Number(lane)}:{type:play});if(next===trial.state)return;
  trial.state=next;if(next.status==="won")save(KEY,recordVictory(p,trial.id));
  render();(el.querySelector('[data-play="'+play+'"]:not(:disabled)')??el.querySelector("[data-play]:not(:disabled)"))?.focus();
  note.textContent=next.status==="won"?"Vitória.":next.log.at(-1)?.text??"";
 }
}
render();
