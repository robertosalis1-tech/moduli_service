/* scan.js - lettore unico di codici a barre e QR per tutta l'app Moduli Service (BHC Italia)
   - lettore zxing-wasm incluso nell'app (lib/zxing-reader.js + lib/zxing_reader.wasm), funziona offline
   - pulsante 📷 accanto ai campi matricola, codice ricambio e matricola compressore di tutti i moduli
   - riconosce le etichette Hitachi / Bosch:
       QR targa Bosch      AAAA + codice prodotto fabbrica 7Exxxxxx + matricola 80202 + mese (lettera) + anno (cifra) + progressivo
       imballi residenziali Code39 modello + matricola a 6 cifre (es. RAKVJ25RHAE007161)
       etichette ricambi    codice ricambio
   - controlla la matricola con il registro BHC (modello, spedizione, avviamento) e salva la foto della targhetta */
(function(){
"use strict";
var PG=location.pathname.split("/").pop()||"index.html";
var MESI=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];
var MODRX=/^(RAS|RWM|RWD|RAK|RAD|RAC|RAF|RAM|RAI|RCI|RCD|RPI|RPK|RPC|RPF|RCUP|RCME|RHUE|ATW|YUT|AHP|DHW|TAW|PC-|PSC|HC-|SPX|CSNET)/i;
var AVVPG=/^mod-(01-2|02-ut|03-3|04-1|05-2)/.test(PG);
var CLPG=/^cl-|^mod-0\d-1-1-|^mod-03-2/.test(PG);
function $(s,r){return (r||document).querySelector(s)}
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function norm(x){return String(x||"").toUpperCase().replace(/[^A-Z0-9]/g,"")}

/* ---------------- matricola Bosch: 80202 + mese (A-H = gennaio-agosto, poi K=settembre L=ottobre M=novembre N=dicembre: I e J non si usano) + anno (una cifra) */
function prod(sn){var m=/^80202([A-HK-N])(\d)\d{7}$/.exec(norm(sn));if(!m)return null;var mo="ABCDEFGHKLMN".indexOf(m[1]),y=2020+ +m[2],now=new Date().getFullYear();if(y>now)y-=10;return{mese:mo,anno:y,txt:MESI[mo]+" "+y}}

/* ---------------- interpretazione dei codici letti */
function modelloDa(raw){var n=norm(raw);var R=window.REGML||window.REGM;if(R){for(var i=0;i<R.length;i++)if(norm(R[i])===n)return R[i]}
  var m=/^(RA[A-Z]|RP[A-Z]|RC[A-Z])(.+)$/.exec(n);return m?m[1]+"-"+m[2]:raw}
function parse(t,fmt){t=String(t||"").trim();var n=norm(t),r={raw:t,fmt:fmt||"",kind:"other",serial:"",model:"",info:""};
  var q=/^(\d{4})(7E[0-9A-Z]{6})(80202[A-HK-N]\d{8})$/.exec(n);
  if(q){r.kind="serial";r.serial=q[3];r.fab=q[2];r.anno=q[1];r.info="QR targa Bosch · codice prodotto "+q[2];return r}
  var s=/80202[A-HK-N]\d{8}/.exec(n);if(s){r.kind="serial";r.serial=s[0];r.info="matricola Bosch";return r}
  /* codice a barre di targa/imballo: 8 caratteri di codice prodotto (7E/9E + 6 cifre, oppure 8 cifre 6…/7…) + matricola breve (es. Yutaki 7E483320 + 4NE98278) */
  var k=/^([79]E\d{6})([0-9A-Z]{4,18})$/.exec(n)||(n.length>=14&&/^([67]\d{7})([0-9A-Z]{6,12})$/.exec(n));
  if(k&&!/^\d{13}$/.test(n)){r.kind="serial";r.serial=k[2];r.fab=k[1];r.info="codice a barre · codice prodotto "+k[1]+" · matricola "+k[2];return r}
  var c=/^(RA[A-Z]|RP[A-Z]|RC[A-Z])([A-Z0-9]{3,}?)(\d{6})$/.exec(n);
  if(c&&n.length>=12){r.kind="serial";r.serial=c[3];r.model=modelloDa(c[1]+c[2]);r.info="etichetta imballo · modello e matricola";return r}
  if(/^\d{13}$/.test(n)||/^\d{8}$/.test(n)&&/EAN/i.test(fmt)){r.kind="ean";r.info="codice EAN del prodotto";return r}
  if(MODRX.test(t)&&/\d/.test(t)&&n.length>=6){r.kind="model";r.model=t;r.info="codice del modello";return r}
  if(/^(PM|HW|PC|E\d{4,}|P\d{4,}|H\d{4,}|\d{7,})/.test(n)&&n.length>=6)r.part=true;
  if(n.length>=4&&n.length<=24){r.kind="other";r.serial=t.replace(/\s+/g,"")}return r}

/* ---------------- registro BHC (incluso nell'app, o completo del Service se caricato su questo dispositivo) */
var regP=null;
function regLoad(){if(regP)return regP;regP=new Promise(function(ok){
  function done(){ok(typeof window.REGS!=="undefined"&&window.REGS.length>2)}
  function local(){try{var q=indexedDB.open("bhc_registro",1);q.onupgradeneeded=function(){q.result.createObjectStore("r")};q.onerror=function(){done()};
    q.onsuccess=function(){try{var g=q.result.transaction("r").objectStore("r").get("reg");g.onsuccess=function(){var o=g.result;
      if(o&&o.regs&&(!window.REG_INFO||dn(o.data)>=dn(window.REG_INFO.data))){window.REG_INFO={data:o.data,n:o.n};window.REGM=o.models;window.REGML=o.menu||o.models;window.REGSAT=o.sats||[];window.REGS=o.regs;window.REGX=o.extra&&o.extra.r?o.extra:null}done()};g.onerror=function(){done()}}catch(e){done()}}}catch(e){done()}}
  if(typeof window.REGS!=="undefined"){local();return}
  var sc=document.createElement("script");sc.src="reg.js";sc.onload=local;sc.onerror=local;document.head.appendChild(sc)});return regP}
function dn(d){var m=/(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(d||"");return m?+m[3]*1e4+m[2]*100+ +m[1]:0}
function h32(t,h){for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=(h+(h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24))>>>0}return h}
function modCore(mod){var m=String(mod||"").toUpperCase().replace(/[^A-Z0-9.,]/g,"").replace(/,/g,".");var x=/^([A-Z]+)(\d+(?:\.\d+)?)([A-Z]+)/.exec(m);if(!x)return m.replace(/[^A-Z0-9]/g,"");return x[1]+String(parseFloat(x[2]))+x[3]}
var D0=Date.UTC(2000,0,1);
function d36(c){return c?new Date(D0+parseInt(c,36)*864e5):null}
function fd(d){return d?String(d.getUTCDate()).padStart(2,"0")+"/"+String(d.getUTCMonth()+1).padStart(2,"0")+"/"+d.getUTCFullYear():""}
function regRec(sn,mod){if(typeof window.REGS==="undefined")return null;var k=norm(sn).replace(/^0+/,"");if(!k)return null;
  if(k.length<=6){var c=modCore(mod);if(!c)return{corta:1};k+="@"+c}
  var rk=h32(k,2166136261).toString(36)+h32(k,1592653589).toString(36),i=window.REGS.indexOf(";"+rk+"=");if(i<0)return{nf:1};
  var v=window.REGS.substring(i+rk.length+2,window.REGS.indexOf(";",i+1)).split(","),SA=window.REGSAT||[],X=window.REGX&&window.REGX.r[rk];
  var xv=function(j){if(!X||X[j]===undefined||X[j]==="")return"";return typeof X[j]==="number"?window.REGX.c[X[j]]:X[j]};
  return{mod:window.REGM[parseInt(v[0],36)]||"",usc:d36(v[1]),avv:d36(v[2]),acq:d36(v[3]),ci:d36(v[4]),cf:d36(v[5]),satn:v[7]?SA[parseInt(v[7],36)]||"":"",lv:v[9]||"",focus:xv(0)}}
function stessoMod(a,b){a=norm(a);b=norm(b);return !a||!b||a===b||a.indexOf(b)===0||b.indexOf(a)===0||modCore(a)===modCore(b)}

/* ---------------- motore di lettura */
var zx=null;
function zxLoad(){if(zx)return zx;zx=new Promise(function(ok,ko){function prep(){try{window.ZXingWASM.prepareZXingModule({overrides:{locateFile:function(p,pre){return /\.wasm$/.test(p)?"lib/zxing_reader.wasm":pre+p}},fireImmediately:true});ok(window.ZXingWASM)}catch(e){ko(e)}}
  if(window.ZXingWASM)return prep();var s=document.createElement("script");s.src="lib/zxing-reader.js";s.onload=prep;s.onerror=function(){ko(new Error("lettore non caricato"))};document.head.appendChild(s)});
  zx.catch(function(){zx=null});return zx}
var OPT={formats:["QRCode","DataMatrix","Code128","Code39","Code93","EAN-13","EAN-8","ITF","Codabar","UPC-A"],tryHarder:true,tryRotate:true,tryInvert:true,tryDownscale:true,maxNumberOfSymbols:8};
var cv=document.createElement("canvas"),cx=cv.getContext("2d",{willReadFrequently:true});
function grab(el,b,sc){var w=el.videoWidth||el.naturalWidth||el.width,h=el.videoHeight||el.naturalHeight||el.height;if(!w||!h)return null;b=b||[0,0,1,1];
  var sx=b[0]*w,sy=b[1]*h,sw=(b[2]-b[0])*w,sh=(b[3]-b[1])*h,k=sc?Math.min(sc,3000/Math.max(sw,sh)):Math.min(1,1600/Math.max(sw,sh));cv.width=Math.max(1,Math.round(sw*k));cv.height=Math.max(1,Math.round(sh*k));
  cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality="high";cx.drawImage(el,sx,sy,sw,sh,0,0,cv.width,cv.height);var id=cx.getImageData(0,0,cv.width,cv.height);
  if(sc){/* zone ingrandite: contrasto automatico (etichette chiare o in controluce) */var d=id.data,lo=255,hi=0,n=d.length,st=Math.max(4,(n>>14)<<2);for(var p=0;p<n;p+=st){var l=(d[p]*3+d[p+1]*6+d[p+2])/10;if(l<lo)lo=l;if(l>hi)hi=l}
    if(hi-lo>20&&hi-lo<230){var f=255/(hi-lo);for(p=0;p<n;p+=4){d[p]=(d[p]-lo)*f;d[p+1]=(d[p+1]-lo)*f;d[p+2]=(d[p+2]-lo)*f}}}
  return id}
async function leggi(el,zone){var Z=await zxLoad(),out=[],seen={};
  for(var i=0;i<zone.length;i++){var id=grab(el,zone[i][0],zone[i][1]);if(!id)continue;var r=[];try{r=await Z.readBarcodes(id,zone[i][2]?Object.assign({},OPT,{binarizer:zone[i][2]}):OPT)}catch(e){}
    r.forEach(function(x){if(x.isValid!==false&&x.text&&!seen[x.text]){seen[x.text]=1;out.push(parse(x.text,x.format))}});
    if(zone.length>2&&out.some(function(c){return /^(QR|matricola Bosch|etichetta imballo)/.test(c.info)}))break}
  return out}
var ZVIDEO=[[[0,0,1,1]]];
/* foto: immagine intera, poi zone sovrapposte ingrandite (2x2 e 3x3): i QR piccoli delle targhe si leggono solo ingranditi */
var ZFOTO=(function(){var z=[[[0,0,1,1]]];[[0,0,.6,.6],[.4,0,1,.6],[0,.4,.6,1],[.4,.4,1,1],[.2,.2,.8,.8]].forEach(function(b){z.push([b,2])});
  for(var i=0;i<3;i++)for(var j=0;j<3;j++){var x=i*.3,y=j*.3;z.push([[x,y,Math.min(1,x+.4),Math.min(1,y+.4)],3])}
  z.push([[0,0,1,1],2]);return z})();

/* ---------------- interfaccia */
var css=document.createElement("style");
css.textContent=".scw{position:relative;display:block}.scw>input{padding-right:40px!important}.scb{position:absolute;right:3px;top:50%;transform:translateY(-50%);border:0;background:#fff0;cursor:pointer;font-size:18px;line-height:1;padding:6px;border-radius:8px;z-index:2}.scb:hover{background:#eef3fa}"+
 ".sci{display:block;font-size:11.5px;line-height:1.35;margin-top:3px;color:#475467;font-weight:500}.sci.ok{color:#16794a}.sci.warn{color:#a86400}.sci.ko{color:#c00}"+
 "#scOv{position:fixed;inset:0;z-index:2147483000;background:rgba(15,20,30,.94);display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px;font:15px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}"+
 "#scOv .vw{position:relative;width:min(560px,100%)}#scOv video{width:100%;max-height:58vh;object-fit:cover;border-radius:12px;background:#000;display:block}#scOv .fr{position:absolute;left:10%;right:10%;top:25%;bottom:25%;border:3px solid #e60027;border-radius:10px;box-shadow:0 0 0 2000px rgba(0,0,0,.22)}"+
 "#scOv .msg{color:#fff;text-align:center;font-weight:600;max-width:560px}#scOv .ttl{color:#cfd6e2;font-size:13px;text-align:center}#scOv .ch{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;max-width:560px}#scOv .ch button{border:2px solid #fff;background:#fff;color:#1f2b45;border-radius:20px;padding:7px 12px;font:inherit;font-weight:700;cursor:pointer}#scOv .ch button small{display:block;font-weight:500;font-size:11px;color:#667085}"+
 "#scOv .bt{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}#scOv .bt button{border:1px solid #d5dce7;background:#fff;color:#1f2b45;border-radius:10px;padding:9px 14px;font:inherit;font-weight:600;cursor:pointer}";
document.head.appendChild(css);
var OV=null,ST={stream:null,run:false,opt:null,seen:{},t0:0};
function ui(){if(OV)return OV;OV=document.createElement("div");OV.id="scOv";
  OV.innerHTML='<div class="ttl" id="scTtl"></div><div class="vw"><video id="scV" playsinline muted autoplay></video><div class="fr"></div></div><div class="msg" id="scMsg"></div><div class="ch" id="scCh"></div><div class="bt"><button type="button" id="scOcr">🔤 Leggi il testo della targhetta</button><button type="button" id="scFoto">🖼 Usa una foto dell\'etichetta</button><button type="button" id="scTorch" style="display:none">🔦 Luce</button><button type="button" id="scStop">Annulla</button></div><input type="file" id="scFile" accept="image/*" style="display:none">';
  document.body.appendChild(OV);$("#scStop").onclick=function(){chiudi()};$("#scFoto").onclick=function(){$("#scFile").click()};$("#scFile").onchange=function(e){daFoto(e.target.files[0])};$("#scOcr").onclick=function(){ocrOra()};
  $("#scTorch").onclick=function(){try{var tr=ST.stream.getVideoTracks()[0];ST.torch=!ST.torch;tr.applyConstraints({advanced:[{torch:ST.torch}]})}catch(e){}};return OV}
function msg(t){$("#scMsg").textContent=t}
function stopCam(){ST.run=false;if(ST.stream){ST.stream.getTracks().forEach(function(t){t.stop()});ST.stream=null}var v=$("#scV");if(v)v.srcObject=null}
function chiudi(){stopCam();if(OV)OV.style.display="none"}
function etich(o){return o.mode==="part"?"codice ricambio":o.mode==="comp"?"matricola del compressore":o.mode==="model"?"modello o matricola":"matricola"}
function scegli(list,o,daFotoFlag){var good;
  if(o.mode==="serial"){good=list.filter(function(c){return c.kind==="serial"});var forti=good.filter(function(c){return /^(QR|matricola Bosch|etichetta imballo)/.test(c.info)});
    if(forti.length===1||forti.length>1&&forti.every(function(c){return c.serial===forti[0].serial}))return forti[0]}
  else if(o.mode==="model"){good=list.filter(function(c){return c.kind==="serial"||c.kind==="model"});if(good.length)return good[0]}
  else{good=list.filter(function(c){return c.kind!=="ean"});var pp=o.mode==="part"?good.filter(function(c){return c.part}):good;if(pp.length===1)return pp[0];if(good.length===1)return good[0]}
  /* più codici o codice non riconosciuto con certezza: si fanno scegliere all'utente */
  var all=list.filter(function(c){return c.kind!=="ean"});
  if(all.length){var ch=$("#scCh");all.forEach(function(c){var key=c.raw;if(ST.seen[key])return;ST.seen[key]=1;var b=document.createElement("button");b.type="button";
      b.innerHTML=esc(c.kind==="serial"?c.serial:c.kind==="model"?c.model:c.raw)+'<small>'+esc(c.kind==="serial"&&c.model?c.model+" · ":"")+esc(c.info||c.fmt||"codice letto")+'</small>';b.onclick=function(){fine(c,o)};ch.appendChild(b)});
    msg(daFotoFlag?"Tocca il codice giusto ("+etich(o)+").":"Codice non riconosciuto con certezza: tocca quello della "+etich(o)+", oppure continua a inquadrare.")}
  return null}
async function fine(c,o){var frame=null;try{var v=$("#scV");if(ST.stream&&v&&v.videoWidth){var k=Math.min(1,1600/Math.max(v.videoWidth,v.videoHeight)),cc=document.createElement("canvas");cc.width=Math.round(v.videoWidth*k);cc.height=Math.round(v.videoHeight*k);cc.getContext("2d").drawImage(v,0,0,cc.width,cc.height);frame={data:cc.toDataURL("image/jpeg",.72),w:cc.width,h:cc.height}}else if(ST.lastPhoto)frame=ST.lastPhoto}catch(e){}
  chiudi();var val=o.mode==="part"||o.mode==="comp"?(c.kind==="serial"&&c.serial?c.serial:c.raw):o.mode==="model"?(c.model||c.serial||c.raw):(c.serial||c.raw);
  if(o.input){o.input.value=val;["input","change"].forEach(function(t){o.input.dispatchEvent(new Event(t,{bubbles:true}))})}
  if(c.model&&o.modelInput&&!o.modelInput.value)setModel(o.modelInput,c.model);
  if(frame&&window.FOTO&&FOTO.add&&o.mode!=="model"){try{FOTO.add(frame,o.fotoCat,(o.mode==="part"?"Codice ricambio "+val+" letto":o.mode==="comp"?"Matricola compressore "+val+" letta":"Matricola "+val+" letta")+" dal codice a barre")}catch(e){}}
  if(o.input)verifica(o.input,o,c);if(o.onDone)o.onDone(val,c)}
async function apri(o){ui();ST.opt=o;ST.seen={};ST.lastPhoto=null;$("#scCh").innerHTML="";$("#scTtl").textContent="Lettura "+etich(o)+(o.label?" · "+o.label:"");OV.style.display="flex";msg("Avvio della fotocamera…");
  zxLoad().catch(function(){});regLoad();
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){msg("Questo browser non dà accesso diretto alla fotocamera: tocca «Usa una foto dell'etichetta».");return}
  try{ST.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}},audio:false})}
  catch(e){msg(e.name==="NotAllowedError"?"Accesso alla fotocamera negato: consentilo nelle impostazioni del browser (Safari: aA → Impostazioni sito → Fotocamera) oppure usa una foto dell'etichetta.":"Fotocamera non disponibile ("+(e.message||e.name)+"): usa una foto dell'etichetta.");return}
  var v=$("#scV");v.srcObject=ST.stream;try{await v.play()}catch(e){}
  try{var cap=ST.stream.getVideoTracks()[0].getCapabilities&&ST.stream.getVideoTracks()[0].getCapabilities();$("#scTorch").style.display=cap&&cap.torch?"":"none"}catch(e){}
  msg(o.mode==="part"?"Inquadra il codice a barre del ricambio dentro il riquadro rosso.":"Inquadra il QR della targa o il codice a barre della matricola dentro il riquadro, a 10-20 cm.");
  ST.run=true;ST.t0=Date.now();var giri=0;
  try{await zxLoad()}catch(e){msg("Lettore non disponibile ("+e.message+"): usa la tastiera (Scansiona testo) o scrivi la matricola.");return}
  (async function loop(){if(!ST.run)return;var r=[];try{if(v.readyState>=2)r=await leggi(v,giri++%4===3?ZFOTO.slice(0,1).concat([[[.1,.25,.9,.75],2]]):ZVIDEO)}catch(e){}
    if(!ST.run)return;if(r.length){var c=scegli(r,o);if(c)return fine(c,o)}
    var t=Date.now()-ST.t0;if(t>12000&&t<12400)msg("Non riesco a leggere: avvicinati (10-15 cm), tieni il telefono fermo e dritto, evita i riflessi. Puoi anche usare una foto.");
    if(t>60000){stopCam();msg("Nessun codice letto. Usa una foto dell'etichetta, oppure scrivi la matricola (su telefono: tasto «Scansiona testo» della tastiera).");return}
    setTimeout(loop,90)})()}

