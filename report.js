/* report.js - legge il "Report del sistema VRF" del software di selezione Hitachi (PDF con testo, vers. 5.x e precedenti)
   e ricava: sistemi (U.E.n / SYSn) con unità esterne, unità interne (ident., locale, modello, comando), carica di
   refrigerante, lunghezze, accessori, controlli centralizzati, multi-kit, CH-Box, KPI, tubazioni per diametro.
   Rende anche in immagine le pagine degli schemi (tubazioni frigorifere, cablaggio, controllo centrale).
   Tutto sul dispositivo. Uso: REPVRF.read(file) -> Promise({...}) */
(function(){
"use strict";
function lib(){if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);return new Promise(function(ok,ko){var s=document.createElement("script");s.src="lib/pdf.min.js";s.onload=function(){try{pdfjsLib.GlobalWorkerOptions.workerSrc="lib/pdf.worker.min.js"}catch(e){}ok(window.pdfjsLib)};s.onerror=function(){ko(new Error("lettore PDF non disponibile"))};document.head.appendChild(s)})}
var MOD=/\b((?:RAS|RPI[HL]?|RPIM|RCI|RCIM|RCD|RPC|RPK|RPF|RPFI|RAD|RAK|RPI|KPI|EXV|DX)[A-Z]*-[0-9.]+[A-Z0-9]*)/;
function room(frag){/* "Open\nSpac\ne" -> "Open Space", "Uffici\no 03" -> "Ufficio 03" */
  var p=frag.split(/\n/).map(function(x){return x.trim()}).filter(Boolean),o="";
  p.forEach(function(x){if(!o){o=x;return}var w=x.split(" ")[0];if(/^[a-zà-ù]{1,2}$/.test(w)&&/[A-Za-zà-ù]$/.test(o))o+=x;else o+=" "+x});return o.trim()}
function num(s){var n=parseFloat(String(s||"").replace(",","."));return isNaN(n)?"":String(n)}
function parse(T){T=String(T).replace(/\r/g,"").replace(/[ \t]+/g," ").replace(/([A-Z]{2,5}-)\s*\n\s*(?=[0-9])/g,"$1");
  var R={proj:"",data:"",sys:[],acc:[],ctl:[],mk:[],ch:[],kpi:[],dx:[],pipes:[],refr:"",add:""};
  R.proj=((/Nome progetto\s*:\s*([^\n]+)/.exec(T)||[])[1]||"").trim();R.data=((/data Ordine\s*:\s*([\d\/]+)/i.exec(T)||[])[1]||"");
  // selezione: identificativo, locale, modello e comando di ogni U.I.
  function hd(re){var g=new RegExp(re.source,"g"),x,r=-1;while((x=g.exec(T))){if(!/^\s*\.{3}/.test(T.slice(g.lastIndex,g.lastIndex+8))){r=x.index;break}}return r}
  var sel={},s0=hd(/SELEZIONE DEL SISTEMA/),s1=hd(/PROGETTO DEL SISTEMA/),SEL=s0>0?T.slice(s0,s1>s0?s1:T.length):"";
  var rx=/(U\.I\.\d+|Ind\d+)_?([\s\S]*?)\n\s*(?:In the|Wall|Ceiling|Floor|Cassette|Ducted|Console|Under|Mounted|[A-Z][a-z]+ [a-z(]|[A-Z]{2,5}-[0-9])/g,m;
  while((m=rx.exec(SEL))){var id=m[1],rest=SEL.slice(rx.lastIndex-1,rx.lastIndex+220),mm=MOD.exec(rest),rc=/\b(PC-[A-Z0-9]+(?:-[A-Z0-9]+)*|SPX-[A-Z0-9-]+)/.exec(rest.slice(0,(mm?mm.index+60:120)));
    sel[id]={id:id,loc:room(m[2]),model:mm?mm[1]:"",rc:rc?rc[1]:""}}
  // sistemi
  var heads=[],hx=/(?:^|\n)\s*(U\.E\.|SYS)(\d+)\s*\n\s*Condizioni di lavoro/g;while((m=hx.exec(T)))heads.push({n:+m[2],tag:m[1],i:m.index});
  heads.forEach(function(h,k){var end=k+1<heads.length?heads[k+1].i:T.length,pt=T.indexOf("PROGETTO DELLE TUBAZIONI",h.i);if(pt>0&&pt<end)end=pt;var seg=T.slice(h.i,end);
    var a=seg.search(/Unità esterna \((?:U\.E\.|SYS)\d+\)/),b=seg.indexOf("Totale",a),ue=[];
    if(a>=0){var t=seg.slice(a,b>a?b:a+800),mx=/\b(RAS[A-Z]*-[0-9.]+[A-Z0-9]*)/g,q;while((q=mx.exec(t)))ue.push(q[1])}
    var u=seg.indexOf("Unità interne del sistema"),ui=[];
    if(u>=0){var tu=seg.slice(u),ux=/([A-Z]{2,6}-[0-9.]+[A-Z0-9]*)\s*\n?\s*(U\.I\.\d+|Ind\d+)_?/g,q2;while((q2=ux.exec(tu))){var s=sel[q2[2]]||{};ui.push({id:q2[2],model:q2[1],loc:s.loc||"",rc:s.rc||""})}}
    var tag=h.tag+h.n,rr=new RegExp(tag.replace(/\./g,"\\.")+"\\s*\\n\\s*Regole del cir\\w+ frigorifero([\\s\\S]*?)(?:Raccomandazione|PROGETTO DELLO SCHEMA|\\n\\s*(?:U\\.E\\.|SYS)\\d+\\s*\\n\\s*Regole)").exec(T),rs=rr?rr[1]:"";
    var g=function(re){return num((re.exec(rs)||[])[1])};
    R.sys.push({n:h.n,tag:tag,ue:ue,ui:ui,refr:((/Tipo di refrigerante:\s*(R\w+)/.exec(rs)||[])[1]||""),w0:g(/Carica iniziale[^\n]*?([\d.,]+)\s*\n/),add:g(/Carica aggiuntiva[^\n]*?([\d.,]+)\s*\n/),tot:g(/\nTotale\s*([\d.,]+)/),
      len:g(/Lunghezza totale\s*([\d.,]+)/),lmax:g(/Lunghezza Max \(lunghezza effettiva\)\s*([\d.,]+)/),leq:g(/Lunghezza Max \(lunghezza equivalente\)\s*([\d.,]+)/),l1:g(/dal primo Multi-kit[^\n]*?([\d.,]+)\s+[\d.,]+/),dh:g(/unità esterna in alto\)\s*([\d.,]+)/),dl:g(/unità esterna in basso\)\s*([\d.,]+)/),dui:g(/Dislivello tra unità interne\s*([\d.,]+)/),cap:((/Capacità collegata[^\n]*?(\d+)%/.exec(rs)||[])[1]||"")})});
  // lista dei componenti
  var L0=hd(/LISTA DEI COMPONENTI E INFORMAZIONI/),L1=L0>0?T.indexOf("Appendice",L0):-1;var LT=L0>0?T.slice(L0,L1>L0?L1:T.length):"",cat="";
  LT.split("\n").forEach(function(line){var l=line.trim();
    if(/^Unità esterne/.test(l))cat="ue";else if(/^Unità interne/.test(l))cat="ui";else if(/^Dx-Kit/i.test(l))cat="dx";else if(/^Accessori/.test(l))cat=cat==="kpi"?"kpiacc":"acc";else if(/^unità di recupero di calore/i.test(l))cat="kpi";else if(/^Controlli/.test(l))cat="ctl";else if(/^Multikit/i.test(l))cat="mk";else if(/^CH Box/i.test(l))cat="ch";else if(/^Non fornito/i.test(l))cat="nf";
    var x=/^([A-Z]{1,5}-[A-Z0-9.\-\/]+|[A-Z]{2,}\d[A-Z0-9\-]*)\s+(.+?)\s+(\d+)$/.exec(l);if(!x||cat==="nf"||cat==="ue"||cat==="ui")return;
    var it={model:x[1],desc:x[2].replace(/^U\.E\.\d+\s+/,""),q:+x[3]};
    if(cat==="ctl")R.ctl.push(it);else if(cat==="mk")R.mk.push(it);else if(cat==="ch")R.ch.push(it);else if(cat==="kpi")R.kpi.push(it);else if(cat==="dx")R.dx.push(it);else if(cat==="acc"||cat==="kpiacc"){it.kpi=cat==="kpiacc";R.acc.push(it)}});
  var px=/Diametri delle tubazioni \(mm\)\s*m?\s*\n([\s\S]*?)\n\s*Refrigerante/.exec(LT);if(px)px[1].split("\n").forEach(function(l){var y=/^\s*([\d.]+)\s+([\d.]+)\s*$/.exec(l);if(y)R.pipes.push({d:y[1],m:y[2]})});
  var rf=/Tipo di refrigerante\s*kg\s*\n\s*(R\w+)\s+([\d.]+)/.exec(LT);if(rf){R.refr=rf[1];R.add=rf[2]}
  R.central=+((/Numero di sistemi di controllo centrali:\s*(\d+)/.exec(T)||[])[1]||0);
  return R}
