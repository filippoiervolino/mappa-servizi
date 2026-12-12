# Dati di prova

Fino alla fine del progetto il sito lavora su servizi **di prova**: nomi inventati, telefoni `035 000 ....`, email e siti `esempio.it`. Indirizzi e comuni sono reali solo per avere coordinate plausibili. I servizi veri si caricano a fine progetto, dopo la conferma dei campi con le educatrici.

`data/servizi.csv` contiene 22 righe: 20 devono comparire sulla mappa, 2 no. Casi coperti apposta:

- tutte le 8 categorie, 16 comuni della provincia, 8 valori di target;
- testi lunghi (id 6, 13), orari complicati (1, 6, 10, 16), nome lungo (1);
- campi vuoti: telefono, email, sito, orari (8, 20), descrizione (20), gratuito (12);
- gratuito sì/no misti, da 1 a 4 lingue;
- due servizi allo stesso indirizzo (6 e 11): i segnaposto si sovrappongono;
- coordinate con la virgola (19): devono funzionare;
- lat e lng invertite (21): il sito la scarta e lo scrive in console;
- una bozza (22): non deve comparire.

Lo stesso contenuto, pronto da incollare nel foglio Google, è nei file di progetto `dati-prova/servizi-da-incollare.tsv` e `dati-prova/liste-da-incollare.tsv`.
