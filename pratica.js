// Dati condivisi tra i moduli ("pratica corrente") + registrazione dell'app (offline)
(function(){
var KEY="bhc_pratica_corrente_v1";
var MAP={
 yu:{ref_installatore:"inst_ref",email_installatore:"email_inst",sat_ragione:"sat",sat_tel:"sat_tel",sat_email:"sat_email",cliente:"cliente",indirizzo:"indirizzo",citta:"citta",telefono_cliente:"tel_cli",email_cliente:"email_cli",focus66:"focus66",tecnico_sat:"tecnico",installatore:"installatore",tel_installatore:"tel_inst",gas:"refrigerante",modello_ui:"mod_ui",seriale_ui:"ser_ui",modello_ue:"mod_ue",seriale_ue:"ser_ue",data:"data_avv"},
 ut:{ref_installatore:"inst_ref",cliente:"cliente",indirizzo:"indirizzo",citta:"citta",telefono_cliente:"tel_cli",email_cliente:"email_cli",focus66:"focus66",tecnico_sat:"tecnico",installatore:"installatore",tel_installatore:"tel_inst",email_installatore:"email_inst",sat_ragione:"sat",sat_tel:"sat_tel",sat_email:"sat_email",gas:"refrigerante",modello_ue:"mod_ue",seriale_ue:"ser_ue",data:"data_avv"},
 mi:{cliente:"cliente",cli_indirizzo:"indirizzo",cli_citta:"citta",cli_cap:"cap",cli_prov:"prov",cli_tel:"tel_cli",cli_email:"email_cli",inst_nome:"installatore",inst_tel:"tel_inst",inst_email:"email_inst",sat_nome:"sat",sat_tecnico:"tecnico",sat_tel:"sat_tel",sat_email:"sat_email",n_avv_focus66:"focus66",refrigerante:"refrigerante",mod_ue:"mod_ue",ser_ue:"ser_ue",mod_ui:"mod_ui",ser_ui:"ser_ui",gar_avv:"data_avv",ser_comp:"ser_comp",comp_cod:"comp_cod",comp_err:"comp_err",n_intervento:"n_intervento"},
 mi_x:{},
 "064":{sat_rs:"sat",sat_tecnico:"tecnico",sat_tel:"sat_tel",sat_email:"sat_email",cl_nome:"cliente",cl_ind:"indirizzo",cl_cap:"cap",cl_citta:"citta",cl_tel:"tel_cli",cl_email:"email_cli",mn_avv_num:"focus66",mn_avv_data:"data_avv",un_refr:"refrigerante",un1_mod:"mod_ui",un1_sn:"ser_ui",un2_mod:"mod_ue",un2_sn:"ser_ue"},"011":{inst_nome:"inst_ref",inst_ditta:"installatore",inst_tel:"tel_inst",inst_mail:"email_inst",focus:"focus66",gas:"refrigerante",ue_mod:"mod_ue",ue_sn:"ser_ue",ui_mod:"mod_ui",ui_sn:"ser_ui",cli_tel:"tel_cli",cli_via:"indirizzo",cli_cap:"cap",cli_citta:"citta",cli_mail:"email_cli"},
 "021":{pu_referente:"inst_ref",pu_focus:"focus66",pu_cliente:"cliente",pu_installatore:"installatore",pu_indirizzo:"indirizzo"},
 "031":{pr_referente:"inst_ref",pr_focus:"focus66",pr_cliente:"cliente",pr_installatore:"installatore",pr_indirizzo:"indirizzo"},
 "0211":{pv_cliente:"cliente",pv_ind:"indirizzo",pv_citta:"citta",pv_tel:"tel_cli",pv_focus:"focus66",pv_tecnico:"tecnico",pv_sat:"sat",pv_inst:"installatore",pv_refr:"refrigerante",pv_u1_uem:"mod_ue",pv_u1_ues:"ser_ue",pv_u1_uim:"mod_ui"},"0511":{pv_cliente:"cliente",pv_ind:"indirizzo",pv_citta:"citta",pv_tel:"tel_cli",pv_focus:"focus66",pv_tecnico:"tecnico",pv_sat:"sat",pv_inst:"installatore",pv_u1_uem:"mod_ue",pv_u1_ues:"ser_ue"},"0111":{pv_cliente:"cliente",pv_ind:"indirizzo",pv_citta:"citta",pv_tel:"tel_cli",pv_focus:"focus66",pv_tecnico:"tecnico",pv_sat:"sat",pv_inst:"installatore",pv_refr:"refrigerante",pv_u1_uem:"mod_ue",pv_u1_ues:"ser_ue",pv_u1_uim:"mod_ui",pv_u1_uis:"ser_ui"},"032":{vi_cliente:"cliente",vi_installatore:"installatore",vi_nome_tecnico:"tecnico"},
 "033":{v_inst_ref:"inst_ref",v_inst_tel:"tel_inst",v_inst_mail:"email_inst",v_sat_tel:"sat_tel",v_sat_mail:"sat_email",v_sat_ind:"sat_ind",v_cliente:"cliente",v_tel:"tel_cli",v_mail:"email_cli",v_ind:"indirizzo",v_focus:"focus66",v_data:"data_avv",v_inst:"installatore",v_sat:"sat",v_tec:"tecnico",s1_m1_mod:"mod_ue",s1_m1_sn:"ser_ue"},
 "041":{inst_ref:"inst_ref",inst_tel:"tel_inst",inst_mail:"email_inst",sat_nome:"sat",sat_tel:"sat_tel",sat_mail:"sat_email",imp_nome:"cliente",focus:"focus66",imp_ind:"indirizzo",inst:"installatore",data_avv:"data_avv",firma_2_nome:"tecnico"},
 "043":{imp_nome:"cliente",focus:"focus66",imp_ind:"indirizzo",inst:"installatore",data_avv:"data_avv",firma_2_nome:"tecnico"},
 "042":{ac_nome:"cliente",ac_tel:"tel_cli",ac_email:"email_cli"},
 "051":{inst_nome:"inst_ref",inst_ditta:"installatore",inst_tel:"tel_inst",inst_mail:"email_inst",focus:"focus66",cli_nome:"cliente",cli_tel:"tel_cli",cli_via:"indirizzo",cli_cap:"cap",cli_citta:"citta",cli_mail:"email_cli"},
 "052":{inst_ref:"inst_ref",inst_tel:"tel_inst",inst_mail:"email_inst",sat_tel:"sat_tel",sat_mail:"sat_email",sat_ind:"sat_ind",ordine_focus:"focus66",data_avv:"data_avv",sat_ditta:"sat",sat_tecnico:"tecnico",ute_nome:"cliente",ute_tel:"tel_cli",ute_email:"email_cli",ute_via:"indirizzo",inst_nome:"installatore",modello:"mod_ue"},
 "063":{dt_cliente:"installatore",dt_cli_email:"email_inst",dt_dest_nome:"cliente",dt_dest_indirizzo:"indirizzo",dt_dest_citta:"citta",dt_u0_modello:"mod_ue",dt_u0_matricola:"ser_ue"},
 "062":{cmp_sat:"sat",cmp_tecnico:"tecnico",cmp_tel:"sat_tel",cmp_email:"sat_email",cmp_mod_ue:"mod_ue",cmp_ser_ue:"ser_ue",cmp_ser_comp:"ser_comp",cmp_codice_ricambio:"comp_cod",cmp_codice_errore:"comp_err",cmp_n_intervento:"n_intervento"}};
function get(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){return{}}}
// anagrafica SAT: resta fissa su questo dispositivo (non si svuota con "Nuova pratica") e precompila i moduli
var PKEY="bhc_profilo_sat_v1";
function prof(){try{return JSON.parse(localStorage.getItem(PKEY)||"{}")}catch(e){return{}}}
function profSet(o){try{localStorage.setItem(PKEY,JSON.stringify(o||{}))}catch(e){}}
// campi dei moduli riempiti direttamente dall'anagrafica SAT (se vuoti)
var PMAP={"064":{sat_oracle:"codice",sat_sede:"sede",fi_sat_nome:"tecnico"},"062":{cmp_nome_tecnico:"tecnico"},"063":{dt_agenzia:"agenzia",dt_ref_agenzia:"agenzia_ref",dt_sat_proposto:"sat"},"033":{g_sat:"sat"}};
function withProf(p){var q=prof(),o={};for(var k in p)o[k]=p[k];
  var m={sat:"sat",tecnico:"tecnico",sat_tel:"tel",sat_email:"email"};for(var t in m)if(!o[t]&&q[m[t]])o[t]=q[m[t]];
  if(!o.sat_ind&&(q.indirizzo||q.citta))o.sat_ind=[q.indirizzo,[q.cap,q.citta].filter(Boolean).join(" ")+(q.prov?" ("+q.prov+")":"")].filter(function(x){return x&&x.trim()}).join(", ");return o}
function set(p){try{localStorage.setItem(KEY,JSON.stringify(p))}catch(e){}}
var IOK={Input_1:1,Input_2:1,Input_3:1,Input_4:1,Input_5:1,Input_6:1,Input_7:1,Output_1:1,Output_2:1,Output_3:1,Output_4:1,Output_9:1};
var REFR=["R32","R410A","R290","R407C","R134a"];
// stesso cantiere con più prodotti (Yutaki, Utopia, VRF, chiller): modello / matricola / refrigerante restano separati per famiglia
var FAM={yu:"yu","011":"yu","0111":"yu","0211":"ut","0511":"sam",ut:"ut","021":"ut","031":"vrf","032":"vrf","033":"vrf","051":"sam","052":"sam"},PK={mod_ue:1,ser_ue:1,mod_ui:1,ser_ui:1,refrigerante:1};
function fval(p,m,t){var f=FAM[m];if(!f||!PK[t])return p[t];var pf=p.pf||{};if(pf[f]&&pf[f][t])return pf[f][t];for(var g in pf)if(g!==f&&pf[g]&&pf[g][t])return "";return p[t]}
// controlli centralizzati / accessori dichiarati (sch_cc*) nelle check list e nel verbale VRF
function ccOf(S){var n=parseInt(S.sch_cc_n)||0,o=[];for(var r=1;r<=n;r++){var t=S["sch_cc"+r+"_t"];if(t)o.push({t:t,q:S["sch_cc"+r+"_q"]||"",u:S["sch_cc"+r+"_u"]||"",ip:S["sch_cc"+r+"_ip"]||""})}return o}
var CSRE=/CSNET/i;
// verbale CSNET (MOD 04.1): dati dal verbale VRF (p.v33) o dalla check list (p.vrf) e dispositivi (p.cc)
function pull041(S,p){var force=!!S.__force;delete S.__force;
  function put(k,v){if(v==null||v==="")return;if(force||S[k]==null||S[k]===""||S[k]==="Off")S[k]=String(v)}
  var sys=p.v33&&p.v33.sys&&p.v33.sys.length?p.v33.sys:(p.vrf||[]).map(function(v,j){return {s:j+1,nome:v.z||"",m:v.m||[],sn:v.sn?[v.sn]:[],n:v.n||0,aa:"",cyc:String(j),ui:(v.ui||[]).map(function(u,k){return {m:u,ad:(v.ad||[])[k]||"",loc:(v.loc||[])[k]||"",ch:(v.uich||[])[k]||""}})}});
  if(force&&sys.length){for(var r=1;r<=10;r++)["mod","sn","ui","uir"].forEach(function(x){delete S["cs_ue"+r+"_"+x]});for(var r2=1;r2<=30;r2++)for(var q=0;q<6;q++)delete S["ui_r"+r2+"_"+q]}
  sys.slice(0,10).forEach(function(x,j){var r=j+1;put("cs_ue"+r+"_mod",(x.m||[]).join(" + "));put("cs_ue"+r+"_sn",(x.sn||[]).join(" / "));put("cs_ue"+r+"_ui",x.n||"");put("cs_ue"+r+"_uir",x.aa||"")});
  var row=0;sys.forEach(function(x){(x.ui||[]).forEach(function(u){row++;if(row>30)return;var b="ui_r"+row+"_";put(b+"0","0");put(b+"1",u.cy||x.cyc);put(b+"2",u.ad);put(b+"3",u.ch);put(b+"4",u.loc||u.m);put(b+"5",x.nome)})});
  var cc=p.cc||[];if(!cc.length)return;
  if(force){delete S.csd_n;for(var k0=1;k0<=12;k0++){["t","q","u","ip","sn"].forEach(function(x){delete S["csd"+k0+"_"+x]});["1","2_o1","2_o2","2_o3","2_o4","3"].forEach(function(x){delete S["hlink_r"+k0+"_"+x];delete S["gw_r"+k0+"_"+x]})}}
  put("csd_n",String(Math.min(12,cc.length)));cc.slice(0,12).forEach(function(d,k){var b="csd"+(k+1)+"_";put(b+"t",d.t);put(b+"q",d.q);put(b+"u",d.u);put(b+"ip",d.ip)});
  var oct=function(ip){var a=String(ip||"").trim().split(".");return a.length===4&&a.every(function(x){return /^\d{1,3}$/.test(x)})?a:null};
  cc.forEach(function(d){var m=/CSNET Manager 2\s*(T10|T15|SL)/i.exec(d.t);if(m)put("modello","CSNET Manager 2"+m[1].toUpperCase());if(/CSNET Manager/i.test(d.t)){var o=oct(d.ip);if(o)o.forEach(function(x,i){put("net_r1_1_o"+(i+1),x)})}});
  var h=0,g=0;cc.forEach(function(d){var o=oct(d.ip),n=Math.max(1,Math.min(8,parseInt(d.q)||1));
    if(/HC-A64NET|CSNET Lite/i.test(d.t)){for(var i=0;i<n&&h<16;i++){h++;put("hlink_r"+h+"_1",/Lite/i.test(d.t)?"CSNET":"HC-A64NET");if(o&&i===0)o.forEach(function(x,j){put("hlink_r"+h+"_2_o"+(j+1),x)});put("hlink_r"+h+"_3",(/Lite/i.test(d.t)?"CSNET Lite":"")+(d.u?(/Lite/i.test(d.t)?" - ":"")+"U.I. "+d.u:""))}}
    var gm=/HI-(KNX|BAC)-(16|64)/i.exec(d.t);if(gm&&g<16){g++;put("gw_r"+g+"_1","HI-"+gm[1].toUpperCase()+"-"+gm[2]);if(o)o.forEach(function(x,j){put("gw_r"+g+"_2_o"+(j+1),x)});put("gw_r"+g+"_3",d.u?"U.I. "+d.u:"")}})}
window.PR={get:get,set:set,prof:prof,profSet:profSet,
 // all'apertura: riempie i campi vuoti del modulo con i dati della pratica
 pull:function(S,m){var p=withProf(get()),M=MAP[m],q=prof(),PM=PMAP[m];if(q.citta&&!q.sede)q.sede=q.citta+(q.prov?" ("+q.prov+")":"");if(PM)for(var pk in PM){if(q[PM[pk]]&&!S[pk])S[pk]=q[PM[pk]]}if(!M)return;
  // check list MOD 03.1 caricata nel MOD 03.2 (pre-avviamento e richiesta di collaudo): unità esterne in tabella
  if(m==="032"&&p.vrf){p.vrf.slice(0,10).forEach(function(v,j){var r=j+1;(v.msn||[]).forEach(function(x,k){if(x&&k<4&&!S["vi_ue"+r+"_m"+"ABCD"[k]+"_sn"])S["vi_ue"+r+"_m"+"ABCD"[k]+"_sn"]=x});if(v.cy!=null&&v.cy!==""&&(S["sch_cyc_"+r]==null||S["sch_cyc_"+r]===""))S["sch_cyc_"+r]=String(v.cy);if(S["vi_ue"+r+"_mod"])return;var ml=v.m||[],cn=ml.length>1&&window.HDIP?HDIP.comboName(ml):"";S["vi_ue"+r+"_mod"]=ml.length===1?ml[0]:(cn||ml.join(" + "));if(cn&&HDIP.mods(cn).join("|")!==ml.join("|"))S["vi_ue"+r+"_mods"]=ml.join(" + ");if(v.sn&&!S["vi_ue"+r+"_sn"])S["vi_ue"+r+"_sn"]=v.sn;if(v.n&&!S["vi_ue"+r+"_ui"])S["vi_ue"+r+"_ui"]=String(v.n)})}
  if(m==="033"&&p.vrf){if(!S.v_nsis)S.v_nsis=String(Math.min(8,p.vrf.length));p.vrf.slice(0,8).forEach(function(v,j){var s=j+1;if(S["s"+s+"_m1_mod"])return;var ml=v.m.slice(0,4);
    S["s"+s+"_nmod"]=String(ml.length);ml.forEach(function(x,k){S["s"+s+"_m"+(k+1)+"_mod"]=x});if(ml.length===1&&v.sn&&!S["s"+s+"_m1_sn"])S["s"+s+"_m1_sn"]=v.sn;(v.msn||[]).forEach(function(x,k){if(x&&k<4&&!S["s"+s+"_m"+(k+1)+"_sn"])S["s"+s+"_m"+(k+1)+"_sn"]=x});if(v.cy!=null&&!S["s"+s+"_cyc"])S["s"+s+"_cyc"]=v.cy;
    if(v.z&&!S["s"+s+"_nome"])S["s"+s+"_nome"]=v.z;if(v.n&&!S["s"+s+"_ui_dich"])S["s"+s+"_ui_dich"]=String(v.n);
    (v.ui||[]).forEach(function(u,k){if(u&&!S["s"+s+"_ui"+(k+1)+"_mod"])S["s"+s+"_ui"+(k+1)+"_mod"]=u});
    (v.loc||[]).forEach(function(u,k){if(u&&!S["s"+s+"_ui"+(k+1)+"_loc"])S["s"+s+"_ui"+(k+1)+"_loc"]=u});(v.ad||[]).forEach(function(u,k){if(u&&!S["s"+s+"_ui"+(k+1)+"_ind"])S["s"+s+"_ui"+(k+1)+"_ind"]=u});
    if(v.hr){if(!S["s"+s+"_tipo"])S["s"+s+"_tipo"]="Recupero di calore (3 tubi)";if(v.ch&&v.ch.length&&!S["s"+s+"_chn"]){S["s"+s+"_chn"]=String(v.ch.length);v.ch.forEach(function(b,q){var p0="s"+s+"_ch"+(q+1)+"_";if(b.m)S[p0+"mod"]=b.m;if(b.sn)S[p0+"sn"]=b.sn;if(b.loc)S[p0+"loc"]=b.loc})}
      (v.uich||[]).forEach(function(x,k){if(x&&!S["s"+s+"_ui"+(k+1)+"_ch"])S["s"+s+"_ui"+(k+1)+"_ch"]=x})}})}
  if((m==="011"||m==="yu")&&p.imp){for(var a in p.imp){var t=a;if(m==="yu"&&/^imp_io_/.test(a)){t=a.slice(7);if(S[t]&&S[t]!=="Disabilitato")continue;S[t]=p.imp[a];continue}if(m==="yu"&&/^imp_io_/.test(a))continue;if(S[t]===undefined||S[t]==="")S[t]=p.imp[a]}}if(m==="033"){if(p.cc&&p.cc.length&&!S.sch_cc_n){S.sch_cc_n=String(Math.min(6,p.cc.length));p.cc.slice(0,6).forEach(function(d,r){var b="sch_cc"+(r+1)+"_";S[b+"t"]=d.t;if(d.q)S[b+"q"]=d.q;if(d.u)S[b+"u"]=d.u;if(d.ip)S[b+"ip"]=d.ip})}if(S.csn_on==null&&p.csnet)S.csn_on="Sì"}
  var PX=m==="031"?"pr":m==="021"?"pu":"";if(PX&&p.vrf&&p.vrf.length&&p.uff&&!S[PX+"_ue1_mod"]&&!S[PX+"_ue1_mods"]){var nl=p.vrf.length>1;p.vrf.slice(0,10).forEach(function(v,j){var r=j+1,ml=v.m||[],cn=ml.length>1&&window.HDIP?HDIP.comboName(ml):"";
      S[PX+"_ue"+r+"_mod"]=ml.length===1?ml[0]:(cn||ml[0]||"");if(ml.length>1&&!cn)S[PX+"_ue"+r+"_mods"]=ml.join(" + ");if(v.n)S[PX+"_ue"+r+"_ui"]=String(v.n);if(v.z)S[PX+"_ue"+r+"_zona"]=v.z;
      (v.ui||[]).forEach(function(u,k){var kk=String((nl?r+".":"")+(k+1)).replace(/[^0-9A-Za-z]/g,"_");if(u&&!S["sch_ui_"+kk+"_mod"])S["sch_ui_"+kk+"_mod"]=u;var lc=(v.loc||[])[k];if(lc&&!S["sch_ui_"+kk+"_loc"])S["sch_ui_"+kk+"_loc"]=lc})});
    if(!S[PX+"_ue_nsis"])S[PX+"_ue_nsis"]=String(p.vrf.length);if(!S[PX+"_ue_totd"])S[PX+"_ue_totd"]=String(p.vrf.reduce(function(a,v){return a+(v.n||0)},0));
    if(p.uff.rc&&!S.sch_rc_mode){S.sch_rc_mode="Un comando per ogni U.I.";S.sch_rc_mod=p.uff.rc}
    if(p.cc&&p.cc.length&&!S.sch_cc_n){S.sch_cc_n=String(Math.min(6,p.cc.length));p.cc.slice(0,6).forEach(function(d,r){var b="sch_cc"+(r+1)+"_";S[b+"t"]=d.t;if(d.q)S[b+"q"]=d.q})}
    if(p.uff.sys&&p.uff.sys[0]){var t0=p.uff.sys.reduce(function(a,x){return a+(parseFloat(x.tot)||0)},0);if(t0&&!S.LOC_carica)S.LOC_carica=String(Math.round(t0*100)/100)}
    S.sch_imp=(p.uff.proj||"report")+" - dall'ufficio il "+(p.uff.quando||"")+" (da confermare)"}
  if(m==="032"&&p.vrf&&p.uff){p.vrf.slice(0,10).forEach(function(v,j){var r=j+1;if(v.msn&&v.msn.some(Boolean)&&!S["vi_ue"+r+"_sn"])S["vi_ue"+r+"_sn"]=v.msn.filter(Boolean).join(" + ")})}
  if(p.cyc0!=null&&(S.sch_cyc0==null||S.sch_cyc0===""))S.sch_cyc0=p.cyc0;
  if(m==="041")pull041(S,p);
  for(var k in M){var v=fval(p,m,M[k]);if(v&&!S[k]){if(M[k]==="refrigerante"&&REFR.indexOf(v)<0)continue;S[k]=v}}},
 // a ogni salvataggio: aggiorna la pratica con i campi compilati
 push:function(S,m){var p=get(),M=MAP[m],ch=false;if(!M)return;if(S.sch_cyc0!=null&&S.sch_cyc0!==""&&p.cyc0!==String(S.sch_cyc0)){p.cyc0=String(S.sch_cyc0);ch=true}
  // sistemi VRF dalla check list 03.1 (moduli master / slave, U.I.) verso il verbale 03.3
  if(m==="031"){var vs=[],rows=[];for(var i=1;i<=10;i++){var mm=String(S["pr_ue"+i+"_mods"]||"").trim()||S["pr_ue"+i+"_mod"];if(mm)rows.push(i)}
    rows.forEach(function(i){var mm=String(S["pr_ue"+i+"_mods"]||"").trim()||S["pr_ue"+i+"_mod"],ml=window.HDIP?HDIP.mods(mm):String(mm).split(/\s*\+\s*/),n=parseInt(S["pr_ue"+i+"_ui"])||0,uim=[];
      var hr=/3 tubi/.test(S["pr_ue"+i+"_hr"]||""),chs=[],uich=[],loc={},lc=[],ad=[];
      if(hr){var nc=parseInt(S.sch_chn)||0;for(var q=1;q<=nc;q++){if(String(S["sch_ch"+q+"_sys"]||"")!==String(i)&&!(rows.length===1&&!S["sch_ch"+q+"_sys"]))continue;chs.push({m:S["sch_ch"+q+"_mod"]||"",sn:S["sch_ch"+q+"_sn"]||"",loc:S["sch_ch"+q+"_loc"]||""});loc[q]=chs.length}}
      for(var k=1;k<=n;k++){var id=(rows.length>1?i+".":"")+k,kk=String(id).replace(/[^0-9A-Za-z]/g,"_");uim.push(S["sch_ui_"+kk+"_mod"]||"");lc.push(S["sch_ui_"+kk+"_loc"]||"");ad.push(S["sch_ui_"+kk+"_ad"]||"");
        if(hr){var cv=/^CH(\d+)(?:[.\/-](\d+))?$/.exec(String(S["sch_ui_"+kk+"_ch"]||"").toUpperCase().replace(/\s/g,""));uich.push(cv&&loc[+cv[1]]?"CH"+loc[+cv[1]]+(cv[2]?"."+cv[2]:""):"")}}
      var o={m:ml,sn:S["pr_ue"+i+"_sn"]||"",n:n,z:S["pr_ue"+i+"_zona"]||"",ui:uim};var msn=ml.map(function(x,k){return S["pr_ue"+i+"_m"+"ABCD"[k]+"_sn"]||""});if(ml.length>1&&msn.some(Boolean))o.msn=msn;var cy=S["sch_cyc_"+i];if(cy!=null&&cy!=="")o.cy=String(cy);else if(S.sch_cyc0!=null&&S.sch_cyc0!=="")o.cy=String((parseInt(S.sch_cyc0)||0)+vs.length);if(lc.some(Boolean))o.loc=lc;if(ad.some(Boolean))o.ad=ad;if(hr){o.hr=1;o.ch=chs;o.uich=uich}vs.push(o)});
    if(vs.length&&JSON.stringify(vs)!==JSON.stringify(p.vrf||[])){p.vrf=vs;ch=true}}
  // configurazione impianto Yutaki (check list 01.1 / verbale 01.2): passa al verbale del tecnico
  if(m==="011"||m==="yu"){var im={},n=0;for(var a in S){if(/^imp_/.test(a)&&typeof S[a]==="string"&&S[a]){im[a]=S[a];n++}}if(m==="yu")for(var b in IOK)if(S[b]&&S[b]!=="Disabilitato"){im["imp_io_"+b]=S[b];n++}if(n&&JSON.stringify(im)!==JSON.stringify(p.imp||{})){p.imp=im;ch=true}}// controlli centralizzati (check list 02.1 / 03.1, verbale 03.3) e verbale CSNET
  if(m==="021"||m==="031"||m==="033"){var cc=ccOf(S);if((cc.length||S.sch_cc_n!=null)&&JSON.stringify(cc)!==JSON.stringify(p.cc||[])){p.cc=cc;ch=true}
    if(m!=="033"&&p.csnet==null&&cc.some(function(d){return CSRE.test(d.t)})){p.csnet=1;ch=true}}
  if(m==="033"){var on=S.csn_on==="Sì"?1:S.csn_on==="No"?0:p.csnet;if(on!==p.csnet){p.csnet=on;ch=true}
    var ns=Math.max(1,parseInt(S.v_nsis)||1),sy=[];for(var s=1;s<=ns;s++){var nm=Math.max(1,parseInt(S["s"+s+"_nmod"])||1),ms=[],sn=[];for(var j=1;j<=nm;j++){if(S["s"+s+"_m"+j+"_mod"])ms.push(S["s"+s+"_m"+j+"_mod"]);if(S["s"+s+"_m"+j+"_sn"])sn.push(S["s"+s+"_m"+j+"_sn"])}if(!ms.length)continue;
      var nu=parseInt(S["s"+s+"_ui_dich"])||parseInt(S["s"+s+"_aa"])||0,ui=[];for(var i2=1;i2<=Math.min(64,nu);i2++){var b2="s"+s+"_ui"+i2+"_";ui.push({m:S[b2+"mod"]||"",sn:S[b2+"sn"]||"",ad:S[b2+"ind"]||"",loc:S[b2+"loc"]||"",ch:S[b2+"ch"]||"",cy:S[b2+"cyc"]||""})}
      sy.push({s:s,nome:S["s"+s+"_nome"]||"",m:ms,sn:sn,n:nu,aa:S["s"+s+"_aa"]||"",cyc:S["s"+s+"_cyc"]!=null&&S["s"+s+"_cyc"]!==""?S["s"+s+"_cyc"]:String(s-1),hr:/3 tubi/.test(S["s"+s+"_tipo"]||"")?1:0,ui:ui})}
    if(JSON.stringify(sy)!==JSON.stringify((p.v33||{}).sys||[])){p.v33={sys:sy};ch=true}}
  if(m==="011"&&S.cli_nome){var cc=(S.cli_nome+" "+(S.cli_cognome||"")).trim();if(p.cliente!==cc){p.cliente=cc;ch=true}}for(var k in M){var v=S[k],t=M[k];if(v&&typeof v==="string"){if(p[t]!==v){p[t]=v;ch=true}if(FAM[m]&&PK[t]){p.pf=p.pf||{};var pf=p.pf[FAM[m]]=p.pf[FAM[m]]||{};if(pf[t]!==v){pf[t]=v;ch=true}}}}if(ch){p._agg=new Date().toISOString();p._da=m;set(p)}}};
if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(function(){});
})();