/* ---------------- testo della targhetta (OCR, ocr.js): modello RAS-/RPI-… e matricola 80202… */
function setModel(el,m){var v=m;if(el.tagName==="SELECT"){var op=[].slice.call(el.options).filter(function(x){return x.value&&stessoMod(x.value,m)&&norm(x.value).length>=norm(m).length-1})[0];if(!op)return false;v=op.value}
  el.value=v;["input","change"].forEach(function(t){el.dispatchEvent(new Event(t,{bubbles:true}))});return true}
var ocrP=null;function ocrLoad(){if(window.PLATE)return Promise.resolve();if(ocrP)return ocrP;ocrP=new Promise(function(ok,ko){var s=document.createElement("script");s.src="ocr.js";s.onload=ok;s.onerror=function(){ocrP=null;ko(new Error("lettore del testo non disponibile"))};document.head.appendChild(s)});return ocrP}
async function ocrLeggi(src,o,bar){msg("Lettura del testo della targhetta (modello e matricola)… la prima volta può richiedere fino a un minuto.");
  try{await ocrLoad();var need=o.mode==="model"?"model":(bar&&bar.serial?"model":"");var r=await PLATE.read(src,{need:need});
    var sn=bar&&bar.serial||r.serial,md=(bar&&bar.model)||r.model;
    if(!sn&&!md){msg("Non riesco a leggere modello o matricola: rifai la foto più vicina e dritta alla targhetta, senza riflessi, oppure scrivili a mano.");return}
    var keep=o.input&&o.input.value||"";var c={kind:"serial",serial:sn||keep,model:md||"",raw:sn||keep||md,fmt:"testo",info:(bar&&bar.serial?"matricola dal codice a barre · ":"")+"modello"+(sn&&!(bar&&bar.serial)?" e matricola":"")+" letti dal testo: controllare"};
    if(o.mode==="model"&&!md){c.model=sn}
    var ch=$("#scCh");ch.innerHTML="";var b=document.createElement("button");b.type="button";
    b.innerHTML=esc((sn||"matricola non letta")+(md?" · "+md:""))+'<small>'+esc(c.info)+'</small>';b.onclick=function(){fine(c,o)};ch.appendChild(b);
    (r.models||[]).slice(1,3).forEach(function(m2){var b2=document.createElement("button");b2.type="button";b2.innerHTML=esc((sn||"")+" · "+m2)+'<small>alternativa letta</small>';b2.onclick=function(){fine(Object.assign({},c,{model:m2}),o)};ch.appendChild(b2)});
    msg("Tocca il risultato per inserirlo, poi controlla i caratteri: il testo letto da foto può contenere errori.")}catch(e){msg("Lettura del testo non riuscita: "+e.message)}}
