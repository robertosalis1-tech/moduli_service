// PDFFILL: genera il PDF ufficiale del modulo (modello Bosch) compilato con i dati dell'app.
// Esegue i calcoli del PDF stesso, mette le firme nei riquadri, toglie le pagine non usate,
// aggiunge allegati e foto, rende il PDF non modificabile (campi appiattiti).
(function(){
function loadScript(src,msg){return new Promise(function(ok,ko){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=function(){ko(new Error(msg||("file mancante: "+src)))};document.head.appendChild(s)})}
async function ensure(key){if(!window.PDFLib)await loadScript("lib/pdf-lib.min.js","libreria PDF mancante (lib/pdf-lib.min.js)");window.TPL=window.TPL||{};
  if(!TPL[key])await loadScript("pdf-tpl/"+key.replace(".","-")+".js","modello PDF non trovato (pdf-tpl/"+key.replace(".","-")+".js): caricare su GitHub anche la cartella pdf-tpl");return TPL[key]}
function b64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
var PT=function(s){if(window.PDFK)return PDFK.PT(s);return String(s==null?"":s).replace(/☒|☑|✔|✓/g,"[X]").replace(/☐/g,"[ ]").replace(/■/g,"#").replace(/□/g,"o").replace(/≥/g,">=").replace(/≤/g,"<=").replace(/≈/g,"~").replace(/[→⇒]/g,"->").replace(/←/g,"<-").replace(/[ΩΩ]/g,"Ohm").replace(/[–—]/g,"-").replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/…/g,"...").replace(/Δ/g,"delta ").replace(/[^\n\x20-\xFF€]/g,"")};
var iso=function(v){return /^\d{4}-\d\d-\d\d$/.test(v)?v.split("-").reverse().join("/"):v};
function jsText(L,o){try{if(!o)return"";if(o instanceof L.PDFString||o instanceof L.PDFHexString)return o.decodeText();if(o instanceof L.PDFRawStream){var u=L.decodePDFRawStream(o).decode();return u[0]===254&&u[1]===255?new TextDecoder("utf-16be").decode(u.subarray(2)):new TextDecoder("latin1").decode(u)}}catch(e){}return""}
// copie ridotte: campi da non riportare (re) e pagine da togliere (drop, indici del modello) per cliente / installatore
var COPYR={
 yu:{cli:{re:/^(press_|p_d[ce]|p_sc|p_tsat|t_liq_prova|t_est_prova|g[HL]_|hlink_|corr_l|cosfi|tens_|pot_el|carica_|refr_|gm_agg|vuoto_|lung_precar|casc_dsw|casc_rsw|casc_ycc|RSW|ue\d?_dsw|ui_dsw|ui_ssw|dip_sum|antilegionella|fc_bivalenza|diff_on_pdc|tempo_|attesa_re|impost_pdc|controllo_pdc|setpoint_max|pcb_|seg_|ctl_|uspec|versione_sw|Input_|Output_|sonda_|mt_|sg_off|smart_|r290_c_|yt_w|tc_w|tc_gm|tc_cc|tc_agg)/,drop:[6,7,8,9]},
     inst:{re:/^(press_|p_d[ce]|p_sc|p_tsat|t_liq_prova|t_est_prova|g[HL]_|pcb_|seg_|ctl_|uspec|antilegionella|fc_bivalenza|diff_on_pdc|attesa_re|impost_pdc)/,drop:[8,9]}},
 ut:{cli:{re:/^(p_|t_asp|t_rip|t_td|t_mand_ui|t_est_prova|t_liq_prova|g[HL]_|corr_l|tens_|carica_|refr_|gm_agg|vuoto_|hls_|preall|man_mode|lung_precar|his_|set_rsw|set_term|set_funz|hlink_|seg_|sui_|da_desc)/,drop:[7,8,9,10]},
     inst:{re:/^(p_|t_asp|t_rip|t_td|t_mand_ui|g[HL]_|his_|seg_|sui_|da_desc|preall|man_mode)/,drop:[7,8,9,10]}},
 "033":{cli:{re:/^(s\d+_(od\d+_|oc\d|v\d|vsq|ie$|ti$|tl$|tgi$|toi$|dt$|hlink|vuoto|mc\d)|LOC_(?!\d))/},inst:{re:/^s\d+_(od\d+_|oc\d|ti$|tl$|tgi$|toi$|dt$)/}},
 "052":{cli:{re:/^(par\d+_|c\d+_|mis_|[hk]\d+_(dp|dpc|dt|kw|qc|ql|tin|tout)$|i\d+_(l\d|sq)$|v_\d|v_(ln|med|sq)$|vl_|m\d+_(carica|imax|qcond|range)$|carica_tot)/},inst:{re:/^(par\d+_|c\d+_|mis_)/}}};
COPYR.ms=COPYR.ut;
// verbale CSNET: al cliente non vanno misure, note riservate al SAT e informativa per l'installatore
COPYR["041"]={cli:{re:/^(v\d+_val|bms\d_val|sat_)/,drop:[9]},inst:{re:/^sat_/}};
// gli esiti dei controlli restano anche nelle copie ridotte (si tolgono solo i valori)
var COPYK=/_(es|esito)(_u\d+)?$/;
// dati della ditta installatrice e del SAT che il modello PDF non ha nei suoi campi: pagina allegata al verbale
// a: [{h, rows:[[etichetta, valore],...]}]
function anagHTML(a){var e=function(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})},h="";
  (a||[]).forEach(function(s){var r=(s.rows||[]).filter(function(x){return x&&x[1]!=null&&String(x[1]).trim()!==""});if(!r.length)return;
    h+="<h2>"+e(s.h)+"</h2><table>"+r.map(function(x){return "<tr><th>"+e(x[0])+"</th><td>"+e(x[1])+"</td></tr>"}).join("")+"</table>"});
  return h?"<h1>Allegato - Ditta installatrice e Centro assistenza</h1>"+h:""}
// testo più lungo del campo (es. esiti calcolati): va a capo se il campo è alto almeno due righe, altrimenti riduce il carattere (min 5 pt)
function FIT(f,tx){if(!f.ws||!f.ws.length||(f.fl.isCombed&&f.fl.isCombed()))return;var r=f.ws[0].getRectangle(),da=f.af.getDefaultAppearance()||"/Helv 0 Tf 0 g",m=/([\d.]+)\s+Tf/.exec(da),sz=m?+m[1]:0;if(!sz)sz=Math.min(9,Math.max(6,r.height*0.62));
  var W=Math.max(10,r.width-4),H=Math.max(6,r.height-2),K=0.53,need=function(z){return tx.split("\n").reduce(function(t,l){return t+Math.max(1,Math.ceil(l.length*z*K/W))},0)};
  var ml=f.fl.isMultiline&&f.fl.isMultiline();if(!ml&&tx.length*sz*K<=W&&tx.indexOf("\n")<0)return;
  if(ml||H>=sz*2.3){if(!ml)f.fl.enableMultiline();var z=sz;while(z>5&&need(z)*z*1.18>H)z-=0.5;if(z!==sz||!m||!+m[1])f.af.setDefaultAppearance(m?da.replace(/[\d.]+\s+Tf/,z+" Tf"):"/Helv "+z+" Tf 0 g")}
  else{var z2=Math.max(5,Math.min(sz,W/(tx.length*K)));f.af.setDefaultAppearance(m?da.replace(/[\d.]+\s+Tf/,z2.toFixed(1)+" Tf"):"/Helv "+z2.toFixed(1)+" Tf 0 g")}}
