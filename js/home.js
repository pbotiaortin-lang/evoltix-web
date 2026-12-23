/* Portada y páginas de servicio: precios «desde» del catálogo, barra de marcas, atajo de mantenimiento y destacados */
(function () {
  const $ = id => document.getElementById(id);
  const D = window.EVX_CATALOGO;
  // Los datos del catálogo están sin IVA; el precio principal se muestra con IVA (21 %)
  const eur = v => { const n = Math.round(v * 100) / 100, d = Math.abs(n % 1) > 0.004 ? 2 : 0, [i, c] = n.toFixed(d).split("."); return i.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (c ? "," + c : "") + " €"; };
  const eurIva = v => eur(Math.round(v * 121) / 100);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const img = f => (window.EVX_IMG && window.EVX_IMG[f]) || `img/productos/${f}`;
  const model = id => D && D.modelos.find(m => m.id === id);

  /* ---------- Precios «desde» por uso, calculados del catálogo (mismas reglas que el filtro Uso) ---------- */
  if (D) {
    const isAcc = m => m.tags.includes("accesorio"), isExt = m => m.tags.includes("exterior");
    const tomas = m => { const s = new Set(); [m.tomas, ...m.versiones.map(v => v.tomas)].forEach(t => (String(t || "").match(/\d+/g) || []).forEach(n => s.add(n))); return s; };
    const inUso = (m, u) => u === "min" ? !isAcc(m) : u === "exterior" ? isExt(m) : u === "accesorio" ? isAcc(m) : !isAcc(m) && !isExt(m) && tomas(m).has(u);
    document.querySelectorAll("[data-price]").forEach(el => {
      const u = el.dataset.price.replace(/^uso:/, "");
      const ms = D.modelos.filter(m => inUso(m, u) && m.desde).sort((a, b) => a.desde - b.desde);
      if (!ms.length) return;
      const m = ms[0];
      el.textContent = "desde " + eurIva(m.desde);
      // La foto que acompaña al precio es la del producto que lo marca
      const box = el.closest(".use") || (u === "min" && document.querySelector(".disc.d2"));
      const pic = box && box.querySelector("img");
      if (pic && m.imagen) pic.src = img(m.imagen);
      if (box && box.matches(".disc")) { box.href = "/catalogo#p-" + m.id; box.setAttribute("aria-label", "Ver " + m.marca + " " + m.modelo); pic.alt = "Cargador " + m.marca + " " + m.modelo; }
    });
  }

  /* ---------- Barra de marcas: 6 marcas. El logo de Simon o Schneider Electric solo se pide cuando
     su marca tiene modelos en el catálogo y está marcado como subido en config.js (logos) ---------- */
  const BRANDS = [
    { n: "Circutor", f: "circutor-logo.png", w: 452, h: 111, c: "circutor" },
    { n: "Wallbox", f: "wallbox-logo.png", w: 223, h: 52, c: "wallbox" },
    { n: "Orbis", f: "orbis-logo.png", w: 222, h: 70, c: "orbis" },
    { n: "V2C", f: "v2c-logo.png", w: 400, h: 173 },
    { n: "Simon", f: "simon-logo.png", w: 365, h: 120, c: "simon", opt: "simon" },
    { n: "Schneider Electric", f: "schneider-logo.png", w: 406, h: 120, c: "schneider", opt: "schneider" }
  ];
  const tracks = document.querySelectorAll("[data-brands]");
  if (tracks.length) {
    const hasModels = n => D && D.modelos.some(m => m.marca === n);
    const li = (b, hidden) => `<li${hidden ? ' aria-hidden="true"' : ""}><img src="img/marcas/${b.f}" alt="${hidden ? "" : esc(b.n)}"${b.w ? ` width="${b.w}" height="${b.h}"` : ""}${b.c ? ` class="${b.c}"` : ""} loading="lazy"></li>`;
    const probe = b => new Promise(ok => { const i = new Image(); i.onload = () => { b.w = i.naturalWidth; b.h = i.naturalHeight; ok(b); }; i.onerror = () => ok(null); i.src = "img/marcas/" + b.f; });
    const fixed = BRANDS.filter(b => !b.opt);
    const paint = list => tracks.forEach(t => {
      // Un juego visible y tres copias ocultas para que el bucle no tenga huecos
      t.innerHTML = list.map(b => li(b)).join("") + [1, 2, 3].map(() => list.map(b => li(b, true)).join("")).join("");
      t.classList.add("run");
    });
    paint(fixed);
    const L = (window.EVX_CONFIG && window.EVX_CONFIG.logos) || {};
    const opt = BRANDS.filter(b => b.opt && L[b.opt] && hasModels(b.n));
    if (opt.length) Promise.all(opt.map(probe)).then(r => { const ok = r.filter(Boolean); if (ok.length) paint(fixed.concat(ok)); });
  }

  /* ---------- Catálogo en la portada: carril de cargadores con precio ---------- */
  const rail = $("rail");
  if (rail && D) {
    const isAcc = m => m.tags.includes("accesorio"), isExt = m => m.tags.includes("exterior");
    const tomas = m => { const s = new Set(); [m.tomas, ...m.versiones.map(v => v.tomas)].forEach(t => (String(t || "").match(/\d+/g) || []).forEach(n => s.add(n))); return [...s].sort(); };
    const tipo = m => isExt(m) ? "Torre de exterior" : (t => t.length > 1 ? t.join(" o ") + " tomas" : t[0] === "1" ? "1 toma" : t[0] + " tomas")(tomas(m));
    const ms = D.modelos.filter(m => !isAcc(m) && m.imagen);
    rail.innerHTML = ms.map(m => `<li><a class="pcard" href="/catalogo#p-${esc(m.id)}">
      <span class="ph"><img src="${img(m.imagen)}" alt="" loading="lazy" width="500" height="500"></span>
      <small>${esc(m.marca)} · ${esc(tipo(m))}</small><b>${esc(m.modelo)}</b><span class="kw">${esc(m.potencias)} kW</span>
      <span class="pr">${m.desde ? `<strong>${m.versiones.length > 1 ? "desde " : ""}${eurIva(m.desde)}<span class="pr-ivainc">IVA incluido</span></strong><small>${eur(m.desde)} sin IVA · instalación aparte</small>` : `<strong>Consultar precio</strong><small>Te lo damos en el presupuesto</small>`}</span></a></li>`).join("");
    const marcas = new Set(ms.map(m => m.marca)).size, cnt = document.querySelector("[data-rail-count]");
    if (cnt) cnt.textContent = `${ms.length} cargadores de ${marcas} marcas, con IVA. Toca uno para ver opciones y ficha.`;
    const btns = document.querySelectorAll("[data-rail]");
    const step = () => { const li = rail.querySelector("li"); return li ? li.getBoundingClientRect().width + 16 : 300; };
    const upd = () => { const max = rail.scrollWidth - rail.clientWidth - 2; btns.forEach(b => b.disabled = +b.dataset.rail < 0 ? rail.scrollLeft <= 2 : rail.scrollLeft >= max); };
    btns.forEach(b => b.addEventListener("click", () => rail.scrollBy({ left: +b.dataset.rail * step() * 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })));
    rail.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
  }

  /* ---------- Zona: el municipio cambia cada 2,4 s mientras se ve (quieto si se pide menos movimiento) ---------- */
  const rot = document.querySelector(".rot");
  if (rot && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const items = [...rot.children]; let i = 0, t = null;
    const next = () => { items[i].classList.remove("on"); i = (i + 1) % items.length; items[i].classList.add("on"); };
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !t) t = setInterval(next, 2400); if (!e.isIntersecting && t) { clearInterval(t); t = null; } })).observe(rot);
  }

  /* ---------- Enlaces antiguos de la portada (#casa, #empresa) ---------- */
  const OLD = { casa: "cargadores", empresa: "empresas", comunidad: "zona" };
  const fromHash = () => { const t = OLD[location.hash.slice(1)]; const el = t && $(t); if (el) el.scrollIntoView(); };
  addEventListener("hashchange", fromHash);
  if (OLD[location.hash.slice(1)]) addEventListener("load", () => setTimeout(fromHash, 60));

  /* ---------- Mantenimiento: preselecciona el formulario ---------- */
  const setMant = () => { const u = $("ubicacion"); if (u) u.value = "Mantenimiento o reparación de un cargador"; };
  document.querySelectorAll("[data-mant]").forEach(a => a.addEventListener("click", setMant));
  const goMant = () => { if (location.hash !== "#mantenimiento") return; setMant(); const c = $("contacto"); if (c) c.scrollIntoView(); };
  addEventListener("hashchange", goMant);
  addEventListener("load", () => setTimeout(goMant, 150));
  // Desde la página de Empresas: /#presupuesto-empresa deja marcado «Empresa / nave / comercio» en el formulario
  // Desde Garaje (/#presupuesto-garaje) y Empresas (/#presupuesto-empresa) el formulario llega con el tipo de instalación marcado
  const PARA = { "#presupuesto-empresa": "Empresa / nave / comercio", "#presupuesto-garaje": "Plaza en garaje comunitario" };
  const goEmp = () => { const t = PARA[location.hash]; if (!t) return; const u = $("ubicacion"); if (u) u.value = t; const c = $("contacto"); if (c) c.scrollIntoView(); };
  addEventListener("hashchange", goEmp);
  addEventListener("load", () => setTimeout(goEmp, 150));

  /* ---------- Cargadores destacados (garaje comunitario) ---------- */
  const box = $("featured");
  if (box && D) {
    const ids = (box.dataset.ids || "").split(",");
    const notas = (box.dataset.notas || "").split("|"); // opcional: qué ejemplo es cada uno (página de precio)
    box.innerHTML = ids.map((id, i) => [model(id), notas[i]]).filter(x => x[0]).map(([m, nota]) => `<li>${nota ? `<p class="use-nota">${esc(nota)}</p>` : ""}<a class="use" href="/catalogo#p-${m.id}">
        <span class="ph">${m.imagen ? `<img src="${img(m.imagen)}" alt="" loading="lazy" width="500" height="500">` : ""}</span>
        <small>${esc(m.marca)}</small><b>${esc(m.modelo)}</b>
        <span class="row"><span>${m.desde ? `desde ${eurIva(m.desde)}` : "Consultar"}</span><span class="go" aria-hidden="true"><svg width="16" height="16"><use href="#i-arrow"/></svg></span></span></a></li>`).join("");
  }
})();
