/* Portada «Tarifa»: filas de cargadores con precio (desde js/catalogo-data.js, sin tocarlo), mosaico que alterna
   una foto, esquema que se dibuja con el scroll, visor de obras y accesos que preparan el formulario.
   Todo el movimiento se apaga con prefers-reduced-motion. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const D = window.EVX_CATALOGO, CAT = (D && D.modelos) || [];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /* 1.981,35 € (punto de miles también con 4 cifras; céntimos solo si no son cero; espacio irrompible antes de €) */
  const eur = n => {
    const c = Math.round(n * 100), ent = Math.trunc(c / 100), dec = Math.abs(c % 100);
    return String(ent).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (dec ? "," + String(dec).padStart(2, "0") : "") + " €";
  };
  const conIva = n => Math.round(n * 121) / 100;
  const img = f => (window.EVX_IMG && window.EVX_IMG[f]) || "img/productos/" + f;
  const esAcc = m => (m.tags || []).includes("accesorio");

  /* ---------- Filas de la tarifa: «con base» y «con cable» del mismo modelo van juntos (solo en la presentación) ---------- */
  const box = $("#destacados");
  if (box && CAT.length) {
    const baseName = m => m.modelo.replace(/\s+con\s+(base|cable)$/i, "").trim();
    const salidaDe = s => /cable/i.test(s) ? "cable" : /base|schuko/i.test(s) ? "base" : "";
    const num = s => parseFloat(String(s).replace(",", ".")) || 0;
    const kw = n => String(n).replace(".", ",");
    const filas = box.dataset.ids.split(",").map(id => CAT.find(m => m.id === id)).filter(Boolean).map(m0 => {
      const ms = CAT.filter(m => m.marca === m0.marca && baseName(m) === baseName(m0));
      let min = null;
      ms.forEach(m => m.versiones.forEach(v => { if (v.precio && (!min || v.precio < min.v.precio)) min = { m, v }; }));
      const vs = ms.flatMap(m => m.versiones);
      const kws = vs.flatMap(v => String(v.kw).split(/[^\d,.]+/).map(num)).filter(Boolean);
      const tomas = Math.max(...vs.map(v => parseInt(v.tomas) || 1));
      const sal = [...new Set(vs.map(v => salidaDe(v.salida)).filter(Boolean))].sort().join(" o ");
      return { id: m0.id, marca: m0.marca, nombre: baseName(m0), min, kwMin: Math.min(...kws), kwMax: Math.max(...kws), tomas, sal };
    }).filter(g => g.min);
    box.innerHTML = filas.map(g => `<article class="gc" data-aparece><div class="gc-in">
      <div class="gc-placa"><img src="${esc(img(g.min.v.imagen || g.min.m.imagen))}" alt="" loading="lazy" width="500" height="500"></div>
      <div class="gc-tx">
        <p class="gc-marca">${esc(g.marca)}</p>
        <h3 class="gc-mod">${esc(g.nombre)}</h3>
        <p class="gc-pot">${g.kwMin === g.kwMax ? kw(g.kwMax) : kw(g.kwMin) + " a " + kw(g.kwMax)} kW · ${g.tomas} ${g.tomas > 1 ? "tomas" : "toma"}${g.sal ? " · " + g.sal : ""}</p>
        <p class="gc-precio"><span class="gc-desde">desde</span><b>${eur(conIva(g.min.v.precio))}</b></p>
        <p class="gc-iva">IVA incluido · ${eur(g.min.v.precio)} sin IVA · instalación aparte</p>
        <a class="gc-btn" href="/catalogo#p-${esc(g.id)}">Ver opciones<span class="visually-hidden"> de ${esc(g.marca)} ${esc(g.nombre)}</span><svg width="16" height="16" aria-hidden="true"><use href="#i-arrow"/></svg></a>
      </div></div></article>`).join("");
    const total = new Set(CAT.filter(m => !esAcc(m)).map(m => m.marca + "|" + baseName(m))).size, enl = $("[data-total]");
    if (enl && total) enl.firstChild.textContent = `Ver los ${total} cargadores `;
  }

  /* ---------- Mosaico: una foto pequeña alterna cada 5,6 s (parado si no se ve, si la pestaña está oculta o con movimiento reducido) ---------- */
  const rota = $("[data-rota]");
  if (rota && !RM.matches) {
    const fs = $$(".mos-f", rota); let i = 0, visible = true;
    new IntersectionObserver(es => es.forEach(e => visible = e.isIntersecting)).observe(rota);
    setInterval(() => {
      if (document.hidden || !visible) return;
      fs[i].classList.remove("on"); i = (i + 1) % fs.length; fs[i].classList.add("on");
      const im = $("img", fs[i]); if (im.loading === "lazy") im.loading = "eager";
    }, 5600);
  }

  /* ---------- Esquema: la línea verde avanza con el scroll y cada símbolo se dibuja al llegar ---------- */
  const esq = $$("[data-esquema]");
  if (esq.length) {
    const pinta = () => esq.forEach(f => {
      const l = $(".esq-l", f), lis = $$("li", l), r = f.getBoundingClientRect(), vh = innerHeight;
      const p = RM.matches ? 1 : Math.max(0, Math.min(1, (vh * .85 - r.top) / (r.height + vh * .35)));
      l.style.setProperty("--p", p.toFixed(3));
      lis.forEach((li, k) => li.classList.toggle("on", p * lis.length >= k - .05));
    });
    addEventListener("scroll", pinta, { passive: true }); addEventListener("resize", pinta); pinta();
  }

  /* ---------- Obras: visor al tocar, con flechas y teclado ---------- */
  const v = $("#visor"), items = $$("#trabajos li");
  if (v && items.length && v.showModal) {
    let i = 0;
    const ver = k => {
      i = (k + items.length) % items.length;
      const im = $("img", items[i]);
      $("img", v).src = im.currentSrc || im.src; $("img", v).alt = im.alt;
      $("figcaption", v).innerHTML = $(".etq", items[i]).innerHTML;
    };
    items.forEach((li, k) => $("[data-ampliar]", li).addEventListener("click", () => { ver(k); v.showModal(); }));
    $$("[data-visor]", v).forEach(b => { b.hidden = items.length < 2; b.addEventListener("click", () => ver(i + +b.dataset.visor)); });
    $("[data-cerrar-visor]", v).addEventListener("click", () => v.close());
    v.addEventListener("click", e => { if (e.target === v) v.close(); });
    v.addEventListener("keydown", e => { if (e.key === "ArrowRight") ver(i + 1); if (e.key === "ArrowLeft") ver(i - 1); });
  }

  /* ---------- Accesos que preparan el formulario (Empresa) ---------- */
  $$("[data-para]").forEach(a => a.addEventListener("click", () => {
    const u = $("#ubicacion"); if (u) u.value = a.dataset.para;
    window.EVX_irPaso && window.EVX_irPaso(1);
  }));

  /* ---------- Opción B del héroe (?heroe=video): vídeo real en bucle, sin sonido, con póster ---------- */
  const mos = $(".heroe-b .mosaico");
  if (mos && new URLSearchParams(location.search).get("heroe") === "video") {
    const f = document.createElement("figure"); f.className = "heroe-video";
    f.innerHTML = `<video muted playsinline loop preload="metadata" poster="img/obras/video-circutor-ehome-poster.jpg" aria-label="Vídeo de un cargador Circutor eHome instalado en un garaje"><source src="img/obras/video-circutor-ehome.mp4" type="video/mp4"></video><figcaption>Circutor eHome</figcaption>`;
    mos.replaceWith(f);
    const vid = $("video", f);
    if (!RM.matches) {
      vid.autoplay = true;
      new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? vid.play().catch(() => {}) : vid.pause())).observe(f);
      document.addEventListener("visibilitychange", () => document.hidden ? vid.pause() : vid.play().catch(() => {}));
    }
  }

  /* ---------- Cómo trabajamos: pulso de energía cuando la línea ya está dibujada ---------- */
  $$("[data-esquema]").forEach(f => {
    const p = document.createElement("span"); p.className = "esq-pulso"; p.setAttribute("aria-hidden", "true"); f.append(p);
    const ver = () => f.classList.toggle("lleno", parseFloat(getComputedStyle($(".esq-l", f)).getPropertyValue("--p")) >= .999);
    addEventListener("scroll", ver, { passive: true }); ver();
  });

  /* ---------- Apariciones al bajar: fundido y subida, escalonadas entre hermanos ---------- */
  if (!RM.matches && "IntersectionObserver" in window) {
    const els = $$("[data-aparece], .tarjetas .gc, .galeria li, .pasos li, .esq-l li");
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, hermanos = [...el.parentElement.children].filter(x => x.classList.contains("rv"));
      el.style.setProperty("--rv-d", Math.min(hermanos.indexOf(el), 5) * 70 + "ms");
      el.classList.add("rv-in"); io.unobserve(el);
    }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach(el => { el.classList.add("rv"); io.observe(el); });
  }
})();
