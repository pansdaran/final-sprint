const test = require("node:test");
const assert = require("node:assert/strict");
const DATI = require("../dati/domande.js");
const NOTI = require("../dati/corridori-noti.js");
const { creaRiconoscitore } = require("../js/riconoscimento.js");
const P = require("../js/punteggio.js");
const Pista = require("../js/pista.js");
const Strada = require("../js/strada.js");

const riconosci = creaRiconoscitore(DATI, NOTI);

function accetta(id, casi) {
  for (const [testo, nome, punti] of casi) {
    assert.deepEqual(riconosci(id, testo), { nome, punti }, `${id}: "${testo}"`);
  }
}
function rifiuta(id, testi) {
  for (const testo of testi) assert.equal(riconosci(id, testo), null, `${id}: "${testo}"`);
}

test("maiuscole, accenti, apostrofi, spazi e trattini", () => {
  accetta("d1", [
    ["  fausto   COPPI ", "Fausto Coppi", 5],
    ["pogacar", "Tadej Pogačar", 5],
    ["Roglic", "Primož Roglič", 10],
    ["van der breggen", "Anna van der Breggen", 20],
    ["Coppi Fausto", "Fausto Coppi", 5],
    ["F. Coppi", "Fausto Coppi", 5],
  ]);
  accetta("d3", [
    ["ogrady", "Stuart O'Grady", 20],
    ["O’Grady", "Stuart O'Grady", 20],
    ["duclos lassalle", "Gilbert Duclos-Lassalle", 20],
    ["devlaeminck", "Roger De Vlaeminck", 10],
    ["Backstedt", "Magnus Bäckstedt", 35],
    ["vanderpoel", "Mathieu van der Poel", 5],
  ]);
});

test("cognome ambiguo: vale il più famoso, l'altro vuole il nome", () => {
  accetta("d3", [
    ["Coppi", "Fausto Coppi", 5],
    ["Serse Coppi", "Serse Coppi", 35],
    ["S. Coppi", "Serse Coppi", 35],
    ["serze coppi", "Serse Coppi", 35],
  ]);
  accetta("d1", [["Basso", "Ivan Basso", 10]]);
  accetta("d4", [["Basso", "Marino Basso", 35]]);
  rifiuta("d1", ["Marino Basso"]);
});

test("piccoli refusi e varianti del nome", () => {
  accetta("d1", [
    ["Merks", "Eddy Merckx", 5],
    ["Bartaly", "Gino Bartali", 5],
    ["Vingegard", "Jonas Vingegaard", 5],
    ["indurin", "Miguel Indurain", 10],
    ["Longo Borgini", "Elisa Longo Borghini", 5],
    ["Stolbova", "Svetlana Bubnenkova", 50],
    ["Lichtenberg", "Claudia Häusler", 50],
  ]);
  accetta("d3", [
    ["Cancelara", "Fabian Cancellara", 5],
    ["Lizzie Armitstead", "Elizabeth Deignan", 35],
  ]);
});

test("corridori diversi non si confondono", () => {
  rifiuta("d1", ["Magne", "Bartoli", "Pantano", "Bernard", "Adam Yates", "Antonio Nibali", "Fausto", "Sergio Coppi"]);
  rifiuta("d3", ["Jo Planckaert", "Eric Planckaert", "Romain Maes", "Francis Pélissier"]);
  rifiuta("d2", ["Moser", "Anquetil", "asdfgh", "?!"]);
  rifiuta("d4", ["Ganna"]);
});

test("nessun corridore noto fuori elenco prende punti con il nome completo", () => {
  for (const d of DATI.domande.filter((d) => d.tipo === "corridore")) {
    const inElenco = new Set(Object.values(d.risposte).flat());
    const alias = new Set([...inElenco].flatMap((n) => DATI.alias[n] || []));
    for (const nome of NOTI) {
      if (!inElenco.has(nome) && !alias.has(nome)) assert.equal(riconosci(d.id, nome), null, `${d.id}: ${nome}`);
    }
  }
});

