/* Matricole per il Service - fase 1
   Estrae matricola, modello, evento e data dalle pratiche salvate sul telefono (pratica corrente + archivio),
   le conserva in un elenco locale (usato anche da "Verifica garanzia") e prepara il file da inviare al Service.
   Nel file NON ci sono dati dell'utente finale. */
(function(){
"use strict";
var MAIL="service-italia@bosch-hcgroup.com",LOC="matr_loc_v1",SENT="matr_inviate_v1",SATK="matr_sat_nome";
var norm=function(x){return String(x||"").toUpperCase().replace(/[^A-Z0-9]/g,"")};
function lsj(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}}
function jp(s){try{return s?JSON.parse(s):null}catch(e){return null}}
function iso(d){d=String(d||"").trim();var m=/^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(d);if(m)return m[1]+"-"+("0"+m[2]).slice(-2)+"-"+("0"+m[3]).slice(-2);
  m=/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/.exec(d);if(m){var y=+m[3];if(y<100)y+=2000;return y+"-"+("0"+m[2]).slice(-2)+"-"+("0"+m[1]).slice(-2)}return ""}
/* ls = istantanea del localStorage (oggetto chiave -> stringa) di una pratica */
function estrai(ls){
  var p=jp(ls.bhc_pratica_corrente_v1)||{},keys=Object.keys(ls),av=false,i061=null;
  keys.forEach(function(k){if(/_bozza_v1$/.test(k)){if(/mod061/.test(k))i061=(jp(ls[k])||{}).S||{};else av=true}});
  var S=i061||{},ser=p.ser_ue||S.ser_ue||"",mod=p.mod_ue||S.mod_ue||"";
  if(norm(ser).length<3)return null;
  var ev=av?"avviamento":(i061?(S.cart_k?"cartolina":"intervento"):"");
  if(!ev)return null;
  /* data = data dell'evento; avv = data di primo avviamento dichiarata (se nota). Solo avv vale per la decorrenza. */
  var avv=iso(p.data_avv)||iso(S.gar_avv)||"",data=ev==="avviamento"?(avv||""):(iso(S.data_intervento)||avv||"");
  return{matr:String(ser).trim(),modello:String(mod).trim(),evento:ev,data:data,avv:avv,focus:String(p.focus66||S.n_avv_focus66||"").trim(),
    sat:String(p.sat||S.sat_nome||"").trim(),origine:av?"modulo":(S.cart_k?"cartolina":"mod061")}}
function correnteLS(){var ls={};Object.keys(localStorage).forEach(function(k){if(/^(bhc_pratica_corrente_v1|form_.+|.+_bozza_v1)$/.test(k))ls[k]=localStorage.getItem(k)});return ls}
function tutte(archivio){ /* archivio = array di pratiche dell'archivio (indexedDB), opzionale */
  var out={},add=function(ls){var r=ls&&estrai(ls);if(r)out[norm(r.matr)+"|"+r.evento]=r};
  add(correnteLS());(archivio||[]).forEach(function(o){add(o.ls)});return Object.keys(out).map(function(k){return out[k]})}
function sentMap(){return lsj(SENT)||{}}
function key(r){return norm(r.matr)+"|"+r.evento+"|"+r.data}
function daInviare(archivio){var s=sentMap();return tutte(archivio).filter(function(r){return !s[key(r)]})}
/* elenco locale per Verifica garanzia (ricerca prima sul telefono) */
function aggiornaLocale(archivio){try{var l={};tutte(archivio).forEach(function(r){var n=norm(r.matr);if(!n||!r.modello)return;var L=l[n]||(l[n]=[]);
  var x=L.find(function(e){return norm(e.mod)===norm(r.modello)});if(!x){x={m:r.matr,mod:r.modello,ev:r.evento,d:r.avv||"",f:r.focus};L.push(x)}else if(r.evento==="avviamento"){x.ev="avviamento";x.d=r.avv||x.d;x.f=r.focus||x.f}});
  localStorage.setItem(LOC,JSON.stringify(l))}catch(e){}}
function nomeSat(righe){var n=(righe.find(function(r){return r.sat})||{}).sat||localStorage.getItem(SATK)||"";
  if(!n){n=(prompt("Nome del centro assistenza (SAT) da indicare nel file:")||"").trim();if(n)try{localStorage.setItem(SATK,n)}catch(e){}}return n}
function it(d){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d||"");return m?m[3]+"/"+m[2]+"/"+m[1]:"-"}
function costruisci(righe,sat){var g=new Date().toISOString().slice(0,10);
  return{tipo:"matricole-sat",ver:1,sat:sat,generato:g,righe:righe.map(function(r){return{matr:r.matr,modello:r.modello,evento:r.evento,data:r.data,avv:r.avv,focus:r.focus,origine:r.origine}})}}