/* dalla fotocamera aperta: si usa il fotogramma attuale; altrimenti si sceglie una foto (anche dall'archivio) */
async function ocrOra(){var o=ST.opt,v=$("#scV");
  if(ST.stream&&v&&v.videoWidth){var cc=document.createElement("canvas");cc.width=v.videoWidth;cc.height=v.videoHeight;cc.getContext("2d").drawImage(v,0,0);
    try{var k=Math.min(1,1600/Math.max(cc.width,cc.height)),c2=document.createElement("canvas");c2.width=Math.round(cc.width*k);c2.height=Math.round(cc.height*k);c2.getContext("2d").drawImage(cc,0,0,c2.width,c2.height);ST.lastPhoto={data:c2.toDataURL("image/jpeg",.72),w:c2.width,h:c2.height}}catch(e){}
    stopCam();return ocrLeggi(cc,o)}
  ST.ocrNext=true;$("#scFile").click()}
async function daFoto(f){if(!f)return;$("#scFile").value="";var o=ST.opt;stopCam();msg("Lettura della foto…");
  try{var im=new Image();im.src=URL.createObjectURL(f);await im.decode();
    try{var k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),cc=document.createElement("canvas");cc.width=Math.round(im.naturalWidth*k);cc.height=Math.round(im.naturalHeight*k);cc.getContext("2d").drawImage(im,0,0,cc.width,cc.height);ST.lastPhoto={data:cc.toDataURL("image/jpeg",.72),w:cc.width,h:cc.height}}catch(e){}
    var forza=ST.ocrNext;ST.ocrNext=false;var r=forza?[]:await leggi(im,ZFOTO);
    var bar=r.filter(function(c){return c.kind==="serial"&&/^(QR|matricola Bosch|etichetta imballo)/.test(c.info)})[0];
    var serveMod=o.mode==="serial"&&o.modelInput&&!o.modelInput.value&&!(bar&&bar.model);
    if(forza||!r.length||(o.mode==="model"&&!r.some(function(c){return c.model}))||(bar&&serveMod)){await ocrLeggi(im,o,bar);URL.revokeObjectURL(im.src);return}
    URL.revokeObjectURL(im.src);var c=scegli(r,o,true);if(c)fine(c,o)}catch(e){msg("Foto non leggibile: "+e.message)}}

