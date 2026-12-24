/* yudip.js - Yutaki S / S Combi / M (R32 - R410A, catalogo TCIT0150 cap. 9.7): significato dei DIP switch impostati e avvisi.
   Gli avvisi NON bloccano l'avviamento e NON vanno nella copia del cliente (solo a video per il tecnico).
   - compressore bloccato, prova di funzionamento attiva
   - funzioni opzionali / ingressi-uscite in impostazione: a fine modifica spegnere l'unità
   - resistenze elettriche attive, emergenza riscaldatore / caldaia
   - raffreddamento abilitato: verificare kit freddo e ponticello
   - DIP di modello e taglia diversi dalla targhetta
   Impianti in cascata: colori per unità (come i sistemi VRF) e controllo dell'abbinamento U.E. / U.I.
   I DIP si leggono da S[chiave+"_"+pin] === "Yes" (chiavi ue_dsw1..7, ui_dsw1..7). airH2O R290: vedere TCIT0153 / TCIT0154. */
(function(){
"use strict";
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const SS=()=>{try{return S}catch(e){return window.S||{}}};
const COL=["#dc2626","#2563eb","#16a34a","#9333ea","#d97706","#0d9488","#db2777","#78350f"],TINT=["#fef2f2","#eff6ff","#f0fdf4","#faf5ff","#fffbeb","#f0fdfa","#fdf2f8","#f5efe6"];
const U=m=>String(m||"").toUpperCase().replace(/\s/g,"");
function r290(ue,ui){return /^RASM-.*TW2E|R290|AIRH2O|^RAW|TAW|CBX/.test(U(ue)+" "+U(ui))}
function hpOf(m){const x=/-(\d+(?:\.\d+)?)/.exec(U(m));return x?parseFloat(x[1]):0}
// unità interna / modulo: codice modello DSW1 pin 1-3 (TCIT0150 § 9.7.5.1)
function uiFam(m){m=U(m);if(/^RWM-/.test(m))return["RWM","000"];if(/^RWD-/.test(m))return["RWD","010"];if(/^RWH-.*VNF/.test(m))return["RWH-VNF(W)E","001"];if(/^RWH-/.test(m))return["RWH-NF(W)E","101"];
  if(/^RASM-/.test(m))return["RASM (monoblocco)","011"];if(/^HWM-/.test(m))return["HWM-WE","000"];if(/^HWD-/.test(m))return["HWD-WE-220S","010"];return null}
// capacità DSW2 (TCIT0150 § 9.7.5.2), pin 1-4
const UICAP={1.5:"0101",2:"1000",2.5:"0100",3:"1100",4:"0010",5:"1010",6:"0110",7:"1001",8:"1110",10:"0001"};
const UE_M={"1":{1:"prova di funzionamento / svuotamento (pin 1): rimettere OFF a fine prova",4:"ARRESTO FORZATO DEL COMPRESSORE (pin 4)"},"2":{5:"modalità impostazione funzioni opzionali",6:"modalità impostazione ingressi / uscite esterni"},"5":{1:"resistenza terminale H-LINK inserita"}};
const UI_M={"1":{4:"raffreddamento abilitato"},"3":{3:"riscaldatore monofase su unità trifase"},"4":{1:"funzione specchio (YUTAKI Mirror)",2:"accensione forzata della valvola a 3 vie ACS",3:"riscaldatore del serbatoio ACS abilitato",4:"modalità di emergenza riscaldatore elettrico / caldaia",5:"pompa dell'acqua in modalità economica",6:"protezione antigelo dei tubi dell'unità e dell'impianto",7:"spegnimento forzato del riscaldatore",8:"sbrinamento dell'acqua calda sanitaria"},
  "5":{1:"sensore ausiliario (2a temperatura esterna) circuito 1 / 2 - vedere tabella DSW5",2:"sensore ausiliario (2a temperatura esterna) - vedere tabella DSW5",4:"Two3 (separatore / caldaia) per il controllo dell'acqua"},"7":{1:"compatibilità ATW-RTU-04 (raffreddamento)"}};
function pins(get,k,n){let s="";for(let i=1;i<=n;i++)s+=get(k,i)?"1":"0";return s}
/* analisi: get(chiave, pin) -> true se ON. pre = prefisso delle chiavi ("" o "c2_") */
function check(ue,ui,get,pre){pre=pre||"";const info=[],warn=[],r2=r290(ue,ui),H=window.HDIP;
  if(r2)return{info:["airH2O R290: significato dei DIP nel catalogo TCIT0153 / TCIT0154 (non controllati qui)."],warn:[]};
  const on=(k,p)=>get(pre+k,p);
  for(const d in UE_M)for(const p in UE_M[d])if(on("ue_dsw"+d,+p))info.push("U.E. DSW"+d+"-"+p+" ON: "+UE_M[d][p]);
  for(const d in UI_M)for(const p in UI_M[d])if(on("ui_dsw"+d,+p))info.push("U.I. DSW"+d+"-"+p+" ON: "+UI_M[d][p]);
  if(on("ue_dsw1",4))warn.push("COMPRESSORE BLOCCATO: DSW1 / DSW301 pin 4 ON (arresto forzato del compressore) sull'unità esterna. Rimettere OFF per il funzionamento.");
  if(on("ue_dsw1",1))warn.push("Prova di funzionamento attiva (DSW1 / DSW301 pin 1 ON): dura 2 ore senza Thermo-OFF; rimettere OFF a fine prova.");
  if(on("ue_dsw2",5)||on("ue_dsw2",6))warn.push("Funzioni opzionali / ingressi-uscite in impostazione (DSW2 pin "+[5,6].filter(p=>on("ue_dsw2",p)).join(" e ")+" ON): dopo aver cambiato i valori SPEGNERE l'unità (togliere alimentazione), riportare i pin OFF e riaccendere. I DIP si cambiano sempre a unità spenta.");
  if(on("ui_dsw4",3))warn.push("Resistenza elettrica del serbatoio ACS attiva (DSW4 pin 3): verificare collegamento e protezione della resistenza.");
  if(on("ui_dsw3",3))warn.push("Riscaldatore elettrico monofase su unità trifase (DSW3 pin 3): verificare alimentazione e protezione della resistenza.");
  if(on("ui_dsw4",4))warn.push("DIP DI EMERGENZA ATTIVO (DSW4 pin 4): l'impianto scalda con riscaldatore elettrico / caldaia. Rimettere OFF se non è un intervento di emergenza.");
  if(on("ui_dsw4",4)&&on("ui_dsw4",7))warn.push("DSW4 pin 4 (emergenza) e pin 7 (spegnimento forzato del riscaldatore) insieme: combinazione vietata dal costruttore.");
  if(pins(get,pre+"ui_dsw4",8)==="11111111")warn.push("DSW4 con tutti i pin ON: il software dell'unità viene cancellato. Correggere subito.");
  if(on("ui_dsw4",2))warn.push("Valvola a 3 vie ACS forzata (DSW4 pin 2): serve solo al riempimento della serpentina, rimettere OFF prima del funzionamento.");
  if(on("ui_dsw1",4)){const S0=SS(),kit=S0.serv_kit_raff==="Yes"||S0.serv_kit_raff==="SI";warn.push("Funzione raffreddamento attiva (DSW1 pin 4): ATTENZIONE, verificare che il kit freddo e il ponticello (jumper) siano installati"+(kit?"":" - nel modulo il kit raffreddamento non risulta installato")+".")}
  // modello e taglia contro la targhetta
  const f=uiFam(ui);if(f){const v=pins(get,pre+"ui_dsw1",4).slice(0,3);if(v!=="000"||f[1]!=="000"){if(v!==f[1])warn.push("DSW1 U.I. (pin 1-3 = "+v+") non corrisponde al modello di targhetta "+ui+" (atteso "+f[1]+", "+f[0]+"): verificare.")}
    const hp=hpOf(/^RASM-/.test(U(ui))?ui:ui)||hpOf(ue),c=UICAP[hp];if(c&&!/^HW[MD]-/.test(U(ui))){const v2=pins(get,pre+"ui_dsw2",4);if(v2!=="0000"&&v2!==c)warn.push("DSW2 U.I. (capacità "+v2+") non corrisponde alla taglia "+hp+" HP della targhetta (atteso "+c+").");else if(v2==="0000")info.push("DSW2 U.I.: tutti OFF; per "+hp+" HP l'impostazione di fabbrica è "+c+" (verificare sulla scheda)")}}
  if(H&&H.yut&&ue){const y=H.yut(ue);if(y&&y.cap){const v3=pins(get,pre+"ue_dsw3",6);if(v3!=="000000"&&v3!==y.cap&&v3!==y.spare)warn.push("DSW3 U.E. (capacità "+v3+") non corrisponde al modello di targhetta "+ue+" (atteso "+y.cap+(y.spare?" o "+y.spare:"")+", "+y.src+").")}}
  if(f&&ue&&!/^RASM-/.test(U(ui))&&!/^HW[MD]-/.test(U(ui))){const a=hpOf(ue),b=hpOf(ui);if(a&&b&&Math.abs(a-b)>0.01)warn.push("Taglia U.E. "+ue+" ("+a+" HP) diversa dall'U.I. "+ui+" ("+b+" HP): verificare l'abbinamento.")}
  return{info,warn}}
function html(ue,ui,get,pre){const r=check(ue,ui,get,pre);if(!r.info.length&&!r.warn.length)return `<div class="tip">i &nbsp;Tutti i DIP controllati in posizione di fabbrica. Impostare i DIP sempre a unità spenta.</div>`;
  return (r.info.length?`<div class="tip" style="background:#f0f7ff;border-color:#b6d4fe;color:#1e3a5f"><b>DIP impostati:</b><br>${r.info.map(E).join("<br>")}</div>`:"")
   +r.warn.map(w=>`<div class="tip" style="background:#fff7ed;border-color:#fdba74;color:#7c2d12">⚠ &nbsp;${E(w)} <i>(avviso per il tecnico: non blocca l'avviamento e non compare nella copia del cliente)</i></div>`).join("")}
/* cascata: abbinamento U.E. / U.I. per unità. units: [{n,ue,ues,ui,uis}] */
function pair(units,hasUI){const w=[],seen={};units.forEach(u=>{const tag="Unità "+u.n;
    if(!u.ue)w.push(tag+": modello U.E. mancante.");if(!u.ues)w.push(tag+": matricola U.E. mancante.");if(hasUI&&!u.uis)w.push(tag+": matricola U.I. mancante.");
    [["U.E.",u.ues],["U.I.",u.uis]].forEach(([t,s])=>{s=U(s);if(!s)return;if(seen[s])w.push("Matricola "+s+" ripetuta: "+seen[s]+" e "+tag+" "+t);else seen[s]=tag+" "+t});
    if(hasUI&&u.ue&&u.ui&&!/^RASM-|^HW[MD]-/.test(U(u.ui))){const a=hpOf(u.ue),b=hpOf(u.ui);if(a&&b&&Math.abs(a-b)>0.01)w.push(tag+": U.E. "+u.ue+" ("+a+" HP) abbinata a U.I. "+u.ui+" ("+b+" HP): taglie diverse, verificare l'abbinamento delle matricole.")}});
  const ok=!w.length;return `<div style="margin:8px 0"><b>Abbinamento U.E. / U.I. per unità</b><div class="scroll"><table class="ftab"><tr><th>Unità</th><th>U.E.</th><th>Matricola U.E.</th>${hasUI?"<th>U.I.</th><th>Matricola U.I.</th>":""}</tr>${units.map(u=>`<tr style="background:${TINT[(u.n-1)%8]}"><td style="border-left:6px solid ${COL[(u.n-1)%8]};font-weight:700;color:${COL[(u.n-1)%8]}">${u.n}</td><td>${E(u.ue||"-")}</td><td>${E(u.ues||"-")}</td>${hasUI?`<td>${E(u.ui||"-")}</td><td>${E(u.uis||"-")}</td>`:""}</tr>`).join("")}</table></div>`
   +(ok?`<div class="tip" style="background:#f0fdf4;border-color:#86efac;color:#14532d">✓ &nbsp;Ogni unità esterna ha la sua unità interna, matricole tutte diverse e taglie coerenti.</div>`:w.map(x=>`<div class="tip" style="background:#fff7ed;border-color:#fdba74;color:#7c2d12">⚠ &nbsp;${E(x)}</div>`).join(""))+`</div>`}
/* colori per unità sui campi (stessi colori dei sistemi VRF): map {campo: n} */
let ST=null;function colorize(map){const css=Object.keys(map).map(k=>{const i=(map[k]-1)%8;return `[data-n="${k}"]{border-left:6px solid ${COL[i]}!important;background:${TINT[i]}!important}`}).join("");if(!ST){ST=document.createElement("style");document.head.appendChild(ST)}if(ST.textContent!==css)ST.textContent=css}
window.YUDIP={check,html,pair,colorize,COL,TINT};
})();
