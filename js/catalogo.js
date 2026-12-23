/* Catálogo EVOLTIX: filtros con contadores, tarjetas, ficha de producto con foto por versión,
   documentación, accesorios compatibles y configurador V2C */
(function () {
  const DATA = window.EVX_CATALOGO || { modelos: [], v2c: {} };
  // Si una foto falla, se sustituye por su icono (sin atributos en línea, por la CSP)
  document.addEventListener("error", e => { const t = e.target; if (t.tagName === "IMG" && t.dataset.ph) t.outerHTML = t.dataset.ph; }, true);
  const $ = (s, el = document) => el.querySelector(s);
  // Precios en la web: se muestran con IVA; los datos del catálogo están sin IVA. Decimales solo si los hay.
  const eur = (n, dec) => {
    if (n == null) return "";
    if (dec == null) dec = Math.abs(n % 1) > 0.004 ? 2 : 0;
    const neg = n < 0, [i, d] = Math.abs(n).toFixed(dec).split(".");
    return (neg ? "-" : "") + i.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (d ? "," + d : "") + "\u00a0€";
  };
  const IVA = 1.21;
  const conIva = n => eur(Math.round(n * IVA * 100) / 100);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ICON = {
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    doc: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/></svg>',
    charger: '<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="22" y="10" width="40" height="58" rx="9"/><circle cx="42" cy="34" r="8"/><path d="M38 52h8M62 44c10 0 12 8 12 16v14c0 6 4 10 10 10" stroke-linecap="round"/><rect x="34" y="68" width="16" height="10" rx="2"/></svg>',
    rfid: '<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="18" y="26" width="60" height="40" rx="6"/><path d="M28 54h18M28 46h10"/><path d="M60 40a8 8 0 0 1 0 12M65 36a14 14 0 0 1 0 20" stroke-linecap="round"/></svg>',
    cable: '<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="12" y="34" width="20" height="26" rx="5"/><rect x="64" y="34" width="20" height="26" rx="5"/><path d="M32 47c12 0 10 22 22 22s4-22 10-22"/></svg>',
    pole: '<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="36" y="8" width="24" height="18" rx="3"/><path d="M48 26v58M30 86h36"/></svg>'
  };
  // Ámbito (casa y garaje comunitario, o empresa): lo elige el cliente en la portada; en el catálogo llega por enlace (#uso-casa, #uso-empresa).
  // Los enlaces antiguos (#uso-domestico, #uso-comunitario) llevan a casa y garaje comunitario.
  const AMBITO = { casa: "Casa y garaje comunitario", empresa: "Empresa" };
  const ALIAS_AMB = { domestico: "casa", comunitario: "casa", vivienda: "casa", comunidad: "casa" };
  const ALIAS_USO = { poste: "exterior", torre: "exterior", torres: "exterior", accesorios: "accesorio" };
  const inAmbito = m => state.ambito === "todos" || isAcc(m) || (state.ambito === "casa"
    ? m.tags.includes("domestico") || m.tags.includes("comunitario")
    : m.tags.includes("empresa") || m.tags.includes("exterior"));
  // Filtro «Uso»: todos, cargadores de 1 toma, de 2 tomas, torres de exterior, pedestales y accesorios
  const inUso = (m, u) => u === "todos" ? true : u === "exterior" ? isExt(m) : u === "accesorio" ? isAcc(m) : !isAcc(m) && !isExt(m) && tomasOf(m).has(u);
  // Marcas en el orden del filtro. Una marca solo aparece en el filtro cuando tiene al menos un modelo en catalogo-data.js
  const BRANDS = ["Circutor", "Wallbox", "Orbis", "V2C", "Simon", "Schneider Electric"];
  const isAcc = m => m.tags.includes("accesorio");
  const isExt = m => m.tags.includes("exterior");
  // Tomas que ofrece un modelo, sumando las de todas sus versiones («1 o 2» cuenta para las dos)
  const tomasOf = m => { const s = new Set(); [m.tomas, ...m.versiones.map(v => v.tomas)].forEach(t => (String(t || "").match(/\d+/g) || []).forEach(n => s.add(n))); return s; };
  const tomasTxt = m => { const t = [...tomasOf(m)].sort(); return t.length ? (t.length > 1 ? t.join(" o ") + " tomas" : t[0] === "1" ? "1 toma" : t[0] + " tomas") : ""; };
  const usoTxt = m => isExt(m) ? "Torre de exterior" : m.tags.includes("domestico") || m.tags.includes("comunitario") ? (m.tags.includes("empresa") ? "Casa · comunidad · empresa" : "Casa y comunidad") : m.tags.includes("empresa") ? "Empresa" : "";
  const byId = id => DATA.modelos.find(x => x.id === id);

  const state = { ambito: "todos", uso: "todos", marca: "todas", fase: "todas", extra: new Set(), orden: "rel", q: "", vista: "rejilla" };
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  /* «Con base» y «con cable» del mismo modelo van en una sola tarjeta (solo en la presentación; los datos no cambian) */
  const baseName = m => m.modelo.replace(/\s+con\s+(base|cable)$/i, "").trim();
  const gk = m => m.marca + "|" + baseName(m);
  const GRUPOS = {};
  (DATA.modelos || []).forEach(m => (GRUPOS[gk(m)] = GRUPOS[gk(m)] || []).push(m));
  const grupo = m => GRUPOS[gk(m)] || [m];
  const nombreDe = m => grupo(m).length > 1 ? baseName(m) : m.modelo;
  // Representante de cada grupo: el modelo más barato de los que cumplen la búsqueda y los filtros
  function colapsar(list) {
    const rep = new Map();
    list.forEach(m => { const k = gk(m), r = rep.get(k); if (!r || (m.desde ?? 1e9) < (r.desde ?? 1e9)) rep.set(k, m); });
    return [...rep.values()];
  }
  const nGrupos = l => new Set(l.map(gk)).size;
  const norm = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  /* ---------- Búsqueda: tolera errores y tildes; entiende potencia (7,4 kW), tomas (2 tomas), red, salida y prestaciones ---------- */
  const kwsOf = m => (String(m.potencias || "").replace(/\d+\s*×\s*/g, "").match(/\d+(?:,\d+)?/g) || []).map(x => parseFloat(x.replace(",", ".")));
  const kwMax = m => Math.max(0, ...kwsOf(m)), kwMin = m => Math.min(...kwsOf(m));
  const salidas = m => [m.salida, ...m.versiones.map(v => v.salida)].join(" ");
  const TOK = new Map();
  const tokensOf = m => {
    if (TOK.has(m.id)) return TOK.get(m.id);
    const t = [m.marca, m.modelo, m.categoria, m.descripcion, m.conectividad, salidas(m), ...m.versiones.flatMap(v => [v.nombre, v.codigo]),
      /Mono/.test(m.fases) ? "monofasico monofasica mono" : "", /Tri/.test(m.fases) ? "trifasico trifasica tri" : "",
      /cable|muelle/i.test(salidas(m)) ? "cable manguera" : "", /base/i.test(salidas(m)) ? "base enchufe" : "",
      m.solar ? "solar placas fotovoltaica excedentes" : "", m.balanceo ? "balanceo dinamico reparto potencia contratada" : "",
      m.rfid ? "rfid tarjeta" : "", m.ocpp ? "ocpp" : "", m.mid ? "mid contador" : "", m.protecciones ? "protecciones diferencial" : "",
      isExt(m) ? "torre poste exterior" : "", isAcc(m) ? "accesorio accesorios" : "", tomasOf(m).has("2") ? "doble dos" : "", ...(m.tags || [])].join(" ");
    const r = [...new Set(norm(t).split(/[^a-z0-9]+/).filter(Boolean))]; TOK.set(m.id, r); return r;
  };
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    let p = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
    return p[b.length];
  }
  const SIN = new Set("de del con el la los las para y o un una que en mi cargador cargadores coche electrico punto recarga".split(" "));
  const NUM = { una: "1", un: "1", uno: "1", dos: "2" };
  function parseQ(q) {
    const o = { kw: [], tomas: null, words: [] };
    let t = norm(q).replace(/(\d)\s*[.,]\s*(\d)/g, "$1,$2");
    t = t.replace(/(\d+(?:,\d+)?)\s*(?:kw|kilovatios?|kilowatios?)\b/g, (_, n) => { o.kw.push(parseFloat(n.replace(",", "."))); return " "; });
    t = t.replace(/\b(\d|una|un|uno|dos)\s*(?:tomas?|coches?|plazas?|conectores?|salidas?)\b/g, (_, n) => { o.tomas = NUM[n] || n; return " "; });
    t.split(/[^a-z0-9,]+/).filter(w => w && !SIN.has(w)).forEach(w => /^\d+,\d+$/.test(w) ? o.kw.push(parseFloat(w.replace(",", "."))) : o.words.push(w));
    return o;
  }
  const wordHits = (w, m) => {
    const toks = tokensOf(m);
    if (/^\d+$/.test(w)) return toks.includes(w) || kwsOf(m).includes(+w);
    const tol = w.length >= 7 ? 2 : w.length >= 4 ? 1 : 0;
    return toks.some(t => t.startsWith(w) || (tol && (lev(w, t) <= tol || (t.length > w.length && lev(w, t.slice(0, w.length)) <= tol))));
  };
  const qMatch = (m, P) => P.words.every(w => wordHits(w, m)) && P.kw.every(k => kwsOf(m).some(x => Math.abs(x - k) < .05)) && (!P.tomas || tomasOf(m).has(P.tomas));
  // Relevancia con búsqueda: primero lo que coincide en marca o modelo
  const qScore = (m, P) => P.words.reduce((n, w) => n + (norm(m.marca + " " + m.modelo).split(/[^a-z0-9]+/).some(t => t.startsWith(w)) ? 2 : 0), 0);
  let QP = parseQ("");
  const cmp = new Set();

  /* ---------- Filtros ---------- */
  function matchExcept(m, skip) {
    if (state.q && !qMatch(m, QP)) return false;
    if (!inAmbito(m)) return false;
    if (skip !== "uso" && !inUso(m, state.uso)) return false;
    if (skip !== "marca" && state.marca !== "todas" && m.marca !== state.marca) return false;
    if (skip !== "fase") {
      if (state.fase === "mono" && !/Mono/.test(m.fases)) return false;
      if (state.fase === "tri" && !/Tri/.test(m.fases)) return false;
    }
    if (skip !== "extra") for (const x of state.extra) if (!m[x]) return false;
    return true;
  }
  const match = m => matchExcept(m, null);

  function countFor(key, v) {
    return nGrupos(DATA.modelos.filter(m => {
      if (!matchExcept(m, key)) return false;
      if (key === "uso") return v === "todos" ? !isAcc(m) || state.uso === "accesorio" : inUso(m, v);
      if (key === "marca") return v === "todas" || m.marca === v;
      if (key === "fase") return v === "todas" || (v === "mono" ? /Mono/.test(m.fases) : /Tri/.test(m.fases));
      if (key === "extra") return !!m[v];
      return true;
    }));
  }
  function paintCounts() {
    document.querySelectorAll("[data-filter] .fopt").forEach(b => {
      const key = b.closest("[data-filter]").dataset.filter;
      let n = countFor(key, b.dataset.v);
      if (key === "uso" && b.dataset.v === "todos") n = nGrupos(DATA.modelos.filter(m => matchExcept(m, "uso")));
      let c = b.querySelector(".n"); if (!c) { c = document.createElement("span"); c.className = "n"; b.insertBefore(c, b.querySelector(".ck")); }
      c.textContent = n;
      b.classList.toggle("zero", n === 0 && b.getAttribute("aria-pressed") !== "true");
      // Con un ámbito elegido, las opciones que no tienen ningún equipo (p. ej. torres en casa) no se muestran
      b.hidden = key === "uso" && state.ambito !== "todos" && n === 0 && b.getAttribute("aria-pressed") !== "true";
    });
    // La fila de usos (móvil y tablet) copia el estado, los contadores y lo que se oculta del filtro «Uso»
    document.querySelectorAll("[data-uc]").forEach(u => {
      const b = document.querySelector(`[data-filter="uso"] [data-v="${u.dataset.uc}"]`); if (!b) return;
      u.setAttribute("aria-pressed", b.getAttribute("aria-pressed")); u.hidden = b.hidden;
      u.querySelector(".n").textContent = b.querySelector(".n") ? b.querySelector(".n").textContent : "";
    });
    // El botón elegido siempre a la vista dentro de la fila (sin mover la página)
    const row = document.querySelector(".uso-chips"), on = row && row.querySelector('[aria-pressed="true"]');
    if (on && row.scrollWidth > row.clientWidth) {
      const l = on.offsetLeft - row.offsetLeft, r = l + on.offsetWidth;
      if (l < row.scrollLeft + 16 || r > row.scrollLeft + row.clientWidth - 16) row.scrollLeft = Math.max(0, l - 16);
    }
  }
  // En móvil y tablet los filtros van en un panel; el uso (1 toma, 2 tomas…) es la decisión principal, así que va también en una fila de botones encima de los resultados
  const UC = { todos: "Todos", 1: "1 toma · un coche", 2: "2 tomas · dos coches", exterior: "Torres de exterior", accesorio: "Pedestales y accesorios" };
  function buildUsoChips() {
    const s = document.querySelector(".cat-search"); if (!s || document.querySelector(".uso-chips")) return;
    const row = document.createElement("div");
    row.className = "uso-chips usos"; row.setAttribute("role", "group"); row.setAttribute("aria-label", "Tipo de cargador");
    // Cada acceso lleva la foto de un producto real de ese grupo (el más económico con foto)
    const foto = v => DATA.modelos.filter(m => inUso(m, v) && m.imagen && m.desde).sort((a, b) => a.desde - b.desde)[0];
    row.innerHTML = [["1", "1 toma", "un coche"], ["2", "2 tomas", "dos coches a la vez"], ["exterior", "Torres", "de exterior"]].map(([v, t, d]) => {
      const m = foto(v);
      return `<button type="button" class="ut" data-uc="${v}" aria-pressed="false"><span class="ut-ph">${m ? media(m) : ""}</span><span class="ut-t"><b>${t}</b> <span>${d}</span></span><span class="n"></span></button>`;
    }).join("");
    s.after(row);
    row.addEventListener("click", e => { const u = e.target.closest("[data-uc]"); if (u) window.EVX_setUso(u.getAttribute("aria-pressed") === "true" ? "todos" : u.dataset.uc); });
    document.querySelectorAll("[data-vista]").forEach(bt => bt.addEventListener("click", () => { state.vista = bt.dataset.vista; render(); }));
  }

  function buildFilters() {
    const marcas = BRANDS.filter(b => DATA.modelos.some(m => m.marca === b));
    $("#f-marca").innerHTML = ['<span class="flabel">Marca</span><button class="fopt" type="button" data-v="todas" aria-pressed="true"><span class="t">Todas</span></button>']
      .concat(marcas.map(m => `<button class="fopt" type="button" data-v="${esc(m)}" aria-pressed="false"><span class="t">${esc(m)}</span></button>`)).join("");
    document.querySelectorAll("[data-filter] .fopt").forEach(b => { if (!b.querySelector(".t")) { const t = document.createElement("span"); t.className = "t"; while (b.firstChild && !(b.firstChild.classList && b.firstChild.classList.contains("ck"))) t.appendChild(b.firstChild); b.prepend(t); } });
    document.querySelectorAll("[data-filter]").forEach(group => {
      group.addEventListener("click", e => {
        const b = e.target.closest(".fopt"); if (!b) return;
        const key = group.dataset.filter;
        if (key === "extra") {
          const on = b.getAttribute("aria-pressed") !== "true";
          b.setAttribute("aria-pressed", on); on ? state.extra.add(b.dataset.v) : state.extra.delete(b.dataset.v);
        } else {
          group.querySelectorAll(".fopt").forEach(c => c.setAttribute("aria-pressed", c === b));
          state[key] = b.dataset.v;
        }
        render();
      });
    });
    $("#f-orden").addEventListener("change", e => { state.orden = e.target.value; render(); });
    const q = $("#q"), sug = $("#sug"), clr = $("#q-clear"); let tq, act = -1;
    const cerrarSug = () => { if (!sug) return; sug.hidden = true; act = -1; q.setAttribute("aria-expanded", "false"); q.removeAttribute("aria-activedescendant"); };
    const pintarSug = () => {
      if (!sug) return;
      const t = q.value.trim(); if (!t) return cerrarSug();
      const P = parseQ(t), l = DATA.modelos.filter(m => qMatch(m, P)).sort((a, b) => isAcc(a) - isAcc(b) || qScore(b, P) - qScore(a, P)).slice(0, 6);
      if (!l.length) return cerrarSug();
      sug.innerHTML = l.map((m, i) => `<li role="option" id="sug-${i}" data-open="${esc(m.id)}" aria-selected="false"><span>${esc(m.marca)} <b>${esc(m.modelo)}</b></span><span class="sug-p">${m.desde ? conIva(m.desde) : ""}</span></li>`).join("");
      sug.hidden = false; act = -1; q.setAttribute("aria-expanded", "true");
    };
    const marcar = i => {
      const it = [...sug.querySelectorAll("li")]; if (!it.length) return;
      act = (i + it.length) % it.length;
      it.forEach((li, k) => li.setAttribute("aria-selected", k === act));
      q.setAttribute("aria-activedescendant", it[act].id);
    };
    const buscar = () => { state.q = q.value.trim(); QP = parseQ(state.q); if (clr) clr.hidden = !state.q; render(); };
    window.EVX_qReset = () => { QP = parseQ(""); if (clr) clr.hidden = true; cerrarSug(); };
    if (q) {
      q.addEventListener("input", () => { clearTimeout(tq); pintarSug(); tq = setTimeout(buscar, 120); });
      q.addEventListener("keydown", e => {
        const open = sug && !sug.hidden;
        if (e.key === "ArrowDown" && open) { e.preventDefault(); marcar(act + 1); }
        else if (e.key === "ArrowUp" && open) { e.preventDefault(); marcar(act - 1); }
        else if (e.key === "Enter") { e.preventDefault(); clearTimeout(tq); buscar(); if (open && act >= 0) { const id = sug.querySelectorAll("li")[act].dataset.open; cerrarSug(); openProduct(id); } else { cerrarSug(); $("#count").scrollIntoView({ block: "nearest" }); } }
        else if (e.key === "Escape") { if (open) cerrarSug(); else if (q.value) { q.value = ""; buscar(); } }
      });
      q.addEventListener("blur", () => setTimeout(cerrarSug, 150));
      if (sug) sug.addEventListener("mousedown", e => { const li = e.target.closest("[data-open]"); if (!li) return; e.preventDefault(); clearTimeout(tq); buscar(); cerrarSug(); openProduct(li.dataset.open); });
      if (clr) clr.addEventListener("click", () => { q.value = ""; buscar(); cerrarSug(); q.focus(); });
    }
    $("#chips-on") && $("#chips-on").addEventListener("click", e => {
      const b = e.target.closest("[data-clear]"); if (!b) return;
      const [k, v] = b.dataset.clear.split(":");
      if (k === "all") return resetFilters();
      if (k === "q") { state.q = ""; if (q) q.value = ""; window.EVX_qReset(); }
      else if (k === "ambito") state.ambito = "todos";
      else if (k === "extra") { state.extra.delete(v); document.querySelector(`[data-filter="extra"] [data-v="${v}"]`).setAttribute("aria-pressed", "false"); }
      else { state[k] = k === "uso" ? "todos" : "todas"; document.querySelectorAll(`[data-filter="${k}"] .fopt`).forEach(c => c.setAttribute("aria-pressed", ["todos", "todas"].includes(c.dataset.v))); }
      render();
    });
    const ft = document.querySelector(".f-toggle");
    if (ft) ft.addEventListener("click", () => { const o = $("#filters").classList.toggle("open"); ft.setAttribute("aria-expanded", o); });
    document.querySelectorAll("[data-f-close]").forEach(b => b.addEventListener("click", () => {
      $("#filters").classList.remove("open"); if (ft) { ft.setAttribute("aria-expanded", false); ft.focus({ preventScroll: true }); }
      const top = $("#grid").getBoundingClientRect().top; if (top < 0 || top > innerHeight) $("#count").scrollIntoView({ block: "start", behavior: "instant" });
    }));
  }
  const pressUso = () => document.querySelectorAll('[data-filter="uso"] .fopt').forEach(c => c.setAttribute("aria-pressed", c.dataset.v === state.uso));
  window.EVX_setUso = function (uso, ambito) {
    uso = ALIAS_USO[uso] || uso;
    state.uso = document.querySelector(`[data-filter="uso"] [data-v="${uso}"]`) ? uso : "todos";
    if (ambito !== undefined) state.ambito = AMBITO[ambito] ? ambito : "todos";
    pressUso(); render();
  };
  // Ámbito sin tocar los demás filtros (los botones de la portada)
  window.EVX_setAmbito = function (ambito) {
    state.ambito = AMBITO[ambito] ? ambito : "todos";
    if (!DATA.modelos.some(m => match(m) && !isAcc(m))) { state.uso = "todos"; pressUso(); }
    render();
  };
  // Enlace #uso-xxx: casa, empresa (ámbito, con un uso opcional detrás: #uso-casa-2), 1, 2, exterior, accesorio
  const fromUsoHash = h => {
    const parts = h.split("-"), a = ALIAS_AMB[parts[0]] || parts[0];
    if (AMBITO[a]) window.EVX_setUso(parts[1] || "todos", a);
    else window.EVX_setUso(parts[0], "todos");
  };

  /* ---------- Imágenes ---------- */
  const LOGO = { Circutor: "circutor.webp", Wallbox: "wallbox.png", Orbis: "orbis.webp", V2C: "v2c.png", Simon: "simon-logo.png", "Schneider Electric": "schneider-logo.png" };
  function placeholder(m) {
    const f = LOGO[m.marca], src = f ? ((window.EVX_IMG && window.EVX_IMG["marcas/" + f]) || `img/marcas/${f}`) : "";
    return `<div class="ph nophoto" role="img" aria-label="${esc(m.marca + " " + m.modelo)}: imagen no disponible">${isAcc(m) ? (/RFID/i.test(m.categoria) ? ICON.rfid : /Cable/i.test(m.categoria) ? ICON.cable : ICON.pole) : ICON.charger}${src ? `<img class="ph-logo" src="${esc(src)}" alt="" loading="lazy" onerror="this.remove()">` : ""}</div>`;
  }
  function media(m, file) {
    const f = file || m.imagen;
    if (!f) return placeholder(m);
    const src = (window.EVX_IMG && window.EVX_IMG[f]) || `img/productos/${f}`;
    // Las fotos de fabricante con fondo gris claro (#F3F4F6) ya coinciden con el fondo de la tarjeta: no se funden
    const tinted = /circutor-(ehome-(base|cable|5-base|base-tri)|enext(-mc2|-ds)?|epark-(gen3-t2c2|gen3-t2s2|ts2))\.jpg$/.test(f);
    return `<img${tinted ? ' class="nb"' : ""} src="${esc(src)}" alt="${esc(m.marca + " " + m.modelo)}" loading="lazy" width="500" height="500" data-ph="${esc(placeholder(m))}">`;
  }

  /* ---------- Tarjetas ---------- */
  const FEATS = [["balanceo", "Balanceo dinámico"], ["solar", "Carga solar"], ["rfid", "RFID"], ["ocpp", "OCPP"], ["mid", "Contador MID"], ["protecciones", "Protecciones"]];
  function feats(m, max = 3) {
    const f = FEATS.filter(([k]) => m[k]).map(([, t]) => t);
    const shown = f.slice(0, max).map(t => `<li>${ICON.check}${t}</li>`).join("");
    const rest = f.length - max;
    return f.length ? `<ul class="feats" aria-label="Prestaciones">${shown}${rest > 0 ? `<li class="more" title="${esc(f.slice(max).join(", "))}">+${rest}<span class="visually-hidden">: ${esc(f.slice(max).join(", "))}</span></li>` : ""}</ul>` : "";
  }
  const shortOut = t => String(t || "").replace(/Cable T2 o [Bb]ase T2/, "Cable o base T2").replace(/Base T2 o Cable T2/, "Base o cable T2").replace(" (opción)", "");
  function chips(m) {
    if (isAcc(m)) {
      const comp = DATA.modelos.filter(x => x.compatibles.includes(m.id)).map(x => x.modelo);
      const tipo = ((m.categoria || "").split("·")[1] || "Accesorio").trim();
      return [tipo, comp.length ? "Para " + comp.join(", ") : "", m.tomas && !["—", "1"].includes(m.tomas) ? m.tomas + " equipos" : ""].filter(Boolean);
    }
    return [tomasTxt(m), m.fases, shortOut(m.salida)].filter(Boolean);
  }
  /* Se mantiene para la ficha y el comparador */
  function specRows(m) {
    const salida = (m.salida || "").replace(" + Schuko (opción)", " + Schuko");
    return `<dt>Potencia</dt><dd>${esc(m.potencias)} kW</dd>
      <dt>Red</dt><dd>${esc(m.fases)}</dd>
      <dt>Tomas</dt><dd>${esc(m.tomas)}</dd>
      <dt>Salida</dt><dd>${esc(salida)}</dd>`;
  }
  const fasesTxt = f => /Mono/.test(f) && /Tri/.test(f) ? "mono o trifásico" : /Tri/.test(f) ? "trifásico" : /Mono/.test(f) ? "monofásico" : "";
  const kwTxt = m => { const k = kwsOf(m); if (!k.length) return ""; const a = kwMin(m), b = kwMax(m), f = n => String(n).replace(".", ","); return (a === b ? f(b) : f(a) + " a " + f(b)) + "\u00a0kW"; };
  function card(m) { return state.vista === "tabla" ? fila(m) : tarjeta(m); }
  const salidaTxt = m => grupo(m).length > 1 ? "Base o cable T2" : shortOut(m.salida);
  /* Tarjeta grande: foto sobre placa, marca, modelo, potencia en una línea, precio grande, IVA debajo y un solo botón */
  function tarjeta(m) {
    const acc = isAcc(m), g = grupo(m), nom = nombreDe(m);
    const pot = acc ? chips(m)[0] : [kwTxt(m), tomasTxt(m)].filter(Boolean).join(" · ");
    const desde = g.length > 1 || (m.hasta && m.hasta > m.desde);
    const precio = m.desde
      ? `<p class="gc-precio">${desde ? '<span class="gc-desde">desde</span>' : ""}<b>${conIva(m.desde)}</b><span class="gc-ivainc">IVA incluido</span></p><p class="gc-iva"><span class="gi">${eur(m.desde)} sin IVA</span>${acc ? "" : "<span class=\"gi-s\"> · </span><span class=\"gi\">instalación aparte</span>"}</p>`
      : `<p class="gc-precio"><b>Consultar</b></p><p class="gc-iva">Te lo indicamos en el presupuesto</p>`;
    return `<article class="gc${acc ? " acc" : ""}" id="m-${esc(m.id)}"><div class="gc-in">
      <div class="gc-placa">${media(m)}</div>
      <div class="gc-tx">
        <p class="gc-marca">${esc(m.marca)}</p>
        <h3 class="gc-mod">${esc(nom)}</h3>
        <p class="gc-pot">${esc(pot || "")}</p>
        ${precio}
        <button class="gc-btn" type="button" data-open="${esc(m.id)}">${g.length > 1 || m.versiones.length > 1 ? "Ver opciones" : "Ver ficha"}<span class="visually-hidden"> de ${esc(m.marca + " " + nom)}</span><svg width="16" height="16" aria-hidden="true"><use href="#i-arrow"/></svg></button>
      </div></div></article>`;
  }
  function fila(m) {
    const acc = isAcc(m), nv = m.versiones.length + grupo(m).length - 1, name = esc(m.marca + " " + nombreDe(m));
    const datos = acc ? chips(m) : [isExt(m) ? "Torre de exterior" : "", kwTxt(m), tomasTxt(m), fasesTxt(m.fases), salidaTxt(m)].filter(Boolean);
    const desde = m.desde && ((m.hasta && m.hasta > m.desde) || grupo(m).length > 1);
    const price = m.desde
      ? `<p class="tf-precio">${desde ? '<span class="tf-desde">desde</span> ' : ""}<b>${conIva(m.desde)}</b> <span class="tf-incl">IVA incl.</span></p>
        <p class="tf-iva"><span>${eur(m.desde)} sin IVA</span>${acc ? "" : " · <span>instalación aparte</span>"}</p>`
      : `<p class="tf-precio"><b>Consultar</b></p><p class="tf-iva">Te lo indicamos en el presupuesto</p>`;
    return `<article class="tf${acc ? " acc" : ""}" id="m-${esc(m.id)}">
      <button class="tf-ph" type="button" data-open="${esc(m.id)}" tabindex="-1" aria-hidden="true">${media(m)}</button>
      <div class="tf-tx">
        <p class="tf-marca">${esc(m.marca)}</p>
        <h3 class="tf-mod">${esc(nombreDe(m))}</h3>
        <p class="tf-pot">${datos.map(d => `<span>${esc(d)}</span>`).join(" · ")}</p>
        ${price}
        <button class="tf-btn" type="button" data-open="${esc(m.id)}">${nv > 1 ? "Ver opciones" : "Ver ficha"}<span class="visually-hidden"> de ${name}</span></button>
        ${acc ? "" : `<label class="cmp-l tf-cmp"><input type="checkbox" data-cmp="${esc(m.id)}" ${cmp.has(m.id) ? "checked" : ""}> Comparar</label>`}
      </div></article>`;
  }

  function render() {
    let list = colapsar(DATA.modelos.filter(m => match(m)));
    $("#grid").classList.toggle("tabla", state.vista === "tabla");
    document.querySelectorAll("[data-vista]").forEach(b => b.setAttribute("aria-pressed", b.dataset.vista === state.vista));
    if (state.uso === "todos") list.sort((a, b) => isAcc(a) - isAcc(b));
    if (state.q && state.orden === "rel") list = [...list].sort((a, b) => isAcc(a) - isAcc(b) || qScore(b, QP) - qScore(a, QP));
    if (state.orden === "pot") list = [...list].sort((a, b) => isAcc(a) - isAcc(b) || kwMax(b) - kwMax(a) || (a.desde ?? 1e9) - (b.desde ?? 1e9));
    if (state.orden === "asc") list = [...list].sort((a, b) => isAcc(a) - isAcc(b) || (a.desde ?? 1e9) - (b.desde ?? 1e9));
    if (state.orden === "desc") list = [...list].sort((a, b) => isAcc(a) - isAcc(b) || (b.desde ?? -1) - (a.desde ?? -1));
    const ch = list.filter(m => !isAcc(m)), ac = list.filter(isAcc);
    const sep = (t, p) => `<div class="grid-sep"><p class="sep-t">${t}</p><p>${p}</p></div>`;
    const sec = (items, t, p, show) => items.length ? (show ? sep(t, p) : "") + items.map(card).join("") : "";
    const wall = ch.filter(m => !isExt(m)), ext = ch.filter(isExt);
    let html = "";
    if (state.uso === "todos" && state.orden === "rel" && !state.q) {
      // En «Todos» se agrupan por tomas; los que tienen versiones de 1 y de 2 tomas van con los de 2
      const one = wall.filter(m => !tomasOf(m).has("2")), two = wall.filter(m => tomasOf(m).has("2"));
      html += sec(one, "Cargadores de 1 toma · un coche", "En tu garaje o en tu plaza del garaje comunitario: los mismos modelos valen para los dos casos.", true);
      html += sec(two, "Cargadores de 2 tomas · dos coches a la vez", "Dos coches en casa, dos plazas del garaje o puestos de empresa con un solo equipo.", true);
    } else html += wall.map(card).join("");
    html += sec(ext, "Torres de exterior", "Postes de suelo para aparcamientos al aire libre: empresas, comercios, hoteles y vía pública.", wall.length > 0);
    if (ac.length && state.uso !== "accesorio") html += sep("Pedestales y accesorios", "Pedestales para instalar en suelo, tarjetas de acceso y cables de carga.");
    html += ac.map(card).join("");
    $("#grid").innerHTML = list.length ? html :
      `<div class="empty"><b>${state.q ? `No encontramos «${esc(state.q)}»${hayFiltros() ? " con esos filtros" : ""}` : "Ningún cargador cumple todos esos filtros"}</b><p>Prueba con la potencia (7,4 kW, 22 kW), la marca o «2 tomas», o pregúntanos directamente: te decimos qué modelo encaja.</p>${alternativas()}<div class="empty-acts"><button class="btn btn-secondary btn-sm" type="button" id="reset-f">Quitar filtros</button><a class="btn btn-primary btn-sm" href="tel:+34671445832">Llamar al 671 44 58 32</a></div></div>`;
    $("#count").innerHTML = `<b>${ch.length}</b> ${ch.length === 1 ? "cargador" : "cargadores"}${ac.length ? ` · ${ac.length} ${ac.length === 1 ? "accesorio" : "accesorios"}` : ""}`;
    const r = $("#reset-f"); if (r) r.onclick = resetFilters;
    paintCounts(); chipsOn(); syncCmp();
    const fa = $("#f-apply"); if (fa) fa.textContent = list.length ? `Ver ${ch.length} ${ch.length === 1 ? "cargador" : "cargadores"}${ac.length ? " y " + ac.length + " accesorios" : ""}` : "Sin resultados: cambia los filtros";
    const ftb = document.querySelector(".f-toggle"); if (ftb) { const ucOn = document.querySelector(".uso-chips") && getComputedStyle(document.querySelector(".uso-chips")).display !== "none", n = (!ucOn && state.uso !== "todos") + (state.marca !== "todas") + (state.fase !== "todas") + state.extra.size; ftb.textContent = n ? `Filtros (${n})` : "Filtros"; }
  }
  const hayFiltros = () => state.uso !== "todos" || state.marca !== "todas" || state.fase !== "todas" || state.extra.size > 0;
  // Sin resultados: los tres modelos que más se acercan a lo buscado
  function alternativas() {
    if (!state.q) return "";
    const P = QP, sc = m => P.words.filter(w => wordHits(w, m)).length * 2 + P.kw.filter(k => kwsOf(m).some(x => Math.abs(x - k) < .05)).length * 2 + (P.tomas && tomasOf(m).has(P.tomas) ? 1 : 0);
    const l = colapsar(DATA.modelos.filter(m => !isAcc(m))).map(m => [m, sc(m)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1] || (a[0].desde ?? 1e9) - (b[0].desde ?? 1e9)).slice(0, 3);
    const eco = !l.length, lista = eco ? colapsar(DATA.modelos.filter(m => !isAcc(m) && m.desde)).sort((a, b) => a.desde - b.desde).slice(0, 3).map(m => [m]) : l;
    return lista.length ? `<p>${eco ? "Los más económicos del catálogo:" : "Lo más parecido:"}</p><ul class="empty-alt">${lista.map(([m]) => `<li><button type="button" class="tlink" data-open="${esc(m.id)}">${esc(m.marca + " " + nombreDe(m))}</button>${m.desde ? " · desde " + conIva(m.desde) : ""}</li>`).join("")}</ul>` : "";
  }
  function chipsOn() {
    const box = $("#chips-on"); if (!box) return;
    const lab = (k, v) => (document.querySelector(`[data-filter="${k}"] [data-v="${v}"] .t`) || {}).textContent || v;
    const c = [];
    if (state.q) c.push(["q:", `«${state.q}»`]);
    // El ámbito sale como filtro quitable solo en el catálogo (en la portada lo marcan las dos tarjetas)
    if (state.ambito !== "todos" && !document.querySelector("[data-ambito]")) c.push(["ambito:todos", AMBITO[state.ambito]]);
    if (state.uso !== "todos") c.push(["uso:" + state.uso, lab("uso", state.uso)]);
    if (state.marca !== "todas") c.push(["marca:" + state.marca, state.marca]);
    if (state.fase !== "todas") c.push(["fase:" + state.fase, lab("fase", state.fase)]);
    state.extra.forEach(x => c.push(["extra:" + x, lab("extra", x)]));
    box.innerHTML = c.length ? c.map(([k, t]) => `<button type="button" class="chip-on" data-clear="${esc(k)}" aria-label="Quitar filtro ${esc(t)}">${esc(t)}<span aria-hidden="true">×</span></button>`).join("") + (c.length > 1 ? `<button type="button" class="chip-clear" data-clear="all">Quitar todos</button>` : "") : "";
  }
  function resetFilters() {
    state.q = ""; const qi = $("#q"); if (qi) qi.value = ""; if (window.EVX_qReset) window.EVX_qReset();
    if (!document.querySelector("[data-ambito]")) state.ambito = "todos";
    Object.assign(state, { uso: "todos", marca: "todas", fase: "todas", extra: new Set() });
    document.querySelectorAll("[data-filter] .fopt").forEach(c => c.setAttribute("aria-pressed", ["todos", "todas"].includes(c.dataset.v)));
    render();
  }

  /* ---------- Ficha de producto ---------- */
  const dlg = () => $("#pd");
  let cur = null;

  function openProduct(id) {
    const m = byId(id); if (!m) return;
    // Al cambiar de salida con la ficha abierta, el precio cuenta desde el valor anterior y la foto se funde
    const t0 = dlg().open && $("#pd-total"), i0 = dlg().open && $("#pd-img img");
    precioPrevio = t0 && t0.dataset.v ? +t0.dataset.v : null;
    fotoPrevia = i0 ? i0.getAttribute("src") : null;
    const conf = DATA.v2c && DATA.v2c[m.modelo];
    cur = { m, conf };
    const tech = Object.entries(m.detalle || {}).filter(([, v]) => v && v !== "—")
      .map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
    const comp = (m.compatibles || []).map(byId).filter(Boolean);
    const forM = isAcc(m) ? DATA.modelos.filter(x => x.compatibles.includes(m.id)) : [];
    $("#pd-content").innerHTML = `
      <div class="pd-media"><div class="pd-img" id="pd-img">${media(m)}</div>
        ${m.ficha ? `<a class="pd-doc" href="${/^https?:/.test(m.ficha) ? esc(m.ficha) : "docs/" + esc(m.ficha)}" target="_blank" rel="noopener">${ICON.doc}<span><b>Ficha técnica del fabricante</b><small>PDF · ${esc(m.marca)}</small></span></a>` : ""}
      </div>
      <div class="pd-body">
        <div><div class="pd-marca">${esc(isAcc(m) ? m.marca + " · " + m.categoria : [m.marca, tomasTxt(m), usoTxt(m)].filter(Boolean).join(" · "))}</div><h2 id="pd-title" style="margin-top:8px">${esc(m.modelo)}</h2></div>
        <p class="pd-desc">${esc(m.descripcion)}</p>
        <div id="pd-sal"></div>
        <div id="pd-opts" class="pd-opts"></div>
        <div class="total" aria-live="polite"><div><small>${isAcc(m) ? "Precio" : m.versiones.every(v => !v.codigo) ? "Precio del equipo, desde" : "Precio del equipo"}</small><span class="amt" id="pd-total"></span><small><span id="pd-iva"></span>${isAcc(m) ? "" : " · la instalación se presupuesta aparte"}</small></div></div>
        <div class="pd-acts">
          <button class="btn btn-primary" type="button" id="pd-inst">${isAcc(m) ? "Añadir a mi solicitud" : "Solicitar precio con instalación"}</button>
          <button class="btn btn-secondary" type="button" id="pd-eq">${isAcc(m) ? "Comprar solo el accesorio" : "Quiero solo el equipo"}</button>
        </div>
        <a class="pd-call" href="tel:+34671445832"><span>¿Dudas con este modelo?</span><b>Llama al 671 44 58 32</b></a>
        ${comp.length ? `<div class="pd-rel"><span class="lbl">Accesorios compatibles</span>${comp.map(a => `<button type="button" class="rel" data-open-rel="${esc(a.id)}"><span class="rel-img">${media(a)}</span><span><b>${esc(a.modelo)}</b><small>${a.desde ? "Desde " + conIva(a.desde) + " IVA incl." : "Consultar"}</small></span></button>`).join("")}</div>` : ""}
        ${forM.length ? `<div class="pd-rel"><span class="lbl">Compatible con</span>${forM.map(a => `<button type="button" class="rel" data-open-rel="${esc(a.id)}"><span class="rel-img">${media(a)}</span><span><b>${esc(a.marca + " " + a.modelo)}</b><small>${a.desde ? "Equipo desde " + conIva(a.desde) + " IVA incl." : "Consultar"}</small></span></button>`).join("")}</div>` : ""}
        ${isAcc(m) ? "" : `<details class="acc"><summary>Especificaciones técnicas</summary><dl class="tech"><dt>Potencia</dt><dd class="mono">${esc(m.potencias)} kW</dd><dt>Red</dt><dd>${esc(m.fases)}</dd><dt>Tomas</dt><dd>${esc(m.tomas)}</dd><dt>Salida</dt><dd>${esc(m.salida)}${m.cable ? " · " + esc(m.cable) : ""}</dd><dt>Conectividad</dt><dd>${esc(m.conectividad)}</dd>${tech}</dl></details>`}
      </div>`;
    const g = grupo(m);
    if (g.length > 1) {
      $("#pd-sal").innerHTML = `<div class="opt-group"><span class="lbl">Salida</span><div class="chips-opt" role="radiogroup" aria-label="Salida">${g.map(x => `<button type="button" class="chip-opt" role="radio" aria-checked="${x === m}" tabindex="${x === m ? 0 : -1}" data-sal="${esc(x.id)}">${/cable/i.test(x.modelo) ? "Con cable" : "Con base"}</button>`).join("")}</div></div>`;
      const ir = id2 => { openProduct(id2); const n = $(`#pd-sal [data-sal="${CSS.escape(id2)}"]`); if (n) n.focus(); };
      $("#pd-sal").onclick = e => { const b = e.target.closest("[data-sal]"); if (b && b.dataset.sal !== m.id) ir(b.dataset.sal); };
      $("#pd-sal").onkeydown = e => { if (!/Arrow(Left|Right|Up|Down)/.test(e.key)) return; e.preventDefault(); ir(g[(g.indexOf(m) + 1) % g.length].id); };
    }
    conf ? buildConfigurator(m, conf) : buildVersions(m);
    $("#pd-inst").onclick = () => toForm(isAcc(m) ? "instalacion" : "instalacion");
    $("#pd-eq").onclick = () => toForm("equipo");
    $("#pd-content").querySelectorAll("[data-open-rel]").forEach(b => b.onclick = () => openProduct(b.dataset.openRel));
    if (!dlg().open) dlg().showModal();
    $("#pd-content .pd-body").scrollTop = 0;
  }

  let precioPrevio = null, fotoPrevia = null;
  function setImage(file) {
    const box = $("#pd-img"); if (!box) return;
    const i1 = box.querySelector("img"), antes = i1 ? i1.getAttribute("src") : fotoPrevia;
    box.innerHTML = media(cur.m, file || cur.m.imagen);
    const im = box.querySelector("img");
    if (im && antes && im.getAttribute("src") !== antes && !RM.matches)
      im.animate([{ opacity: 0, transform: "scale(.97)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 360, easing: "cubic-bezier(.23,1,.32,1)" });
    fotoPrevia = null;
  }
  // El precio cuenta hasta el nuevo valor (ease-out, 450 ms); con movimiento reducido cambia sin más
  function ponPrecio(el, n) {
    if (!el) return;
    if (!n) { el.textContent = "Consultar"; delete el.dataset.v; precioPrevio = null; return; }
    const a = el.dataset.v ? +el.dataset.v : precioPrevio; precioPrevio = null;
    el.dataset.v = n;
    if (a == null || a === n || RM.matches) { el.textContent = conIva(n); return; }
    const t0 = performance.now(), D = 450;
    const paso = t => {
      if (+el.dataset.v !== n) return;
      const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
      el.textContent = k < 1 ? conIva(Math.round((a + (n - a) * e) * 100) / 100) : conIva(n);
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  function buildVersions(m) {
    const vs = m.versiones || [];
    // Modelos genéricos: sin referencia; cable o base, largo y color se concretan en el presupuesto
    const gen = !isAcc(m) && vs.every(v => !v.codigo);
    cur.vi = null;
    if (gen && vs.length) return buildChips(m, vs);
    $("#pd-opts").innerHTML = `<div class="opt-group"><span class="lbl">${vs.length > 1 ? "Elige la opción" : "Opción"} <span class="hint">(${gen ? "desde, con IVA" : "precios con IVA"})</span></span><div class="vlist" role="radiogroup" aria-label="Versiones">${vs.map((v, i) => `
      <label class="vrow"><input type="radio" name="pd-v" value="${i}" ${i === cheapest(vs) ? "checked" : ""}>
        <span><span class="vn">${esc(v.nombre)}</span><br><span class="vs">${esc(gen ? (v.nota || (v.salida !== "—" ? "Con " + v.salida : "")) : [v.codigo, v.kw && v.kw !== "—" ? v.kw + " kW" : "", v.fases !== "—" ? v.fases : "", v.salida !== "—" ? v.salida : "", v.cable].filter(Boolean).join(" · "))}</span></span>
        <span class="vp">${v.precio ? conIva(v.precio) : "Consultar"}</span></label>`).join("")}</div></div>`;
    $("#pd-opts").onchange = updateVersion;
    updateVersion();
  }
  /* Selector por botones (como la tienda de V2C): red y potencia + toma de salida.
     Las combinaciones que no existen salen desactivadas; el precio y la foto cambian con la elección. */
  const redOf = v => {
    const k = String(v.kw || "").split("+")[0].trim();
    if (v.fases === "Mono") return `Monofásico ${k} kW`;
    if (v.fases === "Tri") return `Trifásico ${k} kW`;
    return `Mono o trifásico, hasta ${k.split("/").pop().trim()} kW`;
  };
  const salOf = v => {
    const s = String(v.salida || ""), cab = /cable/i.test(s), bas = /base|socket/i.test(s), n = v.tomas === "2" ? 2 : 1;
    if (cab && bas) return n === 2 ? "2 tomas (cable o base)" : "Cable o base Tipo 2";
    if (cab) return n === 2 ? (/muelle/i.test(s) ? "2 cables de muelle" : "2 cables Tipo 2") : "1 cable Tipo 2";
    if (/schuko/i.test(s)) return "Base Tipo 2 o Schuko + Tipo 2";
    return n === 2 ? "2 bases Tipo 2" : "1 base Tipo 2";
  };
  function buildChips(m, vs) {
    const reds = [...new Set(vs.map(redOf))], sals = [...new Set(vs.map(salOf))];
    const find = (r, s) => vs.findIndex(v => redOf(v) === r && salOf(v) === s);
    const best = cheapest(vs);
    cur.chip = { r: redOf(vs[best]), s: salOf(vs[best]) };
    const group = (title, key, list, pick, ok) => `<div class="opt-group"><span class="lbl">${title}</span><div class="chips-opt" role="radiogroup" aria-label="${title}">${list.map(x => {
      const on = cur.chip[key] === x, dis = !ok(x);
      return `<button type="button" class="chip-opt" role="radio" aria-checked="${on}" data-${key}="${esc(x)}"${dis ? ' disabled aria-disabled="true" title="No disponible con la otra opción elegida"' : ""}>${esc(x)}</button>`; }).join("")}</div></div>`;
    const draw = () => {
      $("#pd-opts").innerHTML = `<div class="opt-panel">
        ${group("Tipo de red y potencia por toma", "r", reds, null, r => find(r, cur.chip.s) > -1 || vs.some(v => redOf(v) === r))}
        ${group("Toma de salida", "s", sals, null, x => find(cur.chip.r, x) > -1)}
        <p class="opt-note">${esc(vs[cur.vi].nota ? vs[cur.vi].nota + "." : "")}${m.marca === "V2C" ? "" : " El largo del cable, el color y la referencia exacta los concretamos en el presupuesto."}</p></div>`;
    };
    const choose = () => {
      let i = find(cur.chip.r, cur.chip.s);
      if (i < 0) { // la combinación no existe: la toma más barata disponible con esa red
        const opts = vs.map((v, j) => [v, j]).filter(([v]) => redOf(v) === cur.chip.r).sort((a, b) => a[0].precio - b[0].precio);
        i = opts[0][1]; cur.chip.s = salOf(vs[i]);
      }
      cur.vi = i; draw(); updateVersion();
    };
    $("#pd-opts").onclick = e => {
      const b = e.target.closest(".chip-opt"); if (!b || b.disabled) return;
      if (b.dataset.r) cur.chip.r = b.dataset.r; else cur.chip.s = b.dataset.s;
      choose();
      const again = $(`#pd-opts .chip-opt[data-${b.dataset.r ? "r" : "s"}="${CSS.escape(b.dataset.r || b.dataset.s)}"]`); if (again) again.focus();
    };
    $("#pd-opts").onkeydown = e => { // flechas dentro de cada grupo, como un grupo de radios
      const b = e.target.closest(".chip-opt"); if (!b || !/Arrow(Left|Right|Up|Down)/.test(e.key)) return;
      const all = [...b.parentElement.querySelectorAll(".chip-opt:not([disabled])")], k = all.indexOf(b);
      const n = all[(k + (/Right|Down/.test(e.key) ? 1 : -1) + all.length) % all.length]; if (n) { e.preventDefault(); n.click(); }
    };
    $("#pd-opts").onchange = null;
    choose();
  }
  function cheapest(vs) {
    let best = 0, p = Infinity;
    vs.forEach((v, i) => { if (v.precio && v.precio < p) { p = v.precio; best = i; } });
    return best;
  }
  function updateVersion() {
    const i = cur.vi != null ? cur.vi : +($('input[name="pd-v"]:checked') || { value: 0 }).value;
    const v = cur.m.versiones[i];
    cur.sel = { version: v ? v.nombre : "", codigo: v ? v.codigo : "", precio: v ? v.precio : null, fases: v ? v.fases : "",
      detalle: v ? [v.kw && v.kw !== "—" ? v.kw + " kW" : "", v.fases !== "—" ? v.fases : "", v.salida !== "—" ? v.salida : "", v.cable].filter(Boolean).join(" · ") : "" };
    ponPrecio($("#pd-total"), v && v.precio);
    $("#pd-iva").textContent = v && v.precio ? "IVA incluido (" + eur(v.precio) + " sin IVA)" : "Te lo damos en el presupuesto";
    setImage(v && v.imagen);
    // Ficha técnica: la de la versión elegida si tiene una propia
    const doc = $("#pd-content .pd-doc"), f = (v && v.ficha) || cur.m.ficha;
    if (doc && f) doc.href = /^https?:/.test(f) ? f : "docs/" + f;
  }

  function buildConfigurator(m, conf) {
    const fases = Object.keys(conf.fases);
    const all = (DATA.v2c._accesorios || []), acc = conf.accesorios ? all.filter(a => conf.accesorios.includes(a.nombre)) : all;
    cur.cfg = { fase: fases[0], salida: 0, extras: new Set(), acc: new Set() };
    // Extras que dependen del cable elegido (precios por salida) o de otro extra (requiere)
    const xPrice = (F, x) => x.precios ? (x.precios[cur.cfg.salida] ?? null) : x.precio;
    const avail = (F, i) => { const x = F.extras[i]; return !x.precios || cur.cfg.salida in x.precios; };
    const has = (F, n) => [...cur.cfg.extras].some(j => F.extras[j].nombre === n);
    const reqOk = (F, x) => (!x.requiere || has(F, x.requiere)) && (!x.excluye || !has(F, x.excluye));
    const prune = () => { const F = conf.fases[cur.cfg.fase]; let ch = true; while (ch) { ch = false; [...cur.cfg.extras].forEach(i => { if (!avail(F, i) || !reqOk(F, F.extras[i])) { cur.cfg.extras.delete(i); ch = true; } }); } };
    const draw = () => {
      const F = conf.fases[cur.cfg.fase];
      $("#pd-opts").innerHTML = `<div class="opt-panel">
        <div class="opt-group"><span class="lbl">Tipo de red y potencia <span class="hint">(con IVA)</span></span><div class="opts">${fases.map(f => `<button type="button" class="opt" data-fase="${esc(f)}" aria-pressed="${f === cur.cfg.fase}">${esc(f)}<small>${conf.fases[f].base ? conIva(conf.fases[f].base) : "Consultar"}</small></button>`).join("")}</div></div>
        <div class="opt-group"><span class="lbl">Cable o base</span><div class="opts">${F.salidas.map((s, i) => `<button type="button" class="opt" data-sal="${i}" aria-pressed="${i === cur.cfg.salida}">${esc(s.nombre.replace("Socket (base)", "Base Tipo 2"))}<small>${s.delta === 0 ? "Incluido" : s.delta == null ? "Consultar" : (s.delta > 0 ? "+" : "") + conIva(s.delta)}</small></button>`).join("")}</div></div></div>
        ${F.extras.some((x, i) => avail(F, i)) ? `<div class="opt-group"><span class="lbl">Extras</span>${F.extras.map((x, i) => avail(F, i) ? `<label class="xrow"><input type="checkbox" data-ext="${i}" ${cur.cfg.extras.has(i) ? "checked" : ""} ${reqOk(F, x) ? "" : "disabled"}><span>${esc(x.nombre)}${x.nota ? `<small class="hint" style="display:block">${esc(x.nota)}</small>` : ""}</span><span class="vp">${xPrice(F, x) != null ? "+" + conIva(xPrice(F, x)) : "Consultar"}</span></label>` : "").join("")}</div>` : ""}
        ${acc.length ? `<details class="acc"><summary>Accesorios V2C (opcional)</summary><div class="xlist">${acc.map((a, i) => `<label class="xrow"><input type="checkbox" data-acc="${i}" ${cur.cfg.acc.has(i) ? "checked" : ""}><span>${esc(a.nombre)}</span><span class="vp">${a.precio != null ? "+" + conIva(a.precio) : "Consultar"}</span></label>`).join("")}</div></details>` : ""}`;
      calc();
    };
    const calc = () => {
      const F = conf.fases[cur.cfg.fase];
      const sal = F.salidas[cur.cfg.salida];
      let total = F.base, pend = F.base == null;
      if (sal.delta == null && cur.cfg.salida !== 0) pend = true; else total = (total || 0) + (sal.delta || 0);
      const parts = [cur.cfg.fase, sal.nombre];
      cur.cfg.extras.forEach(i => { const x = F.extras[i], pr = xPrice(F, x); parts.push(x.nombre); pr == null ? pend = true : total += pr; });
      cur.cfg.acc.forEach(i => { const a = acc[i]; parts.push(a.nombre); a.precio == null ? pend = true : total += a.precio; });
      const txt = total ? eur(total) + (pend ? " + opciones a consultar" : "") : "Consultar";
      $("#pd-total").textContent = total ? conIva(total) + (pend ? " + opciones a consultar" : "") : "Consultar"; $("#pd-total").classList.toggle("sm", pend);
      $("#pd-iva").textContent = total ? "IVA incluido (" + eur(total) + " sin IVA" + (pend ? ", sin las opciones a consultar" : "") + ")" : "Te lo damos en el presupuesto";
      cur.sel = { version: `${m.modelo} ${cur.cfg.fase}`, codigo: "", precio: pend ? null : total, detalle: parts.join(" · "), precioTxt: total ? conIva(total) + (pend ? " + opciones a consultar" : "") + " IVA incl." : txt };
    };
    $("#pd-opts").onclick = e => {
      const f = e.target.closest("[data-fase]"), s = e.target.closest("[data-sal]");
      if (f) { cur.cfg.fase = f.dataset.fase; cur.cfg.salida = 0; cur.cfg.extras.clear(); draw(); }
      if (s) { cur.cfg.salida = +s.dataset.sal; prune(); draw(); }
    };
    $("#pd-opts").onchange = e => {
      const t = e.target;
      if (t.dataset.ext != null) { t.checked ? cur.cfg.extras.add(+t.dataset.ext) : cur.cfg.extras.delete(+t.dataset.ext); prune(); draw(); return; }
      if (t.dataset.acc != null) t.checked ? cur.cfg.acc.add(+t.dataset.acc) : cur.cfg.acc.delete(+t.dataset.acc);
      calc();
    };
    draw();
  }

  function toForm(modalidad, m = cur && cur.m, sel = cur && cur.sel) {
    if (!m) return;
    const precio = sel && (sel.precioTxt || (sel.precio ? conIva(sel.precio) + " IVA incl." : null)) || (m.desde ? "desde " + conIva(m.desde) + " IVA incl." : "Consultar");
    window.EVX_selectProduct && window.EVX_selectProduct({
      modelo: `${m.marca} ${m.modelo}`, version: sel ? sel.version : "", codigo: sel ? sel.codigo : "",
      detalle: sel ? sel.detalle : `${m.potencias} kW · ${m.fases}`, precio, modalidad,
      fases: (sel && sel.fases) || (sel && /Tri/.test(sel.version || "") ? "Tri" : sel && /Mono/.test(sel.version || "") ? "Mono" : m.fases)
    });
    // Una torre de exterior deja elegido el tipo de ubicación en el formulario
    const u = document.getElementById("ubicacion");
    if (u && isExt(m) && [...u.options].some(o => o.text === "Aparcamiento exterior / poste")) u.value = "Aparcamiento exterior / poste";
    if (dlg().open) dlg().close();
    document.getElementById("contacto").scrollIntoView({ behavior: "smooth" });
  }

  /* ---------- Comparador (hasta 3 modelos) ---------- */
  function syncCmp() {
    const bar = $("#cmp-bar"); if (!bar) return;
    document.querySelectorAll("[data-cmp]").forEach(i => { i.checked = cmp.has(i.dataset.cmp); i.disabled = !i.checked && cmp.size >= 3; });
    if (!cmp.size) { bar.hidden = true; document.body.classList.remove("has-cmp"); return; }
    bar.hidden = false; document.body.classList.add("has-cmp");
    const ms = [...cmp].map(byId);
    bar.innerHTML = `<div class="wrap"><span class="cmp-n"><b>${cmp.size}</b> de 3 para comparar:</span><span class="cmp-list">${ms.map(m => `<button type="button" class="chip-on" data-uncmp="${esc(m.id)}" aria-label="Quitar ${esc(m.modelo)} de la comparación">${esc(m.modelo)}<span aria-hidden="true">×</span></button>`).join("")}</span>
      <button class="btn btn-primary btn-sm" type="button" id="cmp-go" ${cmp.size < 2 ? "disabled" : ""}>${cmp.size < 2 ? "Elige otro modelo" : `Comparar ${cmp.size} modelos`}</button></div>`;
  }
  function openCompare() {
    const ms = [...cmp].map(byId); if (ms.length < 2) return;
    const yes = v => v && v !== "—" ? esc(v) : "—";
    const rows = [["Precio del equipo (con IVA)", m => m.desde ? "Desde " + conIva(m.desde) : "Consultar"], ["Potencia", m => esc(m.potencias) + " kW"], ["Red", m => esc(m.fases)], ["Tomas", m => esc(m.tomas)], ["Salida", m => esc(m.salida)], ["Conectividad", m => esc(m.conectividad)],
      ["Balanceo dinámico", m => yes(m.detalle["Balanceo dinámico"])], ["Carga solar", m => yes(m.detalle["Integración solar"])], ["OCPP", m => yes(m.detalle["OCPP"])], ["RFID", m => yes(m.detalle["RFID"])], ["Contador MID", m => yes(m.detalle["Contador MID"])], ["Protecciones", m => yes(m.detalle["Protecciones integradas"])], ["Opciones", m => m.versiones.length]];
    $("#pd-content").innerHTML = `<div class="cmp-view"><div class="eyebrow">Comparar</div><h2 id="pd-title" style="margin:8px 0 16px">${ms.map(m => esc(m.modelo)).join(" · ")}</h2>
      <label class="cmp-only"><input type="checkbox" id="cmp-only"> Mostrar solo lo que cambia</label>
      <div class="tbl"><table class="cmp-t" style="--n:${ms.length}"><thead><tr><th scope="col"><span class="visually-hidden">Característica</span></th>${ms.map(m => `<th scope="col"><span class="rel-img">${media(m)}</span><small>${esc(m.marca)}</small>${esc(m.modelo)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(([k, f]) => { const vals = ms.map(m => String(f(m))); const same = vals.every(v => v === vals[0]); return `<tr class="${same ? "same" : "diff"}"><th scope="row">${k}</th>${vals.map(v => `<td>${v}</td>`).join("")}</tr>`; }).join("")}
      <tr><th scope="row"></th>${ms.map(m => `<td><button class="btn btn-primary btn-sm" type="button" data-cmp-quote="${esc(m.id)}">Pedir precio</button></td>`).join("")}</tr></tbody></table></div>
      <a class="pd-call" href="tel:+34671445832"><span>¿No lo tienes claro?</span><b>Llama al 671 44 58 32 y te aconsejamos</b></a></div>`;
    const only = $("#cmp-only"); if (only) only.onchange = () => $(".cmp-t").classList.toggle("only-diff", only.checked);
    if (only && matchMedia("(max-width:640px)").matches) { only.checked = true; $(".cmp-t").classList.add("only-diff"); }
    $("#pd-content").querySelectorAll("[data-cmp-quote]").forEach(b => b.onclick = () => { const m = byId(b.dataset.cmpQuote); cur = { m }; toForm("instalacion", m, null); });
    if (!dlg().open) dlg().showModal();
  }

  // Para View Transitions entre páginas: movimiento.js abre la ficha en el primer fotograma si llega con #p-ID
  window.EVX_abrirFicha = id => { if (byId(id)) openProduct(id); };

  /* ---------- Inicio ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    if (!$("#grid")) return;
    buildFilters(); buildUsoChips(); render();
    // Enlaces directos: catalogo.html#uso-1, #uso-2, #uso-exterior, #uso-accesorio, #uso-casa, #uso-empresa (filtro) o #p-CIR-01 (ficha)
    const fromHash = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      if (h.startsWith("uso-")) fromUsoHash(h.slice(4));
      else if (h.startsWith("p-") && byId(h.slice(2))) openProduct(h.slice(2));
    };
    fromHash(); addEventListener("hashchange", fromHash);
    $("#grid").addEventListener("change", e => {
      const c = e.target.closest("[data-cmp]"); if (!c) return;
      c.checked ? cmp.add(c.dataset.cmp) : cmp.delete(c.dataset.cmp); syncCmp();
    });
    const bar = $("#cmp-bar"), form = document.getElementById("contacto");
    if (form && "IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => document.body.classList.toggle("at-form", e.isIntersecting)), { rootMargin: "0px 0px -30% 0px" }).observe(form);
    if (bar) bar.addEventListener("click", e => {
      const u = e.target.closest("[data-uncmp]"); if (u) { cmp.delete(u.dataset.uncmp); syncCmp(); }
      if (e.target.closest("#cmp-go")) openCompare();
    });
    $("#grid").addEventListener("click", e => {
      if (e.target.closest("a") || e.target.closest(".cmp-l")) return;
      const o = e.target.closest("[data-open]"), q = e.target.closest("[data-quote]");
      if (q) { const m = byId(q.dataset.quote); cur = { m }; toForm("instalacion", m, null); return; }
      if (o) {
        // Con View Transitions la foto de la tarjeta viaja hasta la ficha; si no hay soporte, apertura normal
        const im = o.closest(".gc, .tf") && o.closest(".gc, .tf").querySelector("img");
        if (window.EVX_vt && im) window.EVX_vt(im, () => openProduct(o.dataset.open), () => $("#pd-img img"));
        else openProduct(o.dataset.open);
      }
    });
    $("#pd-close").onclick = () => dlg().close();
    dlg().addEventListener("click", e => { if (e.target === dlg()) dlg().close(); });
  });
})();