test("città e nazioni", () => {
  accetta("d5", [
    ["amsterdam", "Amsterdam", 5],
    ["Durres", "Durazzo", 10],
    ["montecarlo", "Monte Carlo", 20],
    ["Monaco", "Monte Carlo", 20],
    ["San Marino", "San Marino", 10],
    ["vaticano", "Città del Vaticano", 20],
    ["Gerusaleme", "Gerusalemme", 5],
    ["Ljubljana", "Lubiana", 50],
  ]);
  for (const nazione of ["Olanda", "paesi bassi", "Ungheria", "Ungeria", "Israele", "Francia"]) {
    assert.deepEqual(riconosci("d5", nazione), { serveCitta: true }, nazione);
  }
  rifiuta("d5", ["Torino", "Parigi", "Lione", "Liegi", "Liège"]);
});

test("ogni risposta scritta per intero dà i suoi punti", () => {
  for (const d of DATI.domande) {
    for (const [punti, nomi] of Object.entries(d.risposte)) {
      for (const nome of nomi) accetta(d.id, [[nome, nome, Number(punti)]]);
    }
  }
});

test("integrità del file dati", () => {
  const nomi = new Set();
  assert.ok(DATI.domande.length >= P.DOMANDE_TOTALI, "l'archivio ha meno domande di quante ne servono");
  assert.equal(new Set(DATI.domande.map((d) => d.id)).size, DATI.domande.length, "id ripetuti");
  for (const d of DATI.domande) {
    const elenco = Object.values(d.risposte).flat();
    assert.equal(new Set(elenco).size, elenco.length, `doppioni in ${d.id}`);
    assert.ok(elenco.length >= 8, `${d.id} ha meno di 8 risposte`);
    assert.ok(d.breve && d.testo && ["corridore", "citta", "squadra"].includes(d.tipo), `${d.id} incompleta`);
    assert.ok(d.risposte[50].length, `${d.id} senza risposte da 50`);
    for (const punti of Object.keys(d.risposte)) assert.ok(P.fascia(Number(punti)), `${d.id}: fascia ${punti}`);
    elenco.forEach((n) => nomi.add(n));
  }
  for (const nome of Object.keys(DATI.alias)) assert.ok(nomi.has(nome), `alias di un nome assente: ${nome}`);
});

test("soglie finali e posizione provvisoria", () => {
  for (const [punti, posizione] of [[400, 1], [250, 1], [249, 2], [180, 2], [179, 3], [115, 3], [65, 4], [25, 5], [24, 6], [0, 6]]) {
    assert.equal(P.piazzamentoFinale(punti), posizione, `${punti} punti`);
  }
  assert.equal(P.piazzamentoProvvisorio(0, 0), null);
  assert.equal(P.piazzamentoProvvisorio(100, 3), 2);
  assert.equal(P.piazzamentoProvvisorio(0, 1), 6);
});

test("partita: nomi non ripetibili e nuovi tentativi", () => {
  const partita = P.creaPartita(DATI, NOTI);
  assert.equal(partita.posizioneProvvisoria, null);
  assert.equal(partita.rispondi("d1", "  ").esito, "vuota");
  assert.equal(partita.rispondi("d1", "Coppi").punti, 5);
  assert.throws(() => partita.rispondi("d1", "Bartali"));

  assert.equal(partita.rispondi("d2", "Fausto Coppi").esito, "gia_usato");
  assert.equal(partita.rispondi("d2", "Coppi").esito, "gia_usato");
  assert.equal(partita.rispondi("d2", "Bottecchia").fascia.nome, "Rara");

  assert.equal(partita.rispondi("d3", "Serse Coppi").punti, 35); // persona diversa da Fausto
  assert.equal(partita.rispondi("d4", "Pippo").esito, "non_valida");
  assert.equal(partita.rispondi("d5", "Olanda").esito, "serve_citta");
  assert.equal(partita.tempoScaduto("d5").fascia.posizione, 6);

  assert.equal(partita.punti, 75);
  assert.equal(partita.risposte.length, 5);
  assert.equal(partita.posizioneProvvisoria, 4);
});

test("testo di condivisione senza risposte", () => {
  const risposte = [10, 20, 35, 10, 50, 20, 35].map((punti) => ({ punti, nome: "segreto" }));
  assert.equal(P.testoCondivisione(180, risposte), "Final Sprint · La Fuga: 2° posto, 180 punti 🚴\n🟨🟧🟥🟨🟪🟧🟥");
});

test("pista: punti continui e linea d'arrivo sul rettilineo", () => {
  for (let s = 0; s < 2 * Pista.GIRO; s += 1) {
    const a = Pista.punto(s);
    const b = Pista.punto(s + 1);
    assert.ok(Math.hypot(b.x - a.x, b.y - a.y) < 1.01, `salto a ${s}`);
  }
  assert.deepEqual(Pista.punto(Pista.ARRIVO), { x: 168, y: 140, angolo: -90 });
});

