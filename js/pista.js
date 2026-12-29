// L'Eliminazione: sei in fila sull'ovale, l'ultimo esce, volata a due.
// Le coordinate sono quelle dell'ovale verticale disegnato in index.html (200 x 320).
(function (root) {
  const Ciclista = typeof module !== "undefined" ? require("./ciclista.js") : root.Ciclista;
  const { MAGLIE, crea, disegnaCiclista } = Ciclista;

  const RAGGIO = 68;
  const RETTILINEO = 120;
  const CURVA = Math.PI * RAGGIO;
  const GIRO = 2 * (RETTILINEO + CURVA);
  // Distanze misurate dall'inizio (in basso) del rettilineo di destra.
  const ARRIVO = 80;

  const RIVALI = ["bianca", "nera", "blu", "gialla", "verde"];

  const SCALA = 0.85;
  const DISTACCO = 35; // tra un ciclista e il successivo, in fila
  const VELOCITA = { piano: 34, normale: 70 };
  const DURATA_CAMBIO = 1400;
  const DURATA_USCITA = 1500;
  const DURATA_SCATTO = 3800; // dalla campana agli ultimi metri
  const DURATA_RALENTI = 2800;
  const ULTIMI_METRI = 0.85; // quota della volata dopo cui si rallenta
  const DISTACCO_ARRIVO = 10;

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
  // Ci si affianca, e il distacco compare solo negli ultimi metri.
  // La funzione restituita dà la distanza di un ciclista per tau da 0 (campana) a 1 (foto).
  function pianoVolata(partenze, ordine) {
    const testa = Math.max(...Object.values(partenze));
    // Primo passaggio sulla linea dopo almeno un giro scarso.
    const linea = ARRIVO + Math.ceil((testa + 0.8 * GIRO - ARRIVO) / GIRO) * GIRO;
    return {
      linea,
      distanza(id, tau) {
        const t = limita(tau);
        const posto = ordine.indexOf(id);
        const comune = testa + (linea - testa) * t ** 1.1;
        const inCoda = (partenze[id] - testa) * (1 - morbido(limita(t / 0.3)));
        // Spalla a spalla: ci si supera di poco prima del colpo di reni.
        const dondolio = Math.sin(t * 18 + posto * Math.PI) * 3 * (1 - t ** 4) * Math.sin(Math.PI * t);
        return comune + inCoda + dondolio - posto * DISTACCO_ARRIVO * t ** 10;
      },
    };
  }

  // ---- Disegno ----

  function creaPista(svg, { casuale = Math.random, ridotto = false } = {}) {
    const scena = svg.querySelector("#scena");
    const gruppo = svg.querySelector("#corridori");
    const ids = ["tu", ...RIVALI];

    // L'alone rosso che pulsa quando rischi di uscire.
    const alone = crea("circle", { r: 17, fill: "none", stroke: "#FF3B3B", "stroke-width": 3 });
    gruppo.append(alone);
    const figure = {};
    // Il giocatore è disegnato per ultimo, sopra gli altri.
    for (const id of [...RIVALI, "tu"]) {
      figure[id] = disegnaCiclista(MAGLIE[id], MAGLIE[id]);
      gruppo.append(figure[id].g);
    }
    const freccia = crea("path", {
      d: "M0 -19L-6.5 -29H6.5Z",
      fill: "#FF2E7E",
      stroke: "#FFF4E0",
      "stroke-width": 1.6,
      "stroke-linejoin": "round",
    });
    gruppo.append(freccia);

    let orizzontale = false;
    let inquadratura = 0; // 0 = tutta la pista, 1 = primo piano sull'arrivo
    let testa = ARRIVO;
    let tempo = 0;
    let velocita = VELOCITA.piano;
    let obiettivo = VELOCITA.piano;
    let fila = []; // chi è in gara, dal primo all'ultimo
    let posti = {}; // posto in fila di ciascuno: 0 = primo
    let cambio = null; // rimescolamento in corso
    let uscita = null; // eliminazione in corso
    const fuori = new Set(); // chi è già uscito di scena
    let rischio = false;
    let volata = null;
    let quadro = null;
    let precedente = null;

    const postiDa = (ordine) => Object.fromEntries(ordine.map((id, i) => [id, i]));

    function inquadra() {
      // In orizzontale la scena è ruotata di 90°, con l'arrivo sul rettilineo in basso.
      const [larghezza, altezza] = orizzontale ? [320, 200] : [200, 320];
      scena.setAttribute("transform", orizzontale ? "translate(320 0) rotate(90)" : "");
      const linea = punto(ARRIVO - 34);
      const centro = orizzontale ? { x: 320 - linea.y, y: linea.x } : linea;
      const q = morbido(inquadratura);
      const zoom = 1 - 0.42 * q;
      const cx = larghezza / 2 + (centro.x - larghezza / 2) * q;
      const cy = altezza / 2 + (centro.y - altezza / 2) * q;
      svg.setAttribute(
        "viewBox",
        `${cx - (larghezza * zoom) / 2} ${cy - (altezza * zoom) / 2} ${larghezza * zoom} ${altezza * zoom}`
      );
    }

    function disegna() {
      ids.forEach((id, i) => {
        const figura = figure[id].g;
        figura.style.display = fuori.has(id) ? "none" : "";
        if (fuori.has(id)) return;
        let s;
        let laterale = 0;
        let opacita = 1;
        if (volata) {
          s = volata.piano.distanza(id, volata.tau);
          laterale = volata.corsie[id] * morbido(limita(volata.tau / 0.3));
        } else {
          let posto = posti[id];
          if (cambio) {
            const t = morbido(limita(cambio.trascorso / DURATA_CAMBIO));
            const da = cambio.da[id];
            const a = cambio.a[id];
            posto = da + (a - da) * t;
            // Chi risale passa all'esterno, chi arretra si allarga verso l'interno.
            laterale = Math.sign(da - a) * Math.sin(Math.PI * t) * (9 + 2 * Math.abs(da - a));
          }
          s = testa - posto * DISTACCO;
          if (uscita && uscita.id === id) {
            // Chi esce si stacca e risale la curva.
            const t = limita(uscita.trascorso / DURATA_USCITA);
            s -= 45 * t;
            laterale += 34 * morbido(t);
            opacita = 1 - limita((t - 0.55) / 0.45);
          }
        }
        const p = punto(s, laterale);
        figura.style.opacity = opacita;
        figura.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${p.angolo + 90}) scale(${SCALA})`);
        figure[id].pedala(s / 8 + i * 1.3);
        if (id === "tu") {
          freccia.style.opacity = opacita;
          freccia.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${orizzontale ? -90 : 0}) scale(${1 - 0.45 * morbido(inquadratura)})`);
          const battito = ridotto ? 0.5 : Math.abs(Math.sin(tempo / 220));
          alone.setAttribute("transform", `translate(${p.x} ${p.y})`);
          alone.setAttribute("opacity", 0.3 + 0.7 * battito);
        }
      });
      freccia.style.display = fuori.has("tu") ? "none" : "";
      alone.style.display = rischio && !fuori.has("tu") && !volata ? "" : "none";
    }

    function chiudiCambio() {
      if (!cambio) return;
      posti = cambio.a;
      cambio = null;
    }

    function chiudiUscita() {
      chiudiCambio();
      if (!uscita) return;
      fuori.add(uscita.id);
      uscita = null;
    }

    function avanza(ms) {
      tempo += ms;
      velocita += (obiettivo - velocita) * Math.min(1, ms / 350);
      if (volata) {
        if (volata.tau < 1) {
          const lento = volata.tau >= ULTIMI_METRI;
          const passo = lento ? (1 - ULTIMI_METRI) / DURATA_RALENTI : ULTIMI_METRI / DURATA_SCATTO;
          volata.tau = Math.min(1, volata.tau + ms * passo);
          if (volata.tau >= 1) volata.fine();
        }
        inquadratura = limita(inquadratura + ((volata.tau > ULTIMI_METRI - 0.06 ? 1 : -1) * ms) / 700);
        return;
      }
      if (!ridotto) testa += (velocita * ms) / 1000;
      // Prima si va in coda, poi si esce.
      if (cambio) {
        cambio.trascorso += ms;
        if (cambio.trascorso >= DURATA_CAMBIO) chiudiCambio();
      } else if (uscita) {
        uscita.trascorso += ms;
        if (uscita.trascorso >= DURATA_USCITA) chiudiUscita();
      }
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

    return {
      reset() {
        fila = ordineDopo(4, casuale);
        posti = postiDa(fila);
        testa = ARRIVO + 2 * DISTACCO;
        velocita = obiettivo = VELOCITA.piano;
        cambio = uscita = volata = null;
        fuori.clear();
        rischio = false;
        inquadratura = 0;
        precedente = null;
        cancelAnimationFrame(quadro);
        ridisegna();
        quadro = requestAnimationFrame(ciclo);
      },
      andatura(nome) {
        obiettivo = VELOCITA[nome];
      },
      lampeggia(valore) {
        rischio = valore;
      },
      // esce: null, "tu" o "avversario" (uno a caso). posto: dove va il giocatore (0 = primo).
      // Restituisce chi esce.
      giro({ esce, posto }) {
        chiudiUscita();
        const rivali = fila.filter((id) => id !== "tu");
        const uscente = esce === "avversario" ? rivali[Math.floor(casuale() * rivali.length)] : esce;
        const restano = mescola(rivali.filter((id) => id !== uscente), casuale);
        if (uscente !== "tu") restano.splice(Math.max(0, Math.min(posto, restano.length)), 0, "tu");
        fila = restano;
        cambio = { da: posti, a: postiDa(uscente ? [...restano, uscente] : restano), trascorso: 0 };
        if (uscente) uscita = { id: uscente, trascorso: 0 };
        if (ridotto) chiudiUscita();
        return uscente;
      },
      // La volata a due; la promessa si risolve sul fotofinish.
      volata(vinci) {
        chiudiUscita();
        const rivale = fila.find((id) => id !== "tu");
        const ordine = vinci ? ["tu", rivale] : [rivale, "tu"];
        const corsie = mescola([-11, 11], casuale);
        const partenze = Object.fromEntries(ordine.map((id) => [id, testa - posti[id] * DISTACCO]));
        return new Promise((risolvi) => {
          volata = { tau: 0, piano: pianoVolata(partenze, ordine), corsie: { [ordine[0]]: corsie[0], [ordine[1]]: corsie[1] }, ordine, fine: risolvi };
          if (ridotto) this.salta();
        });
      },
      // Porta subito a termine l'animazione in corso.
      salta() {
        chiudiUscita();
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
        if (fila.length) ridisegna();
        else inquadra();
      },
      ferma() {
        cancelAnimationFrame(quadro);
      },
      // Chi è in gara, dal primo all'ultimo (dopo la volata, l'ordine di arrivo).
      get ordine() {
        return volata ? [...volata.ordine] : [...fila];
      },
    };
  }

  const api = { GIRO, ARRIVO, RIVALI, punto, ordineDopo, pianoVolata, creaPista };
  if (typeof module !== "undefined") module.exports = api;
  else root.Pista = api;
})(this);
