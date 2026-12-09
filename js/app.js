// Logica principale: carica i servizi (vedi js/dati.js) e li mette sulla mappa.

const mappa = L.map("mappa").setView(CONFIG.centro, CONFIG.zoom);

// Sfondo OpenStreetMap (l'attribuzione è obbligatoria)
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(mappa);

const scheda = document.getElementById("scheda");
const schedaContenuto = document.getElementById("scheda-contenuto");
const messaggio = document.getElementById("messaggio");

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

function apriScheda(s) {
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
  `;
  scheda.hidden = false;
}

// Avviso quando i dati non arrivano dal foglio Google
function avvisoFonte(dati) {
  if (dati.fonte === "copia") {
    const quando = dati.salvato.toLocaleString(linguaCorrente, {
      day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
    });
    mostraMessaggio(t("dati_copia").replace("{data}", quando), 8000);
  } else if (dati.fonte === "locale" && CONFIG.urlFoglio) {
    mostraMessaggio(t("dati_locali"), 8000);
  } else {
    mostraMessaggio("");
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

  const segnaposti = servizi.map((s) =>
    L.marker([s.lat, s.lng], { title: s.nome })
      .on("click", (e) => {
        L.DomEvent.stopPropagation(e); // non chiudere subito la scheda
        apriScheda(s);
      })
      .addTo(mappa)
  );

  // Inquadra tutti i servizi
  mappa.fitBounds(L.featureGroup(segnaposti).getBounds(), { padding: [40, 40] });
}

impostaLingua(CONFIG.linguaPredefinita).then(caricaServizi);
