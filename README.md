# Final Sprint: The Cycling Quiz

Fasi 1 e 2: dati di D1–D5, riconoscimento, punteggio e flusso completo delle schermate.
La pista è ancora un ovale fermo. Mancano ciclisti e volata (3), D6 e D7 (4), audio e
rifiniture (5).

Online: https://pansdaran.github.io/final-sprint/

Per giocare in locale basta aprire `index.html` in un browser: non serve un server.

- `index.html`, `css/stile.css`, `js/app.js`: le schermate.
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
