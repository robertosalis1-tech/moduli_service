/* daufficio.js - "Carica da ufficio": prima di inviare la check list l'ufficio SAT carica il report del software di
   selezione VRF (PDF con testo) e i documenti di spedizione (Shipping Confirmation / Delivery Note).
   - dal report: sistemi, modelli U.E. e U.I., locali, comandi, controlli centralizzati, multi-kit, CH-Box, KPI,
     tubazioni per diametro, carica di refrigerante e le immagini degli schemi
   - dalla spedizione: modelli, matricole e accessori spediti (in ordine sparso: in cantiere si abbinano ai sistemi)
   Tutto va nella pratica sul dispositivo: check list MOD 03.1, pre-visita MOD 03.2 e verbale MOD 03.3 si compilano da soli
   (solo i campi vuoti). Le matricole spedite si propongono nei campi matricola dei moduli.
   Nella home: UFF.panel(el). Nei moduli: si attiva da solo. */
(function(){
"use strict";
var IK="bhc_uff_img_v1";
function E(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function P(){return window.PR?PR.get():{}}
function load(src){return new Promise(function(ok,ko){if(document.querySelector('script[src="'+src+'"]')){var w=function(){ok()};setTimeout(w,50);return}var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=function(){ko(new Error(src+" non disponibile"))};document.head.appendChild(s)})}
function imgs(){try{return JSON.parse(localStorage.getItem(IK)||"null")}catch(e){return null}}
function mods(m){return window.HDIP?HDIP.mods(m):String(m||"").split(/\s*\+\s*/).filter(Boolean)}
/* ---------------- home: pannello di caricamento */
var BUF={rep:null,ship:[],err:[]};
function panel(el){if(!el)return;
  function draw(){var p=P(),u=p.uff,R=BUF.rep,sp=BUF.ship;
    var h='<div style="display:grid;gap:10px;padding:12px;border:1px solid #d5dce7;border-radius:12px;background:#fff;font-size:14px">'
     +'<div>Carica dal PC dell\'ufficio il <b>report del software di selezione VRF</b> (PDF con testo) e i <b>documenti di spedizione</b> (Shipping Confirmation, Delivery Note), anche più file insieme. Check list, pre-visita e verbale di questa pratica si compilano da soli; in cantiere il tecnico abbina matricole, master / slave e indirizzi.</div>'
     +'<label class="btn" style="display:inline-block;cursor:pointer;justify-self:start;border:1px solid #c9d2df;border-radius:10px;padding:10px 14px;background:#f2f5f9;font-weight:700">📂 Scegli i PDF (report e spedizioni)<input type="file" accept="application/pdf,.pdf" multiple style="display:none" data-u="f"></label>';
    if(BUF.busy)h+='<div>Lettura in corso…</div>';
    BUF.err.forEach(function(e){h+='<div style="color:#b45309">⚠ '+E(e)+'</div>'});
    if(R){h+='<div style="background:#f2f5f9;border-radius:10px;padding:10px"><b>Report:</b> '+E(R.proj||R.file)+(R.data?' · ordine del '+E(R.data):'')+'<br>'+R.sys.map(function(s){return '<b>'+E(s.tag)+'</b>: '+E(s.ue.join(" + "))+' · '+s.ui.length+' U.I. ('+E(s.ui.map(function(x){return x.model+(x.loc?" "+x.loc:"")}).join(", "))+')'+(s.refr?' · '+E(s.refr):'')+(s.add?' · carica aggiuntiva '+E(s.add)+' kg':'')+(s.len?' · tubazioni '+E(s.len)+' m':'')}).join("<br>")
      +([].concat(R.ctl,R.kpi,R.mk,R.ch,R.dx).length?'<br><b>Accessori:</b> '+E([].concat(R.ctl,R.kpi,R.mk,R.ch,R.dx).map(function(a){return a.q+" × "+a.model}).join(", ")):'')
      +(R.img.length?'<br><b>Schemi:</b> '+R.img.map(function(i){return E(i.t)}).join(", "):'')+'</div>'}
    if(sp.length){var U=window.DOCSPEDI?DOCSPEDI.unisci(sp):{righe:[]};h+='<div style="background:#f2f5f9;border-radius:10px;padding:10px"><b>Spedizione:</b> '+E(sp.map(function(x){return x.file}).join(", "))+'<br>'+U.righe.map(function(r){return E(r.q+" × "+r.mod)+(r.sn.length?' · matricole: '+E(r.sn.join(", ")):'')}).join("<br>")+'</div>'}
    if(R||sp.length)h+='<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-u="save" style="background:#1f2b45;color:#fff;border:0;border-radius:10px;padding:10px 18px;font-weight:700;cursor:pointer">💾 Salva nella pratica</button><button type="button" data-u="clr" style="border:1px solid #d5dce7;background:#fff;border-radius:10px;padding:10px 14px;cursor:pointer">Annulla</button></div>';
    if(u)h+='<div style="font-size:13px;color:#16794a">✓ Pratica con dati dell\'ufficio: '+E(u.proj||"report")+(u.ship&&u.ship.length?' · '+u.ship.reduce(function(a,r){return a+r.sn.length},0)+' matricole spedite':'')+' (caricati il '+E(u.quando||"")+') <button type="button" data-u="del" style="border:0;background:none;color:#b42318;cursor:pointer;text-decoration:underline">togli</button></div>';
    h+='<div style="font-size:12px;color:#667085">Il report è il progetto: modelli e numero di unità vanno confermati in cantiere. I dati restano solo su questo dispositivo e viaggiano con la pratica.</div></div>';
    el.innerHTML=h;
    var q=function(k){return el.querySelector('[data-u="'+k+'"]')};
    q("f").onchange=async function(){var fs=[].slice.call(this.files||[]);this.value="";if(!fs.length)return;BUF.busy=1;BUF.err=[];draw();
      try{await load("report.js");await load("docspedi.js")}catch(e){BUF.err.push(e.message)}
      for(var i=0;i<fs.length;i++){var f=fs[i];try{var R=window.REPVRF?await REPVRF.read(f):null;if(R){if(!R.sys.length)BUF.err.push(f.name+": report senza sistemi leggibili");else BUF.rep=R;continue}
          var d=await DOCSPEDI.leggi(f);if(d&&d.righe&&d.righe.length)BUF.ship.push(d);else BUF.err.push(f.name+": non è un report VRF né un documento di spedizione leggibile (gli skeleton disegnati senza testo non si possono leggere)")}catch(e){BUF.err.push(f.name+": "+e.message)}}
      BUF.busy=0;draw()};
    if(q("clr"))q("clr").onclick=function(){BUF={rep:null,ship:[],err:[]};draw()};
    if(q("del"))q("del").onclick=function(){if(!confirm("Togliere dalla pratica i dati caricati dall'ufficio?"))return;var p=P();delete p.uff;PR.set(p);try{localStorage.removeItem(IK)}catch(e){}draw()};
    if(q("save"))q("save").onclick=function(){save();BUF={rep:null,ship:[],err:[]};draw();alert("Dati salvati nella pratica: apri la check list, la pre-visita o il verbale VRF per vederli compilati.")}}
  draw()}
function save(){var p=P(),R=BUF.rep,U=BUF.ship.length&&window.DOCSPEDI?DOCSPEDI.unisci(BUF.ship):null,old=p.uff||{};
  var u={quando:new Date().toLocaleDateString("it-IT"),proj:R?R.proj:old.proj||"",file:R?R.file:old.file||"",sys:old.sys||[],acc:old.acc||[],ctl:old.ctl||[],mk:old.mk||[],ch:old.ch||[],kpi:old.kpi||[],dx:old.dx||[],pipes:old.pipes||[],ship:old.ship||[],sfile:old.sfile||[]};
  if(R){u.sys=R.sys.map(function(s){return{n:s.n,tag:s.tag,ue:s.ue,refr:s.refr,w0:s.w0,add:s.add,tot:s.tot,len:s.len,lmax:s.lmax,leq:s.leq,l1:s.l1,dh:s.dh,dl:s.dl,dui:s.dui,cap:s.cap,ui:s.ui}});["acc","ctl","mk","ch","kpi","dx","pipes"].forEach(function(k){u[k]=R[k]||[]});
    var vrf=R.sys.map(function(s){var ml=s.ue.length>1?s.ue:mods(s.ue[0]||"");return{m:ml,sn:"",n:s.ui.length,z:"",ui:s.ui.map(function(x){return x.model}),loc:s.ui.map(function(x){return x.loc||""})}});
    var has=p.vrf&&p.vrf.some(function(v){return v.sn||(v.ad||[]).some(Boolean)});
    if(!has||confirm("La pratica ha già sistemi con matricole o indirizzi inseriti. Sostituirli con quelli del report?"))p.vrf=vrf;
    if(R.ctl.length&&!(p.cc&&p.cc.length))p.cc=R.ctl.map(function(c){return{t:c.model,q:String(c.q),u:"",ip:""}});
    var rcs=[];R.sys.forEach(function(s){s.ui.forEach(function(x){if(x.rc&&rcs.indexOf(x.rc)<0)rcs.push(x.rc)})});u.rc=rcs.length===1&&R.sys.every(function(s){return s.ui.every(function(x){return x.rc})})?rcs[0]:"";
    if(!p.refrigerante&&R.sys[0]&&R.sys[0].refr)p.refrigerante=R.sys[0].refr;if(!p.mod_ue&&R.sys.length===1&&R.sys[0].ue.length===1)p.mod_ue=R.sys[0].ue[0];
    try{localStorage.setItem(IK,JSON.stringify({proj:R.proj,img:R.img}))}catch(e){try{localStorage.setItem(IK,JSON.stringify({proj:R.proj,img:R.img.slice(0,1)}))}catch(e2){}}}
  if(U){u.ship=U.righe.map(function(r){return{mod:r.mod,desc:r.desc,q:r.q,sn:r.sn.map(function(x){return String(x).replace(/^7E\w{6}(?=80202)/,"")}).filter(function(x){return !/^7E/i.test(x)})}});u.sfile=BUF.ship.map(function(x){return x.file});if(U.rif)u.srif=U.rif}
  p.uff=u;PR.set(p)}
/* ---------------- moduli: matricole spedite proposte nei campi matricola, riquadro con dati e schemi */
var PG=location.pathname.split("/").pop()||"";
function shipList(){var u=P().uff;if(!u||!u.ship)return[];var o=[];u.ship.forEach(function(r){r.sn.forEach(function(s){s=String(s).replace(/^7E\w{6}(?=80202)/,"");if(/^7E/i.test(s)||s.length<5)return;o.push({sn:s,mod:r.mod,desc:r.desc})})});return o}
function usedSN(){var o={};try{for(var k in S)if(/_sn$/.test(k)&&S[k])String(S[k]).split(/\s*\+\s*/).forEach(function(x){o[x.trim().toUpperCase()]=1})}catch(e){}return o}
function dl(){var L=shipList();if(!L.length)return null;var d=document.getElementById("bhc_ship_sn");if(!d){d=document.createElement("datalist");d.id="bhc_ship_sn";document.body.appendChild(d)}
  var used=usedSN(),html=L.map(function(x){return '<option value="'+E(x.sn)+'" label="'+E(x.mod+(used[x.sn]?" · già inserita":""))+'">'}).join("");if(d.__h!==html){d.innerHTML=html;d.__h=html}return d}
function attach(){var d=dl();if(!d)return;var L=shipList();
  document.querySelectorAll("input[data-n$='_sn']").forEach(function(inp){if(inp.__uff)return;var n=inp.dataset.n;if(/comp|sch_ch|_tank/.test(n))return;inp.__uff=1;inp.setAttribute("list","bhc_ship_sn");inp.setAttribute("autocomplete","off");
    inp.addEventListener("change",function(){var v=inp.value.trim().toUpperCase(),x=L.filter(function(y){return y.sn===v})[0];if(!x)return;
      var mn=n.replace(/_sn$/,"_mod"),me=document.querySelector('[data-n="'+mn+'"]');if(me&&!me.value){if(me.tagName==="SELECT"){var op=[].slice.call(me.options).filter(function(o){return o.value.toUpperCase()===x.mod.toUpperCase()})[0];if(op){me.value=op.value;me.dispatchEvent(new Event("change",{bubbles:true}))}}else{me.value=x.mod;me.dispatchEvent(new Event("input",{bubbles:true}));me.dispatchEvent(new Event("change",{bubbles:true}))}}})})}
function card(){var p=P(),u=p.uff;if(!u)return;var box=document.getElementById("uffbox");if(!box){box=document.createElement("div");box.id="uffbox";box.className="noprint";var m=document.getElementById("main");if(!m)return;m.parentNode.insertBefore(box,m)}
  var L=shipList(),used=usedSN(),free=L.filter(function(x){return !used[x.sn]}),im=imgs();
  var h='<details style="max-width:1100px;margin:10px auto;background:#eef6ff;border:1px solid #b6d4fe;border-radius:12px;padding:8px 14px;font-size:13.5px"><summary style="cursor:pointer;font-weight:700">🏢 Dati dall\'ufficio: '+E(u.proj||"report")+(L.length?' · matricole spedite '+L.length+' (da assegnare '+free.length+')':'')+'</summary>';
  (u.sys||[]).forEach(function(s){h+='<div style="margin-top:6px"><b>'+E(s.tag)+'</b> '+E(s.ue.join(" + "))+' · '+(s.ui||[]).length+' U.I.'+(s.refr?' · '+E(s.refr):'')+(s.w0?' · carica di fabbrica '+E(s.w0)+' kg':'')+(s.add?' · <b>carica aggiuntiva da progetto '+E(s.add)+' kg</b>':'')+(s.tot?' (totale '+E(s.tot)+' kg)':'')+(s.len?' · tubazioni '+E(s.len)+' m, max '+E(s.lmax||"-")+' m':'')+'</div>'});
  if(u.pipes&&u.pipes.length)h+='<div style="margin-top:4px">Tubazioni da progetto (liquido + gas): '+u.pipes.map(function(x){return "Ø "+E(x.d)+" mm "+E(x.m)+" m"}).join(" · ")+'</div>';
  var acc=[].concat(u.ctl||[],u.kpi||[],u.mk||[],u.ch||[],u.dx||[]);if(acc.length)h+='<div style="margin-top:4px">Accessori da progetto: '+E(acc.map(function(a){return a.q+" × "+a.model+" ("+a.desc+")"}).join(", "))+'</div>';
  if(L.length)h+='<div style="margin-top:6px"><b>Matricole spedite</b> (si scelgono dal menu dei campi matricola): '+L.map(function(x){return '<span style="display:inline-block;margin:2px 4px 2px 0;padding:2px 8px;border-radius:999px;background:'+(used[x.sn]?"#e5e7eb;color:#6b7280;text-decoration:line-through":"#fff;border:1px solid #b6d4fe")+'">'+E(x.sn)+' <small>'+E(x.mod)+'</small></span>'}).join("")+'</div>';
  if(im&&im.img&&im.img.length)h+='<div style="margin-top:8px"><b>Schemi dal report</b> (tocca per ingrandire)<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">'+im.img.map(function(i){return '<a href="'+i.data+'" target="_blank" title="'+E(i.t)+'" style="text-align:center;font-size:12px;color:#1f2b45;text-decoration:none"><img src="'+i.data+'" style="height:120px;border:1px solid #c9d2df;border-radius:6px;background:#fff;display:block"><span>'+E(i.t)+'</span></a>'}).join("")+'</div></div>';
  h+='<div style="margin-top:6px;color:#667085;font-size:12px">Dati del progetto caricati dall\'ufficio il '+E(u.quando||"")+': da confermare in cantiere (modelli, numero di unità, master / slave, cicli e indirizzi).</div></details>';
  if(box.__h!==h){var op=box.querySelector("details")&&box.querySelector("details").open;box.innerHTML=h;box.__h=h;if(op)box.querySelector("details").open=true}}
if(/^(cl-0[23]-1|mod-03-2|mod-03-3|mod-04-1|mod-02-1-1|mod-02-ut)/.test(PG)){var pend=0;function tick(){pend=0;try{attach();card()}catch(e){}}
  function go(){tick();new MutationObserver(function(){if(pend)return;pend=1;setTimeout(tick,250)}).observe(document.body,{childList:true,subtree:true});document.addEventListener("change",function(){setTimeout(tick,300)})}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go()}
window.UFF={panel:panel,save:save,imgs:imgs,ship:shipList};
})();
