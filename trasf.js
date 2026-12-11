// TRASF: passaggio della pratica (dati cliente + check list) da un telefono all'altro senza server.
// I dati viaggiano solo dentro il link inviato per email (dopo il simbolo #, che il browser non invia mai al sito):
// su GitHub non arriva nulla.
(function(){
var CL={"011":{code:"MOD 01.1",t:"Check list pre-avviamento Yutaki airH2O",page:"cl-01-1-yutaki.html",verb:"mod-01-2-yutaki.html",vt:"MOD 01.2 - Primo avviamento Yutaki",vcode:"MOD 01.2",pre:"mod-01-1-1-previsita-yutaki.html",pcode:"MOD 01.1.1",pt:"MOD 01.1.1 - Pre-visita in cantiere"},
 "021":{code:"MOD 02.1",t:"Check list pre-avviamento Utopia / Mini Set Free",page:"cl-02-1-utopia.html",verb:"mod-02-ut.html?modulo=ut",vt:"MOD 02.2 / 02.3 - Avviamento Utopia / Mini Set Free",vcode:"MOD 02.2 / 02.3",pre:"mod-02-1-1-preavviamento-utopia.html",pcode:"MOD 02.1.1",pt:"MOD 02.1.1 - Visita di pre-avviamento"},
 "031":{code:"MOD 03.1",t:"Check list pre-avviamento VRF Set Free",page:"cl-03-1-set-free.html",verb:"mod-03-3-avviamento-set-free.html",vt:"MOD 03.3 - Verbale avviamento Set Free",vcode:"MOD 03.3",pre:"mod-03-2-verifica-set-free.html",pcode:"MOD 03.2",pt:"MOD 03.2 - Pre-avviamento e richiesta di collaudo"},
 "041":{code:"MOD 04.1",t:"Verbale avviamento CSNET",page:"mod-04-1-avviamento-csnet.html",verb:"mod-04-1-avviamento-csnet.html",vt:"MOD 04.1 - Avviamento CSNET",verbale:1},
 "043":{code:"MOD 04.3",t:"Verbale avviamento gateway BMS",page:"mod-04-3-gateway-bms.html",verb:"mod-04-3-gateway-bms.html",vt:"MOD 04.3 - Avviamento gateway BMS",verbale:1},
 "051":{code:"MOD 05.1",t:"Check list pre-avviamento chiller Samurai",page:"cl-05-1-samurai.html",verb:"mod-05-2-avviamento-samurai.html",vt:"MOD 05.2 - Avviamento chiller Samurai",vcode:"MOD 05.2",pre:"mod-05-1-1-preavviamento-samurai.html",pcode:"MOD 05.1.1",pt:"MOD 05.1.1 - Visita di pre-avviamento"}};
function fkey(k){return "form_"+CL[k].code.replace(/\W/g,"")+"_v1"}
function b64u(u8){var s="";for(var i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function unb64u(t){t=t.replace(/-/g,"+").replace(/_/g,"/");var b=atob(t),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
async function pipe(u8,T){var s=new Blob([u8]).stream().pipeThrough(T);return new Uint8Array(await new Response(s).arrayBuffer())}
async function pack(o){var u=new TextEncoder().encode(JSON.stringify(o));if(window.CompressionStream){try{return "z"+b64u(await pipe(u,new CompressionStream("deflate-raw")))}catch(e){}}return "j"+b64u(u)}
async function unpack(t){var u=unb64u(t.slice(1));if(t[0]==="z")u=await pipe(u,new DecompressionStream("deflate-raw"));return JSON.parse(new TextDecoder().decode(u))}
function base(){return location.href.split("#")[0].split("?")[0].replace(/[^\/]*$/,"")}
// tutte le check list caricate per la pratica (stesso cantiere con più prodotti): viaggiano insieme verso lo stesso tecnico
function forms(){var o={};Object.keys(CL).forEach(function(k){if(CL[k].verbale)return;var d=null;try{d=JSON.parse(localStorage.getItem(fkey(k))||"null")}catch(e){}if(d&&d.S&&Object.keys(d.S).some(function(n){return d.S[n]!==""&&d.S[n]!=="Off"}))o[k]=d.S});return o}
async function linkFor(k){var p=PR.get(),ss=forms();if(k&&!ss[k]){var d=null;try{d=JSON.parse(localStorage.getItem(fkey(k))||"null")}catch(e){}if(d&&d.S)ss[k]=d.S}
  var o={v:2,k:k,p:p,s:ss[k]||{},ss:ss,t:new Date().toISOString()};return base()+"index.html#d="+(await pack(o))}
// link web per la ditta installatrice: apre la check list nel browser (PC o telefono), già intestata, da compilare e firmare a video
async function instLink(k,S,r){var c=CL[k],p=PR.get(),q={};["cliente","indirizzo","citta","tel_cli","installatore","email_inst","focus66","mod_ue","ser_ue","sat"].forEach(function(f){if(p[f])q[f]=p[f]});
  var o={v:2,k:k,p:q,s:S||{},r:r||"",t:new Date().toISOString()};return base()+c.page+"#i="+(await pack(o))}
function instMode(k){try{var m=JSON.parse(localStorage.getItem("inst_mode")||"null");return m&&(!k||m.k===k)?m:null}catch(e){return null}}
async function sendTech(k,pdfBytes){var im=instMode(k);if(im)return sendSAT(k,pdfBytes,im);var c=CL[k],p=PR.get(),url=await linkFor(k),ks=Object.keys(forms());if(ks.indexOf(k)<0)ks.unshift(k);
  var nx=function(x){var st=preState(x);return (st==="si"||st==="forced"?" → "+CL[x].pt+" (visita di pre-avviamento)":"")+(CL[x].vt?" → "+CL[x].vt:"")};var lst=ks.map(function(x){return "- "+CL[x].code+" "+CL[x].t+nx(x)}).join("\n")+(p.csnet?"\n- MOD 04.1 Avviamento CSNET (controllo centralizzato)":"");
  var txt="Pratica "+(p.cliente||"")+(p.citta?" - "+p.citta:"")+"\n"+(ks.length>1||p.csnet?"Check list e verbali da compilare:\n"+lst:c.code+" "+c.t+nx(k))+"\n\nPer caricare i dati nell'app Moduli Service"+(ks.length>1?" (i verbali saranno già precompilati)":c.vt?" (il "+c.vt+" sarà già precompilato)":"")+":\n1) tieni premuto il link qui sotto e scegli Copia;\n2) apri l'app Moduli Service dalla schermata Home;\n3) tocca Incolla pratica ricevuta.\n(In alternativa salva il PDF allegato e nell'app tocca Carica check list compilata.)\n\n"+url+"\n\nI dati viaggiano solo in questa email: non vengono salvati su internet.";
  var sub="Pratica "+(p.cliente||"")+" - "+(ks.length>1?ks.map(function(x){return CL[x].code}).join(", ")+" compilate":c.code+" compilata");
  try{if(pdfBytes&&navigator.canShare){var f=new File([pdfBytes],(c.code+"_"+(p.cliente||"pratica")).replace(/[^\w-]+/g,"_")+".pdf",{type:"application/pdf"});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:sub,text:txt});return}}
    if(navigator.share){await navigator.share({title:sub,text:txt});return}}catch(e){if(e.name==="AbortError")return}
  location.href="mailto:?subject="+encodeURIComponent(sub)+"&body="+encodeURIComponent(txt)}
// la ditta installatrice rimanda al SAT la check list compilata online: PDF firmato + link con i dati per l'app
async function sendSAT(k,pdfBytes,im){var c=CL[k],p=PR.get(),d=null;try{d=JSON.parse(localStorage.getItem(fkey(k))||"null")}catch(e){}
  var o={v:2,k:k,p:p,s:(d&&d.S)||{},ss:{},t:new Date().toISOString()};o.ss[k]=o.s;var url=base()+"index.html#d="+(await pack(o)),to=im.r||"";
  var sub=c.code+" "+c.t+" compilata"+(p.cliente?" - "+p.cliente:"")+(p.installatore?" ("+p.installatore+")":"");
  var txt="Buongiorno,\nin allegato la "+c.t+" ("+c.code+") compilata e firmata dalla ditta installatrice"+(p.installatore?" "+p.installatore:"")+(p.cliente?" per l'impianto "+p.cliente+(p.citta?" - "+p.citta:""):"")+".\n\nPer il SAT - caricare i dati nell'app Moduli Service: copiare il link qui sotto e toccare Incolla pratica ricevuta, oppure salvare il PDF allegato e toccare Carica check list compilata.\n\n"+url+"\n\nGrazie";
  var name=(c.code+"_"+(p.cliente||"check_list")).replace(/[^\w-]+/g,"_")+".pdf",f=pdfBytes?new File([pdfBytes],name,{type:"application/pdf"}):null;
  try{if(f&&navigator.canShare&&navigator.canShare({files:[f]})&&/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)){if(to)try{await navigator.clipboard.writeText(to)}catch(e){}
    await navigator.share({files:[f],title:sub,text:(to?"Inviare a: "+to+"\n\n":"")+txt});return}}catch(e){if(e.name==="AbortError")return}
  if(f){var a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000)}
  setTimeout(function(){location.href="mailto:"+encodeURIComponent(to)+"?subject="+encodeURIComponent(sub)+"&body="+encodeURIComponent(txt+(f?"\n\n(allegare il PDF appena scaricato: "+name+")":""))},f?800:0)}
