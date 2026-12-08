// Anagrafica SAT: scheda in alto nella home + finestra di modifica. I dati restano su questo dispositivo
// (chiave bhc_profilo_sat_v1, letta da pratica.js) e precompilano i moduli. Non vengono inviati a nessun sito.
(function(){
var F=[
 ["Centro assistenza",[["sat","Ragione sociale SAT",1],["codice","Codice fornitore Bosch (Oracle / SAP)"],["piva","P. IVA"],["indirizzo","Indirizzo sede"],["cap","CAP"],["citta","Città"],["prov","Prov.",0,2],["tel","Telefono ufficio","tel"],["email","Email ufficio","email"],["pec","PEC","email"]]],
 ["Tecnico che usa questo dispositivo",[["tecnico","Nome e cognome tecnico",1],["tec_tel","Cellulare tecnico","tel"],["tec_email","Email tecnico","email"],["fgas_pers","N° patentino F-gas del tecnico"],["fgas_scad","Scadenza patentino F-gas","date"],["fgas_imp","N° certificato F-gas dell'impresa"]]],
 ["Agenzia e referenti di zona",[["agenzia","Agenzia di zona"],["agenzia_ref","Referente agenzia"],["agenzia_tel","Telefono agenzia","tel"],["agenzia_email","Email agenzia","email"],["am","Area Manager Bosch di zona"],["am_email","Email Area Manager","email"]]]];
function g(){return window.PR&&PR.prof?PR.prof():{}}
function s(o){if(window.PR&&PR.profSet)PR.profSet(o)}
var esc=function(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var css=document.createElement("style");css.textContent=
".pfc{display:flex;gap:12px;align-items:center;background:#fff;border-radius:14px;padding:11px 14px;box-shadow:0 1px 3px #0001;margin:12px 0}"+
".pfc .av{width:42px;height:42px;border-radius:50%;background:#1f2b45;color:#fff;display:grid;place-items:center;font-weight:800;flex:none}"+
".pfc .pi{flex:1;min-width:0;font-size:12.5px;color:#667085}.pfc .pi b{display:block;color:#1f2b45;font-size:15px}"+
".pfc.vuoto{border:2px dashed #e60027}"+
"#pfm{position:fixed;inset:0;background:#0007;z-index:9999;display:flex;align-items:flex-end;justify-content:center}"+
"#pfm .in{background:#f3f5f8;width:100%;max-width:720px;max-height:92vh;overflow:auto;border-radius:16px 16px 0 0;padding:14px 16px calc(16px + env(safe-area-inset-bottom))}"+
"@media(min-width:760px){#pfm{align-items:center}#pfm .in{border-radius:16px}}"+
"#pfm h3{margin:4px 0 2px;font-size:18px;color:#1f2b45}#pfm h4{margin:14px 0 6px;font-size:12.5px;text-transform:uppercase;letter-spacing:.03em;color:#3d7ab8}"+
"#pfm .gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px 12px}"+
"#pfm label{font-size:12px;font-weight:600;color:#1f2b45}#pfm input{width:100%;margin-top:3px;padding:9px;border:1px solid #c9d2df;border-radius:8px;font:inherit;font-size:16px;background:#fff8c4}"+
"#pfm .bt{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;position:sticky;bottom:-16px;background:#f3f5f8;padding:10px 0}";
document.head.appendChild(css);
function card(el){if(!el)return;var p=g(),ini=(p.sat||"?").split(/\s+/).filter(Boolean).slice(0,2).map(function(w){return w[0]}).join("").toUpperCase();
 if(!p.sat){el.innerHTML='<div class="pfc vuoto"><div class="av">?</div><div class="pi"><b>Configura la tua anagrafica SAT</b>Una volta sola: ragione sociale, tecnico, patentino F-gas, agenzia di zona. Poi i moduli si precompilano.</div><button class="btn pri sm" type="button" data-pf>Configura</button></div>';return}
 var sub=[p.tecnico,p.fgas_pers?"F-gas "+p.fgas_pers:"",p.agenzia?"Agenzia "+p.agenzia:""].filter(Boolean).join(" · ");
 el.innerHTML='<div class="pfc"><div class="av">'+esc(ini)+'</div><div class="pi"><b>'+esc(p.sat)+'</b>'+esc(sub||"Completa i dati del tecnico e dell'agenzia")+'</div><button class="btn sm" type="button" data-pf>Modifica</button></div>'}
function open(){var p=g(),o=document.createElement("div");o.id="pfm";
 o.innerHTML='<div class="in"><h3>Anagrafica SAT</h3><div style="font-size:13px;color:#667085">Resta salvata su questo dispositivo e precompila i moduli (SAT, tecnico, telefono, email, agenzia). Non viene inviata a nessun sito e non si cancella con "Nuova pratica".</div>'+
 F.map(function(gr){return '<h4>'+gr[0]+'</h4><div class="gr">'+gr[1].map(function(f){var ty=f[2]==="tel"||f[2]==="email"||f[2]==="date"?f[2]:"text";return '<label>'+esc(f[1])+(f[2]===1?' *':'')+'<input type="'+ty+'" data-pk="'+f[0]+'" value="'+esc(p[f[0]])+'"'+(f[3]?' maxlength="'+f[3]+'" style="text-transform:uppercase"':'')+'></label>'}).join("")+'</div>'}).join("")+
 '<div class="bt"><button class="btn pri" type="button" data-a="ok">Salva</button><button class="btn" type="button" data-a="x">Annulla</button><button class="btn" type="button" data-a="exp">Esporta per un altro dispositivo</button><label class="btn" style="margin:0">Importa<input type="file" accept=".json,application/json" style="display:none" data-a="imp"></label></div></div>';
 document.body.appendChild(o);
 function close(){o.remove()}
 o.addEventListener("click",function(e){if(e.target===o){close();return}var b=e.target.closest("[data-a]");if(!b||b.tagName==="INPUT")return;var a=b.dataset.a;
  if(a==="x")close();
  if(a==="ok"){var n={};o.querySelectorAll("input[data-pk]").forEach(function(i){var v=i.value.trim();if(i.dataset.pk==="prov")v=v.toUpperCase();if(v)n[i.dataset.pk]=v});s(n);close();refresh()}
  if(a==="exp"){var blob=new Blob([JSON.stringify({tipo:"anagrafica_sat",v:1,dati:g()},null,1)],{type:"application/json"}),f=new File([blob],"Anagrafica_SAT.json",{type:"application/json"});
   if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:"Anagrafica SAT"}).catch(function(){})}else{var l=document.createElement("a");l.href=URL.createObjectURL(blob);l.download="Anagrafica_SAT.json";document.body.appendChild(l);l.click();l.remove()}}});
 o.querySelector('input[data-a="imp"]').addEventListener("change",function(e){var f=e.target.files[0];if(!f)return;f.text().then(function(t){var j=JSON.parse(t);var d=j&&j.tipo==="anagrafica_sat"?j.dati:null;if(!d)throw 0;o.querySelectorAll("input[data-pk]").forEach(function(i){if(d[i.dataset.pk]!=null)i.value=d[i.dataset.pk]})}).catch(function(){alert("File non valido: serve il file Anagrafica_SAT.json esportato dall'app")})})}
function refresh(){document.querySelectorAll("[data-profcard]").forEach(card)}
document.addEventListener("click",function(e){if(e.target.closest("[data-pf]"))open()});
window.PROFILO={open:open,refresh:refresh,get:g,F:F};
if(document.readyState!=="loading")refresh();else document.addEventListener("DOMContentLoaded",refresh);
})();
