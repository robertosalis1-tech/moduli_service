// INST: check list compilata online dalla ditta installatrice (PC o telefono), dal link inviato dal SAT.
// Il link (#i=...) porta solo i dati di intestazione: restano nel browser dell'installatore e tornano al SAT con "Invia al SAT".
(function(){
if(!window.TRASF)return;
var CL=TRASF.CL,file=location.pathname.split("/").pop()||"",k=Object.keys(CL).filter(function(x){return !CL[x].verbale&&CL[x].page===file})[0];
if(!k)return;
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var m=location.hash.match(/^#i=([A-Za-z0-9_-]+)/);
if(m){history.replaceState(null,"",location.pathname);
  TRASF.unpack(m[1]).then(function(o){
    var key=TRASF.fkey(k),old=null;try{old=JSON.parse(localStorage.getItem(key)||"null")}catch(e){}
    var cur=(window.PR&&PR.get())||{},same=cur.cliente&&o.p&&String(cur.cliente).trim().toLowerCase()===String(o.p.cliente||"").trim().toLowerCase();
    var keep=same&&old&&old.S&&Object.keys(old.S).length>Object.keys(o.s||{}).length&&confirm("Questa check list è già stata iniziata su questo dispositivo.\n\nOK = riprendi da dove eri rimasto\nAnnulla = ricomincia dai dati inviati dal SAT");
    if(!keep){PR.set(Object.assign({},o.p||{},{_agg:new Date().toISOString()}));localStorage.setItem(key,JSON.stringify({S:o.s||{},sig:{}}))}
    localStorage.setItem("inst_mode",JSON.stringify({k:k,r:o.r||"",t:o.t||""}));
    location.replace(location.pathname+"?inst=1")
  }).catch(function(){alert("Link della check list non valido o incompleto: aprire il link completo ricevuto per email.")});
  return}
var im=TRASF.instMode(k);if(!im)return;
document.documentElement.classList.add("instmode");
var st=document.createElement("style");st.textContent=".instmode .imp{display:none!important}.instmode #btnTech{display:inline-flex!important;background:#00884a;color:#fff;border-color:#00884a}#instbar{margin:10px 14px 0;padding:12px 14px;border-radius:12px;background:#fff8e6;border:1px solid #f0c36a;color:#4a3200;font-size:14px;line-height:1.45}#instbar .btn{margin-top:8px}#instsend{display:block;margin:18px auto 28px;max-width:520px;width:calc(100% - 28px);padding:14px;border:0;border-radius:12px;background:linear-gradient(135deg,#007bc0,#00884a);color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer}";
document.head.appendChild(st);
var b=document.getElementById("btnTech");if(b)b.textContent="✉ Invia al SAT";
var bar=document.createElement("div");bar.id="instbar";
bar.innerHTML="<b>Check list da compilare a cura della ditta installatrice.</b> Si compila qui, da PC o da telefono: i dati restano salvati in questo browser e si può riprendere più tardi dallo stesso link. Firmare nei riquadri firma, poi premere <b>Invia al SAT</b>: si prepara la mail con il PDF firmato"+(im.r?" da inviare a <b>"+esc(im.r)+"</b>":"")+"."+
 "<div style='display:flex;gap:8px;flex-wrap:wrap'><button class='btn sm pri' onclick='toTech()'>✉ Invia al SAT</button><button class='btn sm' onclick='if(confirm(\"Uscire dalla modalità installatore su questo dispositivo?\")){localStorage.removeItem(\"inst_mode\");location.replace(location.pathname)}'>Esci</button></div>";
var nb=document.getElementById("nextbox");if(nb&&nb.parentNode)nb.parentNode.insertBefore(bar,nb);else document.body.insertBefore(bar,document.body.firstChild);
var sb=document.createElement("button");sb.id="instsend";sb.textContent="✉ Invia la check list firmata al SAT";sb.onclick=function(){toTech()};
var mn=document.querySelector("main")||document.body;mn.appendChild(sb);
// nasconde le istruzioni e i pulsanti riservati al SAT (import del PDF, esporta dati)
function hideSAT(){document.querySelectorAll(".tip").forEach(function(t){if(/^[\si\u00a0]*Check list ricevuta dall'installatore/i.test(t.textContent))t.style.display="none"});
  document.querySelectorAll("button,label.btn,label").forEach(function(e){var x=(e.textContent||"").trim();if(/^(Importa|Esporta dati)$/.test(x)&&e.closest("header,.top,.hdr,.bar,div"))e.style.display="none"})}
hideSAT();try{new MutationObserver(function(){hideSAT()}).observe(document.body,{childList:true,subtree:true})}catch(e){}
})();
