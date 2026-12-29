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
  // Tengono conto dello scatto, che porta il massimo da 350 a 400.
  const SOGLIE = [250, 180, 115, 65, 25, 0];

  // Scatto, una volta a partita: da "Mediamente rara" in su raddoppia,
  // "Facile" resta com'è, "Comoda" vale zero.
  const conScatto = (base) => (base >= 20 ? base * 2 : base >= 10 ? base : 0);

  // Fuga: secondi di vantaggio sul gruppo dopo una risposta.
  // Le risposte rare fanno scappare; con le altre il gruppo recupera, tanto più quanto è comoda.
  const GUADAGNO = { 50: 90, 35: 60, 20: 30 };
  const DISTACCO_MASSIMO_DIETRO = 90;

  function nuovoDistacco(distacco, { base, punti, scatto }) {
    const valida = punti > 0;
    if (valida && base >= 20) return distacco + GUADAGNO[base] * (scatto ? 2 : 1);
    // Chi è staccato e risponde bene rientra in gruppo.
    if (valida && distacco <= 0) return 0;
    let recupero = 10; // "Facile"
    if (!valida) recupero = Math.max(30, (distacco * 2) / 3); // sbagliata: due terzi
    else if (base === 5) recupero = Math.max(20, distacco / 2); // "Comoda": metà
    const nuovo = Math.round((distacco - recupero) / 5) * 5;
    // Una risposta valida non fa mai finire dietro al gruppo.
    return Math.max(valida ? 0 : -DISTACCO_MASSIMO_DIETRO, nuovo);
  }

  // Quanti restano a ruota dopo una risposta: più è comune, più sono.
  const COMPAGNIA = { 50: 0, 35: 2, 20: 4, 10: 7, 5: 12, 0: 0 };

  // 80 -> +1'20"
  function formattaDistacco(secondi) {
    const segno = secondi > 0 ? "+" : secondi < 0 ? "−" : "";
    const s = Math.abs(secondi);
    const minuti = Math.floor(s / 60);
    const resto = minuti ? String(s % 60).padStart(2, "0") : String(s);
    return `${segno}${minuti ? `${minuti}'` : ""}${resto}"`;
  }

  const fascia = (punti) => FASCE.find((f) => f.punti === punti);

  const piazzamentoFinale = (punti) => SOGLIE.findIndex((minimo) => punti >= minimo) + 1;

  // Proiezione su 7 domande; null prima della prima risposta.
  function piazzamentoProvvisorio(punti, risposte) {
    if (!risposte) return null;
    return SOGLIE.findIndex((minimo) => punti * DOMANDE_TOTALI >= minimo * risposte) + 1;
  }

  // Eliminazione: punti totali richiesti dopo un giro per restare in gara.
  // I primi due giri sono di lancio; all'ultimo si fa la volata a due.
  const SOGLIE_ELIMINAZIONE = { 3: 25, 4: 45, 5: 70, 6: 100 };
  const SOGLIA_VITTORIA = 150;

  // Come va la gara dopo le risposte date: chi esce al 3° giro è 6°, al 6° è 3°.
  function statoEliminazione(risposte) {
    let punti = 0;
    for (let giro = 1; giro <= risposte.length; giro++) {
      punti += risposte[giro - 1].punti;
      const soglia = SOGLIE_ELIMINAZIONE[giro];
      if (soglia && punti < soglia) return { finita: true, eliminato: true, giro, posto: 9 - giro, punti, soglia };
    }
    if (risposte.length < DOMANDE_TOTALI) return { finita: false, eliminato: false, punti };
    return { finita: true, eliminato: false, posto: punti >= SOGLIA_VITTORIA ? 1 : 2, punti };
  }

  // Cosa serve nel giro che sta per cominciare.
  function obiettivoGiro(giro, punti) {
    const tipo = giro >= DOMANDE_TOTALI ? "vittoria" : SOGLIE_ELIMINAZIONE[giro] ? "restare" : "lancio";
    const soglia = tipo === "vittoria" ? SOGLIA_VITTORIA : SOGLIE_ELIMINAZIONE[giro] || SOGLIE_ELIMINAZIONE[3];
    return { tipo, soglia, mancano: Math.max(0, soglia - punti) };
  }

  // Posto in fila (0 = primo): meno margine hai, più sei in coda.
  function postoInFila({ soglia, mancano }, punti, inGara) {
    if (!mancano) return punti - soglia >= 20 ? 0 : 1;
    return mancano <= 10 ? Math.floor(inGara / 2) : inGara - 1;
  }

  // Testo da condividere: non svela le risposte. ⚡ segna lo scatto, ❌ l'eliminazione.
  function testoCondivisione(punti, risposte, modo = "fuga") {
    const quadrati = risposte
      .map((r) => (r.scatto ? "⚡" : "") + fascia(r.punti ? r.base ?? r.punti : 0).colore)
      .join("");
    const stato = modo === "eliminazione" ? statoEliminazione(risposte) : null;
    const gara = stato ? "Eliminazione" : "La Fuga";
    const posto = stato ? stato.posto : piazzamentoFinale(punti);
    return `Final Sprint · ${gara}: ${posto}° posto, ${punti} punti 🚴\n${quadrati}${stato?.eliminato ? "❌" : ""}`;
  }

  // salvate: le risposte già date, per riprendere una partita interrotta.
  function creaPartita(dati, noti, salvate = []) {
    const riconosci = creaRiconoscitore(dati, noti);
    const usati = new Set();
    const risposte = [];
    let punti = 0;
    let scattoUsato = false;
    for (const r of salvate) {
      risposte.push({ ...r });
      punti += r.punti;
      if (r.nome) usati.add(r.nome);
      if (r.scatto) scattoUsato = true;
    }

    // base: punti della fascia; valore: quelli assegnati (diversi solo con lo scatto).
    function chiudi(idDomanda, scritto, nome, base, scatta) {
      const scatto = Boolean(scatta) && !scattoUsato;
      if (scatto) scattoUsato = true;
      const valore = scatto ? conScatto(base) : base;
      punti += valore;
      if (nome) usati.add(nome);
      risposte.push({ idDomanda, scritto, nome, base, punti: valore, scatto });
      return { esito: nome ? "valida" : "non_valida", nome, punti: valore, base, scatto, fascia: fascia(base) };
    }

    function controllaAperta(idDomanda) {
      if (risposte.some((r) => r.idDomanda === idDomanda)) {
        throw new Error(`Domanda già chiusa: ${idDomanda}`);
      }
    }

    return {
      // Esiti: "valida" e "non_valida" chiudono la domanda;
      // "vuota", "gia_usato" e "serve_citta" permettono di riprovare.
      rispondi(idDomanda, testo, { scatto = false } = {}) {
        controllaAperta(idDomanda);
        if (!normalizza(testo)) return { esito: "vuota" };
        const trovato = riconosci(idDomanda, testo);
        if (!trovato) return chiudi(idDomanda, testo, null, 0, scatto);
        if (trovato.serveCitta) return { esito: "serve_citta" };
        if (usati.has(trovato.nome)) return { esito: "gia_usato", nome: trovato.nome };
        return chiudi(idDomanda, testo, trovato.nome, trovato.punti, scatto);
      },
      tempoScaduto(idDomanda, { scatto = false } = {}) {
        controllaAperta(idDomanda);
        return chiudi(idDomanda, "", null, 0, scatto);
      },
      get scattoDisponibile() {
        return !scattoUsato;
      },
      get distacco() {
        return risposte.reduce(nuovoDistacco, 0);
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

  const api = { SOGLIE_ELIMINAZIONE, SOGLIA_VITTORIA, statoEliminazione, obiettivoGiro, postoInFila, DOMANDE_TOTALI, FASCE, SOGLIE, COMPAGNIA, conScatto, nuovoDistacco, formattaDistacco, fascia, piazzamentoFinale, piazzamentoProvvisorio, testoCondivisione, creaPartita };
  if (typeof module !== "undefined") module.exports = api;
  else root.Punteggio = api;
})(this);
