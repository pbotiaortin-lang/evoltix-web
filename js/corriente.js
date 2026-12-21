/* «Corriente» (fondo marino animado del héroe y de la franja del formulario).
   Haz de líneas finas con pulsos de luz. Pausa fuera de pantalla y con la pestaña oculta,
   menos líneas en móvil, imagen fija con prefers-reduced-motion y un velo difuminado solo detrás del texto (AA).
   Uso: <section class="band … corriente"> con <canvas class="fondo-c"> como primer hijo. Sin librerías. */
(function () {
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const PAL = {
    marino:  { bg: [15, 47, 106], hondo: [9, 30, 74],  linea: [7, 175, 152], luz: [150, 246, 230], azul: [52, 104, 196] },
    grafito: { bg: [14, 17, 22],  hondo: [7, 9, 12],   linea: [24, 196, 178], luz: [110, 232, 218], azul: [22, 92, 112] }
  };
  window.EVXFondos = window.EVXFondos || {};
  window.EVXrgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  window.EVXFondo = function (canvas, tipo, base) {
    const F = EVXFondos[tipo], pal = PAL[base] || PAL.marino;
    if (!F || !canvas.getContext) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    let st = null, t = F.t0 || 8, last = 0, raf = 0, visible = false, w = 0, h = 0;
    function size() {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height || (Math.abs(r.width - w) < 1 && Math.abs(r.height - h) < 60 && st)) return;
      w = r.width; h = r.height;
      const movil = w < 700, dpr = Math.min(window.devicePixelRatio || 1, F.dpr || 1.5), esc = F.escala || 1;
      canvas.width = Math.max(1, Math.round(w * dpr / esc)); canvas.height = Math.max(1, Math.round(h * dpr / esc));
      ctx.setTransform(dpr / esc, 0, 0, dpr / esc, 0, 0);
      st = F.init(w, h, pal, movil);
      // Zonas de texto: detrás llevan un velo oscuro difuminado para mantener el contraste AA
      const sec = canvas.parentElement;
      st.calma = [...sec.querySelectorAll("h1,h2,.lead,.heroe-cta,[data-calma]")].map(e => { const b = e.getBoundingClientRect(); return [b.left - r.left - 8, b.top - r.top - 8, b.right - r.left + 8, b.bottom - r.top + 8]; });
      st.enCalma = (x, y) => st.calma.some(q => x > q[0] && x < q[2] && y > q[1] && y < q[3]);
      F.frame(ctx, st, t);
    }
    function loop(now) {
      raf = 0;
      t += Math.min(0.05, last ? (now - last) / 1000 : 0); last = now;
      F.frame(ctx, st, t);
      go();
    }
    function go() { if (!raf && st && visible && !document.hidden && !RM.matches) raf = requestAnimationFrame(loop); }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; }
    new ResizeObserver(size).observe(canvas);
    new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; visible ? go() : stop(); }).observe(canvas);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : go()));
    if (RM.addEventListener) RM.addEventListener("change", () => (RM.matches ? stop() : go()));
    size();
    return { parar: stop, seguir: go };
  };
})();
EVXFondos.corriente = {
  dpr: 1.5, t0: 9,
  init(w, h, p, m) {
    const n = m ? 14 : 28, paso = m ? 14 : 18, np = Math.ceil((w + 80) / paso) + 1, lineas = [];
    for (let i = 0; i < n; i++) {
      const pulsos = [];
      const k = i % 3 === 0 ? 2 : 1;
      for (let j = 0; j < k; j++) pulsos.push({ x: Math.random(), v: 0.035 + Math.random() * 0.05, l: 90 + Math.random() * 120 });
      lineas.push({ o: i / (n - 1) - 0.5, ph: Math.random() * 6.283, pts: new Float32Array(np), pulsos });
    }
    return { w, h, p, m, lineas, paso, np,
      fondo: EVXrgba(p.bg, 1), luz: p.luz, linea: p.linea };
  },
  frame(c, s, t) {
    const { w, h, lineas, paso, np, m } = s;
    c.fillStyle = s.fondo; c.fillRect(0, 0, w, h);
    // El haz cruza en diagonal suave, de abajo a la izquierda hacia arriba a la derecha, como un cable
    const ancho = (m ? 150 : 300);
    for (const L of lineas) {
      const pts = L.pts;
      for (let i = 0; i < np; i++) {
        const x = -40 + i * paso, u = x / w;
        const centro = h * (m ? 0.86 : 0.98) - u * h * (m ? 0.62 : 0.95) + Math.sin(u * 3.4 + t * 0.16) * h * 0.07;
        const abre = ancho * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(u * 4.2 - t * 0.11 + 1.3)));
        pts[i] = centro + L.o * abre + Math.sin(u * 7 + t * 0.42 + L.ph) * 7;
      }
      c.beginPath(); c.moveTo(-40, pts[0]);
      for (let i = 1; i < np; i++) c.lineTo(-40 + i * paso, pts[i]);
      c.strokeStyle = EVXrgba(s.linea, 0.13 + 0.20 * (1 - Math.abs(L.o) * 2)); c.lineWidth = 1; c.stroke();
    }
    // Pulsos: un tramo corto más brillante con estela que se apaga
    c.lineCap = "round";
    for (const L of lineas) for (const P of L.pulsos) {
      const x0 = (((P.x + t * P.v) % 1.3) - 0.15) * (w + 80) - 40;
      const seg = 5;
      for (let k = 0; k < seg; k++) {
        const xa = x0 - P.l * (k + 1) / seg, xb = x0 - P.l * k / seg;
        let a = 1 - k / seg, ym = 0;
        c.beginPath();
        let first = true;
        for (let x = xa; x <= xb + 0.1; x += paso / 2) {
          const f = (x + 40) / paso, i = Math.max(0, Math.min(np - 2, Math.floor(f))), r = f - i;
          const y = L.pts[i] * (1 - r) + L.pts[i + 1] * r;
          first ? c.moveTo(x, y) : c.lineTo(x, y); first = false; ym = y;
        }
        c.strokeStyle = EVXrgba(s.luz, 0.12 * a); c.lineWidth = 7; c.stroke();
        c.strokeStyle = EVXrgba(s.luz, 0.7 * a); c.lineWidth = 1.6; c.stroke();
      }
    }
    // Velo suave solo detrás del texto (se calcula una vez por tamaño): las líneas siguen visibles en el resto
    if (s.calma && !s.velo) {
      const v = document.createElement("canvas"), k = 0.5;
      v.width = Math.max(1, Math.round(w * k)); v.height = Math.max(1, Math.round(h * k));
      const x = v.getContext("2d"); x.scale(k, k); x.filter = "blur(" + (m ? 22 : 34) + "px)";
      x.fillStyle = EVXrgba(s.p.hondo, s.veloA || 0.62);
      s.calma.forEach(q => x.fillRect(q[0] - 12, q[1] - 10, q[2] - q[0] + 24, q[3] - q[1] + 20));
      s.velo = v;
    }
    if (s.velo) c.drawImage(s.velo, 0, 0, w, h);
  }
};
document.querySelectorAll(".corriente > .fondo-c").forEach(c => {
  const arranca = () => EVXFondo(c, "corriente", "marino");
  // Se mide el texto con la fuente ya cargada para que el velo quede justo detrás
  (document.fonts && document.fonts.status !== "loaded") ? document.fonts.ready.then(arranca) : arranca();
});
