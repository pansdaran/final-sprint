// Flusso delle schermate. Regole e punteggio stanno in punteggio.js.
(function () {
  const { DATI, NOTI, Punteggio } = window;
  const $ = (id) => document.getElementById(id);
  const totale = DATI.domande.length;

  let partita;
  let indice = 0;
  let scadenza = 0;
  let orologio = null;
  let cartellinoDa = 0;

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
    iniziaGiro();
  });

  // ---- Gara ----

  function aggiornaTabellone() {
    $("giro").textContent = `${indice + 1}/${totale}`;
    $("punti").textContent = partita.punti;
    const posizione = partita.posizioneProvvisoria;
    $("riquadro-posizione").style.visibility = posizione ? "visible" : "hidden";
    $("posizione").textContent = posizione ? `${posizione}°` : "";
  }

  function iniziaGiro() {
    aggiornaTabellone();
    $("domanda").textContent = DATI.domande[indice].testo;
    $("avviso").textContent = "";
    $("cartellino").hidden = true;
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
    $("timer-secondi").textContent = Math.ceil(millisecondi / 1000);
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
    $("avviso").textContent = messaggio;
    $("risposta").value = "";
    $("risposta").focus();
  }

  // Toccando "Sprint!" la tastiera deve restare aperta fino all'invio.
  $("sprint").addEventListener("pointerdown", (e) => e.preventDefault());

  function chiudiGiro(risposta, titolo, dettaglio) {
    clearInterval(orologio);
    $("risposta").blur();
    $("risposta").disabled = true;
    $("sprint").disabled = true;
    $("avviso").textContent = "";
    aggiornaTabellone();

    $("cartellino").dataset.punti = risposta.punti;
    $("cartellino-fascia").textContent = titolo;
    $("cartellino-punti").textContent = `+${risposta.punti}`;
    $("cartellino-nome").textContent = dettaglio;
    $("avanti").textContent = indice + 1 < totale ? "Giro successivo" : "Vai al risultato";
    $("cartellino").hidden = false;
    cartellinoDa = performance.now();
    $("avanti").focus({ preventScroll: true });
  }

  $("avanti").addEventListener("click", () => {
    // Un doppio tocco o un doppio Invio non deve saltare il cartellino.
    if (performance.now() - cartellinoDa < 400) return;
    indice += 1;
    if (indice < totale) iniziaGiro();
    else mostraRisultato();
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
      document.body.classList.toggle("tastiera", window.visualViewport.height < 500);
      window.scrollTo(0, 0);
    };
    window.visualViewport.addEventListener("resize", adatta);
    adatta();
  }
})();