async function make(o){if(window.PDFFILL_BHC&&o.mode!=="cart")o.mode="bhc";
  if(o.anag&&o.mode!=="cart"){var ah=anagHTML(o.anag);if(ah)o.extraHTML=ah+(o.extraHTML||"")}
  var meta=await ensure(o.key),L=PDFLib,N=L.PDFName.of;
  var pdf=await L.PDFDocument.load(b64(meta.b64),{updateMetadata:false}),ctx=pdf.context,form=pdf.getForm(),pages=pdf.getPages();
  var S=o.values||{},sig=o.sig||{};
  // --- indice dei campi
  var F={},refName=new Map();
  form.getFields().forEach(function(fl){var n=fl.getName(),af=fl.acroField,ws=af.getWidgets(),t=fl instanceof L.PDFTextField?"text":fl instanceof L.PDFCheckBox?"checkbox":fl instanceof L.PDFDropdown?"combobox":fl instanceof L.PDFRadioGroup?"radiobutton":fl instanceof L.PDFOptionList?"listbox":"button";
    var f={fl:fl,af:af,ws:ws,t:t,calc:""};F[n]=f;refName.set(ctx.getObjectRef(af.dict),n);
    var aa=af.dict.lookup(N("AA"));if(aa instanceof L.PDFDict){var c=aa.lookup(N("C"));if(c instanceof L.PDFDict)f.calc=jsText(L,c.lookup(N("JS")))}
    f.hidden0=ws.length>0&&ws.every(function(w){var x=w.dict.lookup(N("F"));return x&&(x.asNumber()&2)});
    f.pg=ws.map(function(w){var p=pdf.findPageForAnnotationRef(ctx.getObjectRef(w.dict));return pages.indexOf(p)});
    f.r=ws.length?ws[0].getRectangle():{x:0,y:0,width:100,height:20};
    if(t==="checkbox"||t==="radiobutton")f.on=ws.map(function(w){var v=w.getOnValue&&w.getOnValue();return v?v.decodeText():"Yes"});
    try{f.tu=jsText(L,af.dict.lookup(N("TU")))}catch(e){}});
  // --- valori di partenza: dati dell'app, altrimenti quelli del modello
  var V={},DISP={},COL={},RO={};
  Object.keys(F).forEach(function(n){var f=F[n],v=S[n];DISP[n]=f.hidden0?1:0;
    if(f.t==="checkbox"){V[n]=(v!=null&&v!==""&&v!=="Off"&&v!==false&&v!=="false")?(f.on[0]||"Yes"):(v==null?(f.fl.isChecked()?(f.on[0]||"Yes"):"Off"):"Off")}
    else if(f.t==="radiobutton"){V[n]=v!=null?String(v):(f.fl.getSelected()||"Off")}
    else if(v!=null&&typeof v!=="object"){V[n]=iso(String(v))}
    else{try{V[n]=f.t==="text"?(f.fl.getText()||""):f.t==="combobox"||f.t==="listbox"?((f.fl.getSelected()||[])[0]||""):""}catch(e){V[n]=""}}});
  // stato di visibilita' salvato dall'app: azzerato perche' il calcolo ricrei sempre colonne e sistemi visibili
  if("v_state" in V)V.v_state="";
  // --- script a livello documento (funzioni comuni) e calcoli, nell'ordine del modulo, in uno spazio separato dalla pagina
  var docJS="";try{var nm=pdf.catalog.lookup(N("Names"));var jsT=nm&&nm.lookup(N("JavaScript"));var arr=jsT&&jsT.lookup(N("Names"));
    if(arr)for(var i=1;i<arr.size();i+=2){var code=jsText(L,arr.lookup(i).lookup(N("JS")));if(code&&!/^\s*var REG_INFO/.test(code))docJS+=code+"\n;"}}catch(e){}
  var order=[];try{var co=pdf.catalog.lookup(N("AcroForm")).lookup(N("CO"));if(co)for(var k=0;k<co.size();k++){var nn=refName.get(co.get(k));if(nn&&F[nn].calc)order.push(nn)}}catch(e){}
  Object.keys(F).forEach(function(n){if(F[n].calc&&order.indexOf(n)<0)order.push(n)});
  var objs={};
  function fo(n){if(objs[n])return objs[n];var f=F[n];return objs[n]={name:n,
    get value(){var v=V[n];return v==null?"":v},get valueAsString(){return String(this.value)},set value(v){V[n]=v==null?"":String(v)},
    get display(){return DISP[n]||0},set display(v){DISP[n]=v},get hidden(){return DISP[n]===1},set hidden(v){DISP[n]=v?1:0},
    get readonly(){return !!RO[n]},set readonly(v){RO[n]=v},set textColor(c){COL[n]=c},get textColor(){return COL[n]||["G",0]},set fillColor(c){COL[n+"#bg"]=c},get fillColor(){return COL[n+"#bg"]||["T"]},
    set borderColor(c){},get borderColor(){return["T"]},set strokeColor(c){},get strokeColor(){return["T"]},set textSize(v){},get textSize(){return 0},set textFont(v){},
    get rect(){var r=f?f.r:{x:0,y:0,width:100,height:20};return[r.x,r.y+r.height,r.x+r.width,r.y]},get page(){return f?f.pg[0]:0},
    get type(){return f?f.t:"text"},setItems(a){},getItemAt(i){return""},get numItems(){return 0},
    checkThisBox(i,on){V[n]=on?((f&&f.on[0])||"Yes"):"Off"},isBoxChecked(){return V[n]&&V[n]!=="Off"}}}
  var doc={getField:function(n){return F[n]||V[n]!=null?fo(n):null},calculateNow:function(){},resetForm:function(){},print:function(){},mailDoc:function(){},get numPages(){return pages.length}};
  var disp={visible:0,hidden:1,noPrint:3,noView:2},color={black:["G",0],white:["G",1],red:["RGB",1,0,0],green:["RGB",0,1,0],blue:["RGB",0,0,1],transparent:["T"]},app={alert:function(){},beep:function(){}},util={printd:function(f,d){return d.toLocaleDateString("it-IT")}};
  var PAR=["display","color","app","util","getField"],FN=[];
  try{FN=new Function(PAR.join(","),docJS+"\nreturn ["+order.map(function(n){return "function(event){"+F[n].calc+"\n}"}).join(",")+"]").call(doc,disp,color,app,util,doc.getField)}
  catch(e){console.warn("calc",e);FN=order.map(function(n){try{return new Function(PAR.join(","),"return function(event){"+F[n].calc+"\n}").call(doc,disp,color,app,util,doc.getField)}catch(x){return null}})}
  for(var pass=0;pass<3;pass++)order.forEach(function(n,i){if(!FN[i])return;var ev={value:V[n]==null?"":V[n],target:fo(n),name:"Calculate",source:null};try{FN[i].call(doc,ev);V[n]=ev.value==null?"":String(ev.value)}catch(e){if(pass===2)console.warn("calc",n,e)}});
  if(window.PDFFILL_BHC&&meta.bhc&&meta.bhc.set)Object.keys(meta.bhc.set).forEach(function(n){V[n]=meta.bhc.set[n]});
  if(o.override)Object.keys(o.override).forEach(function(n){if(o.override[n]!=null)V[n]=String(o.override[n])});
  // --- copie per cliente e installatore: senza impostazioni tecniche riservate ai SAT autorizzati BHC
  var CP=window.PDFFILL_BHC||o.mode==="bhc"?"bhc":(o.mode==="cart"?"":(window.PDFFILL_COPY||"cli")),RULE=COPYR[o.key]&&COPYR[o.key][CP];
  if(RULE)Object.keys(V).forEach(function(n){if(RULE.re.test(n)&&!COPYK.test(n))V[n]=""});
  var STX=CP==="inst"?"COPIA PER L'INSTALLATORE - parametri di configurazione e del Service Tool riservati ai SAT autorizzati BHC, disponibili tramite il Servizio Assistenza":"COPIA PER IL CLIENTE - non contiene impostazioni tecniche riservate: parametri registrati dal SAT autorizzato BHC e disponibili su richiesta tramite il Servizio Assistenza";
  // --- coperture: pagine intere non usate e campi coperti
  var covers=Object.keys(F).filter(function(n){return /^cov_|(^|_)cov\d*$/.test(n)&&DISP[n]!==1});
  var dropPage={},rm=[];
  covers.forEach(function(c){var f=F[c],r=f.r,pi=f.pg[0],P=pages[pi];if(pi<0||!P)return;var sz=P.getSize();
    if(r.width*r.height>sz.width*sz.height*0.5){dropPage[pi]=1;return}
    Object.keys(F).forEach(function(n){if(n===c)return;var g=F[n];g.ws.forEach(function(w,k){if(g.pg[k]!==pi)return;var q=w.getRectangle();if(q.x>=r.x-1&&q.y>=r.y-1&&q.x+q.width<=r.x+r.width+1&&q.y+q.height<=r.y+r.height+1)rm.push(n)})})});
  // --- sezioni non applicabili (coperture a tutta larghezza con la barra del titolo sopra) e parti che servono solo nell'app: tolte dalla pagina, il resto sale
  var HIDE={yu:{12:[[487,600]]}},BANDS={};
  covers.forEach(function(c){var f=F[c],r=f.r,pi=f.pg[0],P=pages[pi];if(pi<0||!P||dropPage[pi])return;var sz=P.getSize();if(/^cov_fv\d+$/.test(c)){(BANDS[pi]=BANDS[pi]||[]).push([r.y-1,r.y+r.height+1]);return}if(r.width<sz.width*0.8)return;(BANDS[pi]=BANDS[pi]||[]).push([r.y,Math.min(sz.height,r.y+r.height+25)])});
  if(HIDE[o.key])Object.keys(HIDE[o.key]).forEach(function(pi){var P=pages[pi];if(!P)return;var H0=P.getSize().height;HIDE[o.key][pi].forEach(function(b){(BANDS[pi]=BANDS[pi]||[]).push([H0-b[1],H0-b[0]])})});
  if(o.hide)Object.keys(o.hide).forEach(function(pi){var P=pages[pi];if(!P||dropPage[pi])return;var H0=P.getSize().height;o.hide[pi].forEach(function(b){(BANDS[pi]=BANDS[pi]||[]).push([H0-b[1],H0-b[0]])})});
  var FZ=50,KEEP={};Object.keys(BANDS).forEach(function(pi){var H0=pages[pi].getSize().height,b=BANDS[pi].sort(function(a,c){return c[1]-a[1]}),cur=H0,k=[];
    b.forEach(function(x){if(x[1]<cur&&x[1]>FZ)k.push([Math.max(x[1],FZ),cur]);cur=Math.min(cur,Math.max(x[0],FZ))});if(cur>FZ)k.push([FZ,cur]);
    var body=k.reduce(function(t,x){return t+Math.max(0,Math.min(x[1],H0-100)-x[0])},0);if(body<30&&pi<(meta.cart==null?1e9:meta.cart))dropPage[pi]=1;else KEEP[pi]=k});
  // --- cartolina garanzia VRF Set Free: spunta la serie installata dal modello dell'unità esterna del verbale
  if(F.cg_ser_max||F.cg_ser_pro||F.cg_ser_mini){var mm=Object.keys(V).filter(function(n){return !/^cg_ser_/.test(n)}).map(function(n){return String(V[n]==null?"":V[n])}).join(" ").toUpperCase();
    V.cg_ser_max=/FSXNS2E/.test(mm)?"Yes":"Off";V.cg_ser_pro=/FSXNP2E/.test(mm)?"Yes":"Off";V.cg_ser_mini=/RAS-\d+FS[VX]?NME/.test(mm)?"Yes":"Off"}
  // valori imposti dalla pagina dopo i calcoli del modello (es. cartolina VRF con più sistemi: dicitura generica)
  if(o.force)Object.keys(o.force).forEach(function(k){if(k in V)V[k]=o.force[k]});
  // --- scrittura dei valori
  Object.keys(F).forEach(function(n){var f=F[n],v=V[n];if(f.t==="button"){rm.push(n);return}if(DISP[n]===1){rm.push(n);return}
    try{if(f.t==="text"){if(sig[n]){return}if(v!=null&&v!==""){var tx=PT(String(v));try{FIT(f,tx)}catch(e){}f.fl.setText(tx)}else f.fl.setText("")}
      else if(f.t==="checkbox"){if(v&&v!=="Off")f.fl.check();else f.fl.uncheck()}
      else if(f.t==="combobox"){if(v){v=PT(String(v));if(f.fl.getOptions().indexOf(v)<0)f.fl.addOptions([v]);f.fl.select(v)}}
      else if(f.t==="listbox"){if(v){v=PT(String(v));if(f.fl.getOptions().indexOf(v)<0)f.fl.addOptions([v]);f.fl.select(v)}}
      else if(f.t==="radiobutton"){if(v&&v!=="Off")f.fl.select(String(v))}
      var c=COL[n];if(c&&c[0]==="RGB"&&f.t==="text"){var da=f.af.getDefaultAppearance()||"/Helv 0 Tf 0 g";f.af.setDefaultAppearance(da.replace(/[\d.]+\s+[\d.]+\s+[\d.]+\s+rg|[\d.]+\s+g(?=\s|$)/,c[1]+" "+c[2]+" "+c[3]+" rg"))}
      var b=COL[n+"#bg"];if(b&&b[0]==="RGB")f.ws.forEach(function(w){w.getOrCreateAppearanceCharacteristics().setBackgroundColor([b[1],b[2],b[3]])})}catch(e){console.warn(n,e)}});
  // --- spazi di rispetto (modelli Yutaki / Utopia / Mini Set Free): sezione ricomposta, disegno reale della configurazione in grande a sinistra
  //     e tabella compatta a destra; tolta la riga "Evidenzia sul disegno" (serve solo nell'app); righe "File" e "g" solo con installazione su più file
  try{if(F.sp_a&&F.spf_a_b&&F.spf_e_b&&F.sp_es&&F.sp_es.r.x>F.spf_e_b.r.x&&typeof window.spSvg==="function"&&F.sp_a.pg[0]>=0&&pages[F.sp_a.pg[0]]){var SPP=pages[F.sp_a.pg[0]];
    var hv3=await pdf.embedFont(L.StandardFonts.Helvetica),hb3=await pdf.embedFont(L.StandardFonts.HelveticaBold),hi3=await pdf.embedFont(L.StandardFonts.HelveticaOblique);
    var NAV=L.rgb(0.12,0.17,0.27),GRY=L.rgb(0.45,0.45,0.45),BRD=L.rgb(0.75,0.78,0.82);
    var yB=F.sp_es.r.y,yT=F.spf_a_b.r.y+F.spf_a_b.r.height+22,X0=36,X1=559,BX1=356,TX=366;
    SPP.drawRectangle({x:X0-4,y:yB-2,width:X1-X0+8,height:yT-yB+3,color:L.rgb(1,1,1)});
    // riquadro con il disegno
    SPP.drawRectangle({x:X0,y:yB,width:BX1-X0,height:yT-yB,borderColor:BRD,borderWidth:0.6});
    SPP.drawText(PT("Vista dall'alto (distanze in mm)"),{x:X0+5,y:yT-11,size:7.5,font:hi3,color:GRY});
    var sv=String(window.spSvg()).replace('<svg id="spsvg"','<svg xmlns="http://www.w3.org/2000/svg"'),vb=/viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(sv);
    if(vb){var SW=+vb[1],SH=+vb[2],K4=4;sv=sv.replace(/style="[^"]*"/,'width="'+SW+'" height="'+SH+'" style="font:11px Arial,Helvetica,sans-serif"');
      var im0=new Image();im0.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(sv);await im0.decode();var cv=document.createElement("canvas");cv.width=SW*K4;cv.height=SH*K4;
      var cx2=cv.getContext("2d");cx2.fillStyle="#fff";cx2.fillRect(0,0,cv.width,cv.height);cx2.drawImage(im0,0,0,cv.width,cv.height);
      var spng=await pdf.embedPng(cv.toDataURL("image/png")),ax=X0+4,aw=BX1-X0-8,ay=yB+3,ah=yT-yB-17,sc2=Math.min(aw/SW,ah/SH),iw2=SW*sc2,ih2=SH*sc2;
      SPP.drawImage(spng,{x:ax+(aw-iw2)/2,y:ay+(ah-ih2)/2,width:iw2,height:ih2})}
    // tabella compatta
    var mv=function(n,x,y,w,h){var f=F[n];if(!f)return;f.ws.forEach(function(wd){var r=wd.getRectangle();wd.setRectangle({x:x,y:y,width:w,height:h||r.height})})};
    var tx=function(t,x,y,o){SPP.drawText(PT(t),{x:x,y:y,size:(o&&o.s)||7.5,font:(o&&o.b)?hb3:hv3,color:(o&&o.c)||L.rgb(0.13,0.13,0.13)})};
    var FX=TX+74,FW=40,MX=FX+FW+15,MW=X1-MX,y=yT-12;
    tx("Distanza",TX,y,{b:1,c:NAV,s:7.5});tx("Misurata",FX,y,{b:1,c:NAV,s:7.5});tx("Minimo da manuale",MX,y,{b:1,c:NAV,s:7.5});y-=17;
    var multi=/pi\u00f9 file|piu file/i.test(String(V.sp_conf||""));
    [["a","a - retro"],["b","b - lato sinistro"],["c","c - lato destro"],["d","d - fronte"],["e","e - sopra (libero)"]].forEach(function(q){
      tx(q[1],TX,y+3.5);mv("sp_"+q[0],FX,y,FW,13);tx("mm",FX+FW+2,y+3.5,{s:6.5});mv("sp_"+q[0]+"_min",MX,y,MW,13);y-=16});
    tx("Installazione",TX,y+3.5,{b:1,c:NAV});mv("sp_conf",TX+52,y,X1-TX-52,13);try{FIT(F.sp_conf,PT(String(V.sp_conf||"")))}catch(e){}y-=16;tx("N° unità",TX,y+3.5);mv("sp_n",FX,y,FW,13);y-=16;
    var row=function(q,l){tx(l,TX,y+3.5);mv("sp_"+q,FX,y,FW,13);tx("mm",FX+FW+2,y+3.5,{s:6.5});mv("sp_"+q+"_min",MX,y,MW,13);y-=16};row("f","f - tra le unità");
    if(multi){tx("File",TX,y+3.5);mv("sp_dir",FX,y,X1-FX,13);y-=16;row("g","g - tra le file")}else["sp_dir","sp_g","sp_g_min"].forEach(function(n){if(F[n])rm.push(n)});
    var eh=Math.max(18,Math.min(46,y+12-yB-2));mv("sp_es",TX,y+12-eh-2,X1-TX,eh);try{FIT(F.sp_es,PT(String(V.sp_es||"")))}catch(e){}
    Object.keys(F).forEach(function(n){if(/^spf_/.test(n))rm.push(n)});if(F.sp_sel)rm.push("sp_sel")}
    // altri modelli (es. Samurai): solo la riga "Evidenzia sul disegno" tolta
    else if(F.sp_sel&&F.sp_conf&&F.sp_sel.pg[0]>=0){var rs2=F.sp_sel.r,P2=pages[F.sp_sel.pg[0]],x2=F.sp_conf.r.x-46;if(P2){P2.drawRectangle({x:x2,y:rs2.y-1,width:rs2.x+rs2.width-x2+2,height:rs2.height+2,color:L.rgb(1,1,1)});rm.push("sp_sel")}}
  }catch(e){console.warn("spazi",e)}
  // --- firme: immagine nel riquadro
  for(var k2 in sig){var f2=F[k2];if(!f2||!sig[k2])continue;try{var png=await pdf.embedPng(sig[k2]);
    f2.ws.forEach(function(w,i){var r=w.getRectangle(),P=pages[f2.pg[i]];if(!P)return;var sc=Math.min((r.width-4)/png.width,(r.height-4)/png.height),iw=png.width*sc,ih=png.height*sc;P.drawImage(png,{x:r.x+(r.width-iw)/2,y:r.y+(r.height-ih)/2,width:iw,height:ih})});rm.push(k2)}catch(e){console.warn("firma",k2,e)}}
  rm.forEach(function(n){try{form.removeField(F[n].fl)}catch(e){}});
  var helv=await pdf.embedFont(L.StandardFonts.Helvetica),hb=await pdf.embedFont(L.StandardFonts.HelveticaBold);
  try{form.updateFieldAppearances(helv)}catch(e){console.warn(e)}
  // MOD 06.3: la sezione "Riservato BHC / Hitachi Service" (campi dt_hs_*) resta compilabile nella copia che arriva a BHC
  var HSF=[];if(o.key==="063"&&o.mode!=="cart")Object.keys(F).forEach(function(n){if(!/^dt_(hs|bb)_/.test(n)||rm.indexOf(n)>=0)return;var f=F[n];
    f.ws.forEach(function(w,k){var t=f.t,op=null,v="";try{if(t==="combobox"){op=f.fl.getOptions();v=(f.fl.getSelected()||[])[0]||""}else if(t==="text")v=f.fl.getText()||"";else if(t==="checkbox")v=f.fl.isChecked()}catch(e){}HSF.push({n:n,t:t,pg:f.pg[k],r:w.getRectangle(),op:op,v:v})})});
  form.flatten();
  // via i riferimenti ai campi eliminati rimasti nelle pagine
  pdf.getPages().forEach(function(pg){var an=pg.node.lookup(N("Annots"));if(!(an instanceof L.PDFArray))return;var keep=[];
    for(var i=0;i<an.size();i++){var r=an.get(i);if(r instanceof L.PDFRef){if(pdf.context.lookup(r))keep.push(r)}else keep.push(r)}
    if(keep.length)pg.node.set(N("Annots"),pdf.context.obj(keep));else pg.node.delete(N("Annots"))});
  try{pdf.catalog.delete(N("OpenAction"));var nm2=pdf.catalog.lookup(N("Names"));if(nm2)nm2.delete(N("JavaScript"))}catch(e){}
  // --- foto nei riquadri del modulo (MOD 06.3)
  var FPL={};if(meta.fotobox&&window.FOTO&&FOTO.list&&o.mode!=="cart"){var FL=FOTO.list();
    for(var q=0;q<meta.fotobox.length;q++){var fb=meta.fotobox[q],ph=FL.filter(function(f){return f.cat===fb[0]&&!FPL[f.id]})[0];if(!ph)continue;
      try{var im=await pdf.embedJpg(b64(ph.data.split(",")[1])),P0=pages[fb[1]],Hh=P0.getSize().height,r=fb[2],bw=r[2]-r[0]-4,bh=r[3]-r[1]-4,sc=Math.min(bw/ph.w,bh/ph.h),iw=ph.w*sc,ih=ph.h*sc;
        P0.drawRectangle({x:r[0]+0.5,y:Hh-r[3]+0.5,width:r[2]-r[0]-1,height:r[3]-r[1]-1,color:L.rgb(1,1,1)});
        P0.drawImage(im,{x:r[0]+(r[2]-r[0]-iw)/2,y:Hh-r[3]+(r[3]-r[1]-ih)/2,width:iw,height:ih});FPL[ph.id]=1}catch(e){console.warn("foto",e)}}}
  if(o.mode==="bhc"&&meta.bhc&&meta.bhc.cover){meta.bhc.cover.forEach(function(c){var P0=pages[c[0]],Hh=P0.getSize().height,r=c[1];
    P0.drawRectangle({x:r[0],y:Hh-r[3],width:r[2]-r[0],height:r[3]-r[1],color:L.rgb(1,1,1)});
    if(c[2])P0.drawText(c[2],{x:r[0]+6,y:Hh-r[1]-10,size:7,font:helv,color:L.rgb(0.4,0.43,0.48)})})}
  // --- pagine da includere
  var NP=pdf.getPageCount(),cart=meta.cart==null?NP:meta.cart,ver=[],car=[];
  for(var p=0;p<NP;p++){if(dropPage[p])continue;if(p<cart)ver.push(p);else car.push(p)}
  if(o.mode==="cli"&&meta.sat){ver=ver.filter(function(p){return meta.sat.indexOf(p)<0})}
  if(o.mode==="cli"&&meta.cli){var keep={};meta.cli.forEach(function(r){for(var x=r[0];x<=r[1];x++)keep[x]=1});ver=ver.filter(function(p){return keep[p]});car=car.filter(function(p){return keep[p]})}
  if(o.mode==="cart"){ver=[]}
  if(RULE&&RULE.drop){ver=ver.filter(function(p){return RULE.drop.indexOf(p)<0})}
  if(o.pages){ver=ver.filter(function(p){return o.pages.indexOf(p)>=0})}
  if(o.noCart)car=[];
  if(o.cartRange)car=car.filter(function(p){return p>=o.cartRange[0]&&p<=o.cartRange[1]});
  // copia per Bosch / SAT: della cartolina restano la scheda cliente e la ricevuta firmata (pagine con i campi), senza le condizioni di garanzia
  if(car.length&&(o.mode==="bhc"||o.cartShort||(o.mode==="cart"&&window.PDFFILL_BHC))){var WPG={};Object.keys(F).forEach(function(n){F[n].pg.forEach(function(pi){WPG[pi]=(WPG[pi]||0)+1})});car=car.filter(function(p){return (WPG[p]||0)>=5})}
  // ordine delle pagine (es. Utopia: per ogni unità prima il circuito e poi i parametri del display)
  if(o.order){var rk=function(p){var i=o.order.indexOf(p);return i<0?1000+p:i};ver.sort(function(a,b){return rk(a)-rk(b)})}
  // copia per Bosch / SAT: senza le informative, restano consensi e firme
  var BH=o.mode==="bhc"&&meta.bhc?meta.bhc:null;
  if(BH){ver=ver.filter(function(p){return (BH.drop||[]).indexOf(p)<0})}
  var out=await L.PDFDocument.create(),cp;helv=await out.embedFont(L.StandardFonts.Helvetica);hb=await out.embedFont(L.StandardFonts.HelveticaBold);
  var addExtra=async function(){var FO=window.FOTO;
    if(o.extraHTML&&window.PDFK){var box=document.createElement("div");box.style.display="none";box.innerHTML=o.extraHTML;document.body.appendChild(box);window.FOTO=null;
      try{var jd=PDFK.make(box,{title:o.title,code:o.code,cliente:o.cliente,noEnc:true});var ex=await L.PDFDocument.load(jd.output("arraybuffer"));(await out.copyPages(ex,ex.getPageIndices())).forEach(function(pg){out.addPage(pg)})}finally{window.FOTO=FO;box.remove()}}
    if(o.mode!=="cart"&&!o.noPhoto&&FO&&FO.count()>Object.keys(FPL).length&&window.jspdf){var jp=new window.jspdf.jsPDF({unit:"mm",format:"a4",compress:true});FO.addPages(jp,FPL);jp.deletePage(1);var ph=await L.PDFDocument.load(jp.output("arraybuffer"));(await out.copyPages(ph,ph.getPageIndices())).forEach(function(pg){out.addPage(pg)})}};
  if(o.extraFirst)await addExtra();
  var VS=out.getPageCount();
  if(ver.length){cp=await out.copyPages(pdf,ver);for(var i=0;i<cp.length;i++){var pg=cp[i];
    if(BH&&BH.inst&&ver[i]===BH.inst.src){var sp=pdf.getPage(ver[i]),sz=sp.getSize(),W=sz.width,H=sz.height,c=BH.inst.clip;pg=out.addPage([W,H]);
      var e1=await out.embedPage(sp,{left:0,right:W,top:H,bottom:H-BH.inst.hdr}),e2=await out.embedPage(sp,{left:0,right:W,top:H-c[0],bottom:H-c[1]});
      pg.drawPage(e1,{x:0,y:H-BH.inst.hdr});pg.drawPage(e2,{x:0,y:H-96-(c[1]-c[0])});
      pg.drawRectangle({x:330,y:H-54,width:238,height:34,color:L.rgb(1,1,1)});
      var nv=L.rgb(0.122,0.169,0.271),t1="Dichiarazioni e consensi",t2="Reg. UE 2016/679 (GDPR)";
      pg.drawText(t1,{x:559.6-hb.widthOfTextAtSize(t1,10),y:H-37,size:10,font:hb,color:nv});pg.drawText(t2,{x:559.6-helv.widthOfTextAtSize(t2,7),y:H-48,size:7,font:helv,color:L.rgb(0.4,0.43,0.48)});
      var y0=H-96-(c[1]-c[0])-22;["Copia per Bosch / SAT: le informative privacy complete (cliente finale e ditta installatrice) sono nel modulo","inviato alla ditta installatrice e nei MOD 09.1 / 09.2. Qui restano le dichiarazioni, i consensi e le firme."].forEach(function(t,k){pg.drawText(t,{x:42,y:y0-k*10,size:7.6,font:helv,color:nv})});
      continue}
    if(KEEP[ver[i]]&&!(BH&&BH.inst&&ver[i]===BH.inst.src)){var sp2=pdf.getPage(ver[i]),sz2=sp2.getSize(),W2=sz2.width,H2=sz2.height,yy=H2;pg=out.addPage([W2,H2]);
      for(var q2=0;q2<KEEP[ver[i]].length;q2++){var kk=KEEP[ver[i]][q2],e3=await out.embedPage(sp2,{left:0,right:W2,top:kk[1],bottom:kk[0]});yy-=kk[1]-kk[0];pg.drawPage(e3,{x:0,y:yy})}
      var e4=await out.embedPage(sp2,{left:0,right:W2,top:FZ,bottom:0});pg.drawPage(e4,{x:0,y:0})}
    else out.addPage(pg);if(RULE&&STX){try{var psz=pg.getSize();pg.drawRectangle({x:20,y:1.5,width:psz.width-40,height:9,color:L.rgb(1,1,1)});pg.drawText(STX,{x:(psz.width-hb.widthOfTextAtSize(STX,6.3))/2,y:3.6,size:6.3,font:hb,color:L.rgb(0.75,0.1,0.1)})}catch(e){}}
    var CPL=o.mode==="cart"?"":CP==="bhc"?"COPIA PER BOSCH / SAT":CP==="inst"?"COPIA PER L'INSTALLATORE":CP==="cli"?"COPIA PER IL CLIENTE":"";
    var UT=[CPL,o.unit||(o.bands&&o.bands[ver[i]])].filter(Boolean).join("   ·   ");if(UT){try{var usz=pg.getSize(),ut=String(UT),uw=hb.widthOfTextAtSize(ut,8.5);pg.drawRectangle({x:0,y:usz.height-14,width:usz.width,height:14,color:L.rgb(1,0.957,0.761)});pg.drawRectangle({x:0,y:usz.height-14.6,width:usz.width,height:0.8,color:L.rgb(0.878,0.659,0)});pg.drawText(ut,{x:(usz.width-uw)/2,y:usz.height-10.2,size:8.5,font:hb,color:L.rgb(0.35,0.24,0)})}catch(e){}}
    var ft=meta.foot&&meta.foot[ver[i]];
    if(ft&&ver.length!==cart){var tx="Pagina "+(i+1)+" di "+ver.length,fnt=ft[4]?hb:helv,tw=fnt.widthOfTextAtSize(tx,ft[3]);
      pg.drawRectangle({x:ft[0]-ft[5]-4,y:ft[1]-2,width:ft[5]+8,height:ft[3]+4,color:L.rgb(1,1,1)});pg.drawText(tx,{x:ft[0]-tw,y:ft[2],size:ft[3],font:fnt,color:L.rgb(ft[6][0],ft[6][1],ft[6][2])})}}}
  // allegati (pagine extra) e foto, prima della cartolina (o prima delle pagine del modulo con extraFirst)
  if(!o.extraFirst)await addExtra();
  if(car.length){var SCH={};Object.keys(F).forEach(function(n){if(/^[gh]_palazzina$/.test(n))F[n].pg.forEach(function(pi){SCH[pi]=1})});
    var cps=await out.copyPages(pdf,car);for(var ci=0;ci<cps.length;ci++){out.addPage(cps[ci]);if(SCH[car[ci]]&&o.units&&o.units.length)await unitsPages(L,out,pdf,car[ci],o.units,o.cartCode||(o.mode==="cart"?o.code:""),-1)}}
  if(o.mode!=="cart"&&/^MOD (0[1-5]\.1|06\.4)$/.test(o.code||"")&&o.values){try{var dv={};Object.keys(o.values).forEach(function(k){var v=o.values[k];if(v!==""&&v!=null&&typeof v!=="function")dv[k]=v});out.getInfoDict().set(N("BHCData"),L.PDFHexString.fromText(JSON.stringify({v:1,code:o.code,s:dv})));
    // MOD 06.4: copia dei dati in chiaro (ASCII) per il registro manutenzioni Excel, che la legge senza Acrobat
    if(o.code==="MOD 06.4"){var js=JSON.stringify({v:1,code:o.code,s:dv}).replace(/[\u007f-\uffff]/g,function(c){return "\\u"+("000"+c.charCodeAt(0).toString(16)).slice(-4)});out.catalog.set(N("BHCDataRaw"),out.context.register(out.context.stream("%BHCDATA%"+js+"%BHCEND%")))}}catch(e){console.warn(e)}}
  if(HSF.length){try{var f2=out.getForm(),seen={};HSF.forEach(function(h){var vi=ver.indexOf(h.pg);if(vi<0||KEEP[h.pg]||seen[h.n])return;seen[h.n]=1;var P2=out.getPage(VS+vi),r=h.r,box={x:r.x,y:r.y,width:r.width,height:r.height,font:helv,backgroundColor:L.rgb(1,0.97,0.77),borderColor:L.rgb(0.45,0.45,0.45),borderWidth:0.6};
      if(h.t==="combobox"){var dd=f2.createDropdown(h.n);var ops=(h.op||[]).filter(function(x){return x&&x.trim()});if(ops.length)dd.addOptions(ops);dd.enableEditing();if(h.v&&ops.indexOf(h.v)>=0)dd.select(h.v);dd.addToPage(P2,box);dd.setFontSize(8)}
      else if(h.t==="checkbox"){var cb=f2.createCheckBox(h.n);cb.addToPage(P2,box);if(h.v)cb.check()}
      else if(h.t==="text"){var tf=f2.createTextField(h.n);if(r.height>20)tf.enableMultiline();if(h.v)tf.setText(String(h.v));tf.addToPage(P2,box);tf.setFontSize(8)}});
    f2.updateFieldAppearances(helv)}catch(e){console.warn("campi BHC",e)}}
  if(o.mode!=="cart"&&o.code&&window.PR&&PR.get){try{var pp=PR.get();pp._pdf=pp._pdf||{};pp._pdf[o.code]=new Date().toISOString();PR.set(pp)}catch(e){}}
  out.setTitle((o.mode==="cart"?"Cartolina garanzia - ":"")+o.code+" - "+o.title+(o.cliente?" - "+o.cliente:""));out.setAuthor("Bosch Home Comfort Cooling and Heating SAS");out.setCreator("Hitachi Cooling & Heating - app Moduli Service");
  return out.save()}
