/* spazi.js - spazi di rispetto: "nessun ostacolo" e installazione su tetto
   - se in una distanza a-g si scrive NESSUN OSTACOLO / INFINITO / LIBERO / ∞ diventa "> 3000" (il controllo la considera conforme)
   - pulsante "Tetto / spazio aperto": mette "> 3000" nelle distanze a-e ancora vuote
   - VRF air365 Max / Pro (window.SP_TOP): l'espulsione dell'aria è sempre verso l'alto */
(function(){"use strict";
var RX=/NESSUN|INFINIT|LIBER|∞|INF\b|OLTRE|NO\s*OSTAC|ASSENT/i,FREE="> 3000";
function isSp(e){return e&&e.dataset&&/^sp_[a-g]$/.test(e.dataset.n||"")}
function fix(e){if(isSp(e)&&RX.test(e.value||"")&&e.value!==FREE)e.value=FREE}
document.addEventListener("change",function(e){fix(e.target)},true);
document.addEventListener("blur",function(e){if(isSp(e.target)&&RX.test(e.target.value||"")){fix(e.target);e.target.dispatchEvent(new Event("input",{bubbles:true}));e.target.dispatchEvent(new Event("change",{bubbles:true}))}},true);
function roof(){var S0;try{S0=S}catch(x){return}var n=0;["a","b","c","d","e"].forEach(function(q){var k="sp_"+q,v=S0[k];if(v==null||v===""||RX.test(v)){S0[k]=FREE;n++}});
  try{runCalc()}catch(x){}try{save()}catch(x){}try{renderAll()}catch(x){}}
window.SPAZI={roof:roof,FREE:FREE};
/* VRF a espulsione verticale: vecchie diciture dell'orientamento delle file */
function mig(){try{var ch=0;["a","b","c","d","e","f","g"].forEach(function(q){var v=S["sp_"+q];if(v&&RX.test(v)&&v!==FREE){S["sp_"+q]=FREE;ch=1}});if(ch){try{runCalc();save();renderAll()}catch(y){}}}catch(x){}
  if(!window.SP_TOP)return;try{var m={"Uscita aria verso il retro della fila successiva":"Fronte verso il retro della fila successiva","Uscite aria affacciate":"Fronti affacciati"};if(m[S.sp_dir]){S.sp_dir=m[S.sp_dir];try{save();renderAll()}catch(y){}}}catch(x){}}
document.addEventListener("DOMContentLoaded",function(){mig();setTimeout(mig,300)});
function inject(){var sv=document.getElementById("spsvg");if(!sv||document.getElementById("sproof"))return;
  var d=document.createElement("div");d.id="sproof";d.style.cssText="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 8px;justify-content:center";
  d.innerHTML='<button type="button" class="btn" onclick="SPAZI.roof()" title="Installazione su tetto o in spazio aperto: nessun ostacolo entro 3000 mm">🏢 Tetto / spazio aperto: nessun ostacolo entro 3000 mm</button><span style="font-size:12px;color:#64748b">mette &quot;&gt; 3000&quot; nelle distanze vuote; si può anche scrivere &quot;nessun ostacolo&quot;</span>';
  sv.parentNode.insertBefore(d,sv.nextSibling)}
new MutationObserver(inject).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener("DOMContentLoaded",inject);
})();
