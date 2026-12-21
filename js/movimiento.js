/* Toques de movimiento comunes (portada y catálogo; luego el resto de páginas).
   Solo transform, opacity y clip-path; todo se apaga con prefers-reduced-motion y el contenido se ve igual sin JS. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion: reduce)"), FINO = matchMedia("(hover: hover) and (pointer: fine)");
  let pend = 0; const tareas = [];
  const alBajar = f => { tareas.push(f); f(); };
  addEventListener("scroll", () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; tareas.forEach(f => f()); }); }, { passive: true });
  addEventListener("resize", () => tareas.forEach(f => f()));

  /* 1. Cabecera: transparente sobre el héroe de la portada; al bajar pasa a sólida, más baja y con línea inferior */
  const mb = $("#mainbar");
  if (mb) {
    const sobre = document.body.classList.contains("con-heroe") && $(".heroe-b");
    if (sobre) mb.classList.add("sobre");
    alBajar(() => mb.classList.toggle("solida", scrollY > 24));
  }

  /* 2. Fotos: miniatura borrosa mientras carga y aparición en cortinilla al entrar en pantalla */
  $$("[style*='--lqip'] img").forEach(im => {
    const ok = () => im.classList.add("cargada");
    if (im.complete && im.naturalWidth) ok(); else { im.addEventListener("load", ok, { once: true }); im.addEventListener("error", ok, { once: true }); }
  });
  if (!RM.matches && "IntersectionObserver" in window) {
    const fotos = $$(".mosaico .mos-f, .galeria li, .pro-fig, .donde-f, .foto-g");
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, sib = fotos.filter(f => f.parentElement === el.parentElement);
      el.style.setProperty("--c-d", Math.min(sib.indexOf(el), 4) * 90 + "ms");
      el.classList.add("cort-in"); io.unobserve(el);
    }), { rootMargin: "0px 0px -6% 0px" });
    fotos.forEach(f => { f.classList.add("cort"); io.observe(f); });
  }

  /* 3. Brillo suave que sigue al ratón en tarjetas y franjas oscuras (solo escritorio) */
  if (FINO.matches && !RM.matches) {
    let act = null, sp = null, rc = null;
    const sal = () => { if (act) act.classList.remove("brilla"); act = null; };
    document.addEventListener("pointermove", e => {
      const el = e.target.closest && e.target.closest(".gc-in, .donde-a, .band:not(.cmp-bar):not(.footer)");
      if (el !== act) {
        sal();
        if (!el) return;
        act = el; rc = el.getBoundingClientRect();
        sp = el.querySelector(":scope > .brillo");
        if (!sp) { sp = document.createElement("span"); sp.className = "brillo"; sp.setAttribute("aria-hidden", "true"); el.prepend(sp); }
        el.classList.add("brilla");
      }
      if (!act || !sp) return;
      const R = sp.offsetWidth / 2;
      sp.style.transform = `translate3d(${e.clientX - rc.left - R}px, ${e.clientY - rc.top - R}px, 0)`;
    }, { passive: true });
    addEventListener("scroll", () => { if (act) rc = act.getBoundingClientRect(); }, { passive: true });
    document.addEventListener("pointerleave", sal);
  }

  /* 4. Frase que se ilumina palabra a palabra al bajar */
  $$("[data-frase]").forEach(p => {
    const palabras = p.textContent.trim().split(/\s+/);
    p.setAttribute("aria-label", p.textContent.trim());
    p.innerHTML = palabras.map(w => `<span class="pl" aria-hidden="true">${w}</span>`).join(" ");
    const spans = $$(".pl", p);
    if (RM.matches) { spans.forEach(s => s.classList.add("on")); return; }
    alBajar(() => {
      const r = p.getBoundingClientRect(), vh = innerHeight;
      const k = Math.max(0, Math.min(1, (vh * .86 - r.top) / (vh * .42)));
      const n = Math.round(k * spans.length);
      spans.forEach((s, i) => s.classList.toggle("on", i < n));
    });
  });

  /* 6. View Transitions: la foto del producto pasa de la tarjeta a la ficha */
  const vtOk = () => !RM.matches && "startViewTransition" in document;
  window.EVX_vt = (desde, abrir, hasta) => {
    if (!vtOk()) return abrir();
    desde.style.viewTransitionName = "prod-foto";
    const vt = document.startViewTransition(() => {
      desde.style.viewTransitionName = "";
      abrir();
      const d = hasta(); if (d) d.style.viewTransitionName = "prod-foto";
    });
    vt.finished.finally(() => { const d = hasta(); if (d) d.style.viewTransitionName = ""; });
  };
  // Entre páginas (portada → ficha del catálogo): se nombra la foto de la tarjeta pulsada y la de la ficha al llegar
  document.addEventListener("click", e => {
    const a = e.target.closest("a[data-foto]"); if (!a || !vtOk()) return;
    const im = a.closest(".gc") && a.closest(".gc").querySelector("img");
    if (im) im.style.viewTransitionName = "prod-foto";
  });
  addEventListener("pageshow", () => $$("[style*='view-transition-name']").forEach(el => (el.style.viewTransitionName = "")));
  addEventListener("pagereveal", e => {
    if (!e.viewTransition || !/^#p-/.test(location.hash)) return;
    const pd = $("#pd");
    if (pd && !pd.open && window.EVX_abrirFicha) window.EVX_abrirFicha(decodeURIComponent(location.hash.slice(3)));
    const im = $("#pd-img img"); if (!im) return;
    im.style.viewTransitionName = "prod-foto";
    e.viewTransition.finished.finally(() => (im.style.viewTransitionName = ""));
  });
})();
