---
name: nuova-domanda
description: Crea o modifica una domanda per Final Sprint, con elenco verificato e fasce di rarità. Usala quando si aggiunge, corregge o aggiorna una domanda.
---

1. Controlla che la domanda abbia un elenco chiuso e verificabile, con almeno 8 risposte. Il testo dice cosa conta (es. "prova in linea") e, se vale il femminile, "vincitore o vincitrice".
2. Recupera l'elenco completo, uomini e donne dove esiste la gara femminile, da almeno due fonti (Wikipedia e Wikidata; se manca un'edizione, il sito della corsa). Vale l'albo d'oro ufficiale di oggi: i titoli revocati non contano.
3. Assegna le fasce pensando a un appassionato generico (esempi dalla domanda sul Giro):
   - 5, comoda: icone (Coppi, Pantani)
   - 10, facile: campioni molto noti (Gimondi)
   - 20, media: noti agli appassionati (Bugno)
   - 35, rara: nomi da conoscitori (Balmamion)
   - 50, rarissima: quasi dimenticati (Clerici)
4. Le fasce sono relative alla singola domanda: serve almeno una risposta da 50.
5. Le donne, in genere meno note, stanno più raramente tra le comode.
6. Scrivi i corridori come "Nome Cognome", identici nelle altre domande. Aggiungi gli alias (grafie diverse, cognomi da sposata). Metti in `dati/corridori-noti.js` i corridori fuori elenco dal nome simile, così non passano per refusi.
7. Mostrami la tabella, con fonti e dubbi, e aspetta il mio OK prima di salvare.
8. Dopo l'OK salva nell'archivio (`dati/domande.js`, in fondo a `domande`), esegui `node --test` e annota fonti e data in `VERIFICA.md`.
