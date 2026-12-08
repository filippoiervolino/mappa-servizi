// Logica principale: carica i servizi dal CSV e li mette sulla mappa.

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

function mostraMessaggio(testo) {
  messaggio.textContent = testo;
  messaggio.hidden = !testo;
}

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
  const lingue = s.lingue ? s.lingue.split(";").map((l) => l.trim().toUpperCase()).join(", ") : "";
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

function caricaServizi() {
  mostraMessaggio(t("caricamento"));

  Papa.parse(CONFIG.urlDati, {
    download: true,
    header: true, // la prima riga del CSV contiene i nomi delle colonne
    skipEmptyLines: true,
    complete: (risultato) => {
      // Mostra solo le schede approvate e con coordinate valide
      const servizi = risultato.data.filter(
        (s) => s.stato === "approvato" && !isNaN(parseFloat(s.lat)) && !isNaN(parseFloat(s.lng))
      );

      if (servizi.length === 0) {
        mostraMessaggio(t("nessun_servizio"));
        return;
      }
      mostraMessaggio("");

      const segnaposti = servizi.map((s) =>
        L.marker([parseFloat(s.lat), parseFloat(s.lng)], { title: s.nome })
          .on("click", (e) => {
            L.DomEvent.stopPropagation(e); // non chiudere subito la scheda
            apriScheda(s);
          })
          .addTo(mappa)
      );

      // Inquadra tutti i servizi
      mappa.fitBounds(L.featureGroup(segnaposti).getBounds(), { padding: [40, 40] });
    },
    error: () => mostraMessaggio(t("errore_dati")),
  });
}

impostaLingua(CONFIG.linguaPredefinita).then(caricaServizi);