// Tecnici del SAT (anagrafica): nei moduli il campo "tecnico" ha il menu dei tecnici; scegliendo il nome
// si compilano cellulare, email e patentino F-gas del tecnico (dove il modulo ha quei campi).
(function(){
var KEY="bhc_profilo_sat_v1";
function tecnici(){try{var p=JSON.parse(localStorage.getItem(KEY)||"{}"),L=Array.isArray(p.tecnici)?p.tecnici:[];if(!L.length&&p.tecnico)L=[{nome:p.tecnico,tel:p.tec_tel||"",email:p.tec_email||"",fgas:p.fgas_pers||"",scad:p.fgas_scad||"",def:1}];return L}catch(e){return[]}}
// nome -> campi collegati (stesso modulo)
var G=[{n:"tecnico_sat",fgas:["sat_patentino"],nome2:["firma_tecnico_sat_nome"]},{n:"sat_tecnico",fgas:["fgas_tec"]},{n:"cmp_tecnico",tel:["cmp_tel"],nome2:["cmp_nome_tecnico"]},{n:"cmp_nome_tecnico"},
 {n:"v_tec"},{n:"vi_nome_tecnico"},{n:"firma_2_nome"},{n:"fi_sat_nome"},{n:"tec_nome",tel:["tec_tel"],email:["tec_email"],fgas:["tec_fgas"],scad:["tec_fgas_scad"]}];
function q(k){return document.querySelector('[data-n="'+k+'"],[data-k="'+k+'"]')}
function put(k,v){var e=q(k);if(!e||v==null||v==="")return;if(e.type==="date"&&/^\d\d\/\d\d\/\d{4}$/.test(v))v=v.split("/").reverse().join("-");if(e.value===v)return;e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))}
function dl(){var L=tecnici(),d=document.getElementById("bhc_tecnici");if(!L.length)return null;if(!d){d=document.createElement("datalist");d.id="bhc_tecnici";document.body.appendChild(d)}
  d.innerHTML=L.map(function(t){return '<option value="'+String(t.nome).replace(/"/g,"&quot;")+'">'+(t.fgas?"F-gas "+t.fgas:"")+'</option>'}).join("");return d}
function hook(){if(!document.body)return;var d=null;G.forEach(function(g){var e=q(g.n);if(!e||e.tagName!=="INPUT"||e.dataset.tecHook)return;d=d||dl();if(!d)return;e.dataset.tecHook=1;e.setAttribute("list","bhc_tecnici");e.setAttribute("autocomplete","off");
  if(!e.placeholder)e.placeholder="scegli dal menu o scrivi";
  var f=function(){var v=e.value.trim().toUpperCase(),t=tecnici().filter(function(x){return String(x.nome).trim().toUpperCase()===v})[0];if(!t)return;
    (g.tel||[]).forEach(function(k){put(k,t.tel)});(g.email||[]).forEach(function(k){put(k,t.email)});(g.fgas||[]).forEach(function(k){put(k,t.fgas)});(g.scad||[]).forEach(function(k){put(k,t.scad)});(g.nome2||[]).forEach(function(k){put(k,e.value)})};
  e.addEventListener("change",f);e.addEventListener("input",function(){if(document.querySelector('#bhc_tecnici option[value="'+e.value.replace(/"/g,'\\"')+'"]'))f()})})}
var mo=new MutationObserver(function(){clearTimeout(mo._t);mo._t=setTimeout(hook,150)});
function start(){hook();mo.observe(document.body,{childList:true,subtree:true})}
if(document.readyState!=="loading")start();else document.addEventListener("DOMContentLoaded",start);
if(window.PR)PR.tecnici=tecnici;
})();
