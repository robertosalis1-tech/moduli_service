/* ocr.js - lettura del TESTO delle targhette Hitachi (modello e matricola) da foto o fotocamera.
   Motore tesseract.js incluso nell'app (lib/ocr/, caricato solo al primo uso e poi disponibile anche offline).
   Cerca il modello (RAS-…, RPI-…, RCI-… ecc.) e la matricola Bosch 80202 + lettera del mese + 8 cifre.
   Tutto avviene sul dispositivo: la foto non viene inviata a nessuno. */
(function(){
"use strict";
var W=null;
function load(){if(window.Tesseract)return Promise.resolve();return new Promise(function(ok,ko){var s=document.createElement("script");s.src="lib/ocr/tesseract.min.js";s.onload=ok;s.onerror=function(){ko(new Error("lettore del testo non disponibile"))};document.head.appendChild(s)})}
function worker(){if(W)return W;W=load().then(function(){var base=new URL("lib/ocr/",location.href).href;
  return Tesseract.createWorker("eng",1,{workerPath:base+"worker.min.js",corePath:base,langPath:base.replace(/\/$/,""),gzip:true,workerBlobURL:false,cacheMethod:"none"})});
  W.catch(function(){W=null});return W}
var PFX="RASM|RAS|RPI|RCIM|RCI|RCD|RPK|RPC|RPFI|RPF|RAK|RAD|RAI|RAM|RAC|RWM|RWD|RWH|HWM|HWD|RCUP|RCME|RHUE|RHMA|RCMA|YUT";
/* correzioni tipiche dell'OCR: lettere lette al posto di cifre e viceversa */
var D={"O":"0","Q":"0","D":"0","U":"0","I":"1","L":"1","|":"1","!":"1","J":"1","T":"7","Z":"2","S":"5","B":"8","G":"6","A":"4"};
var LET={"0":"D","8":"B","6":"G","1":"L","4":"A","2":"Z"};
function dig(c){return /\d/.test(c)?c:(D[c]||"")}
function serials(t){var out=[],s=t.toUpperCase().replace(/[\s\-_.:]/g,""),rx=/[8B][0OQD][2Z][0OQD][2Z]/g,m;
  while((m=rx.exec(s))){var r=s.slice(m.index+5,m.index+16),L=r[0];if(!L)continue;if(!/[A-HK-N]/.test(L))L=LET[L]||"";if(!/[A-HK-N]/.test(L))continue;
    var d="";for(var i=1;i<r.length&&d.length<8;i++){var x=dig(r[i]);if(!x)break;d+=x}
    if(d.length===8)out.push("80202"+L+d)}
  return out.filter(function(x,i){return out.indexOf(x)===i})}
/* matricola breve (Yutaki e unità senza 80202): il valore scritto dopo "Serial No." / "N° de série" / "Matricola" / "MFG No." */
function shorts(t){var out=[],T=t.toUpperCase().replace(/[“”"']/g,""),rx=/(?:SERIAL\s*N[O0°º]?|SER\.?\s*N[O0°º]|N[°º.]?\s*(?:DE\s*)?S[EÉ]RIE|MATRICOLA|MFG\.?\s*N[O0°º]?|S\/N)\s*[.:#]?\s*([0-9A-Z]{5,12})/g,m;
  while((m=rx.exec(T))){var v=m[1],q=v.length>8&&/(\d[A-Z]{2}\d{5})$/.exec(v);if(q)v=q[1];if(/^80202/.test(v)||!/\d/.test(v)||/^(RAS|RWM|RWD|RWH|RASM)/.test(v))continue;if(out.indexOf(v)<0)out.push(v)}return out}
function models(t,known){var out=[],T=t.toUpperCase().replace(/[“”"']/g,""),rx=new RegExp("("+PFX+")\\s*[-–—~]?\\s*([0-9OIL]{1,2}(?:\\s*[.,]\\s*[0-9O]{1,2})?)\\s*([A-Z0-9]{2,9})(?:\\s*[-–]\\s*(\\d{3}\\s*S(?:\\s*[-–]\\s*K)?))?","g"),m;
  while((m=rx.exec(T))){var hp=m[2].replace(/\s/g,"").replace(/,/g,".").replace(/O/g,"0").replace(/[IL]/g,"1"),suf=m[3].replace(/0(?=[A-Z])/g,"O");
    suf=sufFix(m[1],suf);var cand=m[1]+"-"+hp+suf+(m[4]&&/^(RWD|HWD)$/.test(m[1])?"-"+m[4].replace(/\s/g,"").replace(/–/g,"-"):"");out.push(snap(cand,known)||cand)}
  return out.filter(function(x,i){return out.indexOf(x)===i})}
/* sigle di serie Hitachi più comuni: la sigla letta si corregge sulla più vicina (es. FSXNSZE -> FSXNS2E) */
var SUF={RAS:["FSXNS2E","FSXNP2E","FSXNSE","FSXNPE","FSXNME","FSXNHE","FSXNQ","FSVNY","FSDNQ","HVNP","HVNC","HNPE","HNCE","HVRNS3E","HRNS3E","WHVRP2E","WHVRP1","WHVRP","WHVNPE","WHNPE","HVRP2E","HRP2E","HVRNME","HRNME","FSNSE","FSN2E","FSNME","FSN3E","FSXN2E"],
  RPI:["FSN3E","FSN4E","FSN6E","FSN3PE","FSN2E","FSRE","FSN6EX","HP"],RCI:["FSN4","FSN3","FSKDNQ"],RCIM:["FSN4","FSN3"],RPK:["FSN3M","FSN2M","FSNH3M","FSRM"],RPC:["FSN3E","FSN2E"],RPF:["FSN2E"],RPFI:["FSN2E"],RCD:["FSN3","FSN2"],RAK:["RPE","RXE","RHAE","QPE"],RWM:["R1E","NRE","N1E","NE","FE"],RWD:["RW1E","NW1E","NWSE","RWSE"],RWH:["VNFE","VNFWE","NFE","NFWE"],RASM:["VRE","VR1E","R1E","RW1E","VRW1E","VNE","NE"],HWM:["WE"],HWD:["WE"],RAD:["RPE","QPE"]};
function sufFix(px,suf){var L=SUF[px];if(!L)return suf;var best=suf,bd=3;L.forEach(function(k){var d=lev(suf,k);if(d<bd||(d===bd&&k.length>best.length&&d<3)){bd=d;best=k}});return bd<=2?best:suf}
function lev(a,b){var d=[],i,j;for(i=0;i<=a.length;i++)d[i]=[i];for(j=1;j<=b.length;j++)d[0][j]=j;for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
function snap(c,known){if(!known||!known.length)return "";var n=c.replace(/[^A-Z0-9.]/g,""),best="",bd=9;
  known.forEach(function(k){var kn=String(k).toUpperCase().replace(/[^A-Z0-9.]/g,"");if(kn.slice(0,3)!==n.slice(0,3))return;var d=lev(n,kn);if(d<bd){bd=d;best=k}});
  return bd<=2?best:""}
function known(){var L=[];try{if(window.REGML)L=L.concat(window.REGML)}catch(e){}try{if(typeof UIM!=="undefined")L=L.concat(UIM)}catch(e){}
  document.querySelectorAll("select[data-n$='_mod'] option, datalist option").forEach(function(o){var v=o.value||o.textContent;if(/^(R|Y)[A-Z]{2}/.test(v))L.push(v)});
  return L.filter(function(x,i){return x&&L.indexOf(x)===i})}
/* immagine -> canvas in scala di grigi, ingrandita, ruotata */
function canvasOf(src,rot,crop){var w=src.videoWidth||src.naturalWidth||src.width,h=src.videoHeight||src.naturalHeight||src.height;crop=crop||[0,0,1,1];
  var sx=crop[0]*w,sy=crop[1]*h,sw=(crop[2]-crop[0])*w,sh=(crop[3]-crop[1])*h,k=Math.min(2.2,2200/Math.max(sw,sh)),cw=Math.round(sw*k),ch=Math.round(sh*k);
  var c=document.createElement("canvas"),q=rot%180?[ch,cw]:[cw,ch];c.width=q[0];c.height=q[1];var x=c.getContext("2d",{willReadFrequently:true});
  x.translate(c.width/2,c.height/2);x.rotate(rot*Math.PI/180);x.imageSmoothingQuality="high";x.drawImage(src,sx,sy,sw,sh,-cw/2,-ch/2,cw,ch);
  var id=x.getImageData(0,0,c.width,c.height),d=id.data,lo=255,hi=0;for(var p=0;p<d.length;p+=4){var l=(d[p]*3+d[p+1]*6+d[p+2])/10;d[p]=d[p+1]=d[p+2]=l;if(l<lo)lo=l;if(l>hi)hi=l}
  if(hi-lo>30){var f=255/(hi-lo);for(p=0;p<d.length;p+=4){var v=(d[p]-lo)*f;d[p]=d[p+1]=d[p+2]=v}}
  x.setTransform(1,0,0,1,0,0);x.putImageData(id,0,0);return c}
/* legge modello e matricola: prova l'immagine diritta e, se non trova nulla, ruotata (foto in verticale) */
async function read(src,opt){opt=opt||{};var w=await worker(),K=known(),best={model:"",serial:"",text:"",models:[],serials:[]};
  var rots=opt.rot!=null?[opt.rot]:[0,90,270];
  for(var i=0;i<rots.length;i++){var c=canvasOf(src,rots[i],opt.crop),r=await w.recognize(c),t=r.data.text||"";
    var S=serials(t);if(!S.length)S=shorts(t);var M=models(t,K),sc=(S.length?2:0)+(M.length?1:0);
    if(sc>((best.serial?2:0)+(best.model?1:0))){best={model:M[0]||"",serial:S[0]||"",text:t,models:M,serials:S,rot:rots[i]}}
    if(best.serial&&best.model)break;if(opt.need==="serial"&&best.serial)break;if(opt.need==="model"&&best.model)break}
  return best}
window.PLATE={canvasOf:canvasOf,read:read,serials:serials,shorts:shorts,models:models,warm:function(){worker().catch(function(){})}};
})();