async function invia(archivio,modo){
  var righe=daInviare(archivio);
  if(!righe.length){alert("Non ci sono matricole nuove da inviare.");return}
  var sat=nomeSat(righe);if(!sat)return;
  var j=costruisci(righe,sat),nome="matricole-SAT-"+j.generato.replace(/-/g,"")+".json",
    js=JSON.stringify(j,null,1),
    txtMode=(modo==="txt"),testoMode=(modo==="testo"),
    nome=txtMode?nome+".txt":nome,
    file=new File([js],nome,{type:txtMode?"text/plain":"application/json"}),
    sub="Matricole SAT - "+sat+" - "+it(j.generato),
    txt="In allegato "+righe.length+" matricole da avviamenti e interventi ("+sat+").\nIl file non contiene dati personali dell'utente finale.\n\n"+
      righe.map(function(r){return r.matr+" · "+(r.modello||"-")+" · "+r.evento+" "+it(r.data)}).join("\n");
  if(testoMode){ /* via di scampo se l'allegato viene bloccato: il file va nel testo della mail */
    var blocco="---MATRICOLE-SAT---\n"+js+"\n---FINE---",copiato=false;
    try{await navigator.clipboard.writeText(blocco);copiato=true}catch(e){}
    if(!copiato){var ta=document.createElement("textarea");ta.value=blocco;ta.style.cssText="position:fixed;top:0;left:0;width:1px;height:1px;opacity:0";document.body.appendChild(ta);ta.select();try{copiato=document.execCommand("copy")}catch(e){}ta.remove()}
    var corpo=txt+"\n\n"+(copiato?"(incollare qui sotto il testo copiato dall'app)\n\n":"")+(copiato||blocco.length>1500?"":blocco);
    alert(copiato?"Testo copiato.\nSi apre la mail: incolla il testo nel messaggio e invia.":"Impossibile copiare: il testo è nel corpo della mail.");
    location.href="mailto:"+MAIL+"?subject="+encodeURIComponent(sub)+"&body="+encodeURIComponent(corpo);
    confermaInvio(righe);return}
  var ok=false;
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:sub,text:txt});ok=true}}catch(e){if(e.name==="AbortError")return}
  if(!ok){var a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=nome;document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000);
    setTimeout(function(){location.href="mailto:"+MAIL+"?subject="+encodeURIComponent(sub)+"&body="+encodeURIComponent(txt+"\n\n(allegare il file appena scaricato: "+nome+")")},800)}
  confermaInvio(righe);
}
function confermaInvio(righe){
  if(confirm("Hai inviato la mail con le matricole?\n\nOK = segna queste matricole come inviate\nAnnulla = restano da inviare")){
    var s=sentMap();righe.forEach(function(r){s[key(r)]=new Date().toISOString()});try{localStorage.setItem(SENT,JSON.stringify(s))}catch(e){}}
}
function senzaModello(archivio){return tutte(archivio).filter(function(r){return !r.modello})}
window.MATR={senzaModello:senzaModello,estrai:estrai,tutte:tutte,daInviare:daInviare,aggiornaLocale:aggiornaLocale,invia:invia,costruisci:costruisci,norm:norm,MAIL:MAIL};
})();
