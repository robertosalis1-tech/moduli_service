// PRATICHE: stato delle pratiche del SAT (aperte, in sospeso, chiuse) letto dall'archivio del dispositivo
// e dalla pratica corrente. Nessun dato esce dal dispositivo.
(function(){
var LIM=5;
var MOD=[
 {k:"mod061_intervento_bozza_v1",code:"MOD 06.1",t:"Intervento",url:"mod-06-1-intervento.html",tipo:"int"},
 {k:"yutaki_airh2o_bozza_v1",code:"MOD 01.2",t:"Avviamento Yutaki",url:"mod-01-2-yutaki.html",tipo:"avv"},
 {k:"ut_ms_avviamento_bozza_v1",code:"MOD 02.2",t:"Avviamento Utopia",url:"mod-02-ut.html?modulo=ut",tipo:"avv"},
 {k:"ut_ms_avviamento_bozza_v1_ms",code:"MOD 02.3",t:"Avviamento Mini Set Free",url:"mod-02-ut.html?modulo=ms",tipo:"avv"},
 {k:"form_MOD033_v1",code:"MOD 03.3",t:"Avviamento VRF Set Free",url:"mod-03-3-avviamento-set-free.html",tipo:"avv"},
 {k:"form_MOD041_v1",code:"MOD 04.1",t:"Avviamento controlli",url:"mod-04-1-avviamento-csnet.html",tipo:"avv"},
 {k:"form_MOD043_v1",code:"MOD 04.3",t:"Avviamento gateway BMS",url:"mod-04-3-gateway-bms.html",tipo:"avv"},
 {k:"form_MOD052_v1",code:"MOD 05.2",t:"Avviamento chiller Samurai",url:"mod-05-2-avviamento-samurai.html",tipo:"avv"}];
function J(s){try{return JSON.parse(s||"null")}catch(e){return null}}
function dt(v){if(!v)return null;var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(v);if(m)return new Date(+m[1],m[2]-1,+m[3]);m=/^(\d\d)\/(\d\d)\/(\d{4})/.exec(v);if(m)return new Date(+m[3],m[2]-1,+m[1]);var d=new Date(v);return isNaN(d)?null:d}
function day0(d){d=new Date(d);d.setHours(0,0,0,0);return d}
function gg(a,b){return Math.max(0,Math.round((day0(b)-day0(a))/864e5))}
function has(o){return o&&o.S&&Object.keys(o.S).some(function(k){var v=o.S[k];return v!==""&&v!=null&&v!=="Off"&&!/^_/.test(k)})}
// una voce = un modulo compilato dentro una pratica
function voci(id,ls,t,cur){var p=J(ls.bhc_pratica_corrente_v1)||{},pdf=p._pdf||{},out=[],cli=p.cliente||"",cit=p.citta||"";
  MOD.forEach(function(m){var o=J(ls[m.k]);if(!has(o))return;var S=o.S,sig=o.sig||{},firm=Object.keys(sig).some(function(k){return sig[k]});
    var r={id:id,cur:!!cur,code:m.code,t:m.t,url:m.url,cliente:S.cliente||cli||"Pratica senza cliente",citta:S.cli_citta||cit,mod:S.mod_ue||p.mod_ue||"",ser:S.ser_ue||p.ser_ue||"",tipo:m.tipo,stato:"aperta",nota:"",ric:""};
    var d0=dt(S.data_chiamata)||dt(S.data_intervento)||dt(S.data_avv)||dt(p.data_avv)||dt(t)||new Date();r.inizio=d0;
    if(m.tipo==="int"){r.tipo=S.garanzia_1==="Yes"?"fg":S.garanzia_0==="Yes"?"gar":/FUORI|SCADUT/i.test(S.gar_esito||"")?"fg":"gar";
      var es=S.esito||"";r.ric=[0,1,2,3,4,5,6,7].map(function(i){return S["ric"+i+"_1"]}).filter(Boolean).slice(0,2).join(", ");
      if(/^(Risolto|Nessuna anomalia)/.test(es)){r.stato="chiusa";r.fine=dt(pdf[m.code])||dt(S.data_intervento)||dt(t)}
      else if(/attesa ricambi/i.test(es)){r.stato="sospeso";r.nota="in attesa ricambi"+(r.ric?" ("+r.ric+")":"");r.attesaRicambi=1}
      else if(/Parzialmente|Non risolto/i.test(es)){r.stato="sospeso";r.nota=es.toLowerCase()}
      else r.nota=S.data_intervento?"esito da indicare":"intervento da fare"}
    else{if(pdf[m.code]||firm){r.stato="chiusa";r.fine=dt(pdf[m.code])||dt(S.data_avv)||dt(t)}else r.nota="verbale da completare"}
    r.giorni=gg(r.inizio,r.stato==="chiusa"&&r.fine?r.fine:new Date());out.push(r)});
  return out}
async function archList(){return new Promise(function(ok){try{var q=indexedDB.open("moduli_archivio",1);q.onupgradeneeded=function(){q.result.createObjectStore("pratiche",{keyPath:"id"})};
  q.onsuccess=function(){try{var g=q.result.transaction("pratiche").objectStore("pratiche").getAll();g.onsuccess=function(){ok(g.result||[])};g.onerror=function(){ok([])}}catch(e){ok([])}};q.onerror=function(){ok([])}}catch(e){ok([])}})}
async function tutte(){var L=await archList(),ls={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);ls[k]=localStorage.getItem(k)}
  var cur=J(ls.bhc_pratica_corrente_v1)||{},R=[];
  L.forEach(function(a){if(cur._arch&&a.id===cur._arch)return;R=R.concat(voci(a.id,a.ls||{},a.t))});
  R=R.concat(voci(cur._arch||"cur",ls,cur._agg||new Date().toISOString(),true));return R}
function apriUrl(r){return r.cur?r.url:"index.html#apri="+encodeURIComponent(r.id)+"&vai="+encodeURIComponent(r.url)}
window.PRATICHE={LIM:LIM,tutte:tutte,apriUrl:apriUrl,gg:gg};
})();
