// L'Eliminazione: sei in fila sull'ovale, l'ultimo esce, volata a due.
// La logica ragiona su un ovale visto dall'alto; il disegno lo mette in prospettiva, con le curve in pendenza.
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

  const SCALA = 0.95;
  const DISTACCO = 38; // tra un ciclista e il successivo, in fila
  const VELOCITA = { piano: 115, normale: 130 }; // un giro dura circa sei secondi
  const DURATA_CAMBIO = 1400;
  const DURATA_USCITA = 1500;
  const DURATA_SCATTO = 3800; // dalla campana agli ultimi metri
  const DURATA_RALENTI = 2800;
  const ULTIMI_METRI = 0.9; // quota della volata dopo cui si rallenta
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

  const MEZZA = 24; // metà larghezza della pista
  const PENDENZA = { rettilineo: 16, curva: 43 }; // gradi
  const SGUARDO = (52 * Math.PI) / 180; // quanto si guarda dall'alto
  const FUOCO = 700; // più è piccolo, più la prospettiva si sente

  // Pendenza della pista alla distanza s, con un raccordo dolce che sta quasi tutto in curva.
  function pendenza(s) {
    const mezzoGiro = RETTILINEO + CURVA;
    const d = ((s % mezzoGiro) + mezzoGiro) % mezzoGiro;
    // Metri dentro la curva (negativi se si è in rettilineo).
    const dentro = d >= RETTILINEO ? Math.min(d - RETTILINEO, mezzoGiro - d) : -Math.min(d, RETTILINEO - d);
    const t = limita((dentro + 10) / 80);
    const quota = t * t * (3 - 2 * t);
    return ((PENDENZA.rettilineo + (PENDENZA.curva - PENDENZA.rettilineo) * quota) * Math.PI) / 180;
  }

  // Punto sullo schermo (centro della pista in 0,0). "sopra" alza il punto dalla superficie;
  // "aTerra" lo porta al suolo. prof cresce avvicinandosi a chi guarda.
  function proietta(s, laterale = 0, { sopra = 0, aTerra = false } = {}) {
    const p = punto(s, laterale);
    const x = 160 - p.y;
    const prof = p.x - 100;
    const quota = (aTerra ? 0 : Math.max(0, laterale + MEZZA) * Math.sin(pendenza(s))) + sopra;
    const scala = FUOCO / (FUOCO - prof * Math.cos(SGUARDO));
    return { x: x * scala, y: (prof * Math.sin(SGUARDO) - quota * Math.cos(SGUARDO)) * scala, prof };
  }

  // Traiettorie della volata. partenze: distanza attuale di ciascuno; ordine: l'arrivo.
  // Ci si affianca, e il distacco compare solo negli ultimi metri.
  // La funzione restituita dà la distanza di un ciclista per tau da 0 (campana) a 1 (foto).
  function pianoVolata(partenze, ordine) {
    const testa = Math.max(...Object.values(partenze));
    // Primo passaggio sulla linea dopo almeno un giro scarso.
    const linea = ARRIVO + Math.ceil((testa + 1.4 * GIRO - ARRIVO) / GIRO) * GIRO;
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

  const PASSI = 120; // in quanti spicchi è disegnato il giro
  const giroIntero = Array.from({ length: PASSI + 1 }, (_, i) => (GIRO * i) / PASSI);
  const coppia = (p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  const linea = (laterale, opzioni) => "M" + giroIntero.map((s) => coppia(proietta(s, laterale, opzioni))).join("L") + "Z";
  const poligono = (punti, fill) => {
    const d = "M" + punti.map(coppia).join("L") + "Z";
    // Il filo dello stesso colore chiude le fessure fra uno spicchio e l'altro.
    return crea("path", { d, fill, stroke: fill, "stroke-width": 0.5 });
  };
  const tono = (rgb, luce) => `rgb(${rgb.map((c) => Math.round(Math.min(255, c * luce))).join(",")})`;

  // Pubblico: file di puntini sopra e sotto l'anello, un tracciato per colore.
  function tribune() {
    const colori = ["#8D7A92", "#B9A7C0", "#C4907C", "#7FA3B5", "#97AE86", "#E3B45C"];
    const tracciati = colori.map(() => "");
    let seme = 7;
    const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
    const gradoni = crea("g");
    for (const [inizio, verso] of [[-106, -1], [104, 1]]) {
      for (let fila = 0; fila < 22; fila++) {
        const y = inizio + verso * fila * 11;
        gradoni.append(crea("rect", { x: -900, y: y + 2.5, width: 1800, height: 2, fill: "#3D1C44" }));
        for (let x = -330; x <= 330; x += 9.5) {
          if (caso() < 0.18) continue;
          const c = Math.floor(caso() * colori.length);
          tracciati[c] += `M${(x + (fila % 2) * 4 + caso() * 2 - 2.4).toFixed(1)} ${y}a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0`;
        }
      }
    }
    tracciati.forEach((d, i) => gradoni.append(crea("path", { d, fill: colori[i], opacity: 0.55 })));
    return gradoni;
  }

  function velodromo() {
    const g = crea("g");
    g.append(crea("rect", { x: -900, y: -900, width: 1800, height: 1800, fill: "#1D0C22" }), tribune());
    // Il prato interno e la fascia azzurra alla base della pista.
    g.append(
      crea("path", { d: linea(-MEZZA - 7), fill: "#4FA8D8" }),
      crea("path", { d: linea(-MEZZA), fill: "#8A5A34" }),
      crea("path", { d: linea(-MEZZA - 7), fill: "#3D1C44" })
    );
    const scritta = crea("text", {
      x: 0,
      y: 9,
      "text-anchor": "middle",
      "font-family": "'Barlow Condensed', 'Arial Narrow', sans-serif",
      "font-size": 26,
      "font-weight": 800,
      "font-style": "italic",
      fill: "#FFF4E0",
      "fill-opacity": 0.3,
      transform: `scale(1 ${Math.sin(SGUARDO).toFixed(2)})`,
    });
    scritta.textContent = "FINAL SPRINT";
    g.append(scritta);

    // Superficie, muro esterno e cartelloni: dal fondo verso chi guarda.
    const pezzi = [];
    const FASCE_PISTA = 4;
    for (let i = 0; i < PASSI; i++) {
      const [a, b] = [giroIntero[i], giroIntero[i + 1]];
      const meta = (a + b) / 2;
      const angolo = pendenza(meta);
      const fuori = (punto(meta, 1).x - punto(meta, 0).x) * 1; // quanto l'esterno guarda verso il pubblico
      const lato = (punto(meta, 1).y - punto(meta, 0).y) * 1;
      for (let f = 0; f < FASCE_PISTA; f++) {
        const da = -MEZZA + (2 * MEZZA * f) / FASCE_PISTA;
        const al = -MEZZA + (2 * MEZZA * (f + 1)) / FASCE_PISTA;
        // Più si sale più il legno prende luce; il lato opposto è più illuminato di quello vicino.
        const luce = 0.8 + 0.085 * f - 0.22 * fuori * Math.sin(angolo) + 0.1 * lato * Math.sin(angolo);
        const punti = [proietta(a, da), proietta(b, da), proietta(b, al), proietta(a, al)];
        pezzi.push({ prof: punto(meta, (da + al) / 2).x, nodo: poligono(punti, tono([214, 146, 72], luce)) });
      }
      if (fuori > 0) {
        const punti = [proietta(a, MEZZA), proietta(b, MEZZA), proietta(b, MEZZA, { aTerra: true }), proietta(a, MEZZA, { aTerra: true })];
        pezzi.push({ prof: punto(meta, MEZZA).x + 0.1, nodo: poligono(punti, tono([104, 62, 108], 0.75 + 0.25 * fuori)) });
      } else {
        const punti = [proietta(a, MEZZA), proietta(b, MEZZA), proietta(b, MEZZA, { sopra: 9 }), proietta(a, MEZZA, { sopra: 9 })];
        const colore = Math.floor(i / 5) % 3 === 0 ? "#FF6B1A" : Math.floor(i / 5) % 3 === 1 ? "#FFF4E0" : "#2D6CDF";
        pezzi.push({ prof: punto(meta, MEZZA).x - 0.1, nodo: poligono(punti, colore) });
      }
    }
    pezzi.sort((a, b) => a.prof - b.prof).forEach((p) => g.append(p.nodo));

    // Le doghe del parquet e le giunture, che fanno leggere la pendenza.
    const doghe = [-18, -6, 8, 16].map((l) => linea(l)).join("");
    let giunture = "";
    for (let s = 0; s < GIRO; s += 13) giunture += `M${coppia(proietta(s, -MEZZA))}L${coppia(proietta(s, MEZZA))}`;
    g.append(crea("path", { d: doghe + giunture, fill: "none", stroke: "#4A2A12", "stroke-opacity": 0.2, "stroke-width": 0.6 }));
    // Linea di misura (nera), dei velocisti (rossa), degli stayer (blu) e balaustra.
    for (const [laterale, colore, spessore] of [[-19, "#160C1B", 1.6], [-11, "#E5383B", 1.6], [2, "#2D6CDF", 1.6], [MEZZA, "#FFF4E0", 1.8]]) {
      g.append(crea("path", { d: linea(laterale), fill: "none", stroke: colore, "stroke-width": spessore }));
    }
    // Il traguardo.
    const attraverso = (s) => "M" + [-24, -12, 0, 12, 24].map((l) => coppia(proietta(s, l))).join("L");
    g.append(
      crea("path", { d: attraverso(ARRIVO), fill: "none", stroke: "#FFF4E0", "stroke-width": 9 }),
      crea("path", { d: attraverso(ARRIVO), fill: "none", stroke: "#160C1B", "stroke-width": 2.5 })
    );
    return g;
  }

  function creaPista(svg, { casuale = Math.random, ridotto = false } = {}) {
    const gruppo = crea("g");
    svg.replaceChildren(velodromo(), gruppo);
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
    let disposti = ""; // chi copre chi, per non riordinare a ogni fotogramma

    const postiDa = (ordine) => Object.fromEntries(ordine.map((id, i) => [id, i]));

    function inquadra() {
      const q = morbido(inquadratura);
      const centro = proietta(ARRIVO - 45, 0);
      const zoom = 1 - 0.42 * q;
      const [larghezza, altezza] = [352, 236];
      const cx = centro.x * q;
      const cy = -12 + (centro.y + 12) * q;
      svg.setAttribute(
        "viewBox",
        `${cx - (larghezza * zoom) / 2} ${cy - (altezza * zoom) / 2} ${larghezza * zoom} ${altezza * zoom}`
      );
    }

    // Appoggia un disegno sulla pista: prende direzione, inclinazione e prospettiva del punto.
    function appoggia(elemento, s, laterale, scala) {
      const p = proietta(s, laterale);
      const [sx, dx] = [proietta(s, laterale - 1), proietta(s, laterale + 1)];
      const [dietro, avanti] = [proietta(s - 1, laterale), proietta(s + 1, laterale)];
      const k = scala / 2;
      elemento.setAttribute(
        "transform",
        `matrix(${(dx.x - sx.x) * k} ${(dx.y - sx.y) * k} ${(dietro.x - avanti.x) * k} ${(dietro.y - avanti.y) * k} ${p.x} ${p.y})`
      );
      return p;
    }

    function disegna() {
      const profondita = [];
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
            laterale += (MEZZA - 3 - laterale) * morbido(t);
            opacita = 1 - limita((t - 0.55) / 0.45);
          }
        }
        figura.style.opacity = opacita;
        const p = appoggia(figura, s, laterale, SCALA);
        profondita.push([id, p.prof]);
        figure[id].pedala(s / 9 + i * 1.3);
        if (id === "tu") {
          freccia.style.opacity = opacita;
          freccia.setAttribute("transform", `translate(${p.x} ${p.y}) scale(${1 - 0.45 * morbido(inquadratura)})`);
          const battito = ridotto ? 0.5 : Math.abs(Math.sin(tempo / 220));
          appoggia(alone, s, laterale, 1);
          alone.setAttribute("opacity", 0.3 + 0.7 * battito);
        }
      });
      // Chi è più vicino a chi guarda copre chi sta dietro.
      profondita.sort((a, b) => a[1] - b[1]);
      const chiave = profondita.map((v) => v[0]).join();
      if (chiave !== disposti) {
        disposti = chiave;
        for (const [id] of profondita) gruppo.insertBefore(figure[id].g, freccia);
      }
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
        inquadratura = limita(inquadratura + ((volata.tau > ULTIMI_METRI - 0.015 ? 1 : -1) * ms) / 700);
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
        const partenze = Object.fromEntries(ordine.map((id) => [id, testa - posti[id] * DISTACCO]));
        return new Promise((risolvi) => {
          // Il giocatore nella corsia più lontana, così la freccia non copre l'altro.
          volata = { tau: 0, piano: pianoVolata(partenze, ordine), corsie: { tu: -11, [rivale]: 11 }, ordine, fine: risolvi };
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
      ferma() {
        cancelAnimationFrame(quadro);
      },
      // Chi è in gara, dal primo all'ultimo (dopo la volata, l'ordine di arrivo).
      get ordine() {
        return volata ? [...volata.ordine] : [...fila];
      },
    };
  }

  const api = { GIRO, ARRIVO, RIVALI, punto, pendenza, proietta, ordineDopo, pianoVolata, creaPista };
  if (typeof module !== "undefined") module.exports = api;
  else root.Pista = api;
})(this);
