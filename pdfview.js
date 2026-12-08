// PDFVIEW: sul telefono i PDF (moduli vuoti, PDF generati) si aprono in una finestra interna all'app
// con i pulsanti "← Indietro" e "Condividi", invece di finire in una pagina senza uscita.
(function(){
var touch=("ontouchstart" in window)||navigator.maxTouchPoints>0;
// su PC (anche con l'app installata) i PDF si aprono nel lettore del browser, dove i moduli vuoti si compilano e si firmano
if(!touch){
  // MOD 06.3 vuoto su PC: i riquadri delle foto funzionano solo con Adobe Acrobat Reader (non nel lettore del browser)
  document.addEventListener("click",function(e){var a=e.target.closest('a[href*="pdf/MOD-06-3"]');if(!a||a.dataset.x||e.ctrlKey||e.shiftKey)return;e.preventDefault();var u=a.getAttribute("href");
    var o=document.createElement("div");o.style.cssText="position:fixed;inset:0;background:#0007;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px";
    var bs="display:inline-block;border:1px solid #c9d2df;border-radius:10px;padding:9px 13px;font-weight:700;text-decoration:none;color:#1f2b45;background:#fff;cursor:pointer;font:700 14px system-ui,Arial";
    o.innerHTML='<div style="background:#fff;border-radius:14px;max-width:480px;padding:18px 20px;font:15px/1.45 system-ui,Segoe UI,Arial;color:#1f2b45"><b style="font-size:17px">MOD 06.3 - Segnalazione danno da trasporto</b>'+
     '<p>Per inserire le <b>foto</b> nei riquadri il PDF va aperto con <b>Adobe Acrobat Reader</b> (gratuito): nel lettore del browser si compilano solo i campi. In alternativa si compila nell\'app, caricando shipping confirmation, delivery note o conferma d\'ordine e le foto dal PC.</p>'+
     '<div style="display:flex;gap:8px;flex-wrap:wrap"><a data-x="dl" style="'+bs+';background:#e20015;border-color:#e20015;color:#fff" href="'+u+'" download="MOD-06-3-Segnalazione-danno-da-trasporto.pdf">Scarica per Acrobat Reader</a><a style="'+bs+'" href="mod-06-3-danno-trasporto.html">Compila nell\'app</a><a data-x="op" style="'+bs+'" href="'+u+'" target="_blank" rel="noopener">Apri nel browser</a><button data-x="x" style="'+bs+'">Chiudi</button></div>'+
     '<p style="font-size:12.5px;color:#667085;margin:10px 0 0">Scaricato il file: tasto destro → Apri con → Adobe Acrobat Reader.</p></div>';
    o.addEventListener("click",function(ev){var t=ev.target.closest("[data-x]");if(ev.target===o||(t&&t.dataset.x==="x"))o.remove();else if(t)setTimeout(function(){o.remove()},300)});document.body.appendChild(o)},true);
  return}
var PJ=null;
function loadPJ(){if(PJ)return PJ;PJ=new Promise(function(ok,ko){if(window.pdfjsLib){ok(window.pdfjsLib);return}var s=document.createElement("script");s.src="lib/pdf.min.js";s.onload=function(){try{pdfjsLib.GlobalWorkerOptions.workerSrc="lib/pdf.worker.min.js"}catch(e){}ok(window.pdfjsLib)};s.onerror=function(){PJ=null;ko(new Error("lettore PDF non disponibile"))};document.head.appendChild(s)});return PJ}
var st=document.createElement("style");
st.textContent="#pdv{position:fixed;inset:0;z-index:99990;background:#525659;display:flex;flex-direction:column;font:15px system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}"+
"#pdv .bar{display:flex;gap:8px;align-items:center;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;background:#fff;box-shadow:0 1px 6px #0004}"+
"#pdv .bar b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#1f2b45;font-size:14px}"+
"#pdv button{border:1px solid #c9d2df;background:#fff;color:#1f2b45;border-radius:10px;padding:9px 13px;font:700 15px system-ui,Arial;cursor:pointer;white-space:nowrap}"+
"#pdv button.pri{background:#e20015;border-color:#e20015;color:#fff}"+
"#pdv .pg{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:10px 8px calc(20px + env(safe-area-inset-bottom))}"+
"#pdv canvas{display:block;width:100%;height:auto;margin:0 auto 10px;background:#fff;box-shadow:0 2px 8px #0005}"+
"#pdv .msg{color:#fff;text-align:center;padding:30px 16px}"+
"#pdv .hint{background:#fff8c4;color:#1f2b45;font-size:13.5px;line-height:1.35;padding:9px 12px;border-bottom:1px solid #e0c95a}";
document.head.appendChild(st);
async function getBlob(url){var r=await fetch(url);if(!r.ok)throw new Error("HTTP "+r.status);return await r.blob()}
function nameOf(url,dn){var n=dn||decodeURIComponent((url.split("#")[0].split("?")[0].split("/").pop())||"documento.pdf");return /\.pdf$/i.test(n)?n:n+".pdf"}
async function show(url,dn){var name=nameOf(url,dn),blob=null,blank=!dn&&/\/pdf\/MOD-/i.test(url);
  var o=document.createElement("div");o.id="pdv";o.innerHTML='<div class="bar"><button type="button" data-a="x">← Indietro</button><b></b><button type="button" class="pri" data-a="s">Condividi</button></div>'+(blank?'<div class="hint">Questa è solo un\'anteprima. Per <b>compilare e firmare</b> tocca <b>Compila in Acrobat</b> e scegli <b>Adobe Acrobat Reader</b> (gratuito): tutti i campi, firme comprese, sono liberi. Su iPhone va bene anche <b>Salva su File</b> → apri il PDF → Modifica.</div>':'')+'<div class="pg"><div class="msg">Apertura del PDF…</div></div>';
  if(blank)o.querySelector("button.pri").textContent="Compila in Acrobat";
  o.querySelector("b").textContent=name;document.body.appendChild(o);var prevOv=document.documentElement.style.overflow;document.documentElement.style.overflow="hidden";
  history.pushState({pdv:1},"");
  function close(fromPop){o.remove();document.documentElement.style.overflow=prevOv;window.removeEventListener("popstate",onPop);if(!fromPop&&history.state&&history.state.pdv)history.back()}
  function onPop(){close(true)}window.addEventListener("popstate",onPop);
  o.addEventListener("click",async function(e){var b=e.target.closest("button");if(!b)return;
    if(b.dataset.a==="x"){close();return}
    if(b.dataset.a==="s"){try{if(!blob)blob=await getBlob(url);var f=new File([blob],name,{type:"application/pdf"});
        if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return}
        var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.dataset.pdv="0";document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},3000)}
      catch(err){if(err&&err.name==="AbortError")return;alert("Condivisione non riuscita: "+err.message)}}});
  var pg=o.querySelector(".pg");
  try{blob=await getBlob(url);var lib=await loadPJ();var buf=new Uint8Array(await blob.arrayBuffer());var doc=await lib.getDocument({data:buf}).promise;pg.innerHTML="";
    var W=Math.min(pg.clientWidth-16,900),dpr=Math.min(window.devicePixelRatio||1,2.5);
    for(var i=1;i<=doc.numPages;i++){if(!o.isConnected)return;var p=await doc.getPage(i),v0=p.getViewport({scale:1}),sc=W/v0.width*dpr,v=p.getViewport({scale:sc});
      var c=document.createElement("canvas");c.width=Math.floor(v.width);c.height=Math.floor(v.height);pg.appendChild(c);await p.render({canvasContext:c.getContext("2d"),viewport:v,annotationMode:lib.AnnotationMode?lib.AnnotationMode.ENABLE_FORMS:2}).promise}}
  catch(err){pg.innerHTML='<div class="msg">Anteprima non disponibile ('+String(err.message||err).replace(/[<>&]/g,"")+').<br><br>Tocca <b>Condividi</b> per aprirlo con un\'altra app (File, Mail, Acrobat).</div>'}}
// link ai PDF e download di PDF generati (anche da script)
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||a.dataset.pdv==="0")return;
  var h=a.getAttribute("href")||"",dn=a.getAttribute("download");
  var isPdf=/\.pdf(\?|#|$)/i.test(h)||dn&&/\.pdf$/i.test(dn);if(!isPdf)return;
  e.preventDefault();e.stopPropagation();show(a.href,dn)},true);
window.PDFVIEW={show:show};
})();
