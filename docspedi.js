// DOCSPEDI: legge i PDF di spedizione (Shipping Confirmation, Delivery Note Logisteed, fattura / conferma d'ordine Bosch)
// e ricava cliente, destinazione, riferimenti, modelli, matricole e quantità. Tutto avviene sul dispositivo.
(function(){
var PJ=null;
function lib(){if(PJ)return PJ;PJ=new Promise(function(ok,ko){if(window.pdfjsLib){ok(window.pdfjsLib);return}var s=document.createElement("script");s.src="lib/pdf.min.js";s.onload=function(){try{pdfjsLib.GlobalWorkerOptions.workerSrc="lib/pdf.worker.min.js"}catch(e){}ok(window.pdfjsLib)};s.onerror=function(){PJ=null;ko(new Error("lettore PDF non disponibile"))};document.head.appendChild(s)});return PJ}
// righe di testo ricostruite per posizione: [{y,t,items:[{x,s}]}] per pagina
async function righe(buf){var L=await lib(),doc=await L.getDocument({data:buf}).promise,out=[];
  for(var n=1;n<=doc.numPages;n++){var pg=await doc.getPage(n),tc=await pg.getTextContent(),rows=[];
    tc.items.forEach(function(it){var s=it.str;if(!s||!s.trim())return;var x=it.transform[4],y=it.transform[5],h=Math.abs(it.transform[3])||8;
      var r=rows.find(function(q){return Math.abs(q.y-y)<Math.max(2.2,h*0.35)});if(!r){r={y:y,items:[]};rows.push(r)}r.items.push({x:x,w:it.width||0,s:s})});
    rows.sort(function(a,b){return b.y-a.y});
    rows.forEach(function(r){r.items.sort(function(a,b){return a.x-b.x});var t="",end=null;r.items.forEach(function(i){if(end!==null){var gap=i.x-end;t+=gap>14?"   ":gap>1.5?" ":""}t+=i.s;end=i.x+i.w});r.t=t.replace(/\s+$/,"");r.p=n});
    out.push(rows)}
  return out}
var MOD=/^(?:RAS|RAK|RAC|RAI|RAD|RAF|RAW|RPI|RPIL|RPIM|RPK|RCI|RCIM|RCD|RPC|RPF|RPFI|RWM|RWD|RWH|RHUE|RCUE|RCME|RCMA|RHMA|ATW|DSW|HC|PC|SPX|CSNET|E|TE|MH|KPI|RVT|YUTAKI|YUTAMPO|PSC|AHP|DBS|HDW|PAW)[- ]?[0-9A-Z.\/-]{2,}$/i;
function isMod(s){s=String(s||"").trim();return s.length>=5&&s.length<=26&&/\d/.test(s)&&/^[A-Z]/i.test(s)&&MOD.test(s.replace(/\s+/g," "))}
function sn(s){s=String(s||"").trim().replace(/^[:#\s]+/,"");if(!/^[0-9A-Z]{5,30}$/i.test(s)||!/\d{4}/.test(s))return[];
  var m=/^([0-9A-Z]{6,12})(8020\d[A-Z]\d{8})$/i.exec(s);return m?[m[2],m[1]]:[s]}
function dt(s){var m=/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/.exec(s||"");if(!m)return"";var y=m[3].length===2?"20"+m[3]:m[3];return("0"+m[1]).slice(-2)+"/"+("0"+m[2]).slice(-2)+"/"+y}
function col(lines,i,re){// testo nella colonna a destra di un'etichetta
  var t=lines[i].t,m=re.exec(t);return m?t.slice(m.index+m[0].length).trim():""}
function parse(pages){var all=[],o={tipo:"",righe:[],cli:{},dest:{},rif:{}};pages.forEach(function(p){all=all.concat(p)});
  var T=all.map(function(r){return r.t}).join("\n");
  if(/FATTURA|Nr ordine BHC|Conferma d.ordine|CONFERMA/i.test(T))o.tipo="Fattura / conferma d'ordine Bosch";
  else if(/Delivery Note/i.test(T))o.tipo="Delivery note (bolla)";
  else if(/Shipping Confirmation/i.test(T))o.tipo="Shipping confirmation";
  else o.tipo="Documento di spedizione";
  function find(re){for(var i=0;i<all.length;i++){var m=re.exec(all[i].t);if(m)return{i:i,m:m}}return null}
  // ---- riferimenti
  var f;
  if(f=find(/Sales Order Reference\s+(\d{6,})/i))o.rif.ordine=f.m[1];
  if(!o.rif.ordine&&(f=find(/Nr ordine BHC/i))){var nx=all[f.i+1]&&all[f.i+1].t.match(/\b(6\d{8})\b/);if(nx)o.rif.ordine=nx[1]}
  if(!o.rif.ordine&&(f=find(/\b(66\d{7})\b/)))o.rif.ordine=f.m[1];
  if(f=find(/Delivery Reference\s+(\d{6,})/i))o.rif.delivery=f.m[1];
  if(!o.rif.delivery&&(f=find(/PO-number:?\s+(\d{6,})/i)))o.rif.delivery=f.m[1];
  if(f=find(/Spedizione nr/i)){var rr=all.slice(f.i+1,f.i+4).map(function(r){return r.t}).join(" ");var nx2=rr.match(/\b(1\d{7})(?:,\s*(\d{3,8}))?/);
    if(nx2&&!o.rif.delivery){o.rif.delivery=nx2[1];if(nx2[2]){var tail=rr.match(/BHC-IT\s+\S+\s+(\d{1,4})\b/);var second=nx2[2].length===8?nx2[2]:nx2[2]+(tail?tail[1]:"");if(second.length===8)o.rif.delivery+=", "+second}}
    var ds=rr.match(/\d{2}-\d{2}-\d{4}/g);if(ds&&ds.length>1&&!o.rif.spedizione)o.rif.spedizione=dt(ds[1])}
  if(f=find(/Shipper Reference\s+(\S+)/i))o.rif.ddt=f.m[1];
  if(!o.rif.ddt&&(f=find(/\b(O2\d{7})\b/)))o.rif.ddt=f.m[1];
  if(f=find(/Customer Reference\s+(.+)$/i))o.rif.cliente=f.m[1].trim();
  if(!o.rif.cliente&&(f=find(/Nr ordine cliente/i))){var nx3=/(\d{2}\/\d{4,})/.exec(all.slice(f.i+1,f.i+4).map(function(r){return r.t}).join(" "));if(nx3)o.rif.cliente=nx3[1]}
  if(f=find(/Expected delivery date\s+(\S+)|Exp\.deliv\.:\s*(\S+)/i))o.rif.consegna=dt(f.m[1]||f.m[2]);
  if(f=find(/Shipment Date\s+(\S+)|Ship date\s*:\s*(\S+)/i))o.rif.spedizione=dt(f.m[1]||f.m[2]);
  if(!o.rif.spedizione&&(f=find(/^Date:?\s+(\S+)|\bDate:\s+(\d\S+)/i)))o.rif.spedizione=dt(f.m[1]||f.m[2]);
  if(f=find(/^Shipper:?\s*$/i)){var nx4=all[f.i+1];if(nx4){var c=nx4.t.split(/\s{2,}/)[0];if(c&&!/Johnson|Bosch/i.test(c))o.rif.corriere=c}}
  if(!o.rif.corriere&&/Logisteed/i.test(T))o.rif.corriere="Logisteed";
  // ---- indirizzi: blocco sotto "Delivery Address" / "Delivery to" / "MERCE SPEDITA A" / "RAGIONE SOCIALE"
  function blocco(re,stop){var f=find(re);if(!f)return[];var base=all[f.i],out=[],x0=null;
    base.items.forEach(function(it){if(re.test(it.s)&&x0===null)x0=it.x});
    for(var i=f.i+1;i<all.length&&out.length<5;i++){var r=all[i];if(stop.test(r.t))break;
      var parts=r.items.filter(function(it){return x0===null||Math.abs(it.x-x0)<60||(it.x>=x0-5&&it.x<x0+200)}).map(function(it){return it.s}).join(" ").trim();
      if(x0!==null){var near=r.items.filter(function(it){return it.x>=x0-8&&it.x<x0+230});parts=near.map(function(it){return it.s}).join(" ").trim()}
      if(parts&&!/^[.\s]*$/.test(parts))out.push(parts.replace(/\s+/g," "))}
    return out}
  var STOP=/Shipment Date|Reference|PO-number|Termini|Deliv\.Term|Shipper:|Line Article|Linea|Article information|^\s*$/i;
  var dl=blocco(/Delivery Address|Delivery to:?|MERCE SPEDITA A/i,STOP);
  if(o.tipo.indexOf("Fattura")===0){var rs=blocco(/RAGIONE SOCIALE/i,STOP);
    if(rs.length){o.cli.nome=rs[0];var piva=rs.join(" ").match(/IVA:?\s*([A-Z]{2}\d{11}|\d{11})/i);if(piva)o.cli.piva=piva[1];o.cli.indirizzo=rs[1]||"";o.cli.citta=(rs[2]||"").replace(/^(\d{5})\s+/,"$1 ")}
    var dz=all.findIndex(function(r){return /^\s*Linea\s+Codice/i.test(r.t)});if(dz>=0){var rf=[];for(var q=dz+1;q<all.length&&q<dz+6;q++){var tq=all[q].t.trim();if(/^\d+\s+\S/.test(tq))break;if(/^(unitario|Prezzo netto)$/i.test(tq))continue;rf.push(tq)}if(rf.length)o.dest.rif=rf.join(" ")}}
  if(dl.length){dl=dl.filter(function(x){return !/^Italy$|^IT$|^ITALY$/i.test(x)});o.dest.nome=dl[0];
    var capI=dl.findIndex(function(x){return /\b\d{5}\b/.test(x)});
    if(capI>0){o.dest.indirizzo=dl.slice(1,capI).filter(function(x){return x!=="."}).join(", ");o.dest.citta=dl[capI].replace(/\s+/g," ")}
    else{o.dest.indirizzo=dl[1]||"";var c5=dl.slice(2).join(" ");o.dest.citta=c5}
    // fattura: "50145" e "FIRENZE" su righe diverse
    if(o.tipo.indexOf("Fattura")===0&&/^\d{5}$/.test(o.dest.citta||"")){var k=dl.indexOf(o.dest.citta);if(dl[k+1])o.dest.citta+=" "+dl[k+1]}}
  // ---- articoli
  var cur=null,inSer=false;
  all.forEach(function(r){var t=r.t;
    if(/SHIPPING UNIT|Shipping unit information|Totale Merci|Sconto Applicato|Paese d.origine/i.test(t)){inSer=false}
    var m=/^\s*(\d{1,3})\s+([A-Z][A-Z0-9.\/-]*(?:\s[0-9][0-9A-Z.\/-]*)?)\s{1,}(.+?)\s+(\d{1,4})(?:\s+[\d.,]+.*)?$/.exec(t);
    var m2=/^\s*([A-Z][A-Z0-9.\/-]{3,})\s{2,}(.+?)\s+(\d{1,4})\s*$/.exec(t);
    var hit=null;
    if(m&&isMod(m[2]))hit={mod:m[2].replace(/\s+/g," "),desc:m[3].replace(/\s+\d{6,}.*$/,"").trim(),q:+m[4]};
    else if(m2&&isMod(m2[1])&&!/^Item|^Article/i.test(t))hit={mod:m2[1],desc:m2[2].trim(),q:+m2[3]};
    else{var m3=/^\s*(\d{1,3})\s+(\S+)\s+(.+?)\s+(\d{1,4})\s*$/.exec(t);if(m3&&isMod(m3[2]))hit={mod:m3[2],desc:m3[3].replace(/\s*\d{9,}\s*$/,"").trim(),q:+m3[4]}}
    // shipping confirmation vecchia: "1  RAS-2WHVRP1  ODU Yutaki ... 1660069379  18"
    if(!hit){var m4=/^\s*(\d{1,3})\s+([A-Z][A-Z0-9.\/-]{3,})\s+(.+?)\s*(\d{1,4})\s*$/.exec(t);if(m4&&isMod(m4[2]))hit={mod:m4[2],desc:m4[3].replace(/\s*\d{6,}.*$/,"").trim(),q:+m4[4]}}
    if(hit){hit.desc=hit.desc.replace(/(66\d{7})\s*$/,"").trim()}
    if(hit){if(o.righe.some(function(x){return x.mod===hit.mod&&x.q===hit.q&&!x.sn.length&&cur===x}))return;
      cur={mod:hit.mod,desc:hit.desc,q:hit.q,sn:[]};var same=o.righe.find(function(x){return x.mod===cur.mod&&x.desc===cur.desc&&x._p!==r.p});
      if(same&&o.tipo.indexOf("Delivery")===0){same.q+=cur.q;cur=same}else{cur._p=r.p;o.righe.push(cur)}
      inSer=false;var sx=/Serial\s*(?:#|No\.?|numbers?):?\s*(\S+)/i.exec(t);if(sx){inSer=true;sn(sx[1]).forEach(function(s){cur.sn.push(s)})}return}
    if(!cur)return;
    var s1=/Serial\s*(?:#|No\.?|numbers?)?\s*:?\s*([0-9A-Z]{5,})?/i.exec(t);
    if(s1&&/Serial/i.test(t)){inSer=true;if(s1[1])sn(s1[1]).forEach(function(s){if(cur.sn.indexOf(s)<0)cur.sn.push(s)});
      t.replace(s1[0],"").split(/\s+/).forEach(function(w){sn(w).forEach(function(s){if(cur.sn.indexOf(s)<0&&!/^\d{9,10}$/.test(s))cur.sn.push(s)})});return}
    if(inSer){var w=t.trim().split(/\s+/);if(w.length<=2&&w.every(function(x){return sn(x).length||/^\d{4}-?$/.test(x)||/^--$/.test(x)})){w.forEach(function(x){sn(x).forEach(function(s){if(cur.sn.indexOf(s)<0)cur.sn.push(s)})});return}
      if(/^\s*--\s*--\s*$/.test(t)||/^\s*\d{3,4}-/.test(t))return;inSer=false}});
  o.righe.forEach(function(x){delete x._p});
  return o}
async function leggi(file){var buf=new Uint8Array(await file.arrayBuffer());var pages=await righe(buf);var o=parse(pages);o.file=file.name;o.testo=pages.map(function(p){return p.map(function(r){return r.t}).join("\n")}).join("\n---\n");return o}
// unisce più documenti della stessa spedizione (es. shipping confirmation + delivery note)
function unisci(list){var o={tipo:list.map(function(x){return x.tipo}).join(" + "),cli:{},dest:{},rif:{},righe:[]};
  list.forEach(function(d){["cli","dest","rif"].forEach(function(k){for(var q in d[k])if(d[k][q]&&!o[k][q])o[k][q]=d[k][q]});
    d.righe.forEach(function(r){var e=o.righe.find(function(x){return x.mod===r.mod});if(!e){o.righe.push({mod:r.mod,desc:r.desc,q:r.q,sn:r.sn.slice()})}else{r.sn.forEach(function(s){if(e.sn.indexOf(s)<0)e.sn.push(s)});if(!e.sn.length&&r.q>e.q)e.q=r.q}})});
  return o}
window.DOCSPEDI={leggi:leggi,unisci:unisci,parse:parse,righe:righe};
})();
