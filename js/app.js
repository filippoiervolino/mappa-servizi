// Logica principale: carica i servizi (vedi js/dati.js) e li mostra
// sulla mappa e nell'elenco; il pulsante nella barra passa da una vista all'altra.

const mappa = L.map("mappa").setView(CONFIG.centro, CONFIG.zoom);

// Sfondo OpenStreetMap (l'attribuzione è obbligatoria)
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(mappa);

const scheda = document.getElementById("scheda");
const schedaContenuto = document.getElementById("scheda-contenuto");
const messaggio = document.getElementById("messaggio");
const contenitoreMappa = document.getElementById("mappa");
const elenco = document.getElementById("elenco");
const elencoLista = document.getElementById("elenco-lista");
const pulsanteVista = document.getElementById("cambia-vista");

document.getElementById("chiudi-scheda").addEventListener("click", chiudiScheda);
mappa.on("click", chiudiScheda);

let timerMessaggio;

// Messaggio in alto sulla mappa. Con una durata sparisce da solo; si chiude anche toccandolo.
function mostraMessaggio(testo, millisecondi) {
  clearTimeout(timerMessaggio);
  messaggio.textContent = testo;
  messaggio.hidden = !testo;
  if (testo && millisecondi) timerMessaggio = setTimeout(() => mostraMessaggio(""), millisecondi);
}
messaggio.addEventListener("click", () => mostraMessaggio(""));

function chiudiScheda() {
  scheda.hidden = true;
}

// Protegge dal codice HTML nei dati: i testi vengono mostrati così come sono
function esc(testo) {
  const div = document.createElement("div");
  div.textContent = testo ?? "";
  return div.innerHTML;
}

// Una riga della scheda, solo se il valore c'è
// (dir="ltr" sui link: numeri, email e URL restano leggibili anche in arabo)
function riga(etichetta, valoreHtml) {
  return valoreHtml ? `<dt>${esc(t(etichetta))}</dt><dd>${valoreHtml}</dd>` : "";
}