// copie semplificate per cliente e installatore (documento con i soli dati compilati) + cartolina completa solo per il cliente.
// o: {lv:"cli"|"inst", title, code, cliente, name, sections:[{h, rows:[[etichetta,valore],...]} | {h, head:[...], table:[[...]]} | {h, html} | {html}],
//     esito:{auto, conf, motivi}, firme:[[etichetta, nome, dataURL]], cart:{...opzioni make in modo cart} }
var esc2=function(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
function esitoSint(e){e=String(e||"");return /NON CONFORME/.test(e)?"Primo avviamento non conforme: il tecnico SAT ha indicato le attività da completare.":/RISERVA|COMPLETARE/.test(e)?"Primo avviamento eseguito con riserva: alcune verifiche vanno completate o controllate.":/CONFORME/.test(e)?"Primo avviamento eseguito: impianto conforme.":""}
// pagina dell'informativa privacy per il cliente presa dal modello del verbale (pagina senza campi)
async function privPage(key,page){var meta=await ensure(key),L=PDFLib;var src=await L.PDFDocument.load(b64(meta.b64),{updateMetadata:false}),out=await L.PDFDocument.create();
  var pg=(await out.copyPages(src,[page]))[0];try{pg.node.delete(L.PDFName.of("Annots"))}catch(e){}out.addPage(pg);try{pg.drawRectangle({x:440,y:18,width:125,height:18,color:L.rgb(1,1,1)})}catch(e){}return out.save()}
function privHTML(c){return "<h2>Privacy</h2><table>"+c.map(function(x){return "<tr><td style=\"width:9mm;text-align:center\"><b>"+(x[1]?"X":"&nbsp;")+"</b></td><td>"+esc2(x[0])+"</td></tr>"}).join("")+"</table><p style=\"font-size:8pt\">L'informativa sul trattamento dei dati personali (Reg. UE 2016/679) è nella pagina seguente.</p>"}
async function simpleCopy(o){var inst=o.lv==="inst",lab=inst?"COPIA PER L'INSTALLATORE":"COPIA PER IL CLIENTE",iso2=function(v){return /^\d{4}-\d\d-\d\d$/.test(v)?v.split("-").reverse().join("/"):v};
  var h="<h1>"+esc2(o.h1||"Verbale di primo avviamento")+"</h1><p><b>"+lab+"</b> · "+esc2(o.code)+(o.sub?" · "+esc2(o.sub):"")+"</p>";
  (o.sections||[]).forEach(function(s){if(!s)return;
    if(s.rows){var r=s.rows.filter(function(x){return x&&x[1]!=null&&String(x[1]).trim()!==""});if(!r.length)return;var t="";for(var i=0;i<r.length;i+=2){var b=r[i+1]||["",""];t+="<tr><th>"+esc2(r[i][0])+"</th><td>"+esc2(iso2(String(r[i][1])))+"</td><th>"+esc2(b[0])+"</th><td>"+esc2(iso2(String(b[1])))+"</td></tr>"}h+=(s.h?"<h2>"+esc2(s.h)+"</h2>":"")+"<table>"+t+"</table>";return}
    if(s.table){if(!s.table.length||(s.units&&!inst&&o.cart))return;h+=(s.h?"<h2>"+esc2(s.h)+"</h2>":"")+"<table><tr>"+s.head.map(function(x){return "<th>"+esc2(x)+"</th>"}).join("")+"</tr>"+s.table.map(function(r){return "<tr>"+r.map(function(x){return "<td>"+esc2(x==null||x===""?"-":x)+"</td>"}).join("")+"</tr>"}).join("")+"</table>";return}
    if(s.html){h+=(s.h?"<h2>"+esc2(s.h)+"</h2>":"")+s.html}});
  if(o.esito){var e=o.esito;h+="<h2>Esito del primo avviamento</h2><p class=\"es\">"+esc2(e.conf||esitoSint(e.auto)||"-")+"</p>";
    if(inst&&e.motivi)h+="<table><tr><th>Dettaglio dell'esito</th></tr>"+String(e.motivi).split(" | ").map(function(z){return "<tr><td>"+esc2(z)+"</td></tr>"}).join("")+"</table>"}
  if(o.note)h+="<h2>Note del tecnico</h2><p>"+esc2(o.note)+"</p>";
  if(!inst&&o.privacy&&o.privacy.cons)h+=privHTML(o.privacy.cons);
  if(o.firme&&o.firme.length)h+="<h2>Firme</h2><table><tr>"+o.firme.map(function(f){return "<th>"+esc2(f[0])+(f[1]?": "+esc2(f[1]):"")+"</th>"}).join("")+"</tr><tr>"+o.firme.map(function(f){return "<td>"+(f[2]?"<img src=\""+f[2]+"\">":"")+"</td>"}).join("")+"</tr></table>";
  if(o.after)h+=o.after;
  h+="<p style=\"font-size:8pt\">"+(inst?"Copia per la ditta installatrice: i parametri di configurazione e del Service Tool sono registrati dal SAT autorizzato e disponibili tramite il Servizio Assistenza.":"Copia per il cliente: il verbale completo con i parametri tecnici è conservato dal SAT autorizzato e da Bosch Home Comfort.")+"</p>";
  if(!window.PDFLib)await new Promise(function(ok,ko){var sc=document.createElement("script");sc.src="lib/pdf-lib.min.js";sc.onload=ok;sc.onerror=function(){ko(new Error("libreria PDF mancante"))};document.head.appendChild(sc)});
  var box=document.createElement("div");box.style.display="none";box.innerHTML=h;document.body.appendChild(box);var FO=window.FOTO,d;window.FOTO=null;
  try{d=PDFK.make(box,{title:o.title+" - "+(inst?"copia installatore":"copia cliente"),code:o.code,cliente:o.cliente,noEnc:true})}finally{window.FOTO=FO;box.remove()}
  var parts=[new Uint8Array(d.output("arraybuffer"))];
  if(!inst&&o.privacy){try{parts.push(await privPage(o.privacy.key,o.privacy.page))}catch(er){console.warn("informativa",er)}}
  if(!inst&&o.cart){try{var c=Object.assign({mode:"cart"},o.cart);var sv=window.PDFFILL_COPY;window.PDFFILL_COPY="";try{parts.push(await make(c))}finally{window.PDFFILL_COPY=sv}}catch(er){console.warn("cartolina",er)}}
  var bytes=await merge(parts,o.code+" - "+o.title+" - "+(inst?"copia installatore":"copia cliente")+(o.cliente?" - "+o.cliente:""));
  return shareBytes(bytes,(o.name||"verbale")+(inst?"_installatore":"_cliente"))}
// cartolina garanzia: pagina "Elenco delle unità" (modello e matricola di U.E. e U.I.) dopo la scheda cliente.
// rows: [{t:"U.E."|"U.I."|..., n, m (modello), s (matricola), x (sistema / note)}]; src/sp: pagina della scheda (per l'intestazione)
async function unitsPages(L,out,src,sp,rows,code,at){rows=(rows||[]).filter(function(r){return r&&(r.m||r.s)});if(!rows.length)return 0;
  var helv=await out.embedFont(L.StandardFonts.Helvetica),hb=await out.embedFont(L.StandardFonts.HelveticaBold);
  var SAFE=function(t){return String(t==null?"":t).replace(/[‐-―−]/g,"-").replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[^\x20-\x7E\xA0-\xFF]/g,"?")};
  var fit=function(t,f,sz,w){t=SAFE(t);if(f.widthOfTextAtSize(t,sz)<=w)return t;while(t.length>1&&f.widthOfTextAtSize(t+"...",sz)>w)t=t.slice(0,-1);return t+"..."};
  if(src===out){var td=await L.PDFDocument.create();td.addPage((await td.copyPages(src,[sp]))[0]);src=td;sp=0}
  var P0=src.getPage(sp),sz=P0.getSize(),W=sz.width,H=sz.height,hdr=await out.embedPage(P0,{left:0,right:W,top:H,bottom:H-92});
  var NV=L.rgb(0.122,0.169,0.271),GR=L.rgb(0.4,0.43,0.48),RD=L.rgb(0.886,0,0.082),TB=L.rgb(0.19,0.33,0.55),T1=L.rgb(0.93,0.95,0.98),YL=L.rgb(1,0.973,0.82);
  var ex=rows.some(function(r){return r.x}),C=ex?[36,66,112,268,424,559]:[36,66,112,300,559],RH=17,PER=Math.floor((H-150-60)/RH)-1,np=Math.ceil(rows.length/PER);
  var CNT={},ORD=[],LB={"U.E.":["unità esterna","unità esterne"],"U.I.":["unità interna","unità interne"],"Modulo":["modulo","moduli"],"Serbatoio":["serbatoio","serbatoi"],"Controller":["controller","controller"],"CH-Box":["CH-Box","CH-Box"]};
  rows.forEach(function(r){var t=r.t||"";if(!CNT[t]){CNT[t]=0;ORD.push(t)}CNT[t]++});var cnt=ORD.map(function(t){var l=LB[t]||[t,t];return CNT[t]+" "+l[CNT[t]>1?1:0]}).join(", ");
  for(var k=0;k<np;k++){var pg=at>=0?out.insertPage(at+k,[W,H]):out.addPage([W,H]);pg.drawPage(hdr,{x:0,y:H-92});
    var y=H-122;pg.drawText("Elenco delle unità coperte dalla garanzia".replace("à","à"),{x:36,y:y,size:17,font:hb,color:NV});
    pg.drawText(SAFE("Allegato alla cartolina garanzia - "+cnt+(np>1?" - foglio "+(k+1)+" di "+np:"")),{x:36,y:y-15,size:8.5,font:helv,color:GR});
    pg.drawRectangle({x:36,y:y-22,width:46,height:2.4,color:RD});
    y-=44;var hd=ex?["N.","Tipo","Modello","Matricola","Sistema / note"]:["N.","Tipo","Modello","Matricola"];
    pg.drawRectangle({x:C[0],y:y-4,width:C[C.length-1]-C[0],height:RH,color:TB});hd.forEach(function(t,i){pg.drawText(t,{x:C[i]+4,y:y+1.5,size:8.5,font:hb,color:L.rgb(1,1,1)})});
    rows.slice(k*PER,(k+1)*PER).forEach(function(r,j){y-=RH;if(j%2)pg.drawRectangle({x:C[0],y:y-4,width:C[C.length-1]-C[0],height:RH,color:T1});
      var v=[String(k*PER+j+1),r.t||"",r.m||"",r.s||"",r.x||""];v.slice(0,hd.length).forEach(function(t,i){var f=i===2?hb:helv;pg.drawText(fit(t,f,8.6,C[i+1]-C[i]-8),{x:C[i]+4,y:y+1.5,size:8.6,font:f,color:NV})});
      pg.drawLine({start:{x:C[0],y:y-4},end:{x:C[C.length-1],y:y-4},thickness:0.4,color:L.rgb(0.8,0.83,0.88)})});
    if(k===np-1){y-=RH+14;["Le unità elencate sono quelle registrate nel verbale di primo avviamento; la garanzia si applica a ciascuna unità secondo le","Condizioni Generali di Garanzia. Il modello e la matricola sono riportati sulla targhetta dell'unità."].forEach(function(t,i){pg.drawText(SAFE(t),{x:36,y:y-i*10,size:7.6,font:helv,color:GR})})}
    pg.drawLine({start:{x:36,y:42},end:{x:W-36,y:42},thickness:0.5,color:RD});
    pg.drawText("Bosch Home Comfort Cooling and Heating SAS  -  Via Marcantonio Colonna, 35  -  20149 Milano (MI)  -  www.hitachiaircon.com",{x:36,y:30,size:6.5,font:helv,color:GR})}
  return np}
