// Foto da allegare al verbale: targhette e foto varie (fotocamera o galleria).
// Salvate sul dispositivo (IndexedDB), ridimensionate, aggiunte in fondo al PDF come "Allegati fotografici".
(function(){
var MODQ=(location.search.match(/[?&]modulo=([^&]+)/)||[])[1],KEY=location.pathname.split("/").pop()+(MODQ?"?modulo="+MODQ:""),DB="moduli_foto",ST="foto",list=[];
var CATS=["Targhetta unità esterna","Targhetta unità interna","Targhetta compressore","Scheda elettronica unità interna","Scheda elettronica unità esterna","Foto generale unità esterne / impianto","Quadro elettrico / collegamenti","Altro"];
var OLD={"Impianto / installazione":"Foto generale unità esterne / impianto"};
// foto richieste per modulo (promemoria, non bloccante)
var PG=location.pathname.split("/").pop(),ALL=[0,1,2,3,4,5];
var REQ=/^mod-06-[34]/.test(PG)?[]:/^mod-04/.test(PG)?[]:/^mod-03-2/.test(PG)?[0,1,5]:/^mod-05-2/.test(PG)?[0,2,4,5]:/^mod-06-2/.test(PG)?[0,2,4,5]:/^mod-/.test(PG)?ALL:[];
if(/^mod-06-3/.test(PG)){CATS=["Fronte","Retro","Lato sinistro","Lato destro","Sopra","Sotto / base","Targhetta matricola","DDT con riserva","Dettaglio del danno","Altro"];REQ=[0,1,2,3,4,5,6,7,8]}
if(/^mod-05-2/.test(PG)){CATS[0]="Targhetta unità (chiller)";CATS[4]="Scheda elettronica unità";CATS[5]="Foto generale unità / impianto"}
// controlli centralizzati: foto utili per il verbale (quelle delle unità non servono)
// pre-visita Yutaki / airH2O: foto utili a documentare l'installazione e gli adeguamenti
if(/^mod-01-1-1/.test(PG)){CATS=["Targhetta unità esterna","Unità esterna e zona di protezione (vista d'insieme)","Zona di protezione R290: aperture, pozzetti, scarichi vicini","Centrale termica / circuito idraulico","Quadro elettrico / collegamenti","Particolari da adeguare","Altro"];REQ=[0,1,3,5];OLD={}}
// visita di pre-avviamento Utopia / Mini Set Free e chiller Samurai
if(/^mod-02-1-1/.test(PG)){CATS=["Targhetta unità esterna","Unità esterna e spazi di servizio (vista d'insieme)","Linee frigorifere, derivazioni e isolamento","Manometro della prova di tenuta","Unità interne / scarico condensa","Quadro elettrico / collegamenti","Particolari da adeguare","Altro"];REQ=[0,1,2,6];OLD={}}
if(/^mod-05-1-1/.test(PG)){CATS=["Targhetta unità (chiller)","Unità e spazi di rispetto (vista d'insieme)","Circuito idraulico: filtro, flussostato, valvole","Quadro elettrico / collegamenti","Particolari da adeguare","Altro"];REQ=[0,1,2,4];OLD={}}
if(/^mod-04-1/.test(PG)){CATS=["Targhetta CSNET (modello e matricola)","CSNET installato (vista d'insieme)","Collegamenti H-LINK e alimentazione sul CSNET","Schermata elenco unità / sistemi rilevati","Schermata impostazioni di rete (IP)","Collegamento di rete (switch / router)","Quadro elettrico / alimentazione","Altro"];REQ=[0,1,2,3];
  OLD={"Quadro elettrico / collegamenti":"Quadro elettrico / alimentazione","Foto generale unità esterne / impianto":"CSNET installato (vista d'insieme)","Impianto / installazione":"CSNET installato (vista d'insieme)"}}
if(/^mod-04-3/.test(PG)){CATS=["Targhetta gateway (modello e matricola)","Gateway installato (vista d'insieme)","Collegamento H-LINK sul gateway","Collegamento bus BMS (RS-485, Ethernet o KNX)","DIP switch / indirizzo impostati","Alimentazione del gateway","Schermata BMS o ETS con le unità lette","Altro"];REQ=[0,1,2,3,4,6];
  OLD={"Quadro elettrico / collegamenti":"Alimentazione del gateway","Foto generale unità esterne / impianto":"Gateway installato (vista d'insieme)","Impianto / installazione":"Gateway installato (vista d'insieme)"}}
function catOf(f){return OLD[f.cat]||f.cat}
function missing(){return REQ.filter(function(i){return !list.some(function(f){return catOf(f)===CATS[i]})}).map(function(i){return CATS[i]})}
function db(){return new Promise(function(ok,ko){var r=indexedDB.open(DB,1);r.onupgradeneeded=function(){r.result.createObjectStore(ST)};r.onsuccess=function(){ok(r.result)};r.onerror=function(){ko(r.error)}})}
function load(){var PGN=location.pathname.split("/").pop();return db().then(function(d){return new Promise(function(ok){var os=d.transaction(ST).objectStore(ST),q=os.get(KEY);q.onsuccess=function(){list=q.result||[];
  // foto salvate in passato con indirizzi diversi della stessa pagina (es. ?import=1, ?ricevuta=1): si riuniscono qui
  var qk=os.getAllKeys();qk.onsuccess=function(){var ks=(qk.result||[]).filter(function(k){k=String(k);var m=(k.match(/[?&]modulo=([^&]+)/)||[])[1];return k!==KEY&&k.split("?")[0]===PGN&&(m||"")===(MODQ||"")});
    if(!ks.length){ok();return}var n=0,ids={};list.forEach(function(f){ids[f.id]=1});
    ks.forEach(function(k){var g=os.get(k);g.onsuccess=function(){(g.result||[]).forEach(function(f){if(!ids[f.id]){ids[f.id]=1;list.push(f)}});if(++n===ks.length){store().then(function(){return db()}).then(function(d2){var tx=d2.transaction(ST,"readwrite");ks.forEach(function(k2){tx.objectStore(ST).delete(k2)})}).catch(function(){});ok()}};g.onerror=function(){if(++n===ks.length)ok()}})};qk.onerror=function(){ok()}};q.onerror=function(){ok()}})}).catch(function(){})}
function store(){return db().then(function(d){d.transaction(ST,"readwrite").objectStore(ST).put(list,KEY)}).catch(function(e){alert("Impossibile salvare la foto sul dispositivo: "+e)})}
function resize(file){return new Promise(function(ok,ko){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){var M=1600,sc=Math.min(1,M/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok({data:c.toDataURL("image/jpeg",0.72),w:c.width,h:c.height})};im.onerror=function(){ko(new Error("formato non supportato"))};im.src=u})}
var st=document.createElement("style");
st.textContent="body{padding-bottom:84px!important}#fotob{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:900;border:0;border-radius:28px;background:#00884a;color:#fff;font:700 15px system-ui,Arial;padding:13px 18px;box-shadow:0 3px 10px #0004;cursor:pointer}"+
"#fotop{position:fixed;inset:0;z-index:9000;background:#f3f5f8;overflow:auto;font:15px system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#1f2b45;padding:calc(10px + env(safe-area-inset-top)) 14px 40px}"+
"#fotop .ht{display:flex;align-items:center;gap:10px;margin-bottom:10px}#fotop .ht b{flex:1;font-size:18px}#fotop button{border:1px solid #c9d2df;background:#fff;border-radius:10px;padding:10px 12px;font:inherit;font-weight:700;color:#1f2b45;cursor:pointer}"+
"#fotop .cats{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px;margin:8px 0 14px}#fotop .cats button{background:#00884a;border-color:#00884a;color:#fff;text-align:left}#fotop .cats button.g{background:#fff;color:#1f2b45;border-color:#c9d2df}"+
"#fotop .ph{background:#fff;border-radius:12px;box-shadow:0 1px 3px #0002;padding:8px;margin:0 0 10px;display:flex;gap:10px;align-items:flex-start}#fotop .ph img{width:110px;height:110px;object-fit:cover;border-radius:8px;flex:0 0 110px}#fotop .ph div{flex:1}#fotop select,#fotop input{width:100%;box-sizing:border-box;padding:8px;border:1px solid #c9d2df;border-radius:8px;font:inherit;margin:3px 0;background:#fff8c4}#fotop small{color:#667085}"+
"#fotop .req{background:#fff;border-radius:12px;box-shadow:0 1px 3px #0002;padding:10px 12px;margin:10px 0}#fotop .rq{display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px solid #eef1f5}#fotop .rq span{font-weight:800;width:18px}#fotop .rq.ok span{color:#00884a}#fotop .rq.no{color:#a04a00}#fotop .rq.no span{color:#e98300}#fotop .rq button{margin-left:auto;padding:6px 10px;background:#00884a;color:#fff;border-color:#00884a}";
document.head.appendChild(st);
function esc(s){return String(s||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function btn(){var b=document.getElementById("fotob");if(!b){b=document.createElement("button");b.id="fotob";b.onclick=open;document.body.appendChild(b)}var m=missing();b.textContent="📷 Foto"+(REQ.length?" "+(REQ.length-m.length)+"/"+REQ.length+" richieste"+(list.length?" · "+list.length+" in tutto":""):(list.length?" ("+list.length+")":""));b.style.background=m.length?"#e98300":"#00884a";b.title=m.length?"Foto mancanti: "+m.join(", "):""}
function firstMissing(){var m=missing();return m.length?m[0]:"Altro"}
function pick(cat,cam,gen){var i=document.createElement("input");i.type="file";i.accept="image/*";if(cam)i.setAttribute("capture","environment");else i.multiple=true;
  i.style.cssText="position:fixed;left:-1000px;top:0;opacity:0";document.body.appendChild(i);
  i.onchange=async function(){var n0=list.length;for(var k=0;k<i.files.length;k++){try{var r=await resize(i.files[k]);list.push({id:Date.now()+"_"+k,cat:cat,note:"",data:r.data,w:r.w,h:r.h,t:new Date().toLocaleString("it-IT")})}catch(e){alert("Foto non caricata: "+e.message)}}await store();i.remove();draw();btn();var nn=list.length-n0;if(nn>0)toast("✓ "+(nn>1?nn+" foto salvate":"Foto salvata")+" nel modulo"+(gen?": scegli la categoria nel menu sotto la foto (es. Targhetta unità esterna) perché conti tra quelle richieste":": verrà allegata al PDF"))};i.click()}
function toast(t){var d=document.createElement("div");d.textContent=t;d.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(90px + env(safe-area-inset-bottom));z-index:9900;background:#0b4d2b;color:#fff;padding:12px 16px;border-radius:12px;font:600 14px system-ui,Arial;box-shadow:0 4px 14px #0005;max-width:90vw;text-align:center";document.body.appendChild(d);setTimeout(function(){d.remove()},t.length>80?6000:2600)}
function draw(){var p=document.getElementById("fotop");if(!p)return;
  p.innerHTML='<div class="ht"><b>📷 Foto da allegare al verbale</b><button data-a="x" style="background:#00884a;border-color:#00884a;color:#fff">✓ Fatto, torna al modulo</button></div><small>Scatta una foto per categoria (si apre la fotocamera) oppure scegli dalla galleria. Dopo lo scatto tocca <b>Usa foto</b>: la foto compare qui sotto ed è già salvata nel modulo (non serve altro). Le foto restano su questo dispositivo e vengono aggiunte in fondo al PDF del verbale.</small>'+
  (REQ.length?'<div class="req"><b>Foto richieste per il verbale</b>'+REQ.map(function(i){var ok=missing().indexOf(CATS[i])<0;return '<div class="rq '+(ok?"ok":"no")+'"><span>'+(ok?"✓":"⚠")+'</span>'+esc(CATS[i])+(ok?"":' <button data-cam="'+i+'">📷 Scatta</button><button data-galc="'+i+'" style="margin-left:6px;background:#fff;color:#1f2b45;border-color:#c9d2df">🖼 Galleria</button>')+"</div>"}).join("")+'</div>':"")+
  '<div class="cats">'+CATS.map(function(c,i){return '<button data-cam="'+i+'">📷 '+esc(c)+"</button>"}).join("")+'<button class="g" data-gal="1">🖼 Dalla galleria (poi scegli la categoria)</button></div>'+
  (list.length?list.map(function(f,i){return '<div class="ph"><img src="'+f.data+'"><div><select data-cat="'+i+'">'+CATS.map(function(c){return "<option"+(c===catOf(f)?" selected":"")+">"+esc(c)+"</option>"}).join("")+'</select><input data-note="'+i+'" placeholder="Descrizione (es. U.E. 1 od01, U.I. sala riunioni)" value="'+esc(f.note)+'"><small>'+esc(f.t)+'</small> <button data-del="'+i+'" style="padding:6px 10px;margin-left:6px">Elimina</button></div></div>'}).join(""):"<p><small>Nessuna foto allegata.</small></p>")+
  (list.length?'<button data-a="all" style="margin-top:6px">Elimina tutte le foto di questo modulo</button>':"")}
function open(){var p=document.createElement("div");p.id="fotop";document.body.appendChild(p);document.body.style.overflow="hidden";draw();
  p.onclick=function(e){var t=e.target;if(t.dataset.a==="x"){p.remove();document.body.style.overflow="";return}
    if(t.dataset.cam!=null){pick(CATS[+t.dataset.cam],true);return}if(t.dataset.galc!=null){pick(CATS[+t.dataset.galc],false);return}if(t.dataset.gal){pick("Altro",false,1);return}
    if(t.dataset.del!=null){if(confirm("Eliminare questa foto?")){list.splice(+t.dataset.del,1);store();draw();btn()}return}
    if(t.dataset.a==="all"){if(confirm("Eliminare tutte le foto di questo modulo?")){list=[];store();draw();btn()}}};
  p.onchange=function(e){var t=e.target;if(t.dataset.cat!=null){list[+t.dataset.cat].cat=t.value;store();draw();btn()}};
  p.oninput=function(e){var t=e.target;if(t.dataset.note!=null){list[+t.dataset.note].note=t.value;clearTimeout(p._t);p._t=setTimeout(store,400)}}}
// pagine "Allegati fotografici" (2 foto per pagina) in un PDF jsPDF già costruito
function addPages(d,skip){skip=skip||{};var src=list.filter(function(f){return !skip[f.id]});if(!src.length)return;var PW=210,PH=297,MG=14,CW=PW-2*MG,lg=document.querySelector(".hd img");
  var srt=src.slice().sort(function(a,b){return CATS.indexOf(catOf(a))-CATS.indexOf(catOf(b))});
  for(var i=0;i<srt.length;i++){if(i%2===0){d.addPage();try{if(lg)d.addImage(lg.src,"PNG",MG,8,30,6.6)}catch(e){}
      d.setFillColor(0,123,192);d.rect(0,19,PW,1.8,"F");d.setFont("helvetica","bold");d.setFontSize(12);d.setTextColor(0,62,105);d.text("Allegati fotografici",PW-MG,13,{align:"right"})}
    var f=srt[i],top=i%2===0?27:27+128,boxH=112,sc=Math.min(CW/f.w,boxH/f.h),w=f.w*sc,h=f.h*sc;
    d.setFont("helvetica","bold");d.setFontSize(9);d.setTextColor(0,62,105);
    var cap=(i+1)+". "+catOf(f)+(f.note?" - "+f.note:"");cap=cap.replace(/[^\x20-\xFF€]/g,"");var tw=f.t?d.getTextWidth("00/00/0000, 00:00:00")*7/9+4:0,cl=d.splitTextToSize(cap,CW-tw);d.text(cl[0]+(cl.length>1?"…".replace("…","..."):""),MG,top+4);
    d.setFont("helvetica","normal");d.setFontSize(7);d.setTextColor(110,118,130);d.text(String(f.t||""),PW-MG,top+4,{align:"right"});
    try{d.addImage(f.data,"JPEG",MG+(CW-w)/2,top+7,w,h);d.setDrawColor(190,198,210);d.setLineWidth(0.3);d.rect(MG+(CW-w)/2,top+7,w,h)}catch(e){}}}
function check(){var m=missing();if(!m.length)return true;return confirm("Promemoria foto - mancano:\n\n- "+m.join("\n- ")+"\n\nLe foto si aggiungono con il pulsante 📷 Foto in basso a destra.\n\nGenerare comunque il PDF?")}
function addScan(fr,re,note){if(!fr||!fr.data)return;var cat=CATS.filter(function(c){return re&&re.test(c)})[0]||CATS[CATS.length-1];list.push({id:Date.now()+"_s",cat:cat,note:note||"",data:fr.data,w:fr.w,h:fr.h,t:new Date().toLocaleString("it-IT")});store().then(function(){draw();btn();toast("✓ Foto della targhetta salvata nel modulo ("+cat+")")})}
window.FOTO={add:addScan,addPages:addPages,list:function(){return list.map(function(f){return {id:f.id,cat:catOf(f),data:f.data,w:f.w,h:f.h,note:f.note}})},count:function(){return list.length},missing:missing,check:check,open:open};
load().then(btn);
})();
