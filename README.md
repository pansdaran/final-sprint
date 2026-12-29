# Final Sprint: The Cycling Quiz

Fasi 1 e 2: dati, riconoscimento, punteggio e flusso completo delle schermate.
Fase 3: pista con ciclisti, rimescolamento, motoretta e volata con fotofinish.
Fase 4: D6 (Milano-Sanremo) e D7 (Vuelta).
Fase 5: audio, anteprima del link condiviso, adattamento agli schermi piccoli.
Due gare: La Fuga (tappa in linea) ed Eliminazione (su pista).

## L'Eliminazione
- Sei in pista, due giri di lancio; dal 3° al 6° esce l'ultimo, al 7° volata a due.
- Punti totali per restare: 25, 45, 70, 100; per vincere 150 (`SOGLIE_ELIMINAZIONE` in `js/punteggio.js`).
- Chi esce al 3° giro è 6°, al 4° è 5°, al 5° è 4°, al 6° è 3°; la partita si ferma lì.

## Le domande del giorno
- Ogni giorno si giocano sette domande dell'archivio, uguali per tutti (conta la data di chi gioca).
- Una sola partita al giorno, in una delle due gare. Resta salvata nel browser (`localStorage`):
  chi ricarica ritrova il risultato, o riprende la gara perdendo la domanda aperta. Per provare
  più volte basta una finestra anonima.
- Lo stesso blocco di sette domande non esce due volte, finché l'archivio non cambia.
- Una domanda non torna finché l'archivio non è stato usato tutto. Con sole sette, si giocano sempre
  quelle, in ordine diverso. Aggiungerne rimescola il calendario.

## La Fuga
- Vantaggio: Rarissima +1'30", Rara +1'00", Mediamente rara +30" (doppi con lo scatto).
- Il gruppo recupera 10" con "Facile", metà del vantaggio (almeno 20") con "Comoda",
  due terzi (almeno 30") con una risposta sbagliata (`nuovoDistacco` in `js/punteggio.js`).
- All'arrivo in gruppo si resta allineati; l'ordine si vede al ralenti negli ultimi metri.
- Quando scatti il gruppo esce dall'inquadratura; rientra in proporzione a quanta parte della fuga ha ripreso.
- Scatto, una volta a partita: punti doppi da "Mediamente rara" in su, "Facile" invariata, "Comoda" zero.
- Soglie del piazzamento (1°–5°): 250, 180, 115, 65, 25 punti (`SOGLIE` in `js/punteggio.js`).

Online: https://pansdaran.github.io/final-sprint/

Per giocare in locale basta aprire `index.html` in un browser: non serve un server.

- `index.html`, `css/stile.css`, `js/app.js`: le schermate.
- `js/strada.js`: la Fuga (strada, gruppo, arrivo; durate in cima al file).
- `js/pista.js`: l'Eliminazione, sul velodromo in prospettiva con le curve in pendenza.
- `js/ciclista.js`: il disegno del corridore, comune alle due gare.
- `js/audio.js`: suoni generati dal browser; il pulsante in alto a destra li spegne.
- `fonts/`: Barlow e Barlow Condensed (licenza OFL).
- `dati/domande.js`: l'archivio delle domande, con fasce e alias, da modificare a mano.
- `js/calendario.js`: sceglie le sette domande del giorno.
- `.claude/skills/nuova-domanda`: come preparare una domanda nuova.
- `dati/corridori-noti.js`: nomi veri che non vanno scambiati per refusi.
- `js/riconoscimento.js`, `js/punteggio.js`: logica.
- `VERIFICA.md`: fonti, esito dei controlli, punti aperti.

Test (serve Node 18 o successivo, nessuna dipendenza):

    node --test

## Scelte sul riconoscimento (da provare)
- Refusi tollerati: nessuno fino a 4 lettere, uno fino a 7, due oltre.
- Oltre al cognome sono accettati "Cognome Nome" e "F. Coppi".
- Un refuso ugualmente vicino a due cognomi diversi non viene accettato.