/* ---------------- controllo della matricola (dopo la lettura o quando si scrive a mano) */
var INFO={};
function nome(inp){return inp.getAttribute("data-n")||inp.getAttribute("data-u")||inp.id||""}
function mostra(inp){var k=nome(inp),it=INFO[k];if(!it||String(inp.value||"").trim()!==it.v){if(inp.__sci){inp.__sci.textContent="";inp.__sci.className="sci"}return}
  var box=inp.__sci;if(!box||!box.isConnected){box=document.createElement("small");var w=inp.closest(".scw")||inp;w.parentNode.insertBefore(box,w.nextSibling);inp.__sci=box}box.textContent=it.t;box.className="sci "+it.c}
function setInfo(inp,t,c){var k=nome(inp);INFO[k]={v:String(inp.value||"").trim(),t:t,c:c||""};
  /* il modulo può ridisegnare i campi dopo l'inserimento: la nota si applica al campo attuale con lo stesso nome */
  var cur=k&&document.querySelectorAll(inp.hasAttribute("data-n")?'[data-n="'+k+'"]':inp.hasAttribute("data-u")?'[data-u="'+k+'"]':"#"+k);
  if(cur&&cur.length)cur.forEach(mostra);else mostra(inp);setTimeout(function(){if(cur)document.querySelectorAll(inp.hasAttribute("data-n")?'[data-n="'+k+'"]':'[data-u="'+k+'"]').forEach(mostra)},400)}
