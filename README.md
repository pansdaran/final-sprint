# Final Sprint: The Cycling Quiz

Fasi 1 e 2: dati, riconoscimento, punteggio e flusso completo delle schermate.
Fase 3: pista con ciclisti, rimescolamento, motoretta e volata con fotofinish.
Fase 4: D6 (Milano-Sanremo) e D7 (Vuelta).
Fase 5: audio, anteprima del link condiviso, adattamento agli schermi piccoli.
La Fuga: tappa in linea al posto del keirin. Prossima modalità: Eliminazione su pista.

## La Fuga
- Vantaggio: Rarissima +3'00", Rara +2'30", Mediamente rara +2'00" (doppi con lo scatto).
- Il gruppo recupera 20" con "Facile", metà del vantaggio (almeno 40") con "Comoda",
  due terzi (almeno 1') con una risposta sbagliata (`nuovoDistacco` in `js/punteggio.js`).
- Da 2' di vantaggio in su il gruppo esce dall'inquadratura (`FUORI_QUADRO` in `js/strada.js`).
- Scatto, una volta a partita: punti doppi da "Mediamente rara" in su, "Facile" invariata, "Comoda" zero.
- Soglie del piazzamento (1°–5°): 250, 180, 115, 65, 25 punti (`SOGLIE` in `js/punteggio.js`).

Online: https://pansdaran.github.io/final-sprint/

Per giocare in locale basta aprire `index.html` in un browser: non serve un server.

- `index.html`, `css/stile.css`, `js/app.js`: le schermate.
- `js/strada.js`: la Fuga (strada, gruppo, arrivo; durate in cima al file).
- `js/pista.js`: l'ovale, da riusare per l'Eliminazione.
- `js/audio.js`: suoni generati dal browser; il pulsante in alto a destra li spegne.
- `fonts/`: Barlow e Barlow Condensed (licenza OFL).
- `dati/domande.js`: domande, fasce e alias, da modificare a mano.
- `dati/corridori-noti.js`: nomi veri che non vanno scambiati per refusi.
- `js/riconoscimento.js`, `js/punteggio.js`: logica.
- `VERIFICA.md`: fonti, esito dei controlli, punti aperti.

Test (serve Node 18 o successivo, nessuna dipendenza):

    node --test

## Scelte sul riconoscimento (da provare)
- Refusi tollerati: nessuno fino a 4 lettere, uno fino a 7, due oltre.
- Oltre al cognome sono accettati "Cognome Nome" e "F. Coppi".
- Un refuso ugualmente vicino a due cognomi diversi non viene accettato.