// percorso: check list -> (visita di pre-avviamento, se scelta) -> avviamento -> Focus e chiusura pratica
function preForced(k,p){return k==="011"&&(/R290/i.test(p.refrigerante||"")||/AIRH2O ?800/i.test(p.mod_ue||""))}
function preState(k){var c=CL[k],p=window.PR?PR.get():{};if(!c||!c.pre)return "none";if(preForced(k,p))return "forced";return p._pre==="si"?"si":p._pre==="no"?"no":"ask"}
function choose(k,si,go){var p=PR.get();p._pre=si?"si":"no";PR.set(p);if(go!==false)location.href=si?CL[k].pre:CL[k].verb}
function vcode(c){return c.vcode||c.vt.split(" - ")[0]}
function btns(k){var c=CL[k];if(!c)return "";var st=preState(k),a=function(h,t,pri){return '<a class="btn'+(pri?' pri':'')+'" style="text-decoration:none" href="'+h+'">'+t+'</a>'},
  b=function(si,t,pri){return '<button type="button" class="btn'+(pri?' pri':'')+'" onclick="TRASF.choose(\''+k+'\','+si+')">'+t+'</button>'};
  if(st==="ask")return '<div style="flex-basis:100%;font-weight:700">Come vuoi proseguire?</div>'+b(true,"🔍 Visita di pre-avviamento ("+c.pcode+")",true)+b(false,"▶ Passa al modulo di avviamento ("+vcode(c)+")",true);
  if(st==="forced")return a(c.pre,"Apri "+c.pt+" (obbligatoria con R290)",true)+a(c.verb,"Dopo: "+vcode(c)+" avviamento",false);
  if(st==="si")return a(c.pre,"Apri "+c.pt,true)+a(c.verb,"Dopo: "+vcode(c)+" avviamento",false)+b(false,"Salta la pre-visita",false);
  return (c.verb?a(c.verb,"Apri "+vcode(c)+" precompilato",true):"")+(st==="no"?b(true,"Fai prima la visita di pre-avviamento ("+c.pcode+")",false):"")}
window.TRASF={CL:CL,btns:btns,choose:choose,preState:preState,forms:forms,fkey:fkey,pack:pack,unpack:unpack,linkFor:linkFor,sendTech:sendTech,instLink:instLink,instMode:instMode,sendSAT:sendSAT};
})();
