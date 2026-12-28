// Flusso delle schermate. Regole e punteggio stanno in punteggio.js.
(function () {
  const { DATI, NOTI, Punteggio, Pista, Suoni } = window;
  const $ = (id) => document.getElementById(id);
  const totale = DATI.domande.length;

  let partita;
  let indice = 0;
  let scadenza = 0;
  let orologio = null;
  let cartellinoDa = 0;
  let fase = "domanda"; // domanda, cartellino, volata, foto
  let corsa = 0; // cambia a ogni partita: scarta le volate di quelle precedenti

  const pista = Pista.creaPista($("pista"), {
    ridotto: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  });
  // Sugli schermi larghi la pista si mette in orizzontale.
  new ResizeObserver(([voce]) => {
    const { width, height } = voce.contentRect;
    if (width && height) pista.orienta(width > height * 1.25 && window.innerWidth >= 700);
  }).observe($("campo"));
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
  $("campo").addEventListener("click", () => pista.salta());

  function mostra(id) {
    for (const s of document.querySelectorAll(".schermata")) s.hidden = s.id !== id;
    $(id).scrollTop = 0;
  }

  // ---- Partenza e regole ----

  $("modulo-partenza").addEventListener("submit", (e) => {
    e.preventDefault();
    $("nickname").blur();
    mostra("regole");
  });

  $("regole-giri").textContent = `${totale} domande`;
  $("regole-secondi").textContent = DATI.secondiPerRisposta;
  if (totale < Punteggio.DOMANDE_TOTALI) {
    $("regole-prova").hidden = false;
    $("regole-prova").textContent =
      `Versione di prova: ${totale} giri su ${Punteggio.DOMANDE_TOTALI}. ` +
      "La classifica finale resta quella sui 7 giri.";
  }

  $("via").addEventListener("click", () => {
    partita = Punteggio.creaPartita(DATI, NOTI);
    indice = 0;
    mostra("gara");
    corsa += 1;
    pista.reset();
    iniziaGiro();
  });

  // ---- Gara ----

  function aggiornaTabellone() {
    $("giro").textContent = `${indice + 1}/${totale}`;
    $("punti").textContent = partita.punti;
    const posizione = partita.posizioneProvvisoria;
    $("etichetta-posizione").textContent = "Al momento";
    $("riquadro-posizione").style.visibility = posizione ? "visible" : "hidden";
    $("posizione").textContent = posizione ? `${posizione}°` : "";
  }

  function iniziaGiro() {
    aggiornaTabellone();
    $("domanda").textContent = DATI.domande[indice].testo;
    $("avviso").textContent = "";
    fase = "domanda";
    $("cartellino").hidden = true;
    $("quesito").hidden = false;
    pista.salta();
    pista.andatura("piano");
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
    chiudiGiro(partita.tempoScaduto(DATI.domande[indice].id), "Tempo scaduto!", "");
  }

  $("modulo-risposta").addEventListener("submit", (e) => {
    e.preventDefault();
    if ($("risposta").disabled) return;
    if (performance.now() >= scadenza) return scaduto();

    const scritto = $("risposta").value.trim();
    const risposta = partita.rispondi(DATI.domande[indice].id, scritto);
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

  function cartellino({ punti, titolo, valore, dettaglio = "", bottone }) {
    $("cartellino").dataset.punti = punti;
    $("cartellino-fascia").textContent = titolo;
    $("cartellino-punti").textContent = valore;
    $("cartellino-nome").textContent = dettaglio;
    $("avanti").textContent = bottone;
    $("quesito").hidden = true;
    $("cartellino").hidden = false;
    cartellinoDa = performance.now();
    $("avanti").focus({ preventScroll: true });
  }

  function chiudiGiro(risposta, titolo, dettaglio) {
    clearInterval(orologio);
    fase = "cartellino";
    $("risposta").blur();
    $("risposta").disabled = true;
    $("sprint").disabled = true;
    $("avviso").textContent = "";
    aggiornaTabellone();

    pista.andatura("normale");
    Suoni.suona(risposta.punti ? "punti" : "zero", risposta.punti);
    if (ultimoGiro()) {
      // La posizione finale si scopre solo sul traguardo.
      $("riquadro-posizione").style.visibility = "hidden";
    } else {
      pista.rimescola(risposta.fascia.posizione);
      // La motoretta si sfila dopo il quarto giro.
      if (indice === 3) pista.sfilaMotoretta();
    }
    cartellino({
      punti: risposta.punti,
      titolo,
      valore: `+${risposta.punti}`,
      dettaglio,
      bottone: ultimoGiro() ? "Alla volata!" : "Giro successivo",
    });
  }

  async function volata() {
    fase = "volata";
    const questa = corsa;
    cartellino({ punti: "volata", titolo: "🔔 Ultimo giro!", valore: "Volata!", bottone: "Salta" });
    Suoni.suona("campana");
    Suoni.suona("volata");
    await pista.volata(partita.posizioneFinale);
    if (questa !== corsa) return;
    Suoni.suona("foto");
    fase = "foto";
    $("lampo").classList.remove("scatta");
    void $("lampo").offsetWidth; // fa ripartire l'animazione
    $("lampo").classList.add("scatta");
    aggiornaTabellone();
    $("etichetta-posizione").textContent = "Arrivo";
    $("posizione").textContent = `${partita.posizioneFinale}°`;
    $("riquadro-posizione").style.visibility = "visible";
    cartellino({
      punti: "volata",
      titolo: "Fotofinish!",
      valore: `${partita.posizioneFinale}° posto`,
      bottone: "Vai al risultato",
    });
  }

  $("avanti").addEventListener("click", () => {
    // Un doppio tocco o un doppio Invio non deve saltare il cartellino.
    if (performance.now() - cartellinoDa < 400) return;
    if (fase === "volata") return pista.salta();
    if (fase === "foto") {
      pista.ferma();
      return mostraRisultato();
    }
    if (ultimoGiro()) return volata();
    indice += 1;
    iniziaGiro();
  });

  // ---- Risultato ----

  function testoDaCondividere() {
    const testo = Punteggio.testoCondivisione(partita.punti, partita.risposte);
    return DATI.indirizzo ? `${testo}\n${DATI.indirizzo}` : testo;
  }

  function mostraRisultato() {
    const nickname = $("nickname").value.trim();
    $("esito-nome").textContent = nickname ? `${nickname}, ecco il tuo arrivo` : "Traguardo!";
    $("esito-posto").textContent = `${partita.posizioneFinale}° posto`;
    $("esito-punti").textContent = `${partita.punti} punti`;

    $("riepilogo").replaceChildren(
      ...partita.risposte.map((r, i) => {
        const riga = document.createElement("li");
        riga.dataset.punti = r.punti;
        const [domanda, risposta, punti] = ["small", "span", "b"].map((t) => document.createElement(t));
        domanda.textContent = DATI.domande[i].breve;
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

  $("rigioca").addEventListener("click", () => mostra("regole"));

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
})();
