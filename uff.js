// UFF: modalità "Ufficio - prima chiamata" della Ricerca guasti.
// La segreteria SAT raccoglie i dati di chi chiama, verifica matricola e documenti, invia la cartolina,
// fa le domande di primo livello sul codice e passa il MOD 06.1 già compilato al tecnico.
// I dati restano su questo dispositivo; verso il tecnico viaggiano solo dentro il link (dopo il #).
(function(){
var K="bhc_prima_chiamata_v1",K061="mod061_intervento_bozza_v1";
var U={};try{U=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
function sv(){try{localStorage.setItem(K,JSON.stringify(U))}catch(e){}}
var $=function(s){return document.querySelector(s)};
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function today(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function it(d){return /^\d{4}-\d\d-\d\d$/.test(d||"")?d.split("-").reverse().join("/"):(d||"")}
var SERIE={vrf:"VRF Set Free (2+2)",ut:"Commerciale Utopia & IVX (2+3)",yu:"Heating Solution airH2O / Yutaki (2+3)",rac:"Residenziale mono e multi (2+4)",ch:"Samurai (2)"};
var TIPO={vrf:"VRF",ut:"Commerciale (Utopia / IVX / Primairy)",yu:"HS – Yutaki (idronico)",rac:"RAC (split / multisplit)",ch:"Samurai (refrigeratori)"};
// verifiche semplici e sicure che chi chiama può fare da solo (mai aprire l'unità)
var CHK={gen:["Fotografare il display del comando con il codice e, se possibile, la targhetta dell'unità esterna (modello e matricola).",
  "Spegnere dal comando, togliere corrente dall'interruttore dedicato per 5 minuti e riaccendere: l'allarme si ripresenta? Dopo quanto tempo?",
  "Controllare che l'interruttore o il differenziale dell'impianto non sia scattato."],
 yu:["Leggere il manometro dell'impianto acqua: a impianto freddo deve segnare circa 1–2 bar.","Valvole di radiatori / pannelli e valvole di zona aperte? Lavori recenti sull'impianto idraulico?","Unità esterna libera da neve, foglie od ostacoli? Esce ghiaccio o acqua dalla base?"],
 vrf:["Il problema riguarda tutte le unità interne o una sola? Su quale piano / locale?","Filtri delle unità interne puliti di recente?","Unità esterne libere da ostacoli, neve, ricircolo d'aria calda?"],
 ut:["Filtri dell'unità interna puliti di recente?","Unità esterna libera da ostacoli, neve o sole diretto sulla batteria in spazio chiuso?","Gocciola acqua dall'unità interna?"],
 rac:["Quante volte lampeggia il LED dell'unità esterna / interna? (contare i lampeggi tra una pausa e l'altra)","Filtri dell'unità interna puliti?","Batterie del telecomando cariche e modo di funzionamento corretto?"],
 ch:["Fotografare la pagina allarmi e lo storico dell'HMI.","Le pompe dell'impianto sono in funzione? Pressione dell'impianto corretta?","In allarme è un solo modulo o tutto il chiller?"]};
var ESITI=["","Risolto al telefono","Serve intervento del tecnico","In attesa dei documenti","Fuori garanzia: preparare preventivo","Inoltrato al supporto Bosch"];
var DOCS=[["d_acq","Documento d'acquisto (fattura / scontrino)"],["d_avv","Verbale di primo avviamento"],["d_targa","Foto della targhetta (modello e matricola)"],["d_disp","Foto del display con il codice"],["d_cont","Contratto di manutenzione"]];
function inp(k,l,o){o=o||{};var v=U[k]==null?"":U[k];
  if(o.sel)return '<label>'+l+'<select data-u="'+k+'">'+o.sel.map(function(x){return '<option'+(x===v?" selected":"")+'>'+esc(x)+'</option>'}).join("")+'</select></label>';
  return '<label'+(o.w?' style="grid-column:1/-1"':'')+'>'+l+(o.area?'<textarea data-u="'+k+'" rows="3">'+esc(v)+'</textarea>':'<input data-u="'+k+'" value="'+esc(v)+'"'+(o.t?' type="'+o.t+'"':'')+(o.ph?' placeholder="'+esc(o.ph)+'"':'')+(o.list?' list="'+o.list+'"':'')+' autocomplete="off">')+'</label>'}
function card(id,t,body){return '<section class="card uff" id="'+id+'"><h2><span>'+t+'</span></h2><div class="body">'+body+'</div></section>'}
function render(){
  var P='<section class="card uff"><div class="body"><div class="avv"><b>Attenzione:</b> le indicazioni di ricerca guasti e il ricambio proposto sono <b>indicativi</b> e vanno sempre confermati dal tecnico che interviene sull\'impianto. BHC non è responsabile di ordini di ricambi errati: i ricambi ordinati per errore e non rendibili restano a carico e sotto la responsabilità del tecnico e del SAT.</div>'
   +'<div class="portali"><a class="btn" href="https://hitachi_it.focusinformatica.com/" target="_blank" rel="noopener">🛠 Hi-Service<small>interventi e avviamenti (Focus)</small></a><a class="btn" href="https://warranty-eu.jci-hitachi.com/warranty/Login.jsp" target="_blank" rel="noopener">🛡 Warranty<small>richieste di garanzia</small></a><a class="btn" href="https://eu.hi-parts.com/Login.aspx?ReturnUrl=%2f" target="_blank" rel="noopener">⚙️ Hi-Parts<small>ricambi e esplosi</small></a></div></div></section>';
  var A=card("uA","A · Chi chiama",'<div class="grid">'+inp("chi","Chi chiama",{sel:["","Utente finale","Installatore","Amministratore / manutentore","Altro"]})+inp("chi_nome","Nome di chi chiama")+inp("chi_tel","Telefono",{t:"tel"})+inp("chi_mail","Email",{t:"email"})+'</div>'
   +'<h4>Utente finale (indirizzo dell\'impianto)</h4><div class="grid">'+inp("cliente","Nome e cognome / ragione sociale")+inp("cli_indirizzo","Indirizzo")+inp("cli_citta","Città")+inp("cli_cap","CAP")+inp("cli_prov","Prov.")+inp("cli_tel","Telefono",{t:"tel"})+inp("cli_email","Email",{t:"email"})+'</div>'
   +'<h4>Installatore</h4><div class="grid">'+inp("inst_nome","Ragione sociale")+inp("inst_tel","Telefono",{t:"tel"})+inp("inst_email","Email",{t:"email"})+'</div>'
   +'<div class="cta"><button class="btn" onclick="UFF.copia()">Utente = chi chiama</button></div>');
  var B=card("uB","B · Impianto: modello e matricola",'<div class="grid">'+inp("ser_ue","Matricola unità esterna",{ph:"dalla targhetta, es. 04QE68444"})+inp("mod_ue","Modello unità esterna",{ph:"es. RAS-4WHVNPE",list:"uml"})+inp("ser_ui","Matricola unità interna / idronica")+inp("mod_ui","Modello unità interna")+'</div><datalist id="uml"></datalist>'
   +'<div class="reg" id="ureg">Scrivere la matricola: il registro BHC propone modello, date e SAT dell\'avviamento.</div>'
   +'<p class="note">La targhetta è sul fianco o sul retro dell\'unità esterna (Yutaki: anche sul modulo idronico). Chiedere una foto: evita errori sulla matricola.</p>');
  var C=card("uC","C · Garanzia e documenti",'<div class="grid">'+inp("gar_acq","Data di acquisto",{t:"date"})+inp("gar_acq_doc","Documento d\'acquisto",{sel:["","Fattura","Scontrino","Ricevuta fiscale","Bolla di consegna","Non disponibile"]})+inp("gar_avv","Data primo avviamento",{t:"date"})+inp("gar_avv_sat","Avviamento da SAT autorizzato?",{sel:["","SI","NO","Non noto"]})+inp("gar_contratto","Contratto di manutenzione",{sel:["","SI","NO"]})+inp("gar_dich","Chi chiama dichiara l\'impianto",{sel:["","In garanzia","Fuori garanzia","Non sa"]})+'</div>'
   +'<div class="res" id="ugar"></div>'
   +'<h4>Documenti da richiedere</h4><div class="docs">'+DOCS.map(function(d){var v=U[d[0]]||"";return '<div class="doc"><span>'+d[1]+'</span><select data-u="'+d[0]+'"><option'+(v===""?" selected":"")+' value="">–</option><option'+(v==="Da richiedere"?" selected":"")+'>Da richiedere</option><option'+(v==="Ricevuto"?" selected":"")+'>Ricevuto</option><option'+(v==="Non serve"?" selected":"")+'>Non serve</option></select></div>'}).join("")+'</div>'
   +'<div class="cta"><button class="btn pri" onclick="UFF.chiediDoc()">Chiedi i documenti per email</button></div>');
  var D=card("uD","D · Condizioni di garanzia",'<div class="grid">'+inp("cgg","Chi chiama conosce le Condizioni Generali di Garanzia?",{sel:["","SI","NO"]})+inp("cart_mail","Email per la cartolina",{t:"email"})+'</div>'
   +'<div class="cta"><button class="btn pri" onclick="UFF.cartolina()">Invia cartolina garanzia all\'utente</button><a class="btn" href="guide/Condizioni-Generali-di-Garanzia-2026.pdf" target="_blank" rel="noopener">Apri le Condizioni Generali</a></div>'
   +'<p class="note">La cartolina (con le Condizioni Generali, rev. V13_02) esce intestata all\'utente con modello e matricola; ha valore informativo. Inviata il: <b id="ucart">'+esc(U.cart_inviata||"–")+'</b></p>');
  $("#uffTop").innerHTML=P+A+B+C+D;
  var E=card("uE","E · Esito della chiamata e passaggio al tecnico",'<div class="grid">'+inp("descr","Cosa segnala chi chiama (con parole sue)",{area:1,w:1})+inp("risposte","Risposte alle domande / verifiche fatte al telefono",{area:1,w:1})+inp("esito","Esito",{sel:ESITI})+inp("urgenza","Urgenza",{sel:["","Normale","Alta (impianto fermo)","Bassa"]})+inp("disp","Disponibilità per l\'intervento",{ph:"es. mattina, dal 10/12"})+inp("tec_mail","Email del tecnico",{t:"email"})+'</div>'
   +'<div class="cta"><button class="btn pri" onclick="UFF.to061(true)">Compila il MOD 06.1 e aprilo</button><button class="btn pri" onclick="UFF.invia()">Invia la pratica al tecnico</button><button class="btn" onclick="UFF.riepilogo()">Copia riepilogo</button><button class="btn" onclick="UFF.nuova()">Nuova chiamata</button></div>'
   +'<p class="note">"Invia la pratica al tecnico" prepara una mail con un link: il tecnico lo apre (o lo incolla in "Incolla pratica ricevuta") e trova il MOD 06.1 già compilato. I dati viaggiano solo dentro il link, non passano da internet.</p>');
  $("#uffEnd").innerHTML=E;
  if(!U.tec_mail){try{var q=PR.prof();if(q.tec_email)U.tec_mail=q.tec_email}catch(e){}var t=$('[data-u=tec_mail]');if(t)t.value=U.tec_mail||""}
  reg();gar()}
document.addEventListener("input",function(e){var t=e.target.closest("[data-u]");if(!t||!document.body.classList.contains("m-uff"))return;U[t.dataset.u]=t.value;sv();
  var k=t.dataset.u;if(k==="ser_ue"||k==="mod_ue")reg();if(/^gar_|ser_ue|mod_ue/.test(k))gar();
  if(k==="mod_ue"){var f=famFromModel(t.value);if(f&&f!==st.fam)setFam(f,true)}
  if(k==="cli_email"&&!U.cart_mail){U.cart_mail=t.value;var c=$('[data-u=cart_mail]');if(c)c.value=t.value}});
document.addEventListener("change",function(e){var t=e.target.closest("select[data-u],input[type=date][data-u]");if(t&&document.body.classList.contains("m-uff")){U[t.dataset.u]=t.value;sv();gar()}});
// ---------- registro BHC (stesso calcolo della Verifica garanzia)
var regLoad=null;
function ld(src){return new Promise(function(ok){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=ok;document.head.appendChild(s)})}
function ensureReg(){if(!regLoad)regLoad=ld("reg.js").then(function(){return ld("regupd.js")}).then(function(){var dl=$("#uml");if(dl&&window.REGML)dl.innerHTML=REGML.slice(0,4000).map(function(m){return '<option value="'+esc(m)+'">'}).join("")});return regLoad}
function h32(t,h){for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=(h+(h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24))>>>0}return h}
function dd0(c){if(!c)return null;return new Date(2000,0,1+parseInt(c,36))}
function iso(d){return d?d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"):""}
function modCore(mod){var m=String(mod||"").toUpperCase().replace(/[^A-Z0-9.,]/g,"").replace(/,/g,".");var x=/^([A-Z]+)(\d+(?:\.\d+)?)([A-Z]+)/.exec(m);if(!x)return m.replace(/[^A-Z0-9]/g,"");return x[1]+String(parseFloat(x[2]))+x[3]}
var RG=null;
async function reg(){var el=$("#ureg");if(!el)return;var sn=String(U.ser_ue||"").toUpperCase().replace(/[^A-Z0-9]/g,"");RG=null;
  if(sn.length<3){el.className="reg";el.textContent="Scrivere la matricola: il registro BHC propone modello, date e SAT dell'avviamento.";return}
  await ensureReg();if(typeof REGS==="undefined"||REGS.length<3){el.className="reg";el.textContent="Registro non disponibile su questo dispositivo.";return}
  var k=sn.replace(/^0+/,"");if(k.length<=6){var mc=modCore(U.mod_ue);if(!mc){el.className="reg warn";el.textContent="Matricola corta: indicare anche il modello per cercarla nel registro.";return}k=k+"@"+mc}
  var rk=h32(k,2166136261).toString(36)+h32(k,1592653589).toString(36),ri=REGS.indexOf(";"+rk+"=");
  if(ri<0){el.className="reg warn";el.innerHTML="Matricola <b>non presente</b> nel registro BHC (aggiornato al "+esc(window.REG_INFO&&REG_INFO.data||"")+"). Ricontrollarla sulla foto della targhetta; se corretta chiedere i documenti d'acquisto e di avviamento.";return}
  var rv=REGS.substring(ri+rk.length+2,REGS.indexOf(";",ri+1)).split(",");
  RG={mod:REGM[parseInt(rv[0],36)]||"",usc:dd0(rv[1]),avv:dd0(rv[2]),acq:dd0(rv[3]),ci:dd0(rv[4]),cf:dd0(rv[5]),sat:rv[6]=="1",satn:window.REGSAT&&rv[7]?REGSAT[parseInt(rv[7],36)]||"":""};
  var L=[];if(RG.mod)L.push("Modello <b>"+esc(RG.mod)+"</b>");if(RG.usc)L.push("uscita magazzino "+RG.usc.toLocaleDateString("it-IT"));if(RG.avv)L.push("avviamento "+RG.avv.toLocaleDateString("it-IT")+(RG.sat?" da SAT autorizzato":""));if(RG.satn)L.push("SAT "+esc(RG.satn));if(RG.ci)L.push("contratto dal "+RG.ci.toLocaleDateString("it-IT")+(RG.cf?" al "+RG.cf.toLocaleDateString("it-IT"):""));
  el.className="reg ok";el.innerHTML="✓ Trovata nel registro BHC: "+L.join(" · ")+'<div class="cta" style="margin-top:6px"><button class="btn" onclick="UFF.usaReg()">Usa questi dati</button></div>'}
function usaReg(){if(!RG)return;if(RG.mod&&!U.mod_ue)U.mod_ue=RG.mod;if(RG.avv&&!U.gar_avv)U.gar_avv=iso(RG.avv);if(RG.avv&&!U.gar_avv_sat)U.gar_avv_sat=RG.sat?"SI":"NO";if(RG.acq&&!U.gar_acq)U.gar_acq=iso(RG.acq);if(RG.ci&&!U.gar_contratto)U.gar_contratto="SI";sv();render();var f=famFromModel(U.mod_ue);if(f&&f!==st.fam)setFam(f,true)}
// ---------- stima rapida della garanzia (la verifica completa è nel MOD 06.1)
function gar(){var el=$("#ugar");if(!el)return;var d=[U.gar_acq,U.gar_avv].filter(Boolean).sort().pop()||(RG&&RG.usc?iso(RG.usc):"");
  if(!d){el.className="res";el.innerHTML="Indicare la data di acquisto (o almeno quella di avviamento) per una prima stima.";return}
  var m=(new Date()-new Date(d))/(1000*3600*24*30.44),s=SERIE[st.fam]||"",fonte=d===U.gar_avv?"dall'avviamento":d===U.gar_acq?"dall'acquisto":"dall'uscita magazzino";
  var miss=[];if(!U.gar_acq)miss.push("data d'acquisto");if(!U.gar_avv)miss.push("data di avviamento");
  if(m<=24){el.className="res ok";el.innerHTML="<b>Entro i 24 mesi di garanzia base</b> ("+Math.floor(m)+" mesi "+fonte+"): ricambi e manodopera."}
  else{el.className="res ko";el.innerHTML="<b>Oltre i 24 mesi</b> ("+Math.floor(m)+" mesi "+fonte+"): vale solo l'eventuale estensione"+(s?" della serie "+esc(s):"")+", di norma solo con avviamento da SAT autorizzato e solo per alcuni componenti."}
  el.innerHTML+=(miss.length?"<br>Mancano: "+miss.join(", ")+".":"")+"<br><small>Stima per l'ufficio: l'esito ufficiale è nel MOD 06.1 (scheda Garanzia) o in Verifica garanzia.</small>"}
// ---------- documenti
function share(sub,txt,mail){if(navigator.share&&/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)){navigator.share({title:sub,text:txt}).catch(function(){});return}
  location.href="mailto:"+encodeURIComponent(mail||"")+"?subject="+encodeURIComponent(sub)+"&body="+encodeURIComponent(txt)}
function firma(){var q={};try{q=PR.prof()}catch(e){}return (q.sat||"")+(q.tel?"\nTel. "+q.tel:"")+(q.email?"\n"+q.email:"")}
function chiediDoc(){var L=DOCS.filter(function(d){return U[d[0]]==="Da richiedere"}).map(function(d){return "- "+d[1]});
  if(!L.length){alert("Segnare almeno un documento come \"Da richiedere\".");return}
  var mail=U.chi_mail||U.cli_email||U.inst_email||"",sub="Richiesta documenti per assistenza Hitachi"+(U.cliente?" - "+U.cliente:"");
  var txt="Buongiorno"+(U.chi_nome?" "+U.chi_nome:"")+",\nin riferimento alla Sua richiesta di assistenza"+(U.mod_ue?" per l'unità "+U.mod_ue:"")+(U.ser_ue?" matricola "+U.ser_ue:"")+(U.cli_indirizzo?" ("+U.cli_indirizzo+(U.cli_citta?", "+U.cli_citta:"")+")":"")+", per verificare la copertura in garanzia e organizzare l'intervento La preghiamo di inviarci rispondendo a questa mail:\n\n"+L.join("\n")+"\n\nGrazie, cordiali saluti\n"+firma();
  share(sub,txt,mail)}
// ---------- cartolina (stessa logica del MOD 06.1)
var CART=[["c013","MOD 01.3 - Heating Solution airH2O / Yutaki"],["c014","MOD 01.4 - Yutampo e Triple C"],["c024","MOD 02.4 - Utopia e IVX"],["c034","MOD 03.4 - VRF Set Free e Mini Set Free"],["c053","MOD 05.3 - Samurai"]];
function cartKey(m){m=String(m||"").toUpperCase().replace(/\s/g,"");
  if(/^RAW-|TAW-|^RAM-.*HAE|YUTAMPO|TRIPLE/.test(m))return"c014";if(/RHMA|RCMA|RCME|SAMURAI/.test(m))return"c053";
  if(/FSXN|FSNM|FSVNM|FSN\dE|SETFREE|AIR365/.test(m))return"c034";if(/^RAS-[\d.]+WH|^RASM-|YUTAKI|AIRH2O/.test(m))return"c013";if(/^RAS-[\d.]+H|UTOPIA|IVX/.test(m))return"c024";
  return {yu:"c013",ut:"c024",vrf:"c034",ch:"c053"}[st.fam]||""}
async function cartolina(){var k=cartKey(U.mod_ue);if(!k){alert("Indicare il modello dell'unità esterna (o la gamma): la cartolina dipende dalla serie. Per i climatizzatori RAC la cartolina non è prevista.");return}
  var mail=(U.cart_mail||U.cli_email||"").trim(),ind=[U.cli_indirizzo,U.cli_citta].filter(Boolean).join(" - ");
  var V={g_cliente:U.cliente,g_tel:U.cli_tel,g_indirizzo:ind,g_mail:mail,g_mod_ue:U.mod_ue,g_ser_ue:U.ser_ue,g_data_avv:it(U.gar_avv),g_inst:U.inst_nome};try{V.g_sat=PR.prof().sat||""}catch(e){}
  var bytes;try{if(!window.PDFFILL)await ld("pdffill.js");bytes=await PDFFILL.prefill(k,V)}catch(e){alert("Errore nella preparazione del PDF: "+e.message);return}
  var q=CART.find(function(x){return x[0]===k}),code=q[1].split(" - ")[0],ttl=q[1].split(" - ")[1],name=(code+" Cartolina garanzia"+(U.cliente?" - "+U.cliente:"")).replace(/[^\w-]+/g,"_")+".pdf",file=new File([bytes],name,{type:"application/pdf"});
  var sub=code+" Cartolina garanzia "+ttl+(U.cliente?" - "+U.cliente:"");
  var txt="Gentile cliente,\nin allegato la cartolina di garanzia del Suo impianto Hitachi"+(ind?" ("+ind+")":"")+", con le Condizioni Generali di Garanzia Hitachi Cooling & Heating (rev. V13_02).\nLa cartolina ha valore solo informativo e non va attivata: la garanzia decorre secondo le Condizioni Generali.\nLa preghiamo di firmare la ricevuta nell'ultima pagina e di rimandarla a service-italia@bosch-hcgroup.com oppure al centro assistenza.\n\nCordiali saluti\n"+firma();
  U.cart_inviata=new Date().toLocaleDateString("it-IT");U.cart_k=k;sv();var c=$("#ucart");if(c)c.textContent=U.cart_inviata;
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:sub,text:txt});return}}catch(e){if(e.name==="AbortError")return}
  var a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000);
  setTimeout(function(){location.href="mailto:"+encodeURIComponent(mail)+"?subject="+encodeURIComponent(sub)+"&body="+encodeURIComponent(txt+"\n\n(allegare il PDF appena scaricato: "+name+")")},800)}
