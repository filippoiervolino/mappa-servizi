# Mappa dei servizi sul territorio

Mappa web, pensata per lo smartphone, con i servizi della provincia di Bergamo utili alle persone seguite dall'equipe educativa.

I servizi arrivano da un foglio Google pubblicato come CSV: vedi [docs/foglio-google.md](docs/foglio-google.md).

Sito statico (HTML, CSS, JavaScript) con [Leaflet](https://leafletjs.com) e mappe [OpenStreetMap](https://www.openstreetmap.org), pubblicato con GitHub Pages.

## Struttura

- `index.html`: la pagina
- `css/style.css`: lo stile, mobile-first
- `js/config.js`: impostazioni (da dove leggere i dati, centro mappa, lingue)
- `js/i18n.js`: traduzioni dell'interfaccia
- `js/dati.js`: legge i servizi dal foglio Google, con le riserve se non risponde
- `js/app.js`: mostra i servizi sulla mappa e nell'elenco, con il pulsante per passare da una vista all'altra
- `i18n/it.json`: testi dell'interfaccia in italiano
- `data/servizi.csv`: servizi di riserva, usati se il foglio Google non risponde
- `docs/foglio-google.md`: come creare e compilare il foglio Google
- `lib/`: Leaflet 1.9.4, Leaflet.markercluster 1.5.3 (raggruppa i segnaposti vicini) e Papa Parse 5.7.1, copiati nella repo con le loro licenze

## Provarlo sul computer

Il browser non legge il CSV se apri `index.html` con doppio clic: serve un piccolo server locale.

```
cd mappa-servizi
python3 -m http.server 8000
```

Poi apri http://localhost:8000.

## Colonne del CSV

`id, stato, nome, categoria, comune, indirizzo, lat, lng, telefono, email, sito, orari_it, target, gratuito, lingue, descrizione_it`

Compaiono sulla mappa solo le righe con `stato = approvato`. Le colonne che finiscono con `_it` sono quelle da tradurre: in futuro si aggiungono `_fr`, `_en`, `_ar`. Le lingue parlate sono codici separati da `;` o `,` (es. `it;fr;en`). Coordinate con il punto o con la virgola.
