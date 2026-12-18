/* ELENCO STRUMENTI DELLA PAGINA SERVICE BHC
   Per aggiungere o aggiornare uno strumento modificare solo questo file.
   url    = link al file su SharePoint (copiarlo da SharePoint: "Copia collegamento").
   agg    = data dell'ultima versione (gg/mm/aaaa).
   Se url e' vuoto la tessera mostra "Link da inserire".
   Le cartelle SharePoint si inseriscono in SP qui sotto. */
var SP = {
  serviceItalia: "",      // cartella SharePoint "Service Italia"
  satPartner: ""          // cartella SharePoint "SAT Partner Hitachi"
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
  { id: "p", n: "Partner, danni e reclami", c: "#0b7a55", bg: "#e2f4ec", ic: "users" }
];
var STRUMENTI = [
  { cat: "g", n: "Abbinamento avviamenti", s: "Registro avviamenti: abbina matricole, ordini del B&B e check list; da fatturare o gia' pagato", tipo: "HTML + Excel", agg: "16/12/2026", url: "", nuovo: true },
  { cat: "g", n: "Garanzie e Avviamenti BHC", s: "Carica i file del mese, cerca per matricola, ordine, cliente o foto della targhetta", tipo: "HTML", agg: "13/12/2026", url: "" },
  { cat: "g", n: "Database garanzie", s: "Il database unico generato dalla pagina", tipo: "Excel", agg: "13/12/2026", url: "" },
  { cat: "g", n: "Calcolatore avviamenti", s: "Costi e compensi degli avviamenti per SAT", tipo: "HTML + Excel", agg: "09/12/2026", url: "" },
  { cat: "g", n: "Verifica garanzia SAT", s: "Stato garanzia e giorni residui dalla matricola", tipo: "HTML", agg: "09/12/2026", url: "verifica-garanzia.html" },
  { cat: "d", n: "Diagnosi air365 Max", s: "79 codici di allarme con procedura passo passo", tipo: "HTML + Excel", agg: "17/10/2026", url: "" },
  { cat: "d", n: "Yutaki Hydro Simulator v3.4", s: "Circuito frigo, primario e secondario, con guida", tipo: "HTML + PDF", agg: "13/11/2026", url: "" },
  { cat: "d", n: "Service Log Analyzer", s: "Grafici dai log del Service Tool, VRF e idronico", tipo: "HTML + Excel", agg: "11/11/2026", url: "" },
  { cat: "d", n: "Calcolatore Yutaki", s: "Portate, volumi e dati di progetto", tipo: "Excel", agg: "08/12/2026", url: "" },
  { cat: "d", n: "Ricerca guasti e strumenti tascabili", s: "Codici di allarme, P-T, SH/SC, F-gas, rimborsi", tipo: "App", agg: "", url: "guasti.html" },
  { cat: "c", n: "Rilevatore sostituzioni v3", s: "Unita' sostituite, danni WT/WF e manodopera", tipo: "HTML + Excel", agg: "13/11/2026", url: "" },
  { cat: "c", n: "Labour Cost MASTER", s: "Report mensile Italy RAC e file EU", tipo: "Excel macro", agg: "04/12/2026", url: "" },
  { cat: "c", n: "Dashboard Service", s: "KPI del Service con istruzioni", tipo: "Excel macro", agg: "11/12/2026", url: "" },
  { cat: "c", n: "Offerte ricambi Bosch V10.04", s: "Preventivi ricambi FY2026", tipo: "HTML + Excel", agg: "28/10/2026", url: "" },
  { cat: "c", n: "Concessioni commerciali", s: "No Warranty: richiesta, autorizzazione R. Salis, PO; funziona anche nel browser", tipo: "HTML + Excel", agg: "18/12/2026", url: "", nuovo: true },
  { cat: "p", n: "Candidature partner V10.02", s: "Attivazione e disattivazione SAT e HPP", tipo: "HTML + Excel", agg: "07/12/2026", url: "" },
  { cat: "p", n: "Gestione danni da trasporto", s: "Compila modulo, registro e procedura V06", tipo: "HTML + Excel", agg: "26/10/2026", url: "" },
  { cat: "p", n: "Registro manutenzioni Yutaki", s: "Richieste MOD 06.4 e rinnovi", tipo: "Excel macro", agg: "07/12/2026", url: "" },
  { cat: "p", n: "Candidature corsi MOD 08.2", s: "Carica i PDF nel registro dei corsi", tipo: "HTML + Excel", agg: "08/12/2026", url: "" },
  { cat: "p", n: "Questionario SAT", s: "Raccolta risposte MOD 07.1", tipo: "Excel", agg: "08/12/2026", url: "" }
];
