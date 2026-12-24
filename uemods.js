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
function warns(P){const s=SS(),w=[];for(let i=1;i<=10;i++)if(sys(P,i)&&s[P+"_ue"+i+"_mwarn"])w.push(s[P+"_ue"+i+"_mwarn"]);return w}
function wbox(P){return warns(P).map(t=>`<div class="tip" style="background:#fff7ed;border-color:#fdba74;color:#7c2d12">ⓘ &nbsp;${E(t)}</div>`).join("")}
const cyDef=i=>{const s=SS();return String((parseInt(s.sch_cyc0)||0)+i-1)};
const cyIn=i=>{const s=SS(),v=s["sch_cyc_"+i];return `<input data-n="sch_cyc_${i}" data-noup inputmode="numeric" value="${E(v==null?"":v)}" placeholder="${cyDef(i)}" title="Ciclo frigo del sistema ${i} (lo sceglie il tecnico in cantiere; di solito i cicli partono da 0 o 1). Le U.I. del sistema si indirizzano 1, 2, 3…" style="width:64px;text-align:center">`};
// righe dei moduli e del ciclo frigo dentro la tabella dei sistemi, sotto la riga di ogni sistema
function inline(P){const s=SS();let ok=false;
  for(let i=1;i<=10;i++){const f=document.querySelector(`[data-n="${P}_ue${i}_mod"]`);if(!f)continue;const tr=f.closest("tr");if(!tr)continue;ok=true;
    const m=s[P+"_ue"+i+"_mod"]||"",x=sys(P,i),sig=(m+"|"+(x?(s[P+"_ue"+i+"_mord"]||""):""));
    const sg=sig;let nx=tr.nextElementSibling;if(nx&&nx.dataset.uem&&nx.dataset.sig===sg)continue;while(nx&&nx.dataset.uem){const t=nx;nx=nx.nextElementSibling;t.remove()}
    if(!m)continue;const nc=tr.children.length,lab=tr.firstElementChild?tr.firstElementChild.outerHTML.replace(/^<t[dh]/,"<td").replace(/<\/t[dh]>$/,"</td>"):"<td></td>";
    const rest=k=>Array.from({length:Math.max(0,nc-4)},()=>"<td></td>").join("");
    const cell=(a,b,c,k)=>`<tr data-uem="${i}" data-sig="${E(sg)}" class="uem"><td class="rl" style="font-size:11px;text-align:right;color:#475569">${k}</td><td>${a}</td><td>${b}</td><td>${c}</td>${rest()}</tr>`;
    let h="";
    if(x){const cur=JSON.parse(s[P+"_ue"+i+"_mord"]||"null")||x.O,opts=[...new Set(x.D)];
      h=cur.map((mm,k)=>cell(`<div style="display:flex;flex-wrap:wrap;align-items:center;gap:2px 6px"><b style="white-space:nowrap;font-size:12.5px">${L[k]} · ${k?"slave (od0"+(k+1)+")":"master (od01)"}</b><select style="flex:1 1 140px;min-width:140px" data-n="${P}_ue${i}_m${L[k]}_mod" title="Scegliere quale modulo è collegato come ${k?"slave":"master"}: i moduli si scambiano da soli">${opts.map(o=>`<option${o===mm?" selected":""}>${E(o)}</option>`).join("")}</select></div>`,
        `<input data-n="${P}_ue${i}_m${L[k]}_sn" value="${E(s[P+"_ue"+i+"_m"+L[k]+"_sn"]||"")}" placeholder="matricola ${L[k]}" style="min-width:150px">`,
        k?`<span style="font-size:12px;color:#64748b">stesso ciclo frigo del master</span>`:`<label style="display:flex;align-items:center;gap:6px;font-size:12.5px;white-space:nowrap">Ciclo frigo ${cyIn(i)}</label>`,k?"":"moduli")).join("")}
    else h=cell(`<span style="font-size:12.5px;color:#475569">unità singola</span>`,`<span></span>`,`<label style="display:flex;align-items:center;gap:6px;font-size:12.5px;white-space:nowrap">Ciclo frigo ${cyIn(i)}</label>`,"");
    if(x&&s[P+"_ue"+i+"_mwarn"])h+=`<tr data-uem="${i}" data-sig="${E(sg)}" class="uem"><td></td><td colspan="${nc-1}"><div class="tip" style="margin:2px 0;background:#fff7ed;border-color:#fdba74;color:#7c2d12">ⓘ &nbsp;${E(s[P+"_ue"+i+"_mwarn"])}</div></td></tr>`;
    tr.insertAdjacentHTML("afterend",h);
    if(x){const sn=tr.querySelector(`[data-n="${P}_ue${i}_sn"]`);if(sn){sn.readOnly=true;sn.title="Matricola del sistema composta dalle matricole dei moduli (righe sotto)";sn.style.background="#f1f5f9"}}}
  return ok}
