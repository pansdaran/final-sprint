// La Fuga: la strada vista dall'alto, il gruppo, i compagni di fuga e l'arrivo.
// Coordinate di un riquadro 200 x 320; si corre verso l'alto.
(function (root) {
  const Pista = typeof module !== "undefined" ? require("./pista.js") : root.Pista;
  const { RIVALI, ordineDopo } = Pista;

  const MAGLIE = { tu: "#FF2E7E", bianca: "#FFFFFF", nera: "#15101A", blu: "#2D6CDF", gialla: "#FFD500", verde: "#1F9E5A" };
  const ANONIME = ["#B9A7C0", "#7FA3B5", "#C4907C", "#97AE86", "#D8CFDC", "#8F7FB0"];
  const PELLE = "#D9A47C";
  const SCURO = "#160C1B";
  const ALTRI = 25; // corridori senza nome, oltre ai cinque rivali
  const VELOCITA = { piano: 40, normale: 90 };
  const DURATA_ARRIVO = 4200; // dall'ultimo chilometro agli ultimi metri
  const DURATA_RALENTI = 3200; // gli ultimissimi metri, al rallentatore
  const META_ARRIVO = 0.65; // quota della volata in cui comincia il ralenti
  const ZOOM_ARRIVO = 0.45; // quanto si stringe sul traguardo durante il ralenti
  const LINEA = 80; // altezza del traguardo al momento della foto
  const CORSIE = [56, 73, 91, 109, 127, 144];
  const COLONNE = 5;
  const PASSO_FILA = 30;

  const morbido = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const limita = (t) => Math.min(1, Math.max(0, t));
  const tra = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

  // Posto i-esimo nel gruppo, la testa è a y = fronte.
  function inGruppo(i, fronte) {
    const fila = Math.floor(i / COLONNE);
    const colonna = i % COLONNE;
    return { x: 58 + colonna * 21 + (fila % 2) * 7 - 3, y: fronte + fila * PASSO_FILA + ((i * 7) % 5) * 2 };
  }

  // Posto i-esimo a ruota del giocatore.
  function aRuota(i, tu) {
    const fila = Math.floor(i / 3);
    const lato = [-1, 1, 0][i % 3];
    return { x: tu.x + lato * 24 + (fila % 2) * 5, y: tu.y + 22 + fila * 32 + (lato === 0 ? 16 : 0) };
  }

  // L'allungo è il vantaggio preso con l'ultima fuga: serve a misurare quanto il gruppo ha ripreso.
  const allungoDopo = (prima, ora, allungo) => (ora <= 0 ? 0 : ora > prima ? ora : allungo);

  // Dove stanno il giocatore e la testa del gruppo. La ripresa segue il giocatore:
  // alto e basso sono i bordi visibili, distacco e allungo sono in secondi.
  function inquadratura(distacco, { alto = 0, basso = 320 } = {}, allungo = distacco) {
    const altezzaGruppo = Math.ceil((ALTRI + RIVALI.length) / COLONNE) * PASSO_FILA;
    if (distacco > 0) {
      const tu = alto + 62;
      // Appena scattati il gruppo è fuori quadro; rientra in proporzione a quanto recupera.
      if (distacco >= allungo) return { tu, fronte: basso + 40 };
      const vicino = tu + 52; // gruppo appena dietro
      return { tu, fronte: vicino + (basso - 30 - vicino) * (distacco / allungo) };
    }
    if (distacco < 0) {
      const separazione = 44 + 90 * Math.min(1, -distacco / 90);
      const tu = basso - 40;
      return { tu, fronte: tu - separazione - (altezzaGruppo - PASSO_FILA) };
    }
    const fronte = (320 - altezzaGruppo) / 2 + 15;
    return { fronte, tu: fronte + 2 * PASSO_FILA + 4 };
  }

  // "fuga": davanti e fra i primi tre. "staccato": ultimo e dietro al gruppo.
  // In tutti gli altri casi è volata di gruppo (anche per chi viene ripreso o rientra).
  function tipoArrivo(posizione, distacco) {
    if (distacco > 0 && posizione <= 3) return "fuga";
    if (distacco < 0 && posizione === 6) return "staccato";
    return "gruppo";
  }

  // Posizioni dei sei corridori: "meta" quando comincia il ralenti, "fine" sul fotofinish.
  // Chi si gioca la volata arriva al ralenti allineato: l'ordine si vede solo alla fine.
  function pianoArrivo(posizione, tipo = "gruppo", casuale = Math.random, basso = 320) {
    const ordine = ordineDopo(posizione, casuale);
    const corsie = [...CORSIE].sort(() => casuale() - 0.5);
    const volata = ordine.filter((id, i) => (tipo === "fuga" ? i < posizione : tipo !== "staccato" || id !== "tu"));
    const meta = {};
    const fine = {};
    ordine.forEach((id, i) => {
      const x = corsie[i];
      if (volata.includes(id)) {
        meta[id] = { x, y: LINEA + 70 };
        fine[id] = { x, y: LINEA - 14 + i * 9 };
      } else if (tipo === "staccato") {
        meta[id] = { x: 100, y: basso - 12 };
        fine[id] = { x: 100, y: basso - 24 };
      } else {
        meta[id] = { x, y: 215 + (i - posizione) * 11 };
        fine[id] = { x, y: 195 + (i - posizione) * 11 };
      }
    });
    return { ordine, volata, meta, fine };
  }

  // ---- Disegno ----
  const NS = "http://www.w3.org/2000/svg";

  function crea(nome, attributi = {}) {
    const elemento = document.createElementNS(NS, nome);
    for (const [k, v] of Object.entries(attributi)) elemento.setAttribute(k, v);
    return elemento;
  }

  // Ciclista visto dall'alto, rivolto verso l'alto (circa 14 x 36).
  function disegnaCiclista(maglia, casco) {
    const g = crea("g");
    const bordo = maglia === MAGLIE.nera ? "#FFF4E0" : SCURO;
    const ruota = (y) => crea("rect", { x: -1.4, y, width: 2.8, height: 13, rx: 1.4, fill: SCURO });
    const tratto = (colore, spessore) =>
      crea("path", { fill: "none", stroke: colore, "stroke-width": spessore, "stroke-linecap": "round", "stroke-linejoin": "round" });
    const cosce = tratto(SCURO, 3.6);
    const gambe = tratto(PELLE, 2.4);
    const braccia = crea("g");
    const maniche = tratto(maglia, 3.2);
    maniche.setAttribute("d", "M-5 -3.5L-6.8 -6.5M5 -3.5L6.8 -6.5");
    const avambracci = tratto(PELLE, 2.1);
    avambracci.setAttribute("d", "M-6.8 -6.5L-5.6 -11M6.8 -6.5L5.6 -11");
    braccia.append(maniche, avambracci);
    const manubrio = tratto(SCURO, 1.6);
    manubrio.setAttribute("d", "M-6.2 -9.5Q-6.4 -13 -3 -12H3Q6.4 -13 6.2 -9.5");

    g.append(
      crea("ellipse", { cx: 3.5, cy: 4, rx: 7, ry: 16, fill: "#000", opacity: 0.22 }),
      ruota(-19),
      ruota(6),
      crea("path", { d: "M0 -12V12", stroke: maglia, "stroke-width": 1.4 }),
      manubrio,
      cosce,
      gambe,
      // Sella e calzoncini.
      crea("ellipse", { cx: 0, cy: 6, rx: 3.8, ry: 3.4, fill: SCURO }),
      // Schiena: spalle larghe, vita stretta.
      crea("path", {
        d: "M-3.2 6C-3.6 2-6.6 -0.5-6.2 -3.5Q-5.4 -6.6 0 -6.6Q5.4 -6.6 6.2 -3.5C6.6 -0.5 3.6 2 3.2 6Q0 7.6-3.2 6Z",
        fill: maglia,
        stroke: bordo,
        "stroke-width": 0.8,
      }),
      // Numero sulla schiena.
      crea("rect", { x: -2.1, y: 0.8, width: 4.2, height: 3.2, rx: 0.6, fill: maglia === MAGLIE.bianca ? SCURO : "#FFF4E0" }),
      braccia,
      crea("ellipse", { cx: 0, cy: -8, rx: 3.3, ry: 4.1, fill: casco, stroke: bordo, "stroke-width": 0.8 }),
      crea("path", { d: "M-1.2 -10.4V-6M1.2 -10.4V-6", stroke: casco === SCURO ? "#FFF4E0" : SCURO, "stroke-width": 0.6, opacity: 0.7 })
    );

    // Le gambe girano: fase in radianti, la sinistra e la destra sono opposte.
    function pedala(fase) {
      let c = "";
      let p = "";
      for (const [lato, f] of [[-1, fase], [1, fase + Math.PI]]) {
        const ginocchio = `${lato * 5.6} ${(-0.5 - 3.2 * Math.sin(f)).toFixed(1)}`;
        c += `M${lato * 2.4} 5.5L${ginocchio}`;
        p += `M${ginocchio}L${lato * 3.6} ${(3 - 5.5 * Math.sin(f)).toFixed(1)}`;
      }
      cosce.setAttribute("d", c);
      gambe.setAttribute("d", p);
    }
    pedala(0);
    return { g, braccia, pedala };
  }

  function creaStrada(svg, { casuale = Math.random, ridotto = false } = {}) {
    // Il prato e la strada si allungano oltre il riquadro, per riempire schermi di ogni forma.
    const prato = crea("rect", { x: -900, y: -900, width: 2000, height: 2200, fill: "#24361F" });
    const asfalto = crea("rect", { x: 40, y: -900, width: 120, height: 2200, fill: "#564A5E" });
    const bordi = crea("path", { d: "M42 -900V1300M158 -900V1300", stroke: "#D9913D", "stroke-width": 3 });
    const mezzeria = crea("path", { d: "M100 -900V1300", stroke: "#FFF4E0", "stroke-opacity": 0.45, "stroke-width": 2, "stroke-dasharray": "14 18" });
    const alberi = crea("g");
    for (let y = -640; y < 960; y += 80) {
      alberi.append(
        crea("circle", { cx: 18, cy: y, r: 10, fill: "#35502B" }),
        crea("circle", { cx: 186, cy: y + 40, r: 13, fill: "#35502B" }),
        crea("circle", { cx: -34, cy: y + 52, r: 15, fill: "#2E4626" }),
        crea("circle", { cx: 236, cy: y + 12, r: 11, fill: "#2E4626" })
      );
    }

    const traguardo = crea("g");
    traguardo.append(
      crea("rect", { x: 42, y: -4, width: 116, height: 8, fill: "#FFF4E0" }),
      crea("path", { d: "M42 0H158", stroke: "#2B1230", "stroke-width": 8, "stroke-dasharray": "8 8" })
    );

    const ids = ["tu", ...RIVALI, ...Array.from({ length: ALTRI }, (_, i) => `a${i}`)];
    const figure = {};
    const corridori = crea("g");
    // Il giocatore è disegnato per ultimo, sopra gli altri.
    for (const id of [...ids.slice(1), "tu"]) {
      const n = Number(id.slice(1));
      const maglia = MAGLIE[id] || ANONIME[n % ANONIME.length];
      const casco = MAGLIE[id] ? maglia : ["#EDE6F0", SCURO, maglia][n % 3];
      figure[id] = disegnaCiclista(maglia, casco);
      corridori.append(figure[id].g);
    }
    const esultanza = crea("path", { d: "M-5 -4L-12 -15M5 -4L12 -15", stroke: PELLE, "stroke-width": 2.6, "stroke-linecap": "round" });
    const freccia = crea("path", { d: "M0 -23L-6.5 -33H6.5Z", fill: "#FF2E7E", stroke: "#FFF4E0", "stroke-width": 1.6, "stroke-linejoin": "round" });

    // La lavagna del distacco, come quella delle moto in corsa.
    const lavagna = crea("g");
    const scritta = crea("text", { x: 0, y: 5, "text-anchor": "middle", fill: "#FFF4E0", "font-size": 14, "font-weight": 700, "font-family": "Barlow, system-ui, sans-serif" });
    lavagna.append(crea("rect", { x: -23, y: -11, width: 46, height: 22, rx: 3, fill: "#15101A", stroke: "#FFF4E0", "stroke-width": 1 }), scritta);

    svg.replaceChildren(prato, asfalto, bordi, mezzeria, alberi, traguardo, corridori, esultanza, freccia, lavagna);

    let posti = {}; // posizione attuale di ciascuno
    let mete = {}; // dove deve andare
    let strada = 0; // metri percorsi, per far scorrere il fondo
    let tempo = 0;
    let velocita = VELOCITA.piano;
    let obiettivo = VELOCITA.piano;
    let scossa = 0;
    let lavagnaY = null;
    let arrivo = null; // volata finale in corso
    let corrente = { distacco: 0, allungo: 0, compagnia: 0, altri: ids.slice(1) };
    let bordi_ = { alto: 0, basso: 320 };
    let misura = "";
    let quadro = null;
    let precedente = null;

    function disegna() {
      stringi();
      mezzeria.setAttribute("stroke-dashoffset", -(strada % 32));
      alberi.setAttribute("transform", `translate(0 ${strada % 80})`);
      ids.forEach((id, i) => {
        const p = posti[id];
        // Un leggero ondeggiare, diverso per ciascuno.
        const onda = ridotto || arrivo ? 0 : Math.sin(tempo / 420 + i * 1.7) * 1.4;
        const colpo = id === "tu" && scossa > 0 ? Math.sin(tempo / 35) * 5 * (scossa / 900) : 0;
        figure[id].g.setAttribute("transform", `translate(${p.x + onda + colpo} ${p.y})`);
        figure[id].pedala(strada / 8 + i * 1.3);
      });
      const tu = posti.tu;
      const vince = Boolean(arrivo && arrivo.vittoria && arrivo.tau >= 0.97);
      freccia.setAttribute("transform", `translate(${tu.x} ${tu.y})`);
      esultanza.setAttribute("transform", `translate(${tu.x} ${tu.y})`);
      esultanza.style.display = vince ? "" : "none";
      figure.tu.braccia.style.display = vince ? "none" : "";
      lavagna.style.display = lavagnaY === null || arrivo ? "none" : "";
      if (lavagnaY !== null) lavagna.setAttribute("transform", `translate(17 ${lavagnaY})`);
      traguardo.style.display = arrivo ? "" : "none";
      if (arrivo) traguardo.setAttribute("transform", `translate(0 ${-60 + (LINEA + 60) * arrivo.tau})`);
    }

    function posizionaArrivo() {
      const { tau, da, meta, fine, volata } = arrivo;
      ids.forEach((id, i) => {
        if (tau < META_ARRIVO) {
          const t = tau / META_ARRIVO;
          posti[id] = tra(da[id], meta[id], morbido(t));
          // Spalla a spalla: ci si supera di poco, senza che si capisca chi vince.
          if (volata.includes(id)) posti[id].y += Math.sin(t * 11 + i * 2.3) * 7 * Math.sin(Math.PI * t);
          return;
        }
        const t = limita((tau - META_ARRIVO) / (1 - META_ARRIVO));
        posti[id] = tra(meta[id], fine[id], t);
        // Si avanza tutti insieme, i distacchi compaiono negli ultimissimi metri.
        if (volata.includes(id)) posti[id].y = meta[id].y + (LINEA - meta[id].y) * t + (fine[id].y - LINEA) * t ** 3;
      });
    }

    // Durante il ralenti il disegno si stringe sul traguardo.
    function stringi() {
      // Chi è staccato resta in fondo: lì non si stringe, o uscirebbe dal quadro.
      const q = arrivo && arrivo.tipo !== "staccato" ? morbido(limita((arrivo.tau - META_ARRIVO + 0.05) / 0.2)) : 0;
      const z = 1 + ZOOM_ARRIVO * q;
      const cy = LINEA + 10;
      svg.setAttribute("viewBox", `${100 - 100 / z} ${cy - cy / z} ${200 / z} ${320 / z}`);
    }

    function avanza(ms) {
      tempo += ms;
      scossa = Math.max(0, scossa - ms);
      velocita += (obiettivo - velocita) * Math.min(1, ms / 350);
      if (arrivo) {
        if (arrivo.tau >= 1) return;
        const ralenti = arrivo.tau >= META_ARRIVO;
        const passo = ralenti ? (1 - META_ARRIVO) / DURATA_RALENTI : META_ARRIVO / DURATA_ARRIVO;
        arrivo.tau = Math.min(1, arrivo.tau + ms * passo);
        strada += ((ralenti ? 25 : 130) * ms) / 1000; // anche la pedalata rallenta
        posizionaArrivo();
        if (arrivo.tau >= 1) arrivo.risolvi();
        return;
      }
      if (ridotto) return;
      strada += (velocita * ms) / 1000;
      const quota = Math.min(1, ms / 450);
      for (const id of ids) posti[id] = tra(posti[id], mete[id], quota);
    }

    // Bordi visibili nelle coordinate del disegno: cambiano con la forma del riquadro.
    function misuraQuadro() {
      const { clientWidth: l, clientHeight: a } = svg;
      if (!l || !a || `${l}x${a}` === misura) return false;
      misura = `${l}x${a}`;
      const mezza = a / Math.min(l / 200, a / 320) / 2;
      bordi_ = { alto: 160 - mezza, basso: 160 + mezza };
      return true;
    }

    function ciclo(ora) {
      if (misuraQuadro() && !arrivo) {
        disponi();
        if (ridotto) subito();
      }
      const ms = precedente === null ? 0 : Math.min(50, ora - precedente);
      precedente = ora;
      avanza(ms);
      disegna();
      quadro = requestAnimationFrame(ciclo);
    }

    function disponi() {
      const { distacco, allungo, compagnia, altri } = corrente;
      const { tu, fronte } = inquadratura(distacco, bordi_, allungo);
      // A ruota stanno solo quelli che ci stanno prima della testa del gruppo.
      const posto = 3 * Math.max(0, Math.floor((fronte - tu - 24) / 32));
      // In fuga al massimo sei, così si vede il gruppo che rientra.
      const ruota = distacco === 0 ? 0 : distacco > 0 ? Math.min(compagnia, posto, 6) : compagnia;
      const inCoda = altri.slice(ruota);
      mete = {};
      // Con distacco zero il giocatore occupa un posto in mezzo al gruppo.
      mete.tu = { x: distacco === 0 ? inGruppo(12, fronte).x : 100, y: tu };
      altri.slice(0, ruota).forEach((id, i) => (mete[id] = aRuota(i, mete.tu)));
      inCoda.forEach((id, i) => (mete[id] = inGruppo(distacco === 0 && i >= 12 ? i + 1 : i, fronte)));
      // La lavagna sta a metà strada, o in fondo se il gruppo è fuori quadro.
      lavagnaY = distacco === 0 ? null : distacco > 0 ? Math.min((tu + fronte) / 2, bordi_.basso - 22) : tu;
    }

    function subito() {
      for (const id of ids) posti[id] = { ...mete[id] };
    }

    return {
      reset() {
        arrivo = null;
        scossa = 0;
        lavagnaY = null;
        velocita = obiettivo = VELOCITA.piano;
        precedente = null;
        corrente = { distacco: 0, allungo: 0, compagnia: 0, altri: ids.slice(1).sort(() => casuale() - 0.5) };
        misura = "";
        misuraQuadro();
        disponi();
        subito();
        cancelAnimationFrame(quadro);
        disegna();
        quadro = requestAnimationFrame(ciclo);
      },
      andatura(nome) {
        obiettivo = VELOCITA[nome];
      },
      aggiorna({ distacco, compagnia, foratura, testo }) {
        const allungo = allungoDopo(corrente.distacco, distacco, corrente.allungo);
        corrente = { distacco, allungo, compagnia, altri: ids.slice(1).sort(() => casuale() - 0.5) };
        misuraQuadro();
        disponi();
        if (foratura && !ridotto) scossa = 900;
        scritta.textContent = testo;
        if (ridotto) {
          subito();
          disegna();
        }
      },
      // La promessa si risolve sul fotofinish.
      volata(posizione) {
        const tipo = tipoArrivo(posizione, corrente.distacco);
        const piano = pianoArrivo(posizione, tipo, casuale, bordi_.basso);
        const da = Object.fromEntries(ids.map((id) => [id, { ...posti[id] }]));
        const meta = { ...piano.meta };
        const fine = { ...piano.fine };
        // Se si arriva in fuga con il gruppo lontano, il gruppo resta fuori quadro.
        const lontano = tipo === "fuga" && corrente.distacco >= corrente.allungo;
        const [prima, ultima] = { fuga: [262, 265], gruppo: [182, 128], staccato: [170, 112] }[tipo];
        ids.filter((id) => id.startsWith("a")).forEach((id, i) => {
          if (lontano) {
            meta[id] = fine[id] = inGruppo(i, bordi_.basso + 40);
            return;
          }
          meta[id] = inGruppo(i, prima);
          fine[id] = inGruppo(i, ultima);
        });
        return new Promise((risolvi) => {
          arrivo = { tau: 0, tipo, da, meta, fine, volata: piano.volata, ordine: piano.ordine, vittoria: posizione === 1, risolvi };
          if (ridotto) this.salta();
        });
      },
      // Porta subito a termine l'animazione in corso.
      salta() {
        scossa = 0;
        if (arrivo) {
          if (arrivo.tau < 1) {
            arrivo.tau = 1;
            posizionaArrivo();
            arrivo.risolvi();
          }
        } else {
          subito();
        }
        disegna();
      },
      ferma() {
        cancelAnimationFrame(quadro);
      },
      // Ordine di arrivo dei sei, dal primo all'ultimo (solo durante e dopo la volata).
      get ordine() {
        return arrivo ? [...arrivo.ordine] : [];
      },
      // Posizione attuale del giocatore e del primo del gruppo (per le prove).
      get stato() {
        const coda = ids.slice(1).map((id) => posti[id].y);
        return { tu: posti.tu.y, altri: coda };
      },
    };
  }

  const api = { allungoDopo, inquadratura, tipoArrivo, pianoArrivo, creaStrada };
  if (typeof module !== "undefined") module.exports = api;
  else root.Strada = api;
})(this);
