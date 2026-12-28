// La pista: ciclisti in fila, rimescolamento, motoretta e volata.
// Le coordinate sono quelle dell'ovale verticale disegnato in index.html (200 x 320).
(function (root) {
  const RAGGIO = 68;
  const RETTILINEO = 120;
  const CURVA = Math.PI * RAGGIO;
  const GIRO = 2 * (RETTILINEO + CURVA);
  // Distanze misurate dall'inizio (in basso) del rettilineo di destra.
  const ARRIVO = 80;

  const RIVALI = ["bianca", "nera", "blu", "gialla", "verde"];
  const MAGLIE = { tu: "#FF2E7E", bianca: "#FFFFFF", nera: "#15101A", blu: "#2D6CDF", gialla: "#FFD500", verde: "#1F9E5A" };

  const DISTACCO = 27; // tra un ciclista e il successivo, in fila
  const VELOCITA = { piano: 24, normale: 60 };
  const DURATA_RIMESCOLAMENTO = 2400;
  const DURATA_SFILATA = 2200;
  const DURATA_SCATTO = 3600; // dalla campana agli ultimi metri
  const DURATA_RALLENTATORE = 2000;
  const ULTIMI_METRI = 0.9; // quota della volata dopo cui si rallenta
  const DISTACCO_ARRIVO = 8;
  const CORSIE = [-21, -12.6, -4.2, 4.2, 12.6, 21];

  const morbido = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const limita = (t) => Math.min(1, Math.max(0, t));

  function mescola(elenco, casuale) {
    const copia = [...elenco];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(casuale() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  // Ordine dal primo all'ultimo: il giocatore nella posizione data, i rivali a caso.
  function ordineDopo(posizione, casuale = Math.random) {
    const ordine = mescola(RIVALI, casuale);
    ordine.splice(posizione - 1, 0, "tu");
    return ordine;
  }

  // Punto della pista alla distanza s (senso antiorario); laterale > 0 verso l'esterno.
  function punto(s, laterale = 0) {
    let d = ((s % GIRO) + GIRO) % GIRO;
    if (d < RETTILINEO) return { x: 100 + RAGGIO + laterale, y: 220 - d, angolo: -90 };
    d -= RETTILINEO;
    const inCurva = (teta, centroY) => ({
      x: 100 + (RAGGIO + laterale) * Math.cos(teta),
      y: centroY - (RAGGIO + laterale) * Math.sin(teta),
      angolo: (Math.atan2(-Math.cos(teta), -Math.sin(teta)) * 180) / Math.PI,
    });
    if (d < CURVA) return inCurva(d / RAGGIO, 100);
    d -= CURVA;
    if (d < RETTILINEO) return { x: 100 - RAGGIO - laterale, y: 100 + d, angolo: 90 };
    d -= RETTILINEO;
    return inCurva(Math.PI + d / RAGGIO, 220);
  }

  // Traiettorie della volata. partenze: distanza attuale di ciascuno; ordine: l'arrivo.
  // La funzione restituita dà la distanza di un ciclista per tau da 0 (campana) a 1 (foto).
  function pianoVolata(partenze, ordine, casuale = Math.random) {
    const testa = Math.max(...Object.values(partenze));
    // Primo passaggio sulla linea dopo almeno un giro scarso.
    const linea = ARRIVO + Math.ceil((testa + 0.8 * GIRO - ARRIVO) / GIRO) * GIRO;
    const spinta = {};
    ordine.forEach((id) => (spinta[id] = casuale() * 2 - 1));
    return {
      linea,
      distanza(id, tau) {
        const t = limita(tau);
        const meta = linea - ordine.indexOf(id) * DISTACCO_ARRIVO;
        const avanzamento = t ** 1.2 + spinta[id] * 0.035 * Math.sin(Math.PI * t) ** 2;
        return partenze[id] + (meta - partenze[id]) * avanzamento;
      },
    };
  }

  // ---- Disegno ----

  const NS = "http://www.w3.org/2000/svg";

  function crea(nome, attributi = {}) {
    const elemento = document.createElementNS(NS, nome);
    for (const [k, v] of Object.entries(attributi)) elemento.setAttribute(k, v);
    return elemento;
  }

  // Ciclista visto dall'alto, rivolto verso destra.
  function disegnaCiclista(maglia) {
    const g = crea("g");
    g.append(
      crea("rect", { x: -12, y: -1.2, width: 8, height: 2.4, rx: 1.2, fill: "#1A0A1E" }),
      crea("rect", { x: 5, y: -1.2, width: 8, height: 2.4, rx: 1.2, fill: "#1A0A1E" }),
      crea("path", { d: "M-6 0H9", stroke: "#1A0A1E", "stroke-width": 1.2 }),
      crea("path", { d: "M1 -3.2L8 -2.4M1 3.2L8 2.4", stroke: "#1A0A1E", "stroke-width": 1.4, fill: "none" }),
      crea("ellipse", { cx: -1, cy: 0, rx: 6.5, ry: 4.3, fill: maglia, stroke: "#1A0A1E", "stroke-width": 1 }),
      crea("circle", { cx: 5.5, cy: 0, r: 3, fill: maglia, stroke: "#FFF4E0", "stroke-width": 0.9 })
    );
    return g;
  }

  function disegnaMotoretta() {
    const g = crea("g");
    g.append(
      crea("rect", { x: -13, y: -2, width: 8, height: 4, rx: 2, fill: "#1A0A1E" }),
      crea("rect", { x: 7, y: -2, width: 8, height: 4, rx: 2, fill: "#1A0A1E" }),
      crea("rect", { x: -9, y: -5, width: 19, height: 10, rx: 5, fill: "#B9C4D0", stroke: "#1A0A1E" }),
      crea("path", { d: "M7 -7V7", stroke: "#1A0A1E", "stroke-width": 1.6 }),
      crea("circle", { cx: -1, cy: 0, r: 4, fill: "#3D1C44", stroke: "#FFF4E0" })
    );
    return g;
  }

  function creaPista(svg, { casuale = Math.random, ridotto = false } = {}) {
    const scena = svg.querySelector("#scena");
    const gruppo = svg.querySelector("#corridori");
    const ids = ["tu", ...RIVALI];

    const motoretta = disegnaMotoretta();
    gruppo.append(motoretta);
    const figure = {};
    // Il giocatore è disegnato per ultimo, sopra gli altri.
    for (const id of [...RIVALI, "tu"]) {
      figure[id] = disegnaCiclista(MAGLIE[id]);
      gruppo.append(figure[id]);
    }
    const freccia = crea("path", {
      d: "M0 -11L-6.5 -21H6.5Z",
      fill: "#FF2E7E",
      stroke: "#FFF4E0",
      "stroke-width": 1.6,
      "stroke-linejoin": "round",
    });
    gruppo.append(freccia);

    let orizzontale = false;
    let inquadratura = 0; // 0 = tutta la pista, 1 = primo piano sull'arrivo
    let testa = ARRIVO;
    let velocita = VELOCITA.piano;
    let obiettivo = VELOCITA.piano;
    let posti = {}; // posto in fila di ciascuno: 0 = primo
    let cambio = null; // rimescolamento in corso
    let sfilata = null; // null, millisecondi trascorsi, oppure DURATA_SFILATA (uscita)
    let volata = null;
    let quadro = null;
    let precedente = null;

    function metti(figura, s, laterale) {
      const p = punto(s, laterale);
      figura.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${p.angolo})`);
      return p;
    }

    function inquadra() {
      // In orizzontale la scena è ruotata di 90°, con l'arrivo sul rettilineo in basso.
      const [larghezza, altezza] = orizzontale ? [320, 200] : [200, 320];
      scena.setAttribute("transform", orizzontale ? "translate(320 0) rotate(90)" : "");
      const linea = punto(ARRIVO - 18);
      const centro = orizzontale ? { x: 320 - linea.y, y: linea.x } : linea;
      const zoom = 1 - 0.5 * morbido(inquadratura);
      const q = morbido(inquadratura);
      const cx = larghezza / 2 + (centro.x - larghezza / 2) * q;
      const cy = altezza / 2 + (centro.y - altezza / 2) * q;
      svg.setAttribute(
        "viewBox",
        `${cx - (larghezza * zoom) / 2} ${cy - (altezza * zoom) / 2} ${larghezza * zoom} ${altezza * zoom}`
      );
    }

    function disegna() {
      let giocatore;
      for (const id of ids) {
        let s;
        let laterale;
        if (volata) {
          s = volata.piano.distanza(id, volata.tau);
          laterale = volata.corsie[id] * morbido(limita(volata.tau / 0.3));
        } else {
          let posto = posti[id];
          laterale = 0;
          if (cambio) {
            const t = morbido(limita(cambio.trascorso / DURATA_RIMESCOLAMENTO));
            const da = cambio.da[id];
            const a = cambio.a[id];
            posto = da + (a - da) * t;
            // Chi risale passa all'esterno, chi arretra si allarga verso l'interno.
            laterale = Math.sign(da - a) * Math.sin(Math.PI * t) * (9 + 2 * Math.abs(da - a));
          }
          s = testa - posto * DISTACCO;
        }
        const p = metti(figure[id], s, laterale);
        if (id === "tu") giocatore = p;
      }
      freccia.setAttribute("transform", `translate(${giocatore.x} ${giocatore.y}) rotate(${orizzontale ? -90 : 0}) scale(${1 - 0.45 * morbido(inquadratura)})`);

      // La motoretta guida la fila; sfilandosi scende verso il centro e svanisce.
      const fuori = sfilata === null ? 0 : limita(sfilata / DURATA_SFILATA);
      motoretta.style.display = volata || fuori === 1 ? "none" : "";
      motoretta.style.opacity = 1 - limita((fuori - 0.5) * 2);
      metti(motoretta, testa + 33 - 20 * fuori, -38 * morbido(fuori));
    }

    function avanza(ms) {
      velocita += (obiettivo - velocita) * Math.min(1, ms / 350);
      if (volata) {
        if (volata.tau < 1) {
          const lento = volata.tau >= ULTIMI_METRI;
          volata.tau = Math.min(
            1,
            volata.tau + (ms * (lento ? 1 - ULTIMI_METRI : ULTIMI_METRI)) / (lento ? DURATA_RALLENTATORE : DURATA_SCATTO)
          );
          if (volata.tau >= 1) volata.fine();
        }
        const primoPiano = volata.tau > ULTIMI_METRI - 0.06 ? 1 : 0;
        inquadratura = limita(inquadratura + ((primoPiano ? 1 : -1) * ms) / 700);
        return;
      }
      if (!ridotto) testa += (velocita * ms) / 1000;
      if (cambio) {
        cambio.trascorso += ms;
        if (cambio.trascorso >= DURATA_RIMESCOLAMENTO) chiudiCambio();
      }
      if (sfilata !== null && sfilata < DURATA_SFILATA) sfilata = Math.min(DURATA_SFILATA, sfilata + ms);
    }

    function ciclo(ora) {
      const ms = precedente === null ? 0 : Math.min(50, ora - precedente);
      precedente = ora;
      avanza(ms);
      inquadra();
      disegna();
      quadro = requestAnimationFrame(ciclo);
    }

    function ridisegna() {
      inquadra();
      disegna();
    }

    function chiudiCambio() {
      if (!cambio) return;
      posti = cambio.a;
      cambio = null;
    }

    const postiDa = (ordine) => Object.fromEntries(ordine.map((id, i) => [id, i]));

    return {
      reset() {
        // Alla partenza il giocatore è in coda, davanti i rivali a caso.
        posti = postiDa(ordineDopo(6, casuale));
        testa = ARRIVO + DISTACCO;
        velocita = obiettivo = VELOCITA.piano;
        cambio = sfilata = volata = null;
        inquadratura = 0;
        precedente = null;
        cancelAnimationFrame(quadro);
        ridisegna();
        quadro = requestAnimationFrame(ciclo);
      },
      andatura(nome) {
        obiettivo = VELOCITA[nome];
      },
      rimescola(posizione) {
        chiudiCambio();
        cambio = { da: posti, a: postiDa(ordineDopo(posizione, casuale)), trascorso: 0 };
        if (ridotto) chiudiCambio();
      },
      sfilaMotoretta() {
        if (sfilata === null) sfilata = ridotto ? DURATA_SFILATA : 0;
      },
      // La promessa si risolve sul fotofinish.
      volata(posizione) {
        chiudiCambio();
        const ordine = ordineDopo(posizione, casuale);
        const corsie = mescola(CORSIE, casuale);
        const partenze = Object.fromEntries(ids.map((id) => [id, testa - posti[id] * DISTACCO]));
        return new Promise((risolvi) => {
          volata = {
            tau: 0,
            piano: pianoVolata(partenze, ordine, casuale),
            corsie: Object.fromEntries(ids.map((id, i) => [id, corsie[i]])),
            ordine,
            fine: risolvi,
          };
          if (ridotto) this.salta();
        });
      },
      // Porta subito a termine l'animazione in corso.
      salta() {
        chiudiCambio();
        if (sfilata !== null) sfilata = DURATA_SFILATA;
        if (volata && volata.tau < 1) {
          volata.tau = 1;
          inquadratura = 1;
          volata.fine();
        }
        ridisegna();
      },
      orienta(valore) {
        if (valore === orizzontale) return;
        orizzontale = valore;
        if (Object.keys(posti).length) ridisegna();
        else inquadra();
      },
      ferma() {
        cancelAnimationFrame(quadro);
      },
      // Ordine attuale in pista, dal primo all'ultimo.
      get ordine() {
        if (volata) return [...volata.ordine];
        return [...ids].sort((a, b) => posti[a] - posti[b]);
      },
    };
  }

  const api = { GIRO, ARRIVO, RIVALI, punto, ordineDopo, pianoVolata, creaPista };
  if (typeof module !== "undefined") module.exports = api;
  else root.Pista = api;
})(this);
