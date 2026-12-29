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
    const usciti = new Set();
    const chiave = (blocco) => blocco.map((d) => archivio.indexOf(d)).sort((a, b) => a - b).join();
    // Si ripercorre il calendario dal primo giorno.
    for (let giorno = numeroGiorno(data); giorno >= 0; giorno--) {
      const ieri = scelte;
      scelte = mazzo.splice(0, quante);
      if (scelte.length < quante) {
        // Mazzo finito: se ne mescola uno nuovo, senza doppioni nella stessa giornata.
        const nuovo = mescola(archivio, casualeDa(++mazzi));
        // Prima quelle che ieri non c'erano.
        const liberi = nuovo.filter((d) => !scelte.includes(d));
        const presi = [...liberi.filter((d) => !ieri.includes(d)), ...liberi.filter((d) => ieri.includes(d))]
          .slice(0, quante - scelte.length);
        scelte.push(...presi);
        const resto = nuovo.filter((d) => !presi.includes(d));
        // Quelle di oggi in fondo, così domani non tornano.
        mazzo = [...resto.filter((d) => !scelte.includes(d)), ...resto.filter((d) => scelte.includes(d))];
      }
      // Mai un blocco già uscito: si scambia una domanda con una del mazzo.
      for (let k = 0; k < mazzo.length && usciti.has(chiave(scelte)); k++) {
        if (ieri.includes(mazzo[k]) || scelte.includes(mazzo[k])) continue;
        [scelte[quante - 1], mazzo[k]] = [mazzo[k], scelte[quante - 1]];
      }
      usciti.add(chiave(scelte));
    }
    return scelte;
  }

  const api = { numeroGiorno, domandeDelGiorno };
  if (typeof module !== "undefined") module.exports = api;
  else root.Calendario = api;
})(this);
