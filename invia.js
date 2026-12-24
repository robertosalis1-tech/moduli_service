/* invia.js - "Invia moduli, guide o link" per email (si apre Outlook / il programma di posta predefinito).
   Si sceglie il destinatario, i documenti dal menu a tendina (anche più di uno), si scrive l'email e il nome di chi invia.
   Nell'email vanno i LINK ai documenti pubblicati sul sito dell'app: nessun allegato e nessun dato del cliente.
   Uso: INVIA.mount(elemento, {chi:["inst","tec"]})  -  SAT: installatore / tecnico  ·  Service BHC: ["sat","cli"]
   Elenco documenti: tabelle GUIDE e MODULI qui sotto (da aggiornare quando si aggiunge un file in guide/ o pdf/). */
(function(){
"use strict";
var BASE=new URL("./",location.href).href;
var GUIDE=[
 ["Condizioni-Generali-di-Garanzia-2026.pdf","Condizioni Generali di Garanzia 2026","inst tec sat cli"],
 ["Condizioni-Generali-di-Vendita.pdf","Condizioni Generali di Vendita","inst tec sat"],
 ["Guida-Installatore-Check-list.pdf","Guida per l'installatore - compilazione della check list","inst tec sat"],
 ["Guida-SAT-App-Moduli-Service.pdf","Guida SAT - App Moduli Service","tec sat"],
 ["Guida-SAT-Moduli-di-avviamento-Hitachi.pdf","Guida SAT - Moduli di avviamento Hitachi","tec sat"],
 ["Guida-SAT-Avviamento-Set-Free-e-Utopia.pdf","Guida SAT - Avviamento Set Free e Utopia","tec sat"],
 ["Guida-SAT-Avviamento-airH2O-800M-R290.pdf","Guida SAT - Avviamento airH2O 800M R290","tec sat"],
 ["Guida-SAT-CSNET-Manager-2-e-CSNET-Lite.pdf","Guida SAT - CSNET Manager 2 e CSNET Lite","tec sat"],
 ["Guida-SAT-Gateway-Modbus-e-KNX.pdf","Guida SAT - Gateway Modbus e KNX","tec sat"],
 ["Guida-SAT-Gestione-avviamenti-Focus.pdf","Guida SAT - Gestione avviamenti su Focus","tec sat"],
 ["Guida-SAT-Interventi-in-garanzia-OT-rapporto-fatturazione.pdf","Guida SAT - Interventi in garanzia, OT, rapporto e fatturazione","tec sat"],
 ["Guida-SAT-Richiesta-di-garanzia-ricambi.pdf","Guida SAT - Richiesta di garanzia ricambi","tec sat"],
 ["Guida-SAT-Service-Tool-v3.5.1-e-H-LINK-Analyzer.pdf","Guida SAT - Service Tool 3.5.1 e H-LINK Analyzer","tec sat"],
 ["Guida-SAT-Rete-IPv4-configurazione-computer.pdf","Guida SAT - Rete IPv4 e configurazione del computer","tec sat"],
 ["Guida-SAT-Telecomando-airHome-ripristino-impostazioni.pdf","Guida SAT - Telecomando airHome, ripristino impostazioni","tec sat"],
 ["Guida-SAT-Troubleshooting-Wi-Fi.pdf","Guida SAT - Troubleshooting Wi-Fi","tec sat"]
];
var MODULI=[
 ["MOD-01-1-Check-list-pre-avviamento-Yutaki-airH2O.pdf","MOD 01.1 - Check list pre-avviamento Yutaki airH2O (PDF)","inst tec sat"],
 ["MOD-02-1-Check-list-pre-avviamento-Utopia-Mini-Set-Free.pdf","MOD 02.1 - Check list pre-avviamento Utopia / Mini Set Free (PDF)","inst tec sat"],
 ["MOD-02-1-Prenotazione-avviamento-Utopia-Mini-Set-Free.pdf","MOD 02.1 - Prenotazione avviamento Utopia / Mini Set Free (PDF)","inst tec sat"],
 ["MOD-03-1-Check-list-pre-avviamento-VRF-Set-Free.pdf","MOD 03.1 - Check list pre-avviamento VRF Set Free (PDF)","inst tec sat"],
 ["MOD-03-1-Prenotazione-avviamento-Set-Free.pdf","MOD 03.1 - Prenotazione avviamento Set Free (PDF)","inst tec sat"],
 ["MOD-05-1-Check-list-pre-avviamento-chiller-Samurai.pdf","MOD 05.1 - Check list pre-avviamento chiller Samurai (PDF)","inst tec sat"],
 ["MOD-04-1-Pre-avviamento-CSNET.pdf","MOD 04.1 - Pre-avviamento CSNET (PDF)","inst tec sat"],
 ["MOD-04-3-Pre-avviamento-gateway-BMS.pdf","MOD 04.3 - Pre-avviamento gateway BMS (PDF)","inst tec sat"],
 ["MOD-09-1-Informativa-privacy-utente-finale.pdf","MOD 09.1 - Informativa privacy per l'utente finale","inst tec sat cli"],
 ["MOD-09-2-Informativa-privacy-installatore.pdf","MOD 09.2 - Informativa privacy per l'installatore","inst tec sat"],
 ["MOD-06-3-Segnalazione-danno-da-trasporto.pdf","MOD 06.3 - Segnalazione danno da trasporto","inst tec sat"],
 ["MOD-06-4-Richiesta-manutenzione-programmata.pdf","MOD 06.4 - Richiesta di manutenzione programmata","tec sat cli"],
 ["MOD-01-1-1-Pre-visita-verifica-impianto-Yutaki-airH2O.pdf","MOD 01.1.1 - Pre-visita e verifica impianto Yutaki airH2O","tec sat"],
 ["MOD-01-2-Modulo-primo-avviamento-Yutaki-airH2O.pdf","MOD 01.2 - Modulo primo avviamento Yutaki airH2O","tec sat"],
 ["MOD-02-1-1-Pre-avviamento-in-cantiere-Utopia-Mini-Set-Free.pdf","MOD 02.1.1 - Pre-avviamento in cantiere Utopia / Mini Set Free","tec sat"],
 ["MOD-02-2-Verbale-avviamento-Utopia.pdf","MOD 02.2 - Verbale avviamento Utopia","tec sat"],
 ["MOD-02-3-Verbale-avviamento-Mini-Set-Free-FSVNM.pdf","MOD 02.3 - Verbale avviamento Mini Set Free FSVNM","tec sat"],
 ["MOD-03-2-Verifica-impianto-Set-Free.pdf","MOD 03.2 - Verifica impianto Set Free","tec sat"],
 ["MOD-03-2-Pre-avviamento-e-richiesta-di-collaudo-Set-Free.pdf","MOD 03.2 - Pre-avviamento e richiesta di collaudo Set Free","tec sat"],
 ["MOD-03-3-Verbale-avviamento-Set-Free.pdf","MOD 03.3 - Verbale avviamento Set Free","tec sat"],
 ["MOD-04-1-Verbale-avviamento-Controlli.pdf","MOD 04.1 - Verbale avviamento controlli","tec sat"],
 ["MOD-04-2-Modulo-assistenza-airCloud-Home.pdf","MOD 04.2 - Modulo assistenza airCloud Home","tec sat cli"],
 ["MOD-05-1-1-Pre-avviamento-in-cantiere-chiller-Samurai.pdf","MOD 05.1.1 - Pre-avviamento in cantiere chiller Samurai","tec sat"],
 ["MOD-05-2-Verbale-primo-avviamento-chiller-Samurai.pdf","MOD 05.2 - Verbale primo avviamento chiller Samurai","tec sat"],
 ["MOD-06-1-Modulo-intervento.pdf","MOD 06.1 - Modulo intervento","tec sat"],
 ["MOD-06-2-Richiesta-sostituzione-compressore.pdf","MOD 06.2 - Richiesta sostituzione compressore","tec sat"],
 ["MOD-08-1-Aggiornamento-anagrafica-partner.pdf","MOD 08.1 - Aggiornamento anagrafica partner","sat"],
 ["MOD-08-2-Candidatura-corsi-formazione.pdf","MOD 08.2 - Candidatura ai corsi di formazione","tec sat"],
 ["MOD-01-3-Cartolina-garanzia-Heating-Solution-airH2O.pdf","MOD 01.3 - Cartolina garanzia Heating Solution airH2O","tec sat cli"],
 ["MOD-01-4-Cartolina-garanzia-Yutampo-e-Triple-C.pdf","MOD 01.4 - Cartolina garanzia Yutampo e Triple C","tec sat cli"],
 ["MOD-02-4-Cartolina-garanzia-Utopia-e-IVX.pdf","MOD 02.4 - Cartolina garanzia Utopia e IVX","tec sat cli"],
 ["MOD-03-4-Cartolina-garanzia-VRF-Set-Free.pdf","MOD 03.4 - Cartolina garanzia VRF Set Free","tec sat cli"],
 ["MOD-05-3-Cartolina-garanzia-Samurai.pdf","MOD 05.3 - Cartolina garanzia Samurai","tec sat cli"]
];
var LINK=[
 ["cl-01-1-yutaki.html","Check list Yutaki airH2O da compilare online (PC o telefono)","inst tec sat"],
 ["cl-02-1-utopia.html","Check list Utopia / Mini Set Free da compilare online","inst tec sat"],
 ["cl-03-1-set-free.html","Check list VRF Set Free da compilare online","inst tec sat"],
 ["cl-05-1-samurai.html","Check list chiller Samurai da compilare online","inst tec sat"],
 ["index.html","App Moduli Service - portale SAT (da installare sul telefono)","tec sat"],
 ["guasti.html","Ricerca guasti e codici di allarme","tec sat"],
 ["verifica-garanzia.html","Verifica garanzia da matricola","tec sat"]
];
var CHI={inst:"Installatore",tec:"Tecnico SAT",sat:"Centro assistenza (SAT)",cli:"Cliente finale"};
var INTRO={inst:"in questa email trova i link ai documenti Hitachi utili per l'impianto (si aprono dal browser, su PC o telefono).",
 tec:"ti invio i link ai moduli e alle guide Hitachi (si aprono dal browser, anche da telefono).",
 sat:"vi inviamo i link ai moduli, alle guide e alle app Hitachi del Service (si aprono dal browser, anche da telefono).",
 cli:"Le inviamo i link ai documenti Hitachi richiesti (si aprono dal browser, su PC o telefono)."};
function E(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function items(chi){var o=[];function add(g,list,dir){list.forEach(function(x){if((" "+x[2]+" ").indexOf(" "+chi+" ")>=0)o.push({g:g,u:BASE+dir+x[0],t:x[1]})})}
  add("Link alle app",LINK,"");add("Check list e moduli",MODULI.filter(function(x){return !/Cartolina|Informativa/.test(x[1])}),"pdf/");
  add("Garanzia e privacy",MODULI.filter(function(x){return /Cartolina|Informativa/.test(x[1])}),"pdf/");add("Guide e condizioni",GUIDE,"guide/");return o}
var LS="bhc_invio_v1";function ld(){try{return JSON.parse(localStorage.getItem(LS)||"{}")}catch(e){return{}}}function sv(o){try{localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}
var CSS=0;function css(){if(CSS)return;CSS=1;var st=document.createElement("style");st.textContent=".invia select,.invia input{font:inherit;font-size:15px;padding:9px 10px;border:1px solid #c9d2df;border-radius:9px;background:#fff;min-height:40px;box-sizing:border-box;width:100%}.invia [data-i=add]{border:1px solid #c9d2df;background:#f2f5f9;border-radius:9px;padding:0 12px;font:inherit;font-weight:600;cursor:pointer}";document.head.appendChild(st)}
function mount(el,opt){if(!el)return;css();opt=opt||{};var CH=opt.chi||["inst","tec"],st=ld(),sel=[],chi=st.chi&&CH.indexOf(st.chi)>=0?st.chi:CH[0];
  function draw(){var L=items(chi),groups={};L.forEach(function(x,i){(groups[x.g]=groups[x.g]||[]).push('<option value="'+i+'">'+E(x.t)+'</option>')});
    el.innerHTML='<div class="invia" style="display:grid;gap:10px;padding:12px;border:1px solid #d5dce7;border-radius:12px;background:#fff;font-size:14px">'
     +'<label style="display:grid;gap:4px"><b>Destinatario</b><select data-i="chi">'+CH.map(function(c){return '<option value="'+c+'"'+(c===chi?" selected":"")+'>'+CHI[c]+'</option>'}).join("")+'</select></label>'
     +'<label style="display:grid;gap:4px"><b>Cosa inviare</b><span style="display:flex;gap:6px"><select data-i="doc" style="flex:1;min-width:0"><option value="">- scegli dal menu -</option>'+Object.keys(groups).map(function(g){return '<optgroup label="'+E(g)+'">'+groups[g].join("")+'</optgroup>'}).join("")+'</select><button type="button" data-i="add" style="white-space:nowrap">＋ Aggiungi</button></span></label>'
     +'<div data-i="lst" style="display:grid;gap:4px">'+(sel.length?sel.map(function(x,k){return '<div style="display:flex;gap:8px;align-items:center;background:#f2f5f9;border-radius:8px;padding:6px 10px"><span style="flex:1">'+E(x.t)+'</span><button type="button" data-del="'+k+'" title="Togli" style="border:0;background:none;cursor:pointer;font-size:16px">✕</button></div>'}).join(""):'<span style="color:#667085;font-size:13px">Nessun documento scelto: sceglilo dal menu e premi «Aggiungi» (anche più di uno).</span>')+'</div>'
     +'<label style="display:grid;gap:4px"><b>Email del destinatario</b><input data-i="mail" data-noup type="email" inputmode="email" placeholder="nome@azienda.it" value="'+E(st.mail||"")+'"></label>'
     +'<label style="display:grid;gap:4px"><b>Nome di chi invia</b><input data-i="nome" data-noup placeholder="Nome e cognome" value="'+E(st.nome||"")+'"></label>'
     +'<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-i="go" style="background:#1f2b45;color:#fff;border:0;border-radius:10px;padding:10px 18px;font-weight:700;cursor:pointer">✉ Invia</button><button type="button" data-i="cp" style="border:1px solid #d5dce7;background:#fff;border-radius:10px;padding:10px 14px;cursor:pointer">Copia il testo</button></div>'
     +'<div style="font-size:12px;color:#667085">Si apre Outlook (o il programma di posta predefinito) con l\'email già scritta: controllala e premi Invia. Nell\'email ci sono solo i link ai documenti pubblici dell\'app.</div></div>';
    var q=function(k){return el.querySelector('[data-i="'+k+'"]')};
    q("chi").onchange=function(){chi=this.value;sel=[];st.chi=chi;sv(st);draw()};
    var addIt=function(){var v=q("doc").value;if(v==="")return;var x=L[+v];if(!sel.some(function(y){return y.u===x.u}))sel.push(x);draw()};
    q("add").onclick=addIt;q("doc").ondblclick=addIt;
    el.querySelectorAll("[data-del]").forEach(function(b){b.onclick=function(){sel.splice(+b.dataset.del,1);draw()}});
    function testo(){var nome=q("nome").value.trim(),list=sel.slice();if(!list.length&&q("doc").value!=="")list=[L[+q("doc").value]];
      if(!list.length){alert("Scegli almeno un documento dal menu.");return null}
      var sub="Hitachi - "+list[0].t.replace(/\s*\(.*\)$/,"")+(list.length>1?" e altri "+(list.length-1)+" documenti":"");
      var body=(chi==="tec"?"Ciao,\n":"Buongiorno,\n")+INTRO[chi]+"\n\n"+list.map(function(x){return "• "+x.t+"\n  "+x.u}).join("\n\n")+"\n\n"+(chi==="tec"?"Grazie":"Cordiali saluti")+(nome?"\n"+nome:"")+(opt.firma?"\n"+opt.firma:"");
      return {sub:sub,body:body}}
    q("go").onclick=function(){var t=testo();if(!t)return;var mail=q("mail").value.trim();st.mail=mail;st.nome=q("nome").value.trim();sv(st);
      location.href="mailto:"+encodeURIComponent(mail)+"?subject="+encodeURIComponent(t.sub)+"&body="+encodeURIComponent(t.body)};
    q("cp").onclick=function(){var t=testo();if(!t)return;var x=t.sub+"\n\n"+t.body;(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(function(){alert("Testo copiato: incollalo nell'email.")},function(){prompt("Copia il testo:",x)})}}
  draw()}
window.INVIA={mount:mount,items:items};
})();
