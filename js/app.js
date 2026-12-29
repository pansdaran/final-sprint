// Flusso delle schermate. Regole e punteggio stanno in punteggio.js.
(function () {
  const { DATI, NOTI, Punteggio, Calendario, Strada, Pista, Suoni } = window;
  const $ = (id) => document.getElementById(id);
  const totale = Punteggio.DOMANDE_TOTALI;

  let domande = []; // le sette del giorno, scelte al via

  let partita;
  let indice = 0;
  let scadenza = 0;
  let orologio = null;
  let cartellinoDa = 0;
  let fase = "domanda"; // domanda, cartellino, fuori, volata, foto
  let corsa = 0; // cambia a ogni partita: scarta le volate di quelle precedenti

  const ridotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const strada = Strada.creaStrada($("strada"), { ridotto });
  const pista = Pista.creaPista($("pista"), { ridotto });
  const ORDINALI = ["primo", "secondo", "terzo", "quarto", "quinto", "sesto"];
  function cronacaArrivo(posizione, distacco) {
    const tipo = Strada.tipoArrivo(posizione, distacco);
    if (tipo === "staccato") return "Tagli il traguardo staccato.";
    if (tipo === "fuga") {
      return [
        "Arrivi da solo, a braccia alzate!",
        "Battuto di un soffio nello sprint a due.",
        "Terzo nella volata dei fuggitivi.",
      ][posizione - 1];
    }
    if (posizione === 1) return "Vinci la volata di gruppo!";
    const piazzato = `${ORDINALI[posizione - 1]} nella volata di gruppo.`;
    // Chi era ancora davanti viene ripreso.
    return distacco > 0 ? `Ripreso a 200 metri: ${piazzato}` : piazzato[0].toUpperCase() + piazzato.slice(1);
  }
  // Cosa succede in corsa, secondo i punti della fascia.
  const CRONACA = {
    50: "Scatto secco: nessuno ti tiene la ruota.",
    35: "Sei nella fuga giusta, in pochi ti seguono.",
    20: "Contrattacco! Ti viene dietro un drappello.",
    10: "Bella trenata, ma in parecchi ti seguono.",
    5: "L'hanno pensato in tanti: tutti a ruota.",
    0: "Foratura! Perdi terreno.",
  };
  let scatto = false; // dichiarato per la domanda in corso

  // ---- Audio ----
  function mostraAudio() {
    $("audio").setAttribute("aria-label", Suoni.attivo ? "Disattiva audio" : "Attiva audio");
    $("audio").classList.toggle("spento", !Suoni.attivo);
  }
  $("audio").addEventListener("pointerdown", (e) => e.preventDefault()); // la tastiera resta aperta
  $("audio").addEventListener("click", () => {
    Suoni.imposta(!Suoni.attivo);
    Suoni.sblocca();
    mostraAudio();
  });
  mostraAudio();
  for (const evento of ["click", "submit"]) document.addEventListener(evento, Suoni.sblocca, true);
  let ultimoTic = 0;

  // Un tocco sulla pista salta l'animazione in corso.
  $("campo").addEventListener("click", () => modo.palco.salta());

  function mostra(id) {
    for (const s of document.querySelectorAll(".schermata")) s.hidden = s.id !== id;
    $(id).scrollTop = 0;
  }

  // ---- Partenza e regole ----

  // ---- Le due gare ----
  // Ognuna ha la sua grafica (palco), il suo tabellone, la sua cronaca e il suo arrivo.

  const FUGA = {
    id: "fuga",
    nome: "La Fuga",
    palco: strada,
    svg: "strada",
    giro: "Tratto",
    tabellone(chiusi) {
      const distacco = partita.distacco;
      $("etichetta-distacco").textContent = distacco > 0 ? "Vantaggio" : distacco < 0 ? "Ritardo" : "Distacco";
      $("distacco").textContent = distacco ? Punteggio.formattaDistacco(distacco) : "gruppo";
      $("percorso").setAttribute("width", (280 * chiusi) / totale);
    },
    inizia() {
      $("tratto").textContent = domande[indice].breve;
    },
    chiudi(risposta, titolo, dettaglio) {
      const aVuoto = risposta.scatto && !risposta.punti;
      const colpita = !risposta.base; // risposta sbagliata o tempo scaduto
      strada.aggiorna({
        distacco: partita.distacco,
        compagnia: aVuoto ? 0 : Punteggio.COMPAGNIA[risposta.base],
        foratura: !risposta.punti,
        testo: Punteggio.formattaDistacco(partita.distacco),
      });
      cartellino({
        punti: risposta.punti ? risposta.base : 0,
        titolo: aVuoto && !colpita ? "Scatto a vuoto!" : titolo,
        valore: `+${risposta.punti}`,
        dettaglio,
        cronaca: aVuoto && !colpita ? "Era troppo comoda: ti ripassano tutti." : CRONACA[risposta.base],
        bottone: ultimoGiro() ? "Ultimo chilometro!" : "Prossimo tratto",
      });
    },
    finale: "🔔 Ultimo chilometro!",
    volata: () => strada.volata(partita.posizioneFinale),
    posto: () => partita.posizioneFinale,
    arrivo: () => cronacaArrivo(partita.posizioneFinale, partita.distacco),
  };

  const stato = () => Punteggio.statoEliminazione(partita.risposte);

  // Il cartello con il conto di cosa serve in questo giro.
  function contoGiro({ tipo, mancano }) {
    if (tipo === "lancio") return "giro di lancio";
    if (tipo === "vittoria") return mancano ? `per vincere: ${mancano} punti` : "hai già vinto";
    return mancano ? `ti servono ${mancano} punti` : "sei salvo";
  }

  const ELIMINAZIONE = {
    id: "eliminazione",
    nome: "Eliminazione",
    palco: pista,
    svg: "pista",
    giro: "Giro",
    // chiusi: giri già corsi. Si mostra quanto serve nel prossimo.
    tabellone(chiusi) {
      const obiettivo = Punteggio.obiettivoGiro(Math.min(chiusi + 1, totale), partita.punti);
      const vittoria = obiettivo.tipo === "vittoria";
      $("etichetta-distacco").textContent = vittoria ? "Per vincere" : obiettivo.mancano ? "Ti servono" : "Sei";
      $("distacco").textContent = obiettivo.mancano || (vittoria ? "ci sei" : "salvo");
    },
    inizia() {
      const obiettivo = Punteggio.obiettivoGiro(indice + 1, partita.punti);
      $("tratto").textContent = `${domande[indice].breve} · ${contoGiro(obiettivo)}`;
      pista.lampeggia(obiettivo.tipo !== "lancio" && obiettivo.mancano > 0);
      if (obiettivo.tipo === "restare") Suoni.suona("campana");
    },
    chiudi(risposta, titolo, dettaglio) {
      const ora = stato();
      const giro = indice + 1;
      const prossimo = Punteggio.obiettivoGiro(giro + 1, partita.punti);
      const taglio = Boolean(Punteggio.SOGLIE_ELIMINAZIONE[giro]);
      const inGara = pista.ordine.length - (taglio ? 1 : 0);
      const uscente = pista.giro({
        esce: ora.eliminato ? "tu" : taglio ? "avversario" : null,
        posto: Punteggio.postoInFila(prossimo, partita.punti, inGara),
      });
      pista.lampeggia(false);
      const comune = { punti: risposta.punti ? risposta.base : 0, valore: `+${risposta.punti}`, dettaglio };
      if (ora.eliminato) {
        fase = "fuori";
        $("etichetta-distacco").textContent = "Arrivo";
        $("distacco").textContent = `${ora.posto}°`;
        return cartellino({
          ...comune,
          titolo: "Fuori gara!",
          valore: `${ora.posto}° posto`,
          dettaglio: `${dettaglio ? `${dettaglio} · ` : ""}+${risposta.punti}`,
          cronaca: `Ti servivano ${ora.soglia} punti: sei a ${ora.punti}.`,
          bottone: "Vai al risultato",
        });
      }
      let cronaca = "Giro di lancio: non esce nessuno.";
      if (uscente) cronaca = `Resti in gara: esce la maglia ${uscente}.`;
      if (ultimoGiro()) cronaca = "Siete in due: si decide in volata.";
      cartellino({
        ...comune,
        titolo: risposta.scatto && !risposta.punti && risposta.base ? "Scatto a vuoto!" : titolo,
        cronaca,
        bottone: ultimoGiro() ? "Volata finale!" : "Prossimo giro",
      });
    },
    finale: "🔔 Ultimo giro!",
    volata: () => pista.volata(stato().posto === 1),
    posto: () => stato().posto,
    arrivo: () => (stato().posto === 1 ? "Vinci la volata a due!" : "Secondo per un soffio."),
  };

  const MODI = { fuga: FUGA, eliminazione: ELIMINAZIONE };
  let modo = FUGA;

  // ---- Partenza e regole ----

  function mostraRegole() {
    $("regole-titolo").textContent = modo.nome;
    for (const elenco of document.querySelectorAll("#regole ul")) elenco.hidden = elenco.dataset.modo !== modo.id;
    mostra("regole");
  }

  $("modulo-partenza").addEventListener("submit", (e) => {
    e.preventDefault();
    $("nickname").blur();
    modo = MODI[e.submitter?.value] || FUGA;
    if (leggi()) return apriPartenza(); // già giocato in un'altra scheda
    mostraRegole();
  });

  $("regole-giri").textContent = totale;
  for (const posto of document.querySelectorAll(".secondi")) posto.textContent = DATI.secondiPerRisposta;
  for (const bottone of document.querySelectorAll(".cambia")) bottone.addEventListener("click", () => mostra("partenza"));

  // ---- Una partita al giorno ----
  // La partita di oggi resta salvata sul dispositivo: chi ricarica la pagina la ritrova.
  const CHIAVE = "final-sprint:partita";
  let memoria = null; // se il browser non permette di salvare
  let giorno = ""; // il giorno della partita in corso

  function oggi() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function leggi() {
    let salvata = memoria;
    try {
      salvata = JSON.parse(localStorage.getItem(CHIAVE)) || memoria;
    } catch {}
    return salvata?.giorno === oggi() ? salvata : null;
  }

  // aperta: c'è una domanda sullo schermo ancora senza risposta.
  function salva(aperta) {
    memoria = {
      giorno,
      aperta,
      modo: modo.id,
      nickname: $("nickname").value.trim(),
      domande: domande.map((d) => d.id),
      risposte: partita.risposte,
    };
    try {
      localStorage.setItem(CHIAVE, JSON.stringify(memoria));
    } catch {}
  }

  const finita = () => partita.risposte.length >= totale || (modo === ELIMINAZIONE && stato().eliminato);

  // La schermata iniziale dipende da cosa si è già giocato oggi.
  function apriPartenza() {
    const salvata = leggi();
    const scelte = salvata?.domande.map((id) => DATI.domande.find((d) => d.id === id));
    const valida = scelte?.every(Boolean);
    $("modulo-partenza").hidden = Boolean(valida);
    $("ripresa").hidden = !valida;
    if (!valida) return mostra("partenza");

    giorno = salvata.giorno;
    modo = MODI[salvata.modo] || FUGA;
    domande = scelte;
    $("nickname").value = salvata.nickname;
    partita = Punteggio.creaPartita(DATI, NOTI, salvata.risposte);
    // La domanda lasciata aperta è stata vista: vale zero.
    if (salvata.aperta && !finita()) {
      partita.tempoScaduto(domande[partita.risposte.length].id);
      salva(false);
    }
    if (finita()) return mostraRisultato();
    mostra("partenza");
  }

  function preparaGara() {
    mostra("gara");
    corsa += 1;
    $("gara").dataset.modo = modo.id;
    $("etichetta-giro").textContent = modo.giro;
    for (const gara of Object.values(MODI)) {
      gara.palco.ferma();
      $(gara.svg).toggleAttribute("hidden", gara !== modo);
    }
    modo.palco.reset();
  }

  $("via").addEventListener("click", () => {
    if (leggi()) return apriPartenza();
    giorno = oggi();
    partita = Punteggio.creaPartita(DATI, NOTI);
    domande = Calendario.domandeDelGiorno(DATI.domande, new Date(), totale);
    indice = 0;
    preparaGara();
    iniziaGiro();
  });

  $("riprendi").addEventListener("click", () => {
    if (giorno !== oggi()) return apriPartenza();
    preparaGara();
    indice = partita.risposte.length;
    // Si riporta la corsa dov'era.
    if (modo === FUGA) {
      strada.aggiorna({ distacco: partita.distacco, compagnia: 0, foratura: false, testo: Punteggio.formattaDistacco(partita.distacco) });
    } else {
      let punti = 0;
      partita.risposte.forEach((r, i) => {
        punti += r.punti;
        const taglio = Boolean(Punteggio.SOGLIE_ELIMINAZIONE[i + 1]);
        pista.giro({
          esce: taglio ? "avversario" : null,
          posto: Punteggio.postoInFila(Punteggio.obiettivoGiro(i + 2, punti), punti, pista.ordine.length - (taglio ? 1 : 0)),
        });
        pista.salta();
      });
    }
    iniziaGiro();
  });

  // Il giorno dopo, la pagina rimasta aperta si aggiorna da sola.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && giorno && giorno !== oggi() && $("gara").hidden) location.reload();
  });

  // ---- Gara ----

  function aggiornaTabellone(chiusi) {
    $("giro").textContent = `${indice + 1}/${totale}`;
    $("punti").textContent = partita.punti;
    modo.tabellone(chiusi);
  }

  function mostraScatto() {
    $("scatto").hidden = !partita.scattoDisponibile;
    $("scatto").setAttribute("aria-pressed", String(scatto));
  }
  $("scatto").addEventListener("pointerdown", (e) => e.preventDefault()); // la tastiera resta aperta
  $("scatto").addEventListener("click", () => {
    scatto = !scatto;
    mostraScatto();
    $("avviso").textContent = scatto ? "Scatto! Se è comoda o sbagliata vale zero." : "";
  });

  function iniziaGiro() {
    aggiornaTabellone(indice);
    scatto = false;
    mostraScatto();
    $("domanda").textContent = domande[indice].testo;
    $("avviso").textContent = "";
    fase = "domanda";
    salva(true);
    $("cartellino").hidden = true;
    $("quesito").hidden = false;
    modo.palco.salta();
    modo.palco.andatura("piano");
    modo.inizia();
    $("risposta").value = "";
    $("risposta").disabled = false;
    $("sprint").disabled = false;
    // Il focus va dato nel gestore del tocco, altrimenti la tastiera non si apre.
    $("risposta").focus();

    scadenza = performance.now() + DATI.secondiPerRisposta * 1000;
    clearInterval(orologio);
    orologio = setInterval(aggiornaTimer, 100);
    aggiornaTimer();
  }

  // Colore della barra: da giallo (#FFC93C) a rosa (#FF2E7E).
  function colore(resto) {
    const giallo = [255, 201, 60];
    const rosa = [255, 46, 126];
    return `rgb(${giallo.map((g, i) => Math.round(rosa[i] + (g - rosa[i]) * resto)).join(",")})`;
  }

  function aggiornaTimer() {
    const millisecondi = Math.max(0, scadenza - performance.now());
    const resto = millisecondi / (DATI.secondiPerRisposta * 1000);
    $("timer-riempimento").style.transform = `scaleX(${resto})`;
    $("timer-riempimento").style.background = colore(resto);
    const secondi = Math.ceil(millisecondi / 1000);
    $("timer-secondi").textContent = secondi;
    // Ticchettio negli ultimi cinque secondi.
    if (secondi && secondi <= 5 && secondi !== ultimoTic) Suoni.suona("tic");
    ultimoTic = secondi;
    if (!millisecondi) scaduto();
  }

  function scaduto() {
    chiudiGiro(partita.tempoScaduto(domande[indice].id, { scatto }), "Tempo scaduto!", "");
  }

  $("modulo-risposta").addEventListener("submit", (e) => {
    e.preventDefault();
    if ($("risposta").disabled) return;
    if (performance.now() >= scadenza) return scaduto();

    const scritto = $("risposta").value.trim();
    const risposta = partita.rispondi(domande[indice].id, scritto, { scatto });
    if (risposta.esito === "vuota") return;
    if (risposta.esito === "gia_usato") return riprova("Già usato!");
    if (risposta.esito === "serve_citta") return riprova("Serve una città");

    if (risposta.esito === "valida") {
      chiudiGiro(risposta, `${risposta.fascia.nome}!`, risposta.nome);
    } else {
      chiudiGiro(risposta, "Non valida", `Hai scritto: ${scritto}`);
    }
  });

  function riprova(messaggio) {
    Suoni.suona("riprova");
    $("avviso").textContent = messaggio;
    $("risposta").value = "";
    $("risposta").focus();
  }

  // Toccando "Sprint!" la tastiera deve restare aperta fino all'invio.
  $("sprint").addEventListener("pointerdown", (e) => e.preventDefault());

  const ultimoGiro = () => indice === totale - 1;

  function cartellino({ punti, titolo, valore, dettaglio = "", cronaca = "", bottone }) {
    $("cartellino").dataset.punti = punti;
    $("cartellino-fascia").textContent = titolo;
    $("cartellino-punti").textContent = valore;
    $("cartellino-nome").textContent = dettaglio;
    $("cartellino-corsa").textContent = cronaca;
    $("avanti").textContent = bottone;
    $("quesito").hidden = true;
    $("cartellino").hidden = false;
    cartellinoDa = performance.now();
    $("avanti").focus({ preventScroll: true });
  }

  function chiudiGiro(risposta, titolo, dettaglio) {
    clearInterval(orologio);
    fase = "cartellino";
    salva(false);
    $("risposta").blur();
    $("risposta").disabled = true;
    $("sprint").disabled = true;
    $("avviso").textContent = "";
    aggiornaTabellone(indice + 1);
    modo.palco.andatura("normale");
    Suoni.suona(risposta.punti ? "punti" : "zero", risposta.base);
    modo.chiudi(risposta, `${risposta.scatto && risposta.punti ? "⚡ " : ""}${titolo}`, dettaglio);
  }

  async function volata() {
    fase = "volata";
    const questa = corsa;
    cartellino({ punti: "volata", titolo: modo.finale, valore: "Volata!", bottone: "Salta" });
    Suoni.suona("campana");
    Suoni.suona("volata");
    await modo.volata();
    if (questa !== corsa) return;
    Suoni.suona("foto");
    fase = "foto";
    $("lampo").classList.remove("scatta");
    void $("lampo").offsetWidth; // fa ripartire l'animazione
    $("lampo").classList.add("scatta");
    $("etichetta-distacco").textContent = "Arrivo";
    $("distacco").textContent = `${modo.posto()}°`;
    cartellino({
      punti: "volata",
      titolo: "Fotofinish!",
      valore: `${modo.posto()}° posto`,
      cronaca: modo.arrivo(),
      bottone: "Vai al risultato",
    });
  }

  $("avanti").addEventListener("click", () => {
    // Un doppio tocco o un doppio Invio non deve saltare il cartellino.
    if (performance.now() - cartellinoDa < 400) return;
    if (fase === "volata") return modo.palco.salta();
    if (fase === "foto" || fase === "fuori") {
      modo.palco.ferma();
      return mostraRisultato();
    }
    if (ultimoGiro()) return volata();
    indice += 1;
    iniziaGiro();
  });

  // ---- Risultato ----

  function testoDaCondividere() {
    const testo = Punteggio.testoCondivisione(partita.punti, partita.risposte, modo.id);
    return DATI.indirizzo ? `${testo}\n${DATI.indirizzo}` : testo;
  }

  function mostraRisultato() {
    const nickname = $("nickname").value.trim();
    const fuori = modo === ELIMINAZIONE && stato().eliminato;
    const titolo = fuori ? `fuori al ${stato().giro}° giro` : "ecco il tuo arrivo";
    $("esito-nome").textContent = nickname ? `${nickname}, ${titolo}` : fuori ? `Fuori al ${stato().giro}° giro` : "Traguardo!";
    $("esito-posto").textContent = `${modo.posto()}° posto`;
    $("esito-punti").textContent = `${partita.punti} punti`;

    $("riepilogo").replaceChildren(
      ...partita.risposte.map((r, i) => {
        const riga = document.createElement("li");
        riga.dataset.punti = r.punti ? r.base : 0;
        const [domanda, risposta, punti] = ["small", "span", "b"].map((t) => document.createElement(t));
        domanda.textContent = (r.scatto ? "⚡ " : "") + domande[i].breve;
        risposta.textContent = r.nome || r.scritto || "nessuna risposta";
        if (!r.nome) risposta.className = "sbagliata";
        punti.textContent = `+${r.punti}`;
        riga.append(domanda, risposta, punti);
        return riga;
      })
    );
    $("condividi-stato").textContent = "";
    $("condividi-testo").hidden = true;
    mostra("risultato");
  }

  $("condividi").addEventListener("click", async () => {
    const testo = testoDaCondividere();
    try {
      if (navigator.share) {
        await navigator.share({ text: testo });
        return;
      }
    } catch (errore) {
      if (errore.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(testo);
      $("condividi-stato").textContent = "Copiato!";
    } catch {
      $("condividi-stato").textContent = "Tieni premuto per copiare:";
      $("condividi-testo").textContent = testo;
      $("condividi-testo").hidden = false;
    }
  });

  // ---- Tastiera del telefono ----
  // L'altezza segue lo spazio visibile: la pista si rimpicciolisce mentre si scrive.
  if (window.visualViewport) {
    const adatta = () => {
      document.documentElement.style.setProperty("--altezza", `${window.visualViewport.height}px`);
      // Solo in verticale: in orizzontale lo schermo è basso anche senza tastiera.
      document.body.classList.toggle("tastiera", window.visualViewport.height < 500 && window.innerWidth < 500);
      window.scrollTo(0, 0);
    };
    window.visualViewport.addEventListener("resize", adatta);
    adatta();
  }

  apriPartenza();
})();
