// AGGIORNA: avviso degli aggiornamenti dell'app (portale SAT e app Service BHC).
// - Mostra in fondo alla pagina la versione installata (dal nome della copia offline, es. moduli-2026.12.31-0800 -> 31/12/2026 08:00).
// - All'apertura dopo un aggiornamento mostra un messaggio con la nuova versione e le novità (novita.js).
// - Se online c'è una versione più nuova di quella installata, avvisa e propone di ricaricare.
// - Dove il sistema lo permette (app installata su Android, Windows, Mac; iPhone con notifiche attive) mette un pallino sull'icona finché il messaggio non viene letto.
(function(){
var KS="app_ver_vista";
function lab(v){var m=/(\d{4})\.(\d{2})\.(\d{2})-(\d{2})(\d{2})/.exec(v||"");return m?m[3]+"/"+m[2]+"/"+m[1]+" "+m[4]+":"+m[5]:(v||"-")}
function num(v){var m=/(\d{4})\.(\d{2})\.(\d{2})-(\d{4})/.exec(v||"");return m?+(m[1]+m[2]+m[3]+m[4]):0}
function badge(on){try{if(on){if(navigator.setAppBadge)navigator.setAppBadge()}else if(navigator.clearAppBadge)navigator.clearAppBadge()}catch(e){}}
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}
async function cur(){try{if(!window.caches)return null;var ks=await caches.keys(),b=null;ks.forEach(function(k){if(/^moduli-/.test(k)&&(!b||num(k)>num(b)))b=k});return b?b.replace(/^moduli-/,""):null}catch(e){return null}}
async function remote(){if(!navigator.onLine)return null;try{var r=await fetch("sw.js?nocache="+Date.now(),{cache:"no-store"});if(!r.ok)return null;var m=/const V="moduli-([^"]+)"/.exec(await r.text());return m?m[1]:null}catch(e){return null}}
async function novita(){try{var r=await fetch("novita.js?nocache="+Date.now(),{cache:"no-store"});if(!r.ok)throw 0;var t=await r.text();var m=/NOVITA\s*=\s*(\[[\s\S]*\])\s*;?\s*$/.exec(t.trim());return m?JSON.parse(m[1]):[]}catch(e){try{var r2=await caches.match("novita.js",{ignoreSearch:true});if(r2){var t2=await r2.text();var m2=/NOVITA\s*=\s*(\[[\s\S]*\])\s*;?\s*$/.exec(t2.trim());return m2?JSON.parse(m2[1]):[]}}catch(e2){}return []}}
function css(){if(document.getElementById("agg_css"))return;var s=document.createElement("style");s.id="agg_css";
  s.textContent="#agg_box{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);width:min(560px,calc(100% - 24px));background:#fff;color:#1d2733;border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.25);z-index:99999;font:14px/1.45 Arial,Helvetica,sans-serif;overflow:hidden}"+
  "#agg_box .h{display:flex;align-items:center;gap:10px;background:#007bc0;color:#fff;padding:10px 14px;font-weight:bold}#agg_box .dot{width:10px;height:10px;border-radius:50%;background:#7fd0ff;box-shadow:0 0 0 3px rgba(255,255,255,.35)}"+
  "#agg_box .b{padding:10px 14px;max-height:45vh;overflow:auto}#agg_box ul{margin:6px 0 0 18px;padding:0}#agg_box li{margin:3px 0}#agg_box .d{color:#5a6570;font-size:12px;margin-top:8px}"+
  "#agg_box .f{display:flex;justify-content:flex-end;gap:8px;padding:8px 14px 12px}#agg_box button{border:0;border-radius:8px;padding:8px 14px;font:bold 13px Arial,Helvetica,sans-serif;cursor:pointer}"+
  "#agg_box .ok{background:#007bc0;color:#fff}#agg_box .no{background:#e8edf2;color:#1d2733}"+
  "#agg_ver{text-align:center;color:#7a8590;font:12px Arial,Helvetica,sans-serif;padding:14px 8px 18px}#agg_ver b{color:#007bc0;font-weight:normal;cursor:pointer;text-decoration:underline}";
  document.head.appendChild(s)}
function esc(t){return String(t).replace(/[&<>]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})}
function box(tit,html,btns){css();var o=document.getElementById("agg_box");if(o)o.remove();o=document.createElement("div");o.id="agg_box";o.setAttribute("role","dialog");
  o.innerHTML='<div class="h"><span class="dot"></span>'+esc(tit)+'</div><div class="b">'+html+'</div><div class="f"></div>';
  btns.forEach(function(b){var e=document.createElement("button");e.className=b.c||"ok";e.textContent=b.t;e.onclick=function(){o.remove();b.f&&b.f()};o.querySelector(".f").appendChild(e)});
  document.body.appendChild(o)}
function lista(N,da,a){var h="";N.filter(function(x){var n=num(x.v);return n>num(da)&&n<=num(a)}).sort(function(p,q){return num(q.v)-num(p.v)}).forEach(function(x){
  h+='<div class="d">Versione '+esc(lab(x.v))+'</div><ul>'+(x.t||[]).map(function(t){return"<li>"+esc(t)+"</li>"}).join("")+"</ul>"});return h}
function footer(v){css();var f=document.getElementById("agg_ver");if(!f){f=document.createElement("div");f.id="agg_ver";document.body.appendChild(f)}
  f.innerHTML='Versione app: '+esc(lab(v))+' &middot; <b id="agg_nov">novità</b>';
  document.getElementById("agg_nov").onclick=async function(){var N=await novita();var h=lista(N,"0",v)||"<p>Nessuna nota disponibile.</p>";box("Novità dell'app",h,[{t:"Chiudi"}])}}
async function run(chg){
  var v=await cur();if(!v){setTimeout(run,4000);return}
  if(chg){badge(true);box("Nuova versione scaricata","<p>È stata scaricata la versione <b>"+esc(lab(v))+"</b>. Ricarica per usarla: le pratiche e i dati inseriti restano salvati sul dispositivo.</p>",[{t:"Più tardi",c:"no"},{t:"Aggiorna ora",f:function(){location.reload()}}]);return}
  footer(v);
  var seen=get(KS);
  if(!seen){put(KS,v)}
  else if(num(v)>num(seen)){badge(true);var N=await novita();var h="<p>L'app è stata aggiornata alla versione <b>"+esc(lab(v))+"</b>.</p>"+(lista(N,seen,v)||"");
    box("Aggiornamento installato",h,[{t:"Ho capito",f:function(){put(KS,v);badge(false)}}]);return}
  else badge(false);
  var r=await remote();
  if(r&&num(r)>num(v)){badge(true);
    box("Nuova versione disponibile","<p>È stata pubblicata la versione <b>"+esc(lab(r))+"</b> (sul dispositivo c'è la "+esc(lab(v))+").</p><p>Ricarica per aggiornare: le pratiche e i dati inseriti restano salvati sul dispositivo.</p>",
      [{t:"Più tardi",c:"no"},{t:"Aggiorna ora",f:function(){location.reload()}}])}
}
if("serviceWorker" in navigator){navigator.serviceWorker.addEventListener("controllerchange",function(){if(get(KS))setTimeout(function(){run(true)},800)});
  navigator.serviceWorker.getRegistration().then(function(rg){if(rg)rg.update().catch(function(){})}).catch(function(){})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(run,1200)});else setTimeout(run,1200);
})();