function html(P){const s=SS();
  if(document.querySelector(`[data-n="${P}_ue1_mod"]`))return `<div class="txt" style="margin-top:6px;font-size:12.5px;color:#475569">Sistemi in combinazione (es. RAS-30FSXNS2E = 18 + 12): sotto la riga del sistema compaiono i moduli A (master, di regola il più grande) e B / C (slave) con modello e matricola; se in cantiere il master collegato è un altro, sceglierlo nel menu. Per ogni sistema si indica il ciclo frigo.</div>`;
  let rows="";
  for(let i=1;i<=10;i++){const x=sys(P,i);if(!x)continue;const cur=JSON.parse(s[P+"_ue"+i+"_mord"]||"null")||x.O,opts=[...new Set(x.D)];
    rows+=cur.map((m,k)=>`<tr><td class="rl">${k?"":"<b>"+i+"</b>"}</td><td style="white-space:nowrap"><b>${L[k]}</b> ${k?"slave "+k:"master"}</td><td><select data-n="${P}_ue${i}_m${L[k]}_mod">${opts.map(o=>`<option${o===m?" selected":""}>${E(o)}</option>`).join("")}</select></td><td><input data-n="${P}_ue${i}_m${L[k]}_sn" value="${E(s[P+"_ue"+i+"_m"+L[k]+"_sn"]||"")}" placeholder="matricola 80202…" style="min-width:170px"></td></tr>`).join("")}
  if(!rows)return "";
  return `<div class="txt" style="margin-top:8px"><b>Sistemi in combinazione: matricola di ogni modulo</b> - il modulo A è il master (di regola il più grande).</div><div class="scroll"><table class="ftab"><tr><th>Sistema</th><th>Modulo</th><th>Modello</th><th>Matricola</th></tr>${rows}</table></div>`+wbox(P)}
let OB=null,busy=false;
function watch(P){if(OB)return;OB=new MutationObserver(()=>{if(busy)return;busy=true;try{inline(P)}catch(e){console.error(e)}finally{OB.takeRecords();busy=false}});
  const go=()=>{const m=document.getElementById("main")||document.body;OB.observe(m,{childList:true,subtree:true});try{busy=true;inline(P)}finally{OB.takeRecords();busy=false}};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go()}
function init(P){try{if(typeof EXT==="undefined"||typeof SPEC==="undefined")return}catch(e){return}
  EXT.items=EXT.items||{};EXT.items.uemods={html:()=>html(P),pdf:()=>""};
  const _pre=EXT.pre;EXT.pre=function(){if(_pre)_pre();try{pre(P)}catch(e){console.error(e)}};
  SPEC.pages.forEach(pg=>{const k=pg.items.findIndex(it=>it.k==="tab"&&(it.rows||[]).some(r=>(r.f||[]).some(f=>f.n===P+"_ue1_mod")));if(k>=0&&!pg.items.some(it=>it.k==="uemods"))pg.items.splice(k+1,0,{k:"uemods"})});
  try{if(typeof window.renderAll==="function"&&!window.renderAll.__uem){const r0=window.renderAll;const r1=function(){const x=r0.apply(this,arguments);try{busy=true;inline(P)}catch(e){console.error(e)}finally{if(OB)OB.takeRecords();busy=false}return x};r1.__uem=1;window.renderAll=r1}}catch(e){}
  watch(P)}

// verbale VRF MOD 03.3: in ogni sistema, sotto i moduli (od01 master, od02.. slave), ciclo frigo e promemoria master
function init33(){try{if(typeof EXT==="undefined"||typeof SPEC==="undefined")return}catch(e){return}
  EXT.items=EXT.items||{};EXT.items.v33mods={pdf:()=>"",html:it=>{const s=SS(),i=it.i,n=parseInt(s["s"+i+"_nmod"])||1,ms=[];for(let k=1;k<=Math.min(4,n);k++)ms.push((s["s"+i+"_m"+k+"_mod"]||"").trim());
    const hs=ms.map(hp),big=Math.max(0,...hs);let w="";if(n>1&&ms[0]&&big&&hs[0]<big)w=`<div class="tip" style="background:#fff7ed;border-color:#fdba74;color:#7c2d12">ⓘ &nbsp;Promemoria sistema ${i}: il master collegato (od01, ${E(ms[0])}) non è il modulo più grande (${E(ms[hs.indexOf(big)])}). Di regola il master è il più grande: verificare impostazioni DSW e collegamento TB2 3-4 tra i moduli. Non blocca l'avviamento.</div>`;
    const v=s["s"+i+"_cyc"];return `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:6px 0"><label style="display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600">Ciclo frigo sistema ${i} <input data-n="s${i}_cyc" data-noup inputmode="numeric" value="${E(v==null?"":v)}" placeholder="${cyDef(i)}" title="Stesso campo della scheda DIP switch del sistema" style="width:64px;text-align:center"></label><span style="font-size:12px;color:#64748b">${n>1?"Tutti i moduli (od01 master"+(n>1?", od02"+(n>2?"…":"")+" slave":"")+") hanno lo stesso ciclo; se in cantiere il master collegato è un altro modulo, scriverlo come od01.":"Le U.I. del sistema si indirizzano di solito 1, 2, 3…"}</span></div>`+w}};
  SPEC.pages.forEach(pg=>{for(let k=pg.items.length-1;k>=0;k--){const it=pg.items[k];if(it.k!=="tab")continue;const f=(it.rows||[]).flatMap(r=>r.f||[]).find(f=>f&&/^s(\d)_mc2$/.test(f.n));if(!f)continue;const i=+/^s(\d)_/.exec(f.n)[1];if(!pg.items.some(x=>x.k==="v33mods"&&x.i===i))pg.items.splice(k+1,0,{k:"v33mods",i})}})}
window.UEMODS={init,pre,html,inline,init33};
})();