async function verifica(inp,o,c){
  var sn=String(inp.value||"").trim();if(!sn||o.mode==="part"||o.mode==="model"){setInfo(inp,"","");return}
  var p=prod(sn),t=[],cls="";if(p)t.push("Prodotta a "+p.txt);if(c&&c.fab)t.push("codice prodotto "+c.fab);
  if(o.mode==="comp"){setInfo(inp,t.join(" · "),"");return}
  var ok=await regLoad();var mod=o.modelInput?o.modelInput.value:"";var r=ok?regRec(sn,mod||(c&&c.model)):null;
  if(r&&r.corta){t.push("matricola corta: per il controllo nel registro serve il modello");cls=CLPG?"":"warn"}
  else if(r&&r.nf){var rd=window.REG_INFO&&window.REG_INFO.data?" (aggiornato al "+window.REG_INFO.data+")":"";
    /* le spedizioni nel registro si aggiornano solo periodicamente: per le unità nuove è normale non trovarle, non è un errore */
    t.push(CLPG?"non ancora nel registro BHC"+rd+": normale per le unità spedite di recente, si può proseguire":"non ancora nel registro BHC"+rd+": normale per le unità spedite di recente");cls=""}
  else if(r){var s=[];if(r.mod)s.push(r.mod);if(r.usc)s.push("spedita "+fd(r.usc));if(r.avv)s.push("avviata "+fd(r.avv)+(r.satn?" da "+r.satn:""));if(r.focus)s.push("N. avviamento "+r.focus);t.push("Registro BHC: "+s.join(", "));cls="ok";
    if(mod&&r.mod&&!stessoMod(mod,r.mod)){t.push("⚠ modello diverso da quello del registro ("+r.mod+")");cls="ko"}
    else if(!mod&&r.mod&&o.modelInput&&!o.modelInput.value){o.modelInput.value=r.mod;["input","change"].forEach(function(ev){o.modelInput.dispatchEvent(new Event(ev,{bubbles:true}))})}
    if(AVVPG&&r.avv){t.push("⚠ risulta già avviata il "+fd(r.avv)+": controllare che non sia un doppio avviamento");cls="ko"}}
  setInfo(inp,t.join(" · "),cls)}

