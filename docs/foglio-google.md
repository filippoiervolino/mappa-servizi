# Il foglio Google dei servizi

Il foglio è la fonte unica dei servizi. Le educatrici lavorano nella scheda **Servizi**; la scheda **Pubblicati** si riempie da sola con le righe approvate ed è l'unica pubblicata sul web. Così le bozze non escono mai dal foglio.

Il foglio resta privato: "Pubblica sul web" rende pubblico solo il CSV della scheda Pubblicati, non il file.

## Crearlo (una volta sola, circa 20 minuti)

**1. Foglio e colonne.** Crea un foglio Google vuoto, chiamalo "Mappa servizi - dati". Scarica `data/servizi.csv` da GitHub e caricalo con File > Importa > Carica. Scegli "Sostituisci foglio di lavoro", separatore "Virgola" e **togli la spunta** a "Converti il testo in numeri, date e formule". Rinomina la scheda in `Servizi`.

**2. Tutto come testo.** Nella scheda Servizi clicca il quadratino in alto a sinistra (seleziona tutto), poi Formato > Numero > Testo normale. Serve a non far trasformare coordinate, telefoni e id in numeri o date.

**3. Scheda Liste.** Aggiungi una scheda `Liste` con le intestazioni `categoria` in A1, `comune` in B1, `target` in C1 e i valori sotto, uno per cella. Le categorie si cambiano qui, senza toccare il sito.

**4. Menu a tendina.** Nella scheda Servizi seleziona la colonna, poi Dati > Convalida dati > Aggiungi regola > "Menu a discesa" (o "Menu a discesa (da un intervallo)"), con "Rifiuta l'input" nelle opzioni avanzate. Nel campo "Applica all'intervallo" fai partire l'intervallo dalla riga 2 (per esempio `B2:B` invece di `B1:B`), così l'intestazione resta fuori:

| Colonna | Valori |
|---|---|
| B `stato` | `bozza`, `approvato` |
| D `categoria` | intervallo `Liste!A2:A` |
| E `comune` | intervallo `Liste!B2:B` |
| M `target` | intervallo `Liste!C2:C` |
| N `gratuito` | `si`, `no` |
| O `lingue` | `it`, `fr`, `en`, `ar` e le altre, con "Consenti più selezioni" |

**5. Scheda Pubblicati.** Aggiungi una scheda `Pubblicati` e scrivi in A1:

```
={Servizi!A1:P1; FILTER(Servizi!A2:P; Servizi!B2:B="approvato")}
```

La formula copia l'intestazione e sotto tutte le righe approvate, e si allarga da sola: non scrivere nient'altro in questa scheda, altrimenti la formula va in errore (`#REF!`) o quello che scrivi finisce nel CSV pubblico.

Se compare "Errore di analisi della formula", il foglio è impostato in inglese (File > Impostazioni > Impostazioni internazionali). In quel caso usa:

```
={Servizi!A1:P1; FILTER(Servizi!A2:P, Servizi!B2:B="approvato")}
```

La formula copia le colonne da A a P. Quando in M3 aggiungeremo le colonne per francese, inglese e arabo, la `P` andrà sostituita con la lettera dell'ultima colonna.

**6. Pubblica.** File > Condividi > Pubblica sul web. Scegli la scheda `Pubblicati` (non "Intero documento") e il formato "Valori separati da virgola (.csv)", poi Pubblica. In "Contenuti pubblicati e impostazioni" controlla che sia attivo "Ripubblica automaticamente quando vengono apportate modifiche". Copia il link e mettilo in `urlFoglio` dentro `js/config.js`.

## Regole per chi compila

- Una riga per servizio, `id` diverso per ogni riga (basta un numero progressivo).
- Le coordinate si scrivono come `45.6936` o `45,6936`. Si trovano su Google Maps: tasto destro sul punto, il primo numero è `lat`, il secondo `lng`.
- Un servizio compare sulla mappa solo quando `stato` è `approvato`.

## Cose da sapere

- **Ritardo:** Google aggiorna il CSV pubblicato con qualche minuto di ritardo (di solito fino a 5). Il sito lo legge sempre senza cache, ma quel ritardo resta.
- **Se il foglio non risponde** il sito mostra la copia salvata nel telefono all'ultima apertura riuscita; se non c'è, usa `data/servizi.csv` della repo. In entrambi i casi avvisa che i dati potrebbero essere vecchi.
- **Servizi scartati:** un servizio approvato con coordinate mancanti o fuori dalla provincia (per esempio lat e lng scambiate) non compare. Il motivo si legge nella console del browser.
- **Account dell'ente:** se un giorno il foglio passa a un account Google Workspace dell'ente, l'amministratore potrebbe aver disattivato "Pubblica sul web". Va verificato prima del trasferimento.
