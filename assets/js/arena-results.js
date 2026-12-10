(function(root){
"use strict";
function create(dialog,onRematch){
 const panel=document.createElement("section");panel.id="tdArenaResults";panel.hidden=true;panel.setAttribute("aria-labelledby","tdArenaResultTitle");panel.setAttribute("role","region");
 const make=(tag,text,parent)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
 const title=make("h2","",panel);title.id="tdArenaResultTitle";title.tabIndex=-1;
 const reason=make("p","",panel),table=make("table","",panel),head=table.createTHead().insertRow();
 for(const label of ["Estatísticas","Jogador","Adversário"]){const th=make("th",label,head);th.scope="col"}
 const body=table.createTBody(),rows={};
 for(const [key,label] of [["score","Pontuação"],["destroyed","Criaturas eliminadas"],["lost","Criaturas perdidas"],["field","Criaturas no campo"],["hand","Cartas na mão"],["deck","Cartas no baralho"]]){const row=body.insertRow(),th=make("th",label,row);th.scope="row";rows[key]=[row.insertCell(),row.insertCell()]}
 const rematch=make("button","Revanche",panel);rematch.type="button";rematch.onclick=()=>{if(rematch.disabled)return;rematch.disabled=true;onRematch()};
 const close=make("button","Sair da Arena",panel);close.type="button";close.onclick=()=>dialog.close();dialog.append(panel);
 return {reset(){panel.hidden=true;rematch.disabled=false},render(state){if(state.phase!=="finished"){panel.hidden=true;return}const s=root.TharisArenaStatistics.summarize(state),fresh=panel.hidden;title.textContent=s.winner===null?"Empate":s.winner==="player"?"Vitória":"Derrota";panel.dataset.outcome=s.winner||"draw";reason.textContent=(s.reason==="elimination"?"Eliminação total":"Limite de rodadas")+" · "+s.rounds+" rodadas";for(const key of Object.keys(rows)){rows[key][0].textContent=s.sides.player[key];rows[key][1].textContent=s.sides.enemy[key]}panel.hidden=false;if(fresh)title.focus();}};
}
root.TharisArenaResults=Object.freeze({create});
})(globalThis);