// ---------- scheda del codice in modalità ufficio
function showDet(i){var row=function(a,b){return b?"<dt>"+a+"</dt><dd>"+esc(b)+"</dd>":""};var f=FAM.find(function(x){return x.k===st.fam});
  var chk=CHK.gen.concat(CHK[st.fam]||[]);
  $("#det").innerHTML='<div style="display:flex;gap:12px;align-items:center"><div class="code">'+esc(lbl(i)||"Sintomo")+'</div><div style="flex:1"><b style="font-size:17px">'+esc(i.t)+'</b><br><small class="note">'+esc(f.t)+(i.cat?" · "+esc(i.cat):"")+'</small></div>'+(i.sev?'<span class="sev '+esc(i.sev)+'">Gravità '+esc(i.sev)+'</span>':"")+'</div>'
   +(i.sev==="Alta"?'<div class="warn">Gravità alta: proporre l\'intervento del tecnico e non far insistere l\'utente con ripetuti reset.</div>':"")
   +'<h3 class="h3">Domande da fare al telefono</h3><div class="q">'+esc(i.q||"Da quanto tempo succede? In che modo di funzionamento (caldo / freddo / acqua calda)? Succede sempre o solo in certe ore? Ci sono stati lavori o temporali di recente?")+'</div>'
   +'<h3 class="h3">Verifiche che può fare chi chiama</h3><div id="uchk">'+chk.map(function(t,n){var v=(U.chk||{})[n]||"";return '<div class="step '+v+'" data-c="'+n+'"><span class="n">'+(n+1)+'</span><span class="tx">'+esc(t)+'</span><div class="ex"><button data-v="OK" class="'+(v==="OK"?"on":"")+'">Fatto</button><button data-v="KO" class="'+(v==="KO"?"on":"")+'">Problema</button><button data-v="NA" class="'+(v==="NA"?"on":"")+'">N.A.</button></div></div>'}).join("")+'</div>'
   +'<dl class="info">'+row("Causa più probabile",i.c)+row("Ricambio probabile",i.p)+row("Ripristino",i.r)+'</dl>'
   +(i.p?'<div class="res">Ricambio da verificare con il tecnico: <b>'+esc(i.p)+'</b>. Indicarlo al tecnico per valutare se portarlo già al primo intervento.</div><div class="avv" style="margin-top:8px">Indicazione non vincolante: il ricambio va confermato dal tecnico prima dell\'ordine. Ricambi errati e non rendibili restano a carico del tecnico e del SAT.</div>':"")
   +'<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Passi che farà il tecnico ('+(i.s||[]).length+')</summary><ol class="note" style="font-size:13.5px">'+(i.s||[]).map(function(s){return "<li>"+esc(s)+"</li>"}).join("")+'</ol></details>'
   +'<div class="cta"><a class="btn" href="#uE" onclick="setTimeout(function(){document.getElementById(\'uE\').scrollIntoView({behavior:\'smooth\'})},0)">Vai all\'esito della chiamata ↓</a></div>';
  $("#c3").hidden=false}
