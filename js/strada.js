// La Fuga: la strada vista dall'alto, il gruppo, i compagni di fuga e l'arrivo.
// Coordinate di un riquadro 200 x 320; si corre verso l'alto.
(function (root) {
  const Pista = typeof module !== "undefined" ? require("./pista.js") : root.Pista;
  const { RIVALI, ordineDopo } = Pista;

  const MAGLIE = { tu: "#FF2E7E", bianca: "#FFFFFF", nera: "#15101A", blu: "#2D6CDF", gialla: "#FFD500", verde: "#1F9E5A" };
  const ANONIME = ["#B9A7C0", "#8D7A92", "#D8CFDC", "#6E5A78"];
  const ALTRI = 25; // corridori senza nome, oltre ai cinque rivali
  const VELOCITA = { piano: 40, normale: 90 };
  const DURATA_ARRIVO = 6000;
  const META_ARRIVO = 0.6; // qui chi deve essere ripreso viene ripreso
  const LINEA = 80; // altezza del traguardo al momento della foto
  const CORSIE = [56, 73, 91, 109, 127, 144];
  const COLONNE = 5;
  const PASSO_FILA = 19;

  const morbido = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const limita = (t) => Math.min(1, Math.max(0, t));
  const tra = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

  // Posto i-esimo nel gruppo, la testa è a y = fronte.
  function inGruppo(i, fronte) {
    const fila = Math.floor(i / COLONNE);
    const colonna = i % COLONNE;
    return { x: 58 + colonna * 21 + (fila % 2) * 7 - 3, y: fronte + fila * PASSO_FILA + ((i * 7) % 5) };
  }

  // Posto i-esimo a ruota del giocatore.
  function aRuota(i, tu) {
    const fila = Math.floor(i / 3);
    const lato = [-1, 1, 0][i % 3];
    return { x: tu.x + lato * 23 + (fila % 2) * 5, y: tu.y + 14 + fila * 20 + (lato === 0 ? 10 : 0) };
  }

  // Dove stanno il giocatore e la testa del gruppo, dati i secondi di vantaggio.
  function inquadratura(distacco) {
    const altezzaGruppo = Math.ceil((ALTRI + RIVALI.length) / COLONNE) * PASSO_FILA;
    if (distacco > 0) {
      const separazione = 46 + 150 * Math.sqrt(Math.min(distacco, 630) / 630);
      const tu = Math.max(46, (320 - separazione - altezzaGruppo) / 2);
      return { tu, fronte: tu + separazione };
    }
    if (distacco < 0) {
      const separazione = 34 + 40 * Math.min(1, -distacco / 70);
      return { fronte: 44, tu: 44 + altezzaGruppo + separazione };
    }
    const fronte = (320 - altezzaGruppo) / 2;
    return { fronte, tu: fronte + 2 * PASSO_FILA + 4 };
  }

  // Posizioni dei sei corridori in volata: metà e fine dell'ultimo chilometro.
  function pianoArrivo(posizione, casuale = Math.random) {
    const ordine = ordineDopo(posizione, casuale);
    const corsie = [...CORSIE].sort(() => casuale() - 0.5);
    const meta = {};
    const fine = {};
    ordine.forEach((id, i) => {
      const x = corsie[i];
      // In fuga restano i primi "posizione" corridori; dalla quarta in giù è volata di gruppo.
      const inFuga = posizione <= 3 && i < posizione;
      let y;
      if (inFuga) y = LINEA - 14 + i * 11;
      else if (posizione <= 3) y = 195 + (i - posizione) * 11;
      else if (posizione < 6) y = LINEA - 14 + i * 11;
      else y = id === "tu" ? 205 : LINEA - 14 + i * 11;
      fine[id] = { x, y };
      let prima = y + 40;
      if (id === "tu" && posizione >= 4) prima = 70; // ancora davanti a tutti
      else if (posizione >= 4) prima = 150 + i * 9;
      meta[id] = { x, y: prima };
    });
    return { ordine, meta, fine };
  }

  // ---- Disegno ----
  const NS = "http://www.w3.org/2000/svg";

  function crea(nome, attributi = {}) {
    const elemento = document.createElementNS(NS, nome);
    for (const [k, v] of Object.entries(attributi)) elemento.setAttribute(k, v);
    return elemento;
  }

  // Ciclista visto dall'alto, rivolto verso destra (poi ruotato in su).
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
      figure[id] = disegnaCiclista(MAGLIE[id] || ANONIME[Number(id.slice(1)) % ANONIME.length]);
      corridori.append(figure[id]);
    }
    const braccia = crea("path", { d: "M-9 -6L-3 -2M9 -6L3 -2", stroke: "#FF2E7E", "stroke-width": 3, "stroke-linecap": "round" });
    const freccia = crea("path", { d: "M0 -15L-6.5 -25H6.5Z", fill: "#FF2E7E", stroke: "#FFF4E0", "stroke-width": 1.6, "stroke-linejoin": "round" });

    // La lavagna del distacco, come quella delle moto in corsa.
    const lavagna = crea("g");
    const scritta = crea("text", { x: 0, y: 5, "text-anchor": "middle", fill: "#FFF4E0", "font-size": 14, "font-weight": 700, "font-family": "Barlow, system-ui, sans-serif" });
    lavagna.append(crea("rect", { x: -23, y: -11, width: 46, height: 22, rx: 3, fill: "#15101A", stroke: "#FFF4E0", "stroke-width": 1 }), scritta);

    svg.replaceChildren(prato, asfalto, bordi, mezzeria, alberi, traguardo, corridori, braccia, freccia, lavagna);

    let posti = {}; // posizione attuale di ciascuno
    let mete = {}; // dove deve andare
    let strada = 0; // metri percorsi, per far scorrere il fondo
    let tempo = 0;
    let velocita = VELOCITA.piano;
    let obiettivo = VELOCITA.piano;
    let scossa = 0;
    let lavagnaY = null;
    let arrivo = null; // volata finale in corso
    let quadro = null;
    let precedente = null;

    function disegna() {
      mezzeria.setAttribute("stroke-dashoffset", -(strada % 32));
      alberi.setAttribute("transform", `translate(0 ${strada % 80})`);
      for (const id of ids) {
        const p = posti[id];
        const i = ids.indexOf(id);
        // Un leggero ondeggiare, diverso per ciascuno.
        const onda = ridotto || arrivo ? 0 : Math.sin(tempo / 420 + i * 1.7) * 1.4;
        const colpo = id === "tu" && scossa > 0 ? Math.sin(tempo / 35) * 5 * (scossa / 900) : 0;
        figure[id].setAttribute("transform", `translate(${p.x + onda + colpo} ${p.y}) rotate(-90) scale(1.15)`);
      }
      const tu = posti.tu;
      freccia.setAttribute("transform", `translate(${tu.x} ${tu.y})`);
      braccia.setAttribute("transform", `translate(${tu.x} ${tu.y})`);
      braccia.style.display = arrivo && arrivo.vittoria && arrivo.tau >= 0.9 ? "" : "none";
      lavagna.style.display = lavagnaY === null || arrivo ? "none" : "";
      if (lavagnaY !== null) lavagna.setAttribute("transform", `translate(17 ${lavagnaY})`);
      traguardo.style.display = arrivo ? "" : "none";
      if (arrivo) traguardo.setAttribute("transform", `translate(0 ${-60 + (LINEA + 60) * arrivo.tau})`);
    }

    function posizionaArrivo() {
      const { tau, da, meta, fine } = arrivo;
      for (const id of ids) {
        posti[id] =
          tau < META_ARRIVO
            ? tra(da[id], meta[id], morbido(tau / META_ARRIVO))
            : tra(meta[id], fine[id], morbido((tau - META_ARRIVO) / (1 - META_ARRIVO)));
      }
    }

    function avanza(ms) {
      tempo += ms;
      scossa = Math.max(0, scossa - ms);
      velocita += (obiettivo - velocita) * Math.min(1, ms / 350);
      if (arrivo) {
        if (arrivo.tau >= 1) return;
        arrivo.tau = Math.min(1, arrivo.tau + ms / DURATA_ARRIVO);
        strada += (130 * ms) / 1000;
        posizionaArrivo();
        if (arrivo.tau >= 1) arrivo.risolvi();
        return;
      }
      if (ridotto) return;
      strada += (velocita * ms) / 1000;
      const quota = Math.min(1, ms / 450);
      for (const id of ids) posti[id] = tra(posti[id], mete[id], quota);
    }

    function ciclo(ora) {
      const ms = precedente === null ? 0 : Math.min(50, ora - precedente);
      precedente = ora;
      avanza(ms);
      disegna();
      quadro = requestAnimationFrame(ciclo);
    }

    // distacco: secondi di vantaggio; compagnia: quanti ti stanno a ruota.
    function disponi(distacco, compagnia) {
      const { tu, fronte } = inquadratura(distacco);
      const altri = ids.slice(1).sort(() => casuale() - 0.5);
      const ruota = distacco === 0 ? 0 : compagnia;
      const inCoda = altri.slice(ruota);
      mete = {};
      // Con distacco zero il giocatore occupa un posto in mezzo al gruppo.
      mete.tu = { x: distacco === 0 ? inGruppo(12, fronte).x : 100, y: tu };
      altri.slice(0, ruota).forEach((id, i) => (mete[id] = aRuota(i, mete.tu)));
      inCoda.forEach((id, i) => (mete[id] = inGruppo(distacco === 0 && i >= 12 ? i + 1 : i, fronte)));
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
        disponi(0, 0);
        subito();
        cancelAnimationFrame(quadro);
        disegna();
        quadro = requestAnimationFrame(ciclo);
      },
      andatura(nome) {
        obiettivo = VELOCITA[nome];
      },
      aggiorna({ distacco, compagnia, foratura, testo }) {
        disponi(distacco, compagnia);
        if (foratura && !ridotto) scossa = 900;
        const { tu, fronte } = inquadratura(distacco);
        lavagnaY = distacco === 0 ? null : distacco > 0 ? (tu + fronte) / 2 : tu;
        scritta.textContent = testo;
        if (ridotto) {
          subito();
          disegna();
        }
      },
      // La promessa si risolve sul fotofinish.
      volata(posizione) {
        const piano = pianoArrivo(posizione, casuale);
        const da = Object.fromEntries(ids.map((id) => [id, { ...posti[id] }]));
        const meta = { ...piano.meta };
        const fine = { ...piano.fine };
        ids.filter((id) => id.startsWith("a")).forEach((id, i) => {
          const dietro = posizione <= 3 ? 265 : posizione < 6 ? 155 : 228;
          meta[id] = inGruppo(i, posizione <= 3 ? 262 : 185);
          fine[id] = inGruppo(i, dietro);
        });
        return new Promise((risolvi) => {
          arrivo = { tau: 0, da, meta, fine, ordine: piano.ordine, vittoria: posizione === 1, risolvi };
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

  const api = { inquadratura, pianoArrivo, creaStrada };
  if (typeof module !== "undefined") module.exports = api;
  else root.Strada = api;
})(this);
