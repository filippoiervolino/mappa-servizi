// Caricamento dei servizi, in quest'ordine:
// 1. il foglio Google pubblicato (CONFIG.urlFoglio), sempre senza cache del browser;
// 2. se non risponde, la copia salvata nel browser all'ultimo caricamento riuscito;
// 3. se non c'è neanche quella, il CSV nella repo (CONFIG.urlDatiLocali).

const CHIAVE_COPIA = "mappa-servizi:copia-foglio";

// Scarica un file come testo, con un tempo massimo di attesa
async function scarica(url, millisecondi) {
  const controllo = new AbortController();
  const timer = setTimeout(() => controllo.abort(), millisecondi);
  try {
    // no-store: niente copie vecchie dalla cache del browser. Google però aggiorna
    // il CSV pubblicato con qualche minuto di ritardo e questo non si può evitare.
    const risposta = await fetch(url, { cache: "no-store", signal: controllo.signal });
    if (!risposta.ok) throw new Error(`HTTP ${risposta.status}`);
    return await risposta.text();
  } finally {
    clearTimeout(timer);
  }
}

// Trasforma il testo CSV in righe e controlla che sia davvero il nostro CSV
// (se il foglio non è pubblicato Google restituisce una pagina HTML)
function leggiCsv(testo) {
  const risultato = Papa.parse(testo, {
    header: true,
    skipEmptyLines: "greedy", // salta anche le righe fatte solo di virgole
    transformHeader: (h) => h.replace(/^﻿/, "").trim().toLowerCase(),
  });
  const colonne = risultato.meta.fields || [];
  const mancanti = CONFIG.colonneObbligatorie.filter((c) => !colonne.includes(c));
  if (mancanti.length) {
    // L'inizio del testo ricevuto aiuta a capire cosa ha mandato Google (modalità ?debug)
    const inizio = testo.slice(0, 120).replace(/\s+/g, " ");
    throw new Error(`CSV non valido, mancano le colonne: ${mancanti.join(", ")}. Ricevuto: "${inizio}"`);
  }
  return risultato.data;
}

function salvaCopia(testo) {
  try {
    localStorage.setItem(CHIAVE_COPIA, JSON.stringify({ testo, salvato: Date.now() }));
  } catch (e) {
    // Navigazione privata o memoria piena: pazienza, si va avanti senza copia
  }
}

function leggiCopia() {
  try {
    return JSON.parse(localStorage.getItem(CHIAVE_COPIA));
  } catch (e) {
    return null;
  }
}

// Descrizione leggibile di un errore di caricamento, con il tempo trascorso
function descriviErrore(errore, millisecondi) {
  const secondi = (millisecondi / 1000).toFixed(1);
  if (errore.name === "AbortError") return `tempo scaduto dopo ${secondi} s`;
  return `${errore.name}: ${errore.message} (dopo ${secondi} s)`;
}

// Restituisce { righe, fonte, salvato?, erroreFoglio? } con fonte = "foglio", "copia" o "locale".
// erroreFoglio spiega perché il foglio non è arrivato: si vede con ?debug nell'indirizzo.
async function caricaDati() {
  let erroreFoglio;
  if (CONFIG.urlFoglio) {
    const inizio = performance.now();
    try {
      const testo = await scarica(CONFIG.urlFoglio, CONFIG.timeoutFoglio);
      const righe = leggiCsv(testo);
      salvaCopia(testo);
      return { righe, fonte: "foglio" };
    } catch (errore) {
      erroreFoglio = descriviErrore(errore, performance.now() - inizio);
      console.warn("Foglio Google non disponibile, passo alla riserva:", erroreFoglio);
    }

    const copia = leggiCopia();
    if (copia?.testo) {
      try {
        return { righe: leggiCsv(copia.testo), fonte: "copia", salvato: new Date(copia.salvato), erroreFoglio };
      } catch (errore) {
        console.warn("Copia salvata non valida.", errore);
      }
    }
  }

  const testo = await scarica(CONFIG.urlDatiLocali, CONFIG.timeoutFoglio);
  return { righe: leggiCsv(testo), fonte: "locale", erroreFoglio };
}

// Numeri scritti con la virgola (foglio in italiano) o con il punto
function numero(valore) {
  return parseFloat(String(valore ?? "").trim().replace(",", "."));
}

// Ripulisce una riga: spazi in più, maiuscole, "sì" al posto di "si",
// lingue separate da ";" oppure "," (i menu a scelta multipla di Google usano la virgola)
function pulisciServizio(riga) {
  const s = {};
  for (const [chiave, valore] of Object.entries(riga)) {
    s[chiave] = typeof valore === "string" ? valore.trim() : valore;
  }
  s.stato = (s.stato || "").toLowerCase();
  s.gratuito = (s.gratuito || "").toLowerCase().replace("sì", "si");
  s.lingue = (s.lingue || "")
    .split(/[;,]/)
    .map((l) => l.trim().toLowerCase())
    .filter(Boolean);
  s.lat = numero(s.lat);
  s.lng = numero(s.lng);
  return s;
}

function coordinateValide(s) {
  const { latMin, latMax, lngMin, lngMax } = CONFIG.limiti;
  return s.lat >= latMin && s.lat <= latMax && s.lng >= lngMin && s.lng <= lngMax;
}

// Tiene solo i servizi approvati e con coordinate valide.
// Quelli approvati ma scartati finiscono nella console, per trovarli e correggerli.
function serviziPubblicabili(righe) {
  const servizi = [];
  for (const riga of righe) {
    const s = pulisciServizio(riga);
    if (s.stato !== "approvato") continue;
    if (!coordinateValide(s)) {
      console.warn(`Servizio scartato, coordinate non valide: id ${s.id} "${s.nome}" (${s.lat}, ${s.lng})`);
      continue;
    }
    servizi.push(s);
  }
  return servizi;
}
