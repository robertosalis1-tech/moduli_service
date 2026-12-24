// UEMODS - sistemi VRF in combinazione (es. RAS-30FSXNS2E = 18 + 12 HP): una riga per ogni modulo con la sua matricola.
// Il modulo A è il master: di regola il più grande, ma in cantiere può essere stato collegato il più piccolo, più vicino all'impianto.
// Si può scegliere quale modulo è A, B, C: se il master non è il più grande resta un PROMEMORIA, senza bloccare l'avviamento.
// Le matricole dei moduli compongono la matricola del sistema (A + B + C) usata da PDF, schemi e verbale.
(function(){
"use strict";
const L="ABCD",E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const SS=()=>{try{return S}catch(e){return window.S||{}}};
const hp=m=>window.HDIP?HDIP.hpOf(m):parseFloat((/-(\d+(?:\.\d+)?)/.exec(m||"")||[])[1])||0;
function def(m){return window.HDIP?HDIP.mods(m):String(m||"").split(/\s*\+\s*/).filter(Boolean)}
function sys(P,i){const s=SS(),m=s[P+"_ue"+i+"_mod"];if(!m)return null;const D=def(m);if(D.length<2)return null;
  const man=(s[P+"_ue"+i+"_mods"]||"").trim(),O=man?def(man):D.slice();return {m,D,O:O.length===D.length?O:D.slice()}}
function same(a,b){return a.slice().sort().join("|")===b.slice().sort().join("|")}
// prima del calcolo: ordine dei moduli (con scambio automatico) e matricola del sistema
function pre(P){const s=SS();
  for(let i=1;i<=10;i++){const x=sys(P,i);const kO=P+"_ue"+i+"_mord";if(!x){if(s[kO]){delete s[kO]}continue}
    let prev=[];try{prev=JSON.parse(s[kO]||"null")||[]}catch(e){}if(!same(prev,x.D))prev=x.O.slice();
    let cur=x.D.map((_,k)=>s[P+"_ue"+i+"_m"+L[k]+"_mod"]||prev[k]);
    if(!same(cur,x.D)){const k=cur.findIndex((v,j)=>v!==prev[j]);const j=k<0?-1:prev.findIndex((v,jj)=>jj!==k&&v===cur[k]);
      if(k>=0&&j>=0){cur=prev.slice();cur[k]=prev[j];cur[j]=prev[k];const a=P+"_ue"+i+"_m"+L[k]+"_sn",b=P+"_ue"+i+"_m"+L[j]+"_sn",t=s[a];s[a]=s[b]||"";s[b]=t||""}else cur=prev.slice()}
    cur.forEach((v,k)=>s[P+"_ue"+i+"_m"+L[k]+"_mod"]=v);s[kO]=JSON.stringify(cur);
    const auto=s[P+"_ue"+i+"_modsAuto"]==="1"||!(s[P+"_ue"+i+"_mods"]||"").trim();
    if(auto){if(cur.join("|")===x.D.join("|")){if(s[P+"_ue"+i+"_modsAuto"]==="1"){s[P+"_ue"+i+"_mods"]="";delete s[P+"_ue"+i+"_modsAuto"]}}else{s[P+"_ue"+i+"_mods"]=cur.join(" + ");s[P+"_ue"+i+"_modsAuto"]="1"}}
    // matricole: dai moduli verso il sistema; se sono vuote si ricavano da "A + B" già scritto nella riga del sistema
    const sns=x.D.map((_,k)=>(s[P+"_ue"+i+"_m"+L[k]+"_sn"]||"").trim());
    if(sns.some(Boolean)){const j=sns.filter(Boolean).join(" + ");if(s[P+"_ue"+i+"_sn"]!==j)s[P+"_ue"+i+"_sn"]=j}
    else if(/\+/.test(s[P+"_ue"+i+"_sn"]||"")){String(s[P+"_ue"+i+"_sn"]).split(/\s*\+\s*/).forEach((v,k)=>{if(k<x.D.length)s[P+"_ue"+i+"_m"+L[k]+"_sn"]=v.trim()})}
    const big=Math.max(...cur.map(hp));s[P+"_ue"+i+"_mwarn"]=hp(cur[0])<big?"Promemoria sistema "+i+": il master (modulo A, "+cur[0]+") non è il modulo più grande ("+cur.find(v=>hp(v)===big)+"). Di regola il master è il più grande: verificare impostazioni DSW e collegamento TB2 3-4 tra i moduli. Non blocca l'avviamento.":""}}
function html(P){const s=SS();let rows="",w=[];
  for(let i=1;i<=10;i++){const x=sys(P,i);if(!x)continue;const cur=JSON.parse(s[P+"_ue"+i+"_mord"]||"null")||x.O,opts=[...new Set(x.D)];
    rows+=cur.map((m,k)=>`<tr><td class="rl">${k?"":"<b>"+i+"</b>"}</td><td style="white-space:nowrap"><b>${L[k]}</b> ${k?"slave "+k:"master"}</td><td><select data-n="${P}_ue${i}_m${L[k]}_mod">${opts.map(o=>`<option${o===m?" selected":""}>${E(o)}</option>`).join("")}</select></td><td><input data-n="${P}_ue${i}_m${L[k]}_sn" value="${E(s[P+"_ue"+i+"_m"+L[k]+"_sn"]||"")}" placeholder="matricola 80202…" style="min-width:170px"></td></tr>`).join("");
    if(s[P+"_ue"+i+"_mwarn"])w.push(s[P+"_ue"+i+"_mwarn"])}
  if(!rows)return "";
  return `<div class="txt" style="margin-top:8px"><b>Sistemi in combinazione: matricola di ogni modulo</b> - il modulo A è il master (di regola il più grande). Se in cantiere il master collegato è un altro, sceglierlo nel menu: i moduli si scambiano da soli.</div><div class="scroll"><table class="ftab"><tr><th>Sistema</th><th>Modulo</th><th>Modello</th><th>Matricola</th></tr>${rows}</table></div>`+w.map(t=>`<div class="tip" style="background:#fff7ed;border-color:#fdba74;color:#7c2d12">ⓘ &nbsp;${E(t)}</div>`).join("")}
function init(P){try{if(typeof EXT==="undefined"||typeof SPEC==="undefined")return}catch(e){return}
  EXT.items=EXT.items||{};EXT.items.uemods={html:()=>html(P),pdf:()=>""};
  const _pre=EXT.pre;EXT.pre=function(){if(_pre)_pre();try{pre(P)}catch(e){console.error(e)}};
  SPEC.pages.forEach(pg=>{const k=pg.items.findIndex(it=>it.k==="tab"&&(it.rows||[]).some(r=>(r.f||[]).some(f=>f.n===P+"_ue1_mod")));if(k>=0&&!pg.items.some(it=>it.k==="uemods"))pg.items.splice(k+1,0,{k:"uemods"})})}
window.UEMODS={init,pre,html};
})();