test("rimescolamento: il giocatore va nella posizione della fascia", () => {
  for (let posizione = 1; posizione <= 6; posizione++) {
    const ordine = Pista.ordineDopo(posizione);
    assert.equal(ordine[posizione - 1], "tu");
    assert.deepEqual([...ordine].sort(), ["tu", ...Pista.RIVALI].sort());
  }
});

test("volata: si arriva nell'ordine stabilito e nessuno torna indietro", () => {
  for (let prova = 0; prova < 300; prova++) {
    const ids = Pista.ordineDopo(1 + (prova % 6));
    const partenze = Object.fromEntries(ids.map((id, i) => [id, 1000 + prova * 7 - i * 27]));
    const ordine = Pista.ordineDopo(1 + ((prova * 5) % 6));
    const piano = Pista.pianoVolata(partenze, ordine);
    const arrivo = [...ids].sort((a, b) => piano.distanza(b, 1) - piano.distanza(a, 1));
    assert.deepEqual(arrivo, ordine);
    assert.ok(Math.abs(piano.distanza(ordine[0], 1) - piano.linea) < 1e-6);
    for (const id of ids) {
      for (let t = 0; t < 1; t += 0.01) assert.ok(piano.distanza(id, t + 0.01) >= piano.distanza(id, t) - 1e-9);
    }
  }
});

test("scatto: una volta sola, raddoppia le rare e azzera le comode", () => {
  assert.deepEqual([50, 35, 20, 10, 5, 0].map(P.conScatto), [100, 70, 40, 10, 0, 0]);
  const partita = P.creaPartita(DATI, NOTI);
  const comoda = partita.rispondi("d1", "Coppi", { scatto: true });
  assert.deepEqual([comoda.punti, comoda.base, comoda.scatto], [0, 5, true]);
  assert.equal(partita.scattoDisponibile, false);
  // Il secondo tentativo di scatto non conta.
  assert.equal(partita.rispondi("d2", "Bottecchia", { scatto: true }).punti, 35);
  assert.equal(P.testoCondivisione(partita.punti, partita.risposte).split("\n")[1], "⚡⬛🟥");
});

test("scatto: un tentativo rifiutato non lo consuma", () => {
  const partita = P.creaPartita(DATI, NOTI);
  partita.rispondi("d1", "Coppi");
  assert.equal(partita.rispondi("d2", "Coppi", { scatto: true }).esito, "gia_usato");
  assert.equal(partita.scattoDisponibile, true);
  assert.equal(partita.rispondi("d2", "Bottecchia", { scatto: true }).punti, 70);
});

test("fuga: il gruppo recupera, e distacco e compagnia", () => {
  const dopo = (distacco, base, punti = base, scatto = false) => P.nuovoDistacco(distacco, { base, punti, scatto });
  assert.equal(dopo(0, 20), 30);
  assert.equal(dopo(0, 35), 60);
  assert.equal(dopo(0, 50), 90);
  assert.equal(dopo(0, 50, 100, true), 180);
  assert.equal(dopo(90, 5), 45); // comoda: recupera metà
  assert.equal(dopo(30, 5), 10); // almeno 20"
  assert.equal(dopo(90, 10), 80);
  assert.equal(dopo(90, 0), 30); // sbagliata: due terzi
  assert.equal(dopo(10, 5), 0); // una valida non fa finire dietro
  assert.equal(dopo(0, 0), -30);
  assert.equal(dopo(-30, 5), 0); // rientro
  assert.equal(dopo(-90, 0), -90);
  assert.equal(dopo(60, 5, 0, true), 20); // scatto a vuoto: come sbagliata
  assert.deepEqual([0, 10, -10, 80, 200].map(P.formattaDistacco), ['0"', '+10"', '−10"', "+1'20\"", "+3'20\""]);
  const compagnia = [50, 35, 20, 10, 5].map((p) => P.COMPAGNIA[p]);
  assert.deepEqual(compagnia, [...compagnia].sort((a, b) => a - b));
});

