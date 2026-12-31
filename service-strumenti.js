/* ELENCO STRUMENTI DELLA PAGINA SERVICE BHC
   Per aggiungere o aggiornare uno strumento modificare solo questo file.
   url    = link al file su SharePoint (copiarlo da SharePoint: "Copia collegamento").
   agg    = data dell'ultima versione (gg/mm/aaaa).
   Se url e' vuoto la tessera mostra "Link da inserire".
   Le cartelle SharePoint si inseriscono in SP qui sotto. */
var SP = {
  serviceItalia: "https://teams.microsoft.com/l/channel/19%3A4364afe2a68e4ef4b37c7b6d9d29c28f%40thread.tacv2/General?groupId=c200ad07-9ba1-455d-bb8f-049652e09166&tenantId=a1f1e214-7ded-45b6-81a1-9e8ae3459641",      // cartella SharePoint "Service Italia"
  satPartner: "https://teams.microsoft.com/l/channel/19%3Af56hOhyByEym4Yh7v605utvhC_AHLOVYhKhxt8tx7wQ1%40thread.tacv2/General?groupId=3b32da97-c1ec-4b40-af77-0fd0cbac28b5&tenantId=a1f1e214-7ded-45b6-81a1-9e8ae3459641"          // cartella SharePoint "SAT Partner Hitachi"
};
var LINK = [
  { n: "Moduli Service SAT", s: "App dei moduli per i centri assistenza", url: "./", c: "#e60027", ic: "doc" },
  { n: "Area agenzie", s: "Moduli e guide per le agenzie", url: "agenzie.html", c: "#e87000", ic: "home" },
  { n: "SharePoint Service Italia", s: "Cartelle e file del Service", url: SP.serviceItalia, c: "#1f2b45", ic: "folder" },
  { n: "SAT Partner Hitachi", s: "Area condivisa con i partner", url: SP.satPartner, c: "#0b7a55", ic: "users" }
];
var PORTALI = [
  { n: "Hi-Service (Focus)", url: "https://hitachi_it.focusinformatica.com/" },
  { n: "Warranty", url: "https://warranty-eu.jci-hitachi.com/warranty/Login.jsp" },
  { n: "Hi-Parts", url: "https://eu.hi-parts.com/Login.aspx?ReturnUrl=%2f" }
];
var CAT = [
  { id: "g", n: "Garanzie e avviamenti", c: "#e60027", bg: "#fde8eb", ic: "shield" },
  { id: "d", n: "Diagnosi e tecnica", c: "#007bc0", bg: "#e3f1fa", ic: "tool" },
  { id: "c", n: "Costi, ricambi e report", c: "#1f2b45", bg: "#e6e9f0", ic: "chart" },
  { id: "p", n: "Partner, danni e reclami", c: "#0b7a55", bg: "#e2f4ec", ic: "users" },
  { id: "s", n: "Guide SAT", c: "#6d28d9", bg: "#efe9fb", ic: "doc" }
];
var STRUMENTI = [
  { cat: "g", n: "Abbinamento avviamenti", s: "Registro avviamenti: abbina matricole, ordini del B&B e check list; da fatturare o gia' pagato", tipo: "HTML + Excel", agg: "16/12/2026", url: "https://apps.jci.com/:u:/r/sites/ServiceItalia/Shared%20Documents/07%20-%20STRUMENTI%20UTILI%20SERVICE/GARANZIE%20E%20AVVIAMENTI/abbina-avviamenti.html?d=w4f2c371b9d19442cadd832f41485d73c&csf=1&web=1&e=7hV41T", nuovo: true },
  { cat: "g", n: "Garanzie e Avviamenti BHC", s: "Carica i file del mese, cerca per matricola, ordine, cliente o foto della targhetta", tipo: "HTML", agg: "13/12/2026", url: "https://apps.jci.com/:u:/r/sites/ServiceItalia/Shared%20Documents/07%20-%20STRUMENTI%20UTILI%20SERVICE/GARANZIE%20E%20AVVIAMENTI/Database_Avviamenti_3.html?d=wbff1cc2b91d946ce8729f5d2129d6330&csf=1&web=1&e=Udak1n" },
  { cat: "g", n: "Database garanzie", s: "Il database unico generato dalla pagina", tipo: "Excel", agg: "16/12/2026", url: "https://apps.jci.com/:x:/r/sites/ServiceItalia/Shared%20Documents/07%20-%20STRUMENTI%20UTILI%20SERVICE/GARANZIE%20E%20AVVIAMENTI/Registro%20unico%20garanzie%202026-12-12.xlsx?d=w686f0ff85b764725aea3e896ed1e9108&csf=1&web=1&e=tn41tn" },
  { cat: "g", n: "Calcolatore avviamenti", s: "Costi e compensi degli avviamenti per SAT", tipo: "HTML + Excel", agg: "16/12/2026", url: "https://apps.jci.com/:u:/r/sites/ServiceItalia/Shared%20Documents/07%20-%20STRUMENTI%20UTILI%20SERVICE/GARANZIE%20E%20AVVIAMENTI/Calcolatore_Avviamenti_Web.html?d=w554ea71aef404618915a45f31c515adc&csf=1&web=1&e=X7Rwc7" },
  { cat: "g", n: "Verifica garanzia SAT", s: "Stato garanzia e giorni residui dalla matricola", tipo: "HTML", agg: "09/12/2026", url: "verifica-garanzia.html" },
  { cat: "d", n: "Diagnosi air365 Max", s: "79 codici di allarme con procedura passo passo", tipo: "HTML + Excel", agg: "17/10/2026", url: "https://apps.jci.com/:u:/r/sites/ServiceItalia/Shared%20Documents/07%20-%20STRUMENTI%20UTILI%20SERVICE/DIAGNOSTICA/diagnosi_hitachi.html?d=wa1ec0ac030f149208ae44a72753539bc&csf=1&web=1&e=n5VhlJ" },
  { cat: "d", n: "Yutaki Hydro Simulator v3.4", s: "Circuito frigo, primario e secondario, con guida", tipo: "HTML + PDF", agg: "13/11/2026", url: "https://apps.jci.com/:u:/r/sites/ServiceItalia/Shared%20Documents/07%20-%20STRUMENTI%20UTILI%20SERVICE/DIAGNOSTICA/Yutaki_Hydro_Simulator_v3.4.html?d=w50ca7008e00546d394f945f768af7362&csf=1&web=1&e=uREUsL" },
  { cat: "d", n: "Service Log Analyzer", s: "Grafici dai log del Service Tool, VRF e idronico", tipo: "HTML + Excel", agg: "11/11/2026", url: "https://apps.jci.com/:u:/r/sites/ServiceItalia/Shared%20Documents/07%20-%20STRUMENTI%20UTILI%20SERVICE/DIAGNOSTICA/Report_Log_Service.html?d=wc877893701d64e9f914c246aae32efdf&csf=1&web=1&e=2gS1dM" },
  { cat: "d", n: "Calcolatore Yutaki", s: "Portate, volumi e dati di progetto", tipo: "Excel", agg: "08/12/2026", url: "https://apps.jci.com/:x:/r/sites/ServiceItalia/Shared%20Documents/07%20-%20STRUMENTI%20UTILI%20SERVICE/DIAGNOSTICA/Yutaki_Calcolatore.xlsx?d=wc40f842441d64f20b7c03ef2fd8932ec&csf=1&web=1&e=h9aqB2" },
  { cat: "d", n: "Ricerca guasti e strumenti tascabili", s: "Codici di allarme, P-T, SH/SC, F-gas, rimborsi", tipo: "App", agg: "", url: "guasti.html" },
  { cat: "c", n: "Rilevatore sostituzioni v3", s: "Unita' sostituite, danni WT/WF e manodopera", tipo: "HTML + Excel", agg: "13/11/2026", url: "https://apps.jci.com/:u:/r/sites/ServiceItalia/Shared%20Documents/07%20-%20STRUMENTI%20UTILI%20SERVICE/GARANZIE%20E%20AVVIAMENTI/Rilevatore_Sostituzioni_3.html?d=wcbbdd8a8df1b4ad98e99deba352b0145&csf=1&web=1&e=2oXiOv" },
  { cat: "c", n: "Labour Cost MASTER", s: "Report mensile Italy RAC e file EU", tipo: "Excel macro", agg: "04/12/2026", url: "https://apps.jci.com/:x:/r/sites/ServiceItalia/Shared%20Documents/07%20-%20STRUMENTI%20UTILI%20SERVICE/COSTI%20SERVICE/Labour%20Cost%20MASTER.xlsm?d=w606783bd06dc47798f2249ae2fa8105a&csf=1&web=1&e=XWXgvd" },
  { cat: "c", n: "Dashboard Service", s: "KPI del Service con istruzioni", tipo: "Excel macro", agg: "11/12/2026", url: "https://apps.jci.com/:x:/r/sites/ServiceItalia/Shared%20Documents/07%20-%20STRUMENTI%20UTILI%20SERVICE/COSTI%20SERVICE/Labour%20Cost%20MASTER.xlsm?d=w606783bd06dc47798f2249ae2fa8105a&csf=1&web=1&e=p6Qnuf" },
  { cat: "c", n: "Offerte ricambi Bosch V10.04", s: "Preventivi ricambi FY2026", tipo: "HTML + Excel", agg: "28/10/2026", url: "https://apps.jci.com/:u:/r/sites/ServiceItalia/Shared%20Documents/07%20-%20STRUMENTI%20UTILI%20SERVICE/RICAMBI/Offerte_Ricambi_Bosch_V10_04_1.html?d=w37e54c6db6da4301b5dc4fe5af54733c&csf=1&web=1&e=cRXzVE" },
  { cat: "c", n: "Concessioni commerciali", s: "No Warranty: richiesta, autorizzazione R. Salis, PO; funziona anche nel browser", tipo: "HTML + Excel", agg: "18/12/2026", url: "https://apps.jci.com/:u:/r/sites/ServiceItalia/Shared%20Documents/07%20-%20STRUMENTI%20UTILI%20SERVICE/GESTIONE%20PO/Concessioni_Commerciali.html?d=w30638eda161a49b8ac89a9df0fc6475e&csf=1&web=1&e=u7Ra1g", nuovo: true },
  { cat: "s", n: "App Moduli Service", s: "installazione, moduli, copie PDF, check list", tipo: "PDF", agg: "", url: "guide/Guida-SAT-App-Moduli-Service.pdf" },
  { cat: "s", n: "Moduli di avviamento Hitachi", s: "quali moduli usare, invio, cartolina, privacy", tipo: "PDF", agg: "", url: "guide/Guida-SAT-Moduli-di-avviamento-Hitachi.pdf" },
  { cat: "s", n: "Esempio verbale MOD 03.3 Set Free", s: "4 sistemi da 2 U.E. e 4 U.I., CSNET Manager 2 con HC-A64NET, schemi, spazi e foto (dati inventati)", tipo: "PDF", agg: "30/12/2026", url: "guide/Esempio-verbale-MOD-03.3-Set-Free-compilato.pdf", nuovo: true },
  { cat: "s", n: "Esempio verbale MOD 01.2 Yutaki in cascata", s: "3 Yutaki M R32 con controller ATW-YCC-03, riscaldamento e ACS (dati inventati)", tipo: "PDF", agg: "30/12/2026", url: "guide/Esempio-verbale-MOD-01.2-Yutaki-in-cascata-compilato.pdf", nuovo: true },
  { cat: "s", n: "Esempio verbale MOD 02.2 Utopia", s: "2 sistemi Utopia R32 twin sulla stessa linea H-LINK (dati inventati)", tipo: "PDF", agg: "30/12/2026", url: "guide/Esempio-verbale-MOD-02.2-Utopia-compilato.pdf", nuovo: true },
  { cat: "s", n: "Esempio verbale MOD 02.3 Mini Set Free", s: "2 sistemi Mini Set Free R410A da 4 U.I. ciascuno (dati inventati)", tipo: "PDF", agg: "30/12/2026", url: "guide/Esempio-verbale-MOD-02.3-Mini-Set-Free-compilato.pdf", nuovo: true },
  { cat: "s", n: "Gestione degli avviamenti su Focus", s: "ordini /AUDIT o /W, avviamento, ARG: cosa caricare e quando", tipo: "PDF", agg: "", url: "guide/Guida-SAT-Gestione-avviamenti-Focus.pdf" },
  { cat: "s", n: "Service Tool v3.5.1 e H-LINK Analyzer", s: "registrazione obbligatoria a ogni primo avviamento, invio, diagnosi bus H-Link", tipo: "PDF", agg: "", url: "guide/Guida-SAT-Service-Tool-v3.5.1-e-H-LINK-Analyzer.pdf" },
  { cat: "s", n: "CSNET Manager 2 T10, CSNET Lite e accesso web", s: "programmazione, MOD 04.1", tipo: "PDF", agg: "", url: "guide/Guida-SAT-CSNET-Manager-2-e-CSNET-Lite.pdf" },
  { cat: "s", n: "Gateway Modbus HC-A64MB e KNX", s: "HC-A16KNX, KNX001, MOD 04.3", tipo: "PDF", agg: "", url: "guide/Guida-SAT-Gateway-Modbus-e-KNX.pdf" },
  { cat: "s", n: "Richiesta di garanzia ricambi", s: "portale garanzie, dati obbligatori, MOD 06.2", tipo: "PDF", agg: "", url: "guide/Guida-SAT-Richiesta-di-garanzia-ricambi.pdf" },
  { cat: "s", n: "Interventi in garanzia: OT, rapporto e fatturazione SAT", s: "Guida per i centri assistenza", tipo: "PDF", agg: "", url: "guide/Guida-SAT-Interventi-in-garanzia-OT-rapporto-fatturazione.pdf" },
  { cat: "s", n: "Primo avviamento e sicurezza airH2O 800M R290", s: "Yutaki M R290, MOD 01.1, 01.1.1, 01.2", tipo: "PDF", agg: "21/12/2026", url: "guide/Guida-SAT-Avviamento-airH2O-800M-R290.pdf", nuovo: true },
  { cat: "s", n: "Yutaki e airH2O 600: logica di funzionamento", s: "Thermo-ON/OFF, ACS, resistenza, caldaia, solare, SG Ready, DIP, GS", tipo: "PDF", agg: "29/12/2026", url: "guide/Guida-SAT-Logica-funzionamento-Yutaki-airH2O-600.pdf", nuovo: true },
  { cat: "s", n: "Avviamento sistemi Set Free e Utopia", s: "Guida per i centri assistenza", tipo: "PDF", agg: "", url: "guide/Guida-SAT-Avviamento-Set-Free-e-Utopia.pdf" },
  { cat: "s", n: "Telecomando airHome: impostazioni e ricerca guasto", s: "ripristino impostazioni, ricerca guasto di 2° livello", tipo: "PDF", agg: "28/12/2026", url: "guide/Guida-SAT-Telecomando-airHome-ripristino-impostazioni.pdf" },
  { cat: "s", n: "Rete IPv4: configurazione del computer", s: "Guida per i centri assistenza", tipo: "PDF", agg: "", url: "guide/Guida-SAT-Rete-IPv4-configurazione-computer.pdf" },
  { cat: "s", n: "Troubleshooting Wi-Fi", s: "Guida per i centri assistenza", tipo: "PDF", agg: "", url: "guide/Guida-SAT-Troubleshooting-Wi-Fi.pdf" },
  { cat: "p", n: "Candidature partner V10.02", s: "Attivazione e disattivazione SAT e HPP", tipo: "HTML + Excel", agg: "07/12/2026", url: "https://apps.jci.com/:u:/r/sites/HITACHI-SATEINSTALLATORIPARTNER/Documenti%20condivisi/General/SAT%20in%20Attivazione/Candidature_Partner_web_V10_02.html?d=w74020fbf5ef349f1b4abcbf3060a457c&csf=1&web=1&e=Ilno65" },
  { cat: "p", n: "Gestione danni da trasporto", s: "Compila modulo, registro e procedura V06", tipo: "HTML + Excel", agg: "26/10/2026", url: "" },
  { cat: "p", n: "Registro manutenzioni Yutaki", s: "Richieste MOD 06.4 e rinnovi", tipo: "Excel macro", agg: "07/12/2026", url: "" },
  { cat: "p", n: "Candidature corsi MOD 08.2", s: "Carica i PDF nel registro dei corsi", tipo: "HTML + Excel", agg: "08/12/2026", url: "" },
  { cat: "p", n: "Questionario SAT", s: "Raccolta risposte MOD 07.1", tipo: "Excel", agg: "08/12/2026", url: "" }
];