// daElenco: la scheda è aperta dall'elenco, quindi offre "Mostra sulla mappa"
function apriScheda(s, daElenco = false) {
  const lingue = s.lingue.map((l) => l.toUpperCase()).join(", ");
  const indicazioni = `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;

  schedaContenuto.innerHTML = `
    <p class="categoria">${esc(s.categoria)}</p>
    <h2>${esc(s.nome)}</h2>
    <p>${esc(campo(s, "descrizione"))}</p>
    <dl>
      ${riga("indirizzo", esc(s.indirizzo) + (s.comune ? ` (${esc(s.comune)})` : ""))}
      ${riga("orari", esc(campo(s, "orari")))}
      ${riga("telefono", s.telefono && `<a dir="ltr" href="tel:${esc(s.telefono.replace(/\s/g, ""))}">${esc(s.telefono)}</a>`)}
      ${riga("email", s.email && `<a dir="ltr" href="mailto:${esc(s.email)}">${esc(s.email)}</a>`)}
      ${riga("sito", /^https?:\/\//i.test(s.sito) && `<a dir="ltr" href="${esc(s.sito)}" target="_blank" rel="noopener">${esc(s.sito)}</a>`)}
      ${riga("target", esc(s.target))}
      ${riga("gratuito", s.gratuito ? esc(t(s.gratuito === "si" ? "si" : "no")) : "")}
      ${riga("lingue", esc(lingue))}
    </dl>
    <a class="pulsante" href="${indicazioni}" target="_blank" rel="noopener">${esc(t("indicazioni"))}</a>
    ${daElenco ? `<button class="pulsante secondario" type="button" id="mostra-mappa">${esc(t("mostra_mappa"))}</button>` : ""}
  `;
  if (daElenco) {
    document.getElementById("mostra-mappa").addEventListener("click", () => mostraSullaMappa(s));
  }
  scheda.hidden = false;
}

// ---- Vista elenco ----

// Disegna l'elenco dei servizi ricevuti (in sessione 6 riceverà quelli filtrati)
function disegnaElenco(servizi) {
  const ordinati = [...servizi].sort((a, b) => a.nome.localeCompare(b.nome, linguaCorrente));
  elencoLista.replaceChildren();
  for (const s of ordinati) {
    const voce = document.createElement("li");
    voce.innerHTML = `
      <button class="voce" type="button">
        <span class="categoria">${esc(s.categoria)}</span>
        <span class="nome">${esc(s.nome)}</span>
        <span class="comune">${esc(s.comune)}</span>
      </button>`;
    voce.querySelector("button").addEventListener("click", () => apriScheda(s, true));
    elencoLista.append(voce);
  }
}

let vistaCorrente = "mappa";

function mostraVista(vista) {
  vistaCorrente = vista;
  const inElenco = vista === "elenco";
  contenitoreMappa.hidden = inElenco;
  elenco.hidden = !inElenco;
  // Il pulsante dice dove si va, non dove si è
  pulsanteVista.textContent = t(inElenco ? "vista_mappa" : "vista_elenco");
  chiudiScheda();
  // Leaflet va avvisato quando la mappa torna visibile, altrimenti resta grigia a pezzi
  if (!inElenco) mappa.invalidateSize();
}

pulsanteVista.addEventListener("click", () => {
  mostraVista(vistaCorrente === "mappa" ? "elenco" : "mappa");
});

// Dall'elenco alla mappa, centrata sul servizio, con la scheda aperta
function mostraSullaMappa(s) {
  mostraVista("mappa");
  // A ZOOM_SEPARATI non ci sono gruppi: il segnaposto si vede di sicuro
  mappa.setView([s.latMappa, s.lngMappa], Math.max(mappa.getZoom(), ZOOM_SEPARATI));
  apriScheda(s);
}

// Con ?debug nell'indirizzo l'avviso dice anche perché il foglio non è arrivato
// e resta finché non lo tocchi
const debug = new URLSearchParams(location.search).has("debug");

// Avviso quando i dati non arrivano dal foglio Google
function avvisoFonte(dati) {
  let testo = "";
  if (dati.fonte === "copia") {
    const quando = dati.salvato.toLocaleString(linguaCorrente, {
      day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
    });
    testo = t("dati_copia").replace("{data}", quando);
  } else if (dati.fonte === "locale" && CONFIG.urlFoglio) {
    testo = t("dati_locali");
  }
  if (debug) {
    testo = `${testo || "Dati dal foglio Google: OK."} [debug: ${dati.erroreFoglio || "nessun errore"}]`;
    mostraMessaggio(testo);
  } else {
    mostraMessaggio(testo, 8000);
  }
}

// ---- Segnaposti vicini o sovrapposti ----

// Da zoom largo i servizi vicini diventano un unico cerchio con il numero;
// avvicinandosi si separano, e da questo zoom (livello di via) sono tutti separati.
const ZOOM_SEPARATI = 17;

// Servizi con le stesse coordinate (per esempio due uffici nello stesso stabile):
// sulla mappa li sposta di pochi metri in cerchio, così ingrandendo diventano
// segnaposti distinti. Le coordinate vere (lat, lng) restano per le indicazioni.
const METRI_SPOSTAMENTO = 20;

function sparpagliaStessoPunto(servizi) {
  const perPunto = new Map();
  for (const s of servizi) {
    const chiave = `${s.lat.toFixed(5)},${s.lng.toFixed(5)}`;
    if (!perPunto.has(chiave)) perPunto.set(chiave, []);
    perPunto.get(chiave).push(s);
  }
  for (const gruppo of perPunto.values()) {
    gruppo.forEach((s, i) => {
      if (gruppo.length === 1) {
        s.latMappa = s.lat;
        s.lngMappa = s.lng;
        return;
      }
      const angolo = (2 * Math.PI * i) / gruppo.length;
      const metriPerGrado = 111320;
      s.latMappa = s.lat + (METRI_SPOSTAMENTO * Math.sin(angolo)) / metriPerGrado;
      s.lngMappa = s.lng + (METRI_SPOSTAMENTO * Math.cos(angolo)) / (metriPerGrado * Math.cos((s.lat * Math.PI) / 180));
    });
  }
}

async function caricaServizi() {
  mostraMessaggio(t("caricamento"));

  let dati;
  try {
    dati = await caricaDati();
  } catch (errore) {
    console.error("Nessuna fonte di dati disponibile.", errore);
    mostraMessaggio(t("errore_dati"));
    return;
  }

  const servizi = serviziPubblicabili(dati.righe);
  if (servizi.length === 0) {
    mostraMessaggio(t("nessun_servizio"));
    return;
  }
  avvisoFonte(dati);

  sparpagliaStessoPunto(servizi);
  const gruppo = L.markerClusterGroup({
    // Da questo zoom in su ogni servizio ha il suo segnaposto
    disableClusteringAtZoom: ZOOM_SEPARATI,
    maxClusterRadius: 40,
    showCoverageOnHover: false,
  });
  const segnaposti = servizi.map((s) =>
    L.marker([s.latMappa, s.lngMappa], { title: s.nome })
      .on("click", (e) => {
        L.DomEvent.stopPropagation(e); // non chiudere subito la scheda
        apriScheda(s);
      })
  );
  gruppo.addLayers(segnaposti);
  mappa.addLayer(gruppo);

  disegnaElenco(servizi);
  mostraVista("mappa");
  pulsanteVista.hidden = false;

  // Inquadra tutti i servizi
  mappa.fitBounds(L.featureGroup(segnaposti).getBounds(), { padding: [40, 40] });
}

impostaLingua(CONFIG.linguaPredefinita).then(caricaServizi);