document.addEventListener("click",function(e){var b=e.target.closest("#uchk .ex button");if(!b)return;var s=b.closest(".step"),n=s.dataset.c;U.chk=U.chk||{};U.chk[n]=U.chk[n]===b.dataset.v?"":b.dataset.v;sv();
  s.className="step "+(U.chk[n]||"");s.querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x.dataset.v===U.chk[n])})});
// ---------- testo per il tecnico e MOD 06.1
function testo(){var i=item(),f=FAM.find(function(x){return x.k===st.fam})||{t:""},t=[];
  t.push("Prima chiamata del "+new Date().toLocaleDateString("it-IT")+(U.chi?" - "+U.chi+(U.chi_nome?" "+U.chi_nome:""):"")+(U.chi_tel?" tel. "+U.chi_tel:""));
  if(U.descr)t.push("Segnalazione: "+U.descr);
  if(i)t.push((i.sym?"Sintomo":"Codice "+(lbl(i)||i.k))+" ("+f.t+"): "+i.t+(i.p?" - ricambio probabile: "+i.p:""));
  var chk=CHK.gen.concat(CHK[st.fam]||[]),ck=[];Object.keys(U.chk||{}).forEach(function(n){if(U.chk[n]&&U.chk[n]!=="NA")ck.push((U.chk[n]==="OK"?"fatto: ":"PROBLEMA: ")+chk[n])});if(ck.length)t.push("Verifiche al telefono:\n- "+ck.join("\n- "));
  if(U.risposte)t.push("Risposte: "+U.risposte);
  var dr=DOCS.filter(function(d){return U[d[0]]}).map(function(d){return d[1]+": "+U[d[0]]});if(dr.length)t.push("Documenti: "+dr.join("; "));
  if(U.cgg)t.push("Conosce le CGG: "+U.cgg+(U.cart_inviata?" - cartolina inviata il "+U.cart_inviata:""));
  if(U.esito)t.push("Esito: "+U.esito+(U.urgenza?" - urgenza "+U.urgenza:"")+(U.disp?" - disponibilità: "+U.disp:""));
  return t.join("\n")}