test("strada: il gruppo esce dal quadro in fuga e rientra quando recupera", () => {
  const quadro = { alto: -20, basso: 340 };
  const fronte = (distacco, allungo) => Strada.inquadratura(distacco, quadro, allungo).fronte;
  for (const base of [20, 35, 50]) {
    const fuga = P.nuovoDistacco(0, { base, punti: base });
    assert.ok(fronte(fuga, fuga) > quadro.basso, `fuga da ${base}: gruppo sparito`);
    for (const [risposta, punti] of [[10, 10], [5, 5], [0, 0]]) {
      const ripreso = P.nuovoDistacco(fuga, { base: risposta, punti });
      assert.ok(fronte(ripreso, fuga) < quadro.basso, `${base} poi ${risposta}: gruppo rientrato`);
    }
  }
  assert.ok(fronte(20, 90) < fronte(45, 90) && fronte(45, 90) < fronte(80, 90), "più recupera, più si vede");
  for (const distacco of [10, 80]) assert.ok(Strada.inquadratura(distacco, quadro, 90).tu < fronte(distacco, 90));
  const dietro = Strada.inquadratura(-60, quadro);
  assert.ok(dietro.tu > dietro.fronte);
  // Un nuovo scatto riparte da zero, anche se il vantaggio resta sotto il massimo di prima.
  assert.equal(Strada.allungoDopo(45, 75, 90), 75);
  assert.equal(Strada.allungoDopo(90, 45, 90), 90);
  assert.equal(Strada.allungoDopo(20, 0, 90), 0);
});

test("strada: al traguardo il giocatore arriva nella posizione giusta", () => {
  for (let prova = 0; prova < 180; prova++) {
    const posizione = 1 + (prova % 6);
    const tipo = Strada.tipoArrivo(posizione, [60, 0, -30][Math.floor(prova / 6) % 3]);
    const { ordine, volata, meta, fine } = Strada.pianoArrivo(posizione, tipo);
    const arrivo = [...ordine].sort((a, b) => fine[a].y - fine[b].y);
    assert.deepEqual(arrivo, ordine);
    assert.equal(arrivo.indexOf("tu") + 1, posizione);
    // Fino al ralenti chi si gioca la volata è allineato: nessuno scatta in avanti.
    assert.equal(new Set(volata.map((id) => meta[id].y)).size, 1, `${tipo} ${posizione}`);
    if (tipo === "gruppo") assert.equal(volata.length, 6);
  }
});

test("strada: che arrivo è", () => {
  assert.equal(Strada.tipoArrivo(1, 0), "gruppo"); // si vince anche in volata di gruppo
  assert.equal(Strada.tipoArrivo(2, 45), "fuga");
  assert.equal(Strada.tipoArrivo(4, 45), "gruppo"); // ripreso
  assert.equal(Strada.tipoArrivo(3, -20), "gruppo"); // rientra
  assert.equal(Strada.tipoArrivo(6, -60), "staccato");
});

const risposteDa = (punti) => punti.map((p) => ({ punti: p, nome: "segreto" }));

test("eliminazione: soglie, piazzamento e fine della gara", () => {
  const stato = (punti) => P.statoEliminazione(risposteDa(punti));
  assert.equal(stato([0, 0]).finita, false); // giri di lancio
  assert.deepEqual([stato([5, 5, 5]).posto, stato([5, 5, 5]).giro], [6, 3]); // solo comode
  assert.equal(stato([10, 10, 10, 10]).posto, 5); // solo facili
  assert.equal(stato([35, 5, 5, 5, 5]).posto, 4);
  assert.equal(stato([20, 20, 20, 20, 5, 5]).posto, 3);
  assert.equal(stato([20, 20, 20, 20, 20, 20, 20]).posto, 2);
  assert.equal(stato([35, 35, 20, 20, 20, 10, 10]).posto, 1);
  assert.equal(stato([50, 50, 50, 0, 0, 0, 0]).posto, 1); // 150 punti
  assert.equal(stato([10, 10, 5]).finita, false); // 25 punti: resta
});

test("eliminazione: cosa serve e posto in fila", () => {
  assert.deepEqual(P.obiettivoGiro(1, 0), { tipo: "lancio", soglia: 25, mancano: 25 });
  assert.deepEqual(P.obiettivoGiro(4, 30), { tipo: "restare", soglia: 45, mancano: 15 });
  assert.deepEqual(P.obiettivoGiro(7, 160), { tipo: "vittoria", soglia: 150, mancano: 0 });
  const posto = (giro, punti, inGara) => P.postoInFila(P.obiettivoGiro(giro, punti), punti, inGara);
  assert.equal(posto(4, 100, 5), 0);
  assert.equal(posto(4, 50, 5), 1);
  assert.equal(posto(4, 40, 5), 2);
  assert.equal(posto(4, 20, 5), 4); // in coda
});

