// Punti, fasce, posizioni e stato di una partita (senza grafica).
(function (root) {
  const { creaRiconoscitore, normalizza } =
    typeof module !== "undefined" ? require("./riconoscimento.js") : root.Riconoscimento;

  const DOMANDE_TOTALI = 7;

  const FASCE = [
    { punti: 50, nome: "Rarissima", posizione: 1, colore: "🟪" },
    { punti: 35, nome: "Rara", posizione: 2, colore: "🟥" },
    { punti: 20, nome: "Mediamente rara", posizione: 3, colore: "🟧" },
    { punti: 10, nome: "Facile", posizione: 4, colore: "🟨" },
    { punti: 5, nome: "Comoda", posizione: 5, colore: "⬜" },
    { punti: 0, nome: "Nessuna", posizione: 6, colore: "⬛" },
  ];

  // Punteggio minimo per ciascuna posizione finale, dalla 1ª alla 6ª.
  const SOGLIE = [230, 165, 105, 60, 25, 0];

  const fascia = (punti) => FASCE.find((f) => f.punti === punti);

  const piazzamentoFinale = (punti) => SOGLIE.findIndex((minimo) => punti >= minimo) + 1;

  // Proiezione su 7 domande; null prima della prima risposta.
  function piazzamentoProvvisorio(punti, risposte) {
    if (!risposte) return null;
    return SOGLIE.findIndex((minimo) => punti * DOMANDE_TOTALI >= minimo * risposte) + 1;
  }

  // Testo da condividere: non svela le risposte.
  function testoCondivisione(punti, risposte) {
    const quadrati = risposte.map((r) => fascia(r.punti).colore).join("");
    return `Final Sprint: ${piazzamentoFinale(punti)}° posto, ${punti} punti 🚴\n${quadrati}`;
  }

  function creaPartita(dati, noti) {
    const riconosci = creaRiconoscitore(dati, noti);
    const usati = new Set();
    const risposte = [];
    let punti = 0;

    function chiudi(idDomanda, scritto, nome, valore) {
      punti += valore;
      if (nome) usati.add(nome);
      risposte.push({ idDomanda, scritto, nome, punti: valore });
      return { esito: nome ? "valida" : "non_valida", nome, punti: valore, fascia: fascia(valore) };
    }

    function controllaAperta(idDomanda) {
      if (risposte.some((r) => r.idDomanda === idDomanda)) {
        throw new Error(`Domanda già chiusa: ${idDomanda}`);
      }
    }

    return {
      // Esiti: "valida" e "non_valida" chiudono la domanda;
      // "vuota", "gia_usato" e "serve_citta" permettono di riprovare.
      rispondi(idDomanda, testo) {
        controllaAperta(idDomanda);
        if (!normalizza(testo)) return { esito: "vuota" };
        const trovato = riconosci(idDomanda, testo);
        if (!trovato) return chiudi(idDomanda, testo, null, 0);
        if (trovato.serveCitta) return { esito: "serve_citta" };
        if (usati.has(trovato.nome)) return { esito: "gia_usato", nome: trovato.nome };
        return chiudi(idDomanda, testo, trovato.nome, trovato.punti);
      },
      tempoScaduto(idDomanda) {
        controllaAperta(idDomanda);
        return chiudi(idDomanda, "", null, 0);
      },
      get punti() {
        return punti;
      },
      get risposte() {
        return risposte.map((r) => ({ ...r }));
      },
      get posizioneProvvisoria() {
        return piazzamentoProvvisorio(punti, risposte.length);
      },
      get posizioneFinale() {
        return piazzamentoFinale(punti);
      },
    };
  }

  const api = { DOMANDE_TOTALI, FASCE, SOGLIE, fascia, piazzamentoFinale, piazzamentoProvvisorio, testoCondivisione, creaPartita };
  if (typeof module !== "undefined") module.exports = api;
  else root.Punteggio = api;
})(this);
