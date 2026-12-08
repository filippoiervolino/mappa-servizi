// Traduzioni dell'interfaccia.
// Ogni lingua ha un file in i18n/<codice>.json con le stesse chiavi.
// In M3 basta aggiungere fr.json, en.json, ar.json e un selettore di lingua.

let testi = {};
let linguaCorrente = CONFIG.linguaPredefinita;

// Restituisce il testo tradotto per una chiave (se manca, la chiave stessa)
function t(chiave) {
  return testi[chiave] || chiave;
}

async function impostaLingua(codice) {
  const risposta = await fetch(`i18n/${codice}.json`);
  testi = await risposta.json();
  linguaCorrente = codice;

  // lang e dir sull'elemento <html>: dir="rtl" ribalta il layout per l'arabo
  document.documentElement.lang = codice;
  document.documentElement.dir = CONFIG.lingueRTL.includes(codice) ? "rtl" : "ltr";

  // Sostituisce i testi fissi della pagina
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  });
  document.title = t("titolo");
}

// Legge un campo traducibile dal servizio: cerca prima la colonna
// nella lingua corrente (es. descrizione_fr), poi ripiega sull'italiano.
function campo(servizio, nome) {
  return servizio[`${nome}_${linguaCorrente}`] || servizio[`${nome}_it`] || "";
}