function build061(){var o={};try{o=JSON.parse(localStorage.getItem(K061)||"null")||{}}catch(e){}var S=o.S||{},nuovo=S.cliente&&U.cliente&&S.cliente.trim().toLowerCase()!==U.cliente.trim().toLowerCase();
  if(nuovo)S={};
  ["cliente","cli_indirizzo","cli_citta","cli_cap","cli_prov","cli_tel","cli_email","inst_nome","inst_tel","inst_email","mod_ue","ser_ue","mod_ui","ser_ui","gar_acq","gar_acq_doc","gar_avv","gar_avv_sat","gar_contratto"].forEach(function(k){if(U[k])S[k]=k.match(/^(mod|ser)_/)?String(U[k]).toUpperCase():U[k]});
  if(U.chi==="Utente finale"&&U.chi_nome&&!S.cli_referente)S.cli_referente=U.chi_nome;if(U.chi==="Installatore"&&U.chi_nome&&!S.inst_referente)S.inst_referente=U.chi_nome;
  S.data_chiamata=S.data_chiamata||today();if(SERIE[st.fam]&&!S.gar_famiglia)S.gar_famiglia=SERIE[st.fam];if(TIPO[st.fam]&&!S.tipo_impianto)S.tipo_impianto=TIPO[st.fam];
  if(U.gar_dich==="In garanzia"){S.garanzia_0="Yes";S.garanzia_1="Off"}else if(U.gar_dich==="Fuori garanzia"){S.garanzia_1="Yes";S.garanzia_0="Off"}
  if(U.esito==="Serve intervento del tecnico")S.natura_1="Yes";
  var i=item(),f=FAM.find(function(x){return x.k===st.fam});if(i&&!i.sym&&f&&f.m06){S.diag_fam=f.m06;S.cod_errore=i.k}
  var t=testo(),old=S.anomalia_segnalata||"";S.anomalia_segnalata=(old.replace(/(^|\n\n)Prima chiamata del [\s\S]*$/,"").trim()+"\n\n"+t).trim();
  if(U.cart_inviata&&U.cart_k){S.cart_k=U.cart_k;S.cart_mail=U.cart_mail||""}
  return {S:S,sig:o.sig&&!nuovo?o.sig:{}}}
