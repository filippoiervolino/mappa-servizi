// Impostazioni del sito. Cambia qui, non nel resto del codice.
const CONFIG = {
  // Link CSV del foglio Google pubblicato (scheda "Pubblicati").
  // Si ottiene da File > Condividi > Pubblica sul web > formato CSV.
  // Se è vuoto, il sito usa solo il CSV locale qui sotto.
  urlFoglio: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRFfV9DJTc8IHfyAp6PM7dx9n6ds4fRTMhCsI77vnOcwFpoYWp4aTPVzdW9c-JMOmx-Pff663ufHqmh/pub?gid=173696694&single=true&output=csv",

  // CSV nella repo: riserva se il foglio non risponde e non c'è una copia salvata.
  urlDatiLocali: "data/servizi.csv",

  // Dopo quanti millisecondi si rinuncia al foglio e si passa alla riserva
  timeoutFoglio: 8000,

  // Colonne senza le quali il CSV non è valido (per esempio se Google
  // restituisce una pagina di accesso al posto dei dati)
  colonneObbligatorie: ["id", "stato", "nome", "lat", "lng"],

  // Riquadro della provincia di Bergamo con un po' di margine: i servizi
  // con coordinate fuori (lat e lng scambiate, errori di battitura) vengono scartati
  limiti: { latMin: 45.3, latMax: 46.3, lngMin: 9.2, lngMax: 10.5 },

  // Centro e zoom iniziali: provincia di Bergamo
  centro: [45.65, 9.68],
  zoom: 10,

  // Lingue previste (M3). Per ora c'è solo l'italiano.
  lingue: ["it"],
  linguaPredefinita: "it",
  lingueRTL: ["ar"],
};