async function share(o){if(o.mode!=="cart"&&window.FOTO&&FOTO.check&&!FOTO.check())return;var bytes;try{bytes=await make(o)}catch(e){console.error(e);alert("Errore nella generazione del PDF: "+e.message);return}
  return shareBytes(bytes,o.name)}
// unisce più PDF generati (es. verbali delle unità in cascata) in un unico file
async function merge(list,title){var L=PDFLib,out=await L.PDFDocument.create();for(var i=0;i<list.length;i++){var d=await L.PDFDocument.load(list[i]);(await out.copyPages(d,d.getPageIndices())).forEach(function(p){out.addPage(p)})}if(title)out.setTitle(title);out.setAuthor("Bosch Home Comfort Cooling and Heating SAS");return out.save()}
async function shareBytes(bytes,name){
  var fn=String(name||"modulo").replace(/[^\w-]+/g,"_")+".pdf",blob=new Blob([bytes],{type:"application/pdf"}),file=new File([blob],fn,{type:"application/pdf"});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:fn});return}}catch(e){if(e.name==="AbortError")return}
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fn;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000)}
// modulo compilabile (non bloccato) con alcuni campi già scritti: per inviarlo all'installatore
async function prefill(key,values){var meta=await ensure(key),L=PDFLib;var pdf=await L.PDFDocument.load(b64(meta.b64),{updateMetadata:false}),form=pdf.getForm();
  Object.keys(values||{}).forEach(function(n){var v=values[n];if(v==null||v==="")return;var f;try{f=form.getField(n)}catch(e){return}
    try{if(f instanceof L.PDFTextField)f.setText(PT(iso(String(v))));else if(f instanceof L.PDFCheckBox){if(v&&v!=="Off")f.check()}else if(f instanceof L.PDFDropdown){v=PT(String(v));if(f.getOptions().indexOf(v)<0)f.addOptions([v]);f.select(v)}}catch(e){}});
  return pdf.save({updateFieldAppearances:true})}