/* ---------------- riconoscimento dei campi nei moduli */
function etichetta(inp){var l=inp.closest("label");if(l)return l.textContent;var td=inp.closest("td,th");if(td){var tr=td.parentNode,tb=td.closest("table"),i=Array.prototype.indexOf.call(tr.children,td),hr=tb&&tb.querySelector("tr");if(hr&&hr!==tr&&hr.children[i])return hr.children[i].textContent}
  var p=inp.previousElementSibling;return p?p.textContent:""}
function tipo(n,lab){lab=lab||"";
  if(/^ric\d+_2$/.test(n)||/codice_ricambio$/.test(n))return"part";
  if(/^ric\d+_3$/.test(n))return"part";
  if(/ser_comp$|comp_sn$/.test(n)||/compressor/i.test(lab)&&/serie|serial|matric/i.test(lab))return"comp";
  if(/(^|_)sn$|_sn$|(^|_)ser_u[ei]\d*_?$|seriale_u[ei]\d*$|seriale$|matricola$|_ues$|^(g|cmp|gar)_ser_ue|tank_sn$|^ser_u[ei]$|^casc_su[ei]_\d+$/.test(n))return"serial";
  if(/_uis$/.test(n)&&/matric|serial/i.test(lab))return"serial";
  return""}
function modelloPer(inp,n){var c=[n.replace(/_sn$/,"_mod"),n.replace(/_sn$/,"_modello"),n.replace(/_sn$/,"_model"),n.replace(/sn$/,"mod"),n.replace(/ser_ue/,"mod_ue"),n.replace(/ser_ui/,"mod_ui"),n.replace(/seriale_ue/,"modello_ue"),n.replace(/seriale_ui/,"modello_ui"),n.replace(/_ues$/,"_uem"),n.replace(/_uis$/,"_uim"),n.replace(/matricola$/,"modello"),n.replace(/tank_sn$/,"tank_mod"),n.replace(/^casc_sue_/,"casc_mue_"),n.replace(/^casc_sui_/,"casc_mui_")];
  var attr=inp.hasAttribute("data-n")?"data-n":inp.hasAttribute("data-u")?"data-u":null;if(!attr)return null;
  for(var i=0;i<c.length;i++){if(c[i]===n)continue;var e=document.querySelector("["+attr+'="'+c[i]+'"]');if(e&&(e.tagName==="INPUT"||e.tagName==="SELECT"))return e}return null}
