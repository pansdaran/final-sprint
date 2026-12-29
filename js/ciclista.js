// Il ciclista visto dall'alto, usato sia sulla strada sia in pista.
(function (root) {
  const MAGLIE = { tu: "#FF2E7E", bianca: "#FFFFFF", nera: "#15101A", blu: "#2D6CDF", gialla: "#FFD500", verde: "#1F9E5A" };
  const PELLE = "#D9A47C";
  const SCURO = "#160C1B";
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

  const api = { MAGLIE, PELLE, SCURO, crea, disegnaCiclista };
  if (typeof module !== "undefined") module.exports = api;
  else root.Ciclista = api;
})(this);