// lettura dei campi di un PDF compilato
// dati della check list compilata nell'app (salvati nel PDF generato): {code, s}
async function readData(bytes){await ensure0();try{var L=PDFLib,pdf=await L.PDFDocument.load(bytes,{ignoreEncryption:true,updateMetadata:false}),v=pdf.getInfoDict().lookup(L.PDFName.of("BHCData"));if(!v)return null;var o=JSON.parse(v.decodeText());return o&&o.s?o:null}catch(e){console.warn(e);return null}}
async function readFields(bytes){await ensure0();var L=PDFLib,pdf=await L.PDFDocument.load(bytes,{ignoreEncryption:true}),out={};
  pdf.getForm().getFields().forEach(function(fl){var n=fl.getName(),v;try{if(fl instanceof L.PDFTextField)v=fl.getText()||"";else if(fl instanceof L.PDFDropdown||fl instanceof L.PDFOptionList)v=(fl.getSelected()||[])[0]||"";else if(fl instanceof L.PDFCheckBox)v=fl.isChecked()?"Yes":"Off";else if(fl instanceof L.PDFRadioGroup)v=fl.getSelected()||"";else return}catch(e){return}out[n]=v});return out}
async function ensure0(){if(!window.PDFLib)await loadScript("lib/pdf-lib.min.js","libreria PDF mancante (lib/pdf-lib.min.js)")}
window.pdfCli=function(f){window.PDFFILL_COPY="cli";var r;try{r=f()}catch(e){window.PDFFILL_COPY="";throw e}return Promise.resolve(r).finally(function(){window.PDFFILL_COPY=""})};
window.pdfInst=function(f){window.PDFFILL_COPY="inst";var r;try{r=f()}catch(e){window.PDFFILL_COPY="";throw e}return Promise.resolve(r).finally(function(){window.PDFFILL_COPY=""})};
window.PDFFILL_COPYR=COPYR;window.PDFFILL_COPYK=COPYK;
window.pdfBHC=function(f){window.PDFFILL_BHC=1;var r;try{r=f()}catch(e){window.PDFFILL_BHC=0;throw e}return Promise.resolve(r).finally(function(){window.PDFFILL_BHC=0})};
window.PDFFILL={fitField:function(fl,tx){try{FIT({fl:fl,af:fl.acroField,ws:fl.acroField.getWidgets()},tx)}catch(e){}},anagHTML:anagHTML,simpleCopy:simpleCopy,privPage:privPage,privHTML:privHTML,esitoSint:esitoSint,unitsPages:unitsPages,make:make,share:share,shareBytes:shareBytes,merge:merge,tpl:ensure,b64:b64,prefill:prefill,readFields:readFields,readData:readData};
})();