test("eliminazione: testo di condivisione", () => {
  assert.equal(
    P.testoCondivisione(15, risposteDa([5, 5, 5]), "eliminazione"),
    "Final Sprint · Eliminazione: 6° posto, 15 punti 🚴\n⬜⬜⬜❌"
  );
});

test("pista: le curve sono più ripide dei rettilinei e il disegno è continuo", () => {
  const gradi = (s) => (Pista.pendenza(s) * 180) / Math.PI;
  assert.ok(gradi(60) < 17 && gradi(120 + (Math.PI * 68) / 2) > 42);
  for (let s = 0; s < Pista.GIRO; s += 1) {
    const a = Pista.proietta(s, 24);
    const b = Pista.proietta(s + 1, 24);
    assert.ok(Math.hypot(b.x - a.x, b.y - a.y) < 3, `salto a ${s}`);
  }
  // Il bordo alto è sollevato da terra, e il traguardo è sul lato di chi guarda.
  assert.ok(Pista.proietta(228, 24).y < Pista.proietta(228, 24, { aTerra: true }).y - 10);
  assert.ok(Pista.proietta(Pista.ARRIVO, 0).y > 0);
});

const Calendario = require("../js/calendario.js");
const giornoDopo = (n) => new Date(2026, 11, 29 + n, 12);
const archivioDi = (quante) => Array.from({ length: quante }, (_, i) => `d${i}`);

test("calendario: sette domande diverse, uguali per tutto il giorno", () => {
  for (const quante of [7, 8, 13, 14, 30]) {
    const archivio = archivioDi(quante);
    for (let g = 0; g < 40; g++) {
      const oggi = Calendario.domandeDelGiorno(archivio, giornoDopo(g));
      assert.equal(new Set(oggi).size, 7, `${quante} domande, giorno ${g}`);
    }
  }
  const archivio = archivioDi(30);
  const alle = (ora) => Calendario.domandeDelGiorno(archivio, new Date(2027, 2, 28, ora));
  assert.deepEqual(alle(0), alle(23));
  assert.notDeepEqual(alle(12), Calendario.domandeDelGiorno(archivio, new Date(2027, 2, 29, 12)));
  assert.equal(Calendario.numeroGiorno(new Date(2027, 2, 29, 0)) - Calendario.numeroGiorno(new Date(2027, 2, 28, 23)), 1);
});

test("calendario: le domande girano tutte alla pari", () => {
  const archivio = archivioDi(30);
  const volte = Object.fromEntries(archivio.map((d) => [d, 0]));
  for (let g = 0; g < 90; g++) {
    for (const d of Calendario.domandeDelGiorno(archivio, giornoDopo(g))) volte[d] += 1;
  }
  // 90 giorni x 7 = 630 estrazioni: 21 a testa.
  assert.ok(Object.values(volte).every((n) => Math.abs(n - 21) <= 1), JSON.stringify(volte));
});

test("calendario: mai lo stesso blocco, né domande del giorno prima", () => {
  const archivio = Array.from({ length: 18 }, (_, i) => `d${i + 1}`);
  const visti = new Set();
  let ieri = [];
  for (let g = 0; g < 400; g++) {
    const oggi = Calendario.domandeDelGiorno(archivio, new Date(2026, 11, 29 + g, 12));
    assert.equal(new Set(oggi).size, 7);
    assert.ok(!oggi.some((d) => ieri.includes(d)), `giorno ${g}: domande di ieri`);
    visti.add([...oggi].sort().join());
    ieri = oggi;
  }
  assert.equal(visti.size, 400);
});

test("squadre: nome intero, alias e refusi", () => {
  const riconosci = creaRiconoscitore(DATI, NOTI);
  assert.equal(riconosci("d24", "gerolsteiner").punti, 5);
  assert.equal(riconosci("d24", "FDJ").nome, "Française des Jeux");
  assert.equal(riconosci("d24", "Liquigass").nome, "Liquigas");
  assert.equal(riconosci("d24", "Mapei"), null);
});
