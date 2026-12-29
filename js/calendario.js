// Quali domande si giocano oggi. Uguali per tutti nello stesso giorno, senza server:
// l'archivio si rimescola come un mazzo e ogni giorno se ne pescano sette.
// Una domanda non torna finché il mazzo non è finito.
(function (root) {
  const PRIMO_GIORNO = Date.UTC(2026, 11, 29);

  // Giorni trascorsi dal primo, secondo la data di chi gioca.
  function numeroGiorno(data) {
    const oggi = Date.UTC(data.getFullYear(), data.getMonth(), data.getDate());
    return Math.max(0, Math.round((oggi - PRIMO_GIORNO) / 86400000));
  }

  // Numeri pseudocasuali ripetibili (mulberry32).
  function casualeDa(seme) {
    return () => {
      seme = (seme + 0x6d2b79f5) | 0;
      let t = Math.imul(seme ^ (seme >>> 15), 1 | seme);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function mescola(elenco, casuale) {
    const copia = [...elenco];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(casuale() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  // Le domande del giorno. L'archivio deve averne almeno "quante".
  function domandeDelGiorno(archivio, data, quante = 7) {
    let mazzo = [];
    let mazzi = 0;
    let scelte = [];
    // Si ripercorre il calendario dal primo giorno.
    for (let giorno = numeroGiorno(data); giorno >= 0; giorno--) {
      scelte = mazzo.splice(0, quante);
      if (scelte.length < quante) {
        // Mazzo finito: se ne mescola uno nuovo, senza doppioni nella stessa giornata.
        const nuovo = mescola(archivio, casualeDa(++mazzi));
        const presi = nuovo.filter((d) => !scelte.includes(d)).slice(0, quante - scelte.length);
        scelte.push(...presi);
        mazzo = nuovo.filter((d) => !presi.includes(d));
      }
    }
    return scelte;
  }

  const api = { numeroGiorno, domandeDelGiorno };
  if (typeof module !== "undefined") module.exports = api;
  else root.Calendario = api;
})(this);