function fotoCat(n,mode){if(mode==="comp")return/compress/i;if(mode==="part")return/ricamb|altro/i;return /ui|_uis|seriale_ui|ser_ui/.test(n)?/targhetta unit. interna|targhetta/i:/targhetta unit. esterna|targhetta|chiller|unità/i}
function attacca(inp){if(inp.__scan||inp.type==="hidden"||inp.type==="checkbox"||inp.readOnly&&!inp.id)return;var n=inp.getAttribute("data-n")||inp.getAttribute("data-u")||inp.id||"";
  var lab0=(etichetta(inp)||"").replace(/\s+/g," ").trim().slice(0,60),mode=inp.getAttribute("data-scan")||tipo(n,lab0);if(!mode||mode==="none")return;inp.__scan=1;
  var foc=document.activeElement===inp,ss=null,se=null;try{ss=inp.selectionStart;se=inp.selectionEnd}catch(x){}var w=document.createElement("span");w.className="scw";inp.parentNode.insertBefore(w,inp);w.appendChild(inp);if(foc){try{inp.focus({preventScroll:true});if(ss!=null)inp.setSelectionRange(ss,se)}catch(x){}}
  var b=document.createElement("button");b.type="button";b.className="scb noprint";b.title="Leggi codice a barre / QR";b.textContent="📷";w.appendChild(b);
  var o=function(){return{input:inp,mode:mode,modelInput:mode==="serial"?modelloPer(inp,n):null,fotoCat:fotoCat(n,mode),label:lab0}};
  b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();apri(o())});
  if(mode==="serial"||mode==="comp")inp.addEventListener("change",function(){setTimeout(function(){verifica(inp,o())},0)});
  if(INFO[n])mostra(inp)}
function giro(root){(root||document).querySelectorAll("input[data-n],input[data-u],input[data-scan]").forEach(attacca)}
var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;giro()})}).observe(document.documentElement,{childList:true,subtree:true});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){giro()});else giro();

window.SCAN={_leggiFoto:async function(src){var im=new Image();im.src=src;await im.decode();return (await leggi(im,ZFOTO)).map(function(c){return c.raw})},open:apri,parse:parse,prod:prod,verifica:verifica,attach:attacca,regLoad:regLoad,regRec:regRec};
})();