/* pagine con gli schemi: si rendono in JPEG (per check list, pre-visita e verbale) */
var SCH=[[/Schema tubazioni fri\w*gorifere/i,"Schema delle tubazioni frigorifere"],[/Schema cablaggio/i,"Schema di cablaggio"],[/Controllo centrale\s*\n?\s*\d*\s*\n?\s*JOHNSON|^\s*Controllo centrale\s*$/im,"Controllo centrale"]];
async function read(file,opt){opt=opt||{};var L=await lib(),doc=await L.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise,pages=[],txt="";
  for(var i=1;i<=doc.numPages;i++){var pg=await doc.getPage(i),c=await pg.getTextContent(),t=c.items.map(function(it){return it.str+(it.hasEOL?"\n":" ")}).join("");pages.push(t);txt+=t+"\n"}
  if(!/Report del sistema VRF|SELEZIONE DEL SISTEMA/i.test(txt))return null;
  var R=parse(txt);R.file=file.name;R.img=[];
  if(opt.img!==false)for(var p=0;p<pages.length;p++){var tt=pages[p],hit=null;
    if(/Schema tubazioni fri\w*gorifere/i.test(tt)&&!/Contenuto/.test(tt))hit="Schema delle tubazioni frigorifere";else if(/Schema cablaggio/i.test(tt)&&!/Contenuto/.test(tt))hit="Schema di cablaggio";else if(/^\s*Controllo centrale\s*$/m.test(tt.replace(/Report del sistema VRF/,""))&&!/Contenuto/.test(tt))hit="Controllo centrale";
    if(!hit)continue;var sysm=/(U\.E\.\d+|SYS\d+)/.exec(tt);var page=await doc.getPage(p+1),vp=page.getViewport({scale:1}),k=Math.min(2.2,1500/Math.max(vp.width,vp.height)),v2=page.getViewport({scale:k}),cv=document.createElement("canvas");cv.width=Math.round(v2.width);cv.height=Math.round(v2.height);
    var cx=cv.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,cv.width,cv.height);await page.render({canvasContext:cx,viewport:v2}).promise;
    R.img.push({t:hit+(sysm&&hit!=="Controllo centrale"?" - "+sysm[1]:""),pag:p+1,data:cv.toDataURL("image/jpeg",.78),w:cv.width,h:cv.height})}
  return R}
window.REPVRF={read:read,parse:parse};
})();
