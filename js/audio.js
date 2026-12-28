// Suoni generati dal browser: nessun file audio da scaricare.
(function (root) {
  const Contesto = root.AudioContext || root.webkitAudioContext;
  let ctx = null;
  let uscita = null;
  let folla = null;
  let attivo = true;
  try {
    attivo = root.localStorage.getItem("finalsprint.audio") !== "no";
  } catch {
    // Memoria del browser non disponibile: l'audio resta acceso.
  }

  // I browser permettono il suono solo dopo un tocco: va chiamata da un gestore di evento.
  function sblocca() {
    if (!Contesto) return;
    if (!ctx) {
      ctx = new Contesto();
      uscita = ctx.createGain();
      uscita.gain.value = attivo ? 1 : 0;
      uscita.connect(ctx.destination);
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  }

  function nota(frequenza, { quando = 0, durata = 0.15, volume = 0.18, forma = "sine" } = {}) {
    const inizio = ctx.currentTime + quando;
    const oscillatore = ctx.createOscillator();
    const inviluppo = ctx.createGain();
    oscillatore.type = forma;
    oscillatore.frequency.value = frequenza;
    inviluppo.gain.setValueAtTime(0.0001, inizio);
    inviluppo.gain.exponentialRampToValueAtTime(volume, inizio + 0.008);
    inviluppo.gain.exponentialRampToValueAtTime(0.0001, inizio + durata);
    oscillatore.connect(inviluppo).connect(uscita);
    oscillatore.start(inizio);
    oscillatore.stop(inizio + durata + 0.02);
  }

  // Rumore filtrato, per il pubblico e lo scatto della foto.
  function rumore(durata, frequenza, inviluppo) {
    const campioni = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * durata), ctx.sampleRate);
    const dati = campioni.getChannelData(0);
    for (let i = 0; i < dati.length; i++) dati[i] = Math.random() * 2 - 1;
    const sorgente = ctx.createBufferSource();
    const filtro = ctx.createBiquadFilter();
    const volume = ctx.createGain();
    sorgente.buffer = campioni;
    filtro.type = "bandpass";
    filtro.frequency.value = frequenza;
    filtro.Q.value = 0.7;
    inviluppo(volume.gain, ctx.currentTime);
    sorgente.connect(filtro).connect(volume).connect(uscita);
    sorgente.start();
    return sorgente;
  }

  function fermaFolla() {
    if (folla) folla.stop();
    folla = null;
  }

  const SUONI = {
    // Punti presi: più la risposta è rara, più note sale.
    punti(punti) {
      const quante = { 5: 1, 10: 2, 20: 3, 35: 4, 50: 5 }[punti];
      [523, 659, 784, 1047, 1319].slice(0, quante).forEach((f, i) => nota(f, { quando: i * 0.09, durata: 0.22, forma: "triangle" }));
    },
    zero() {
      nota(196, { durata: 0.25, forma: "sawtooth", volume: 0.1 });
      nota(147, { quando: 0.2, durata: 0.4, forma: "sawtooth", volume: 0.1 });
    },
    riprova() {
      nota(330, { durata: 0.1, forma: "square", volume: 0.07 });
      nota(330, { quando: 0.14, durata: 0.1, forma: "square", volume: 0.07 });
    },
    tic() {
      nota(1500, { durata: 0.05, volume: 0.08 });
    },
    campana() {
      for (let colpo = 0; colpo < 5; colpo++) {
        [[1180, 0.16], [2930, 0.07], [4200, 0.035]].forEach(([f, volume]) =>
          nota(f, { quando: colpo * 0.19, durata: 0.7, volume })
        );
      }
    },
    volata() {
      fermaFolla();
      folla = rumore(7, 900, (g, t) => {
        g.setValueAtTime(0.02, t);
        g.linearRampToValueAtTime(0.22, t + 4);
        g.linearRampToValueAtTime(0.0001, t + 7);
      });
    },
    foto() {
      fermaFolla();
      rumore(0.12, 3500, (g, t) => {
        g.setValueAtTime(0.5, t);
        g.exponentialRampToValueAtTime(0.0001, t + 0.12);
      });
    },
  };

  root.Suoni = {
    sblocca,
    fermaFolla,
    suona(nome, valore) {
      if (ctx && attivo) SUONI[nome](valore);
    },
    get attivo() {
      return attivo;
    },
    imposta(valore) {
      attivo = valore;
      if (uscita) uscita.gain.value = valore ? 1 : 0;
      try {
        root.localStorage.setItem("finalsprint.audio", valore ? "si" : "no");
      } catch {
        // Non si può ricordare la scelta: pazienza.
      }
    },
  };
})(this);