function pratica(S){try{var p=nuovaPratica(S)?{}:PR.get(),M={cliente:"cliente",cli_indirizzo:"indirizzo",cli_citta:"citta",cli_cap:"cap",cli_prov:"prov",cli_tel:"tel_cli",cli_email:"email_cli",inst_nome:"installatore",inst_tel:"tel_inst",inst_email:"email_inst",mod_ue:"mod_ue",ser_ue:"ser_ue",mod_ui:"mod_ui",ser_ui:"ser_ui",gar_avv:"data_avv"};
  for(var k in M)if(S[k])p[M[k]]=S[k];p._agg=new Date().toISOString();PR.set(p);return p}catch(e){return {}}}
function nuovaPratica(S){try{var c=PR.get().cliente;return c&&S.cliente&&c.trim().toLowerCase()!==S.cliente.trim().toLowerCase()}catch(e){return false}}
function to061(go){if(!U.cliente&&!U.ser_ue){alert("Indicare almeno l'utente finale o la matricola.");return null}var o=build061();
  try{localStorage.setItem(K061,JSON.stringify(o))}catch(e){alert("Impossibile salvare: "+e.message);return null}pratica(o.S);if(go)location.href="mod-06-1-intervento.html";return o}
async function invia(){var o=to061(false);if(!o)return;if(!window.TRASF)await ld("trasf.js");
  var code;try{code=await TRASF.pack({p:PR.get(),ss:{},m061:o.S})}catch(e){alert("Errore nella preparazione del link: "+e.message);return}
  var url=location.href.split("#")[0].split("?")[0].replace(/[^\/]*$/,"")+"index.html#d="+code;
  var sub="Intervento da eseguire"+(U.cliente?" - "+U.cliente:"")+(U.cli_citta?" ("+U.cli_citta+")":"")+(U.urgenza==="Alta (impianto fermo)"?" - URGENTE":"");
  var txt="Ciao,\nti passo la richiesta di intervento"+(U.cliente?" per "+U.cliente:"")+".\n\n"+testo()+"\n\nApri il link con il telefono (oppure copialo e usa \"Incolla pratica ricevuta\" nell'app Moduli Service): trovi il MOD 06.1 già compilato con cliente, impianto, garanzia e diagnosi.\n\n"+url;
  if(url.length>7500&&!confirm("Il link è molto lungo e alcune app di posta potrebbero tagliarlo. Continuare?"))return;
  share(sub,txt,U.tec_mail||"")}
async function riepilogo(){var t=testo();try{await navigator.clipboard.writeText(t);alert("Riepilogo copiato.")}catch(e){prompt("Copiare il riepilogo:",t)}}
function nuova(){if(!confirm("Iniziare una nuova chiamata? I dati della chiamata attuale su questa pagina vengono cancellati (il MOD 06.1 già compilato resta)."))return;U={};sv();st.code="";st.res={};save();render();$("#c3").hidden=true;scrollTo(0,0)}
function copia(){if(U.chi==="Installatore"){U.inst_nome=U.inst_nome||U.chi_nome;U.inst_tel=U.inst_tel||U.chi_tel;U.inst_email=U.inst_email||U.chi_mail}else{U.cliente=U.cliente||U.chi_nome;U.cli_tel=U.cli_tel||U.chi_tel;U.cli_email=U.cli_email||U.chi_mail}sv();render()}
window.UFF={render:render,showDet:showDet,usaReg:usaReg,chiediDoc:chiediDoc,cartolina:cartolina,to061:to061,invia:invia,riepilogo:riepilogo,nuova:nuova,copia:copia,data:function(){return U}};
})();
