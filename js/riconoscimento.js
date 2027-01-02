// Riconoscimento delle risposte scritte a mano libera.
(function (root) {
  const SPECIALI = { ø: "o", ł: "l", đ: "d", ß: "ss", æ: "ae", œ: "oe" };

  // Minuscole, senza accenti e apostrofi, punteggiatura e trattini come spazi.
  function normalizza(testo) {
    return String(testo)
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[øłđßæœ]/g, (c) => SPECIALI[c])
      .replace(/['’‘`´ʼ]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  // Forma senza spazi: "Devlaeminck" e "De Vlaeminck" coincidono.
  const compatta = (testo) => normalizza(testo).replace(/ /g, "");
  const parole = (testo) => normalizza(testo).split(" ").length;

  // Distanza di Damerau-Levenshtein (uno scambio di lettere vale 1).
  function distanza(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const costo = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + costo);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[a.length][b.length];
  }

  // Refusi tollerati in base alla lunghezza del nome atteso.
  const tolleranza = (chiave) => (chiave.length <= 4 ? 0 : chiave.length <= 7 ? 1 : 2);

  function separa(nome) {
    const spazio = nome.indexOf(" ");
    return spazio < 0
      ? { proprio: "", cognome: nome }
      : { proprio: nome.slice(0, spazio), cognome: nome.slice(spazio + 1) };
  }

  const chiave = (testo) => ({ k: compatta(testo), parole: parole(testo) });

  function preparaVoci(domanda, alias) {
    const voci = [];
    for (const [punti, nomi] of Object.entries(domanda.risposte)) {
      for (const nome of nomi) {
        const altri = alias[nome] || [];
        const voce = { nome, punti: Number(punti), interi: [], cognomi: [], iniziali: [] };
        if (domanda.tipo !== "corridore") {
          voce.interi = [nome, ...altri].map(chiave);
        } else {
          const { proprio, cognome } = separa(nome);
          voce.cognome = compatta(cognome);
          voce.interi = [nome, `${cognome} ${proprio}`, ...altri].map(chiave);
          voce.cognomi = [chiave(cognome)];
          voce.iniziali = [compatta(proprio.charAt(0) + cognome)];
        }
        voci.push(voce);
      }
    }
    return voci;
  }

  // Tra più persone possibili vince la più famosa, cioè quella con meno punti.
  const piuFamoso = (voci) => voci.reduce((a, b) => (b.punti < a.punti ? b : a));

  // Voci più vicine al testo entro la tolleranza.
  function piuVicine(voci, testo) {
    const { k, parole: n } = chiave(testo);
    let minima = Infinity;
    let vicine = [];
    for (const voce of voci) {
      let migliore = Infinity;
      // Il solo cognome si confronta solo se non è preceduto da altre parole:
      // "Jo Planckaert" non è un refuso di "Planckaert".
      const chiavi = [...voce.interi, ...voce.cognomi.filter((c) => n <= c.parole)];
      for (const c of chiavi) {
        const d = distanza(k, c.k);
        if (d <= tolleranza(c.k)) migliore = Math.min(migliore, d);
      }
      if (migliore < minima) {
        minima = migliore;
        vicine = [voce];
      } else if (migliore === minima && migliore < Infinity) {
        vicine.push(voce);
      }
    }
    return { vicine, distanza: minima };
  }

  function creaRiconoscitore(dati, noti = []) {
    // Nomi veri (tutti i corridori conosciuti) che non vanno "corretti".
    const tutti = new Set(noti);
    for (const domanda of dati.domande) {
      if (domanda.tipo === "corridore") Object.values(domanda.risposte).flat().forEach((n) => tutti.add(n));
    }
    const nomiVeri = new Set();
    const nomiPropri = new Set();
    for (const nome of tutti) {
      const { proprio, cognome } = separa(nome);
      nomiVeri.add(compatta(nome));
      nomiVeri.add(compatta(cognome));
      nomiPropri.add(compatta(proprio));
    }

    const domande = new Map(dati.domande.map((d) => [d.id, { tipo: d.tipo, voci: preparaVoci(d, dati.alias) }]));
    const nazioni = dati.nazioni.map((nome) => ({ nome, punti: 0, interi: [chiave(nome)], cognomi: [] }));

    function riconosciCitta(voci, testo) {
      const k = compatta(testo);
      const esatta = voci.find((v) => v.interi.some((c) => c.k === k));
      if (esatta) return { nome: esatta.nome, punti: esatta.punti };
      if (nazioni.some((n) => n.interi[0].k === k)) return { serveCitta: true };
      const citta = piuVicine(voci, testo);
      const nazione = piuVicine(nazioni, testo);
      if (nazione.distanza < citta.distanza) return { serveCitta: true };
      if (citta.vicine.length !== 1) return null;
      return { nome: citta.vicine[0].nome, punti: citta.vicine[0].punti };
    }

    // Squadre: vale il nome intero (o un alias), con un refuso se non è ambiguo.
    function riconosciSquadra(voci, testo) {
      const k = compatta(testo);
      let trovate = voci.filter((v) => v.interi.some((c) => c.k === k));
      if (!trovate.length) trovate = piuVicine(voci, testo).vicine;
      return trovate.length === 1 ? { nome: trovate[0].nome, punti: trovate[0].punti } : null;
    }

    function riconosciCorridore(voci, testo) {
      const k = compatta(testo);
      const passaggi = [
        (v) => v.interi.some((c) => c.k === k),
        (v) => v.cognomi.some((c) => c.k === k),
        (v) => v.iniziali.includes(k),
      ];
      let trovate = [];
      for (const passa of passaggi) {
        trovate = voci.filter(passa);
        if (trovate.length) break;
      }
      if (!trovate.length) {
        if (nomiVeri.has(k) || (parole(testo) === 1 && nomiPropri.has(k))) return null;
        trovate = piuVicine(voci, testo).vicine;
        // Refuso ugualmente vicino a cognomi diversi: non si tira a indovinare.
        if (new Set(trovate.map((v) => v.cognome)).size > 1) return null;
      }
      if (!trovate.length) return null;
      const { nome, punti } = piuFamoso(trovate);
      return { nome, punti };
    }

    // Restituisce { nome, punti }, { serveCitta: true } oppure null.
    return function riconosci(idDomanda, testo) {
      const domanda = domande.get(idDomanda);
      if (!domanda) throw new Error(`Domanda sconosciuta: ${idDomanda}`);
      if (!compatta(testo)) return null;
      const riconosciTipo = { citta: riconosciCitta, squadra: riconosciSquadra, corridore: riconosciCorridore };
      return riconosciTipo[domanda.tipo](domanda.voci, testo);
    };
  }

  const api = { normalizza, distanza, creaRiconoscitore };
  if (typeof module !== "undefined") module.exports = api;
  else root.Riconoscimento = api;
})(this);
