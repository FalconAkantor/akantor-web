// AKANTOR · animaciones de la web de presentación. Sin dependencias.
(() => {
  const RM = document.documentElement.classList.contains("rm");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wait = (ms) => new Promise((r) => setTimeout(r, RM ? 0 : ms));
  const esc = (t) => t.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;

  const onSeen = (el, fn, threshold = 0.25) => {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { io.disconnect(); fn(el); }
    }), { threshold });
    io.observe(el);
  };

  const countTo = (el, to, dur = 1400, es = false) => {
    const fmt = (n) => (es ? n.toLocaleString("es-ES") : String(n));
    if (RM || to === 0) { el.textContent = fmt(to); return; }
    const from = +el.textContent || 0, t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(Math.round(from + (to - from) * e));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* ---------- Carga ---------- */
  const word = $(".word");
  $$(".word span").forEach((s, i) => s.style.setProperty("--i", i));
  const start = () => {
    document.body.classList.remove("is-loading");
    document.body.classList.add("is-ready");
    word.classList.add("is-in");
    setTimeout(() => word.classList.add("is-live"), RM ? 0 : 1900);
  };
  const loader = $(".loader");
  if (RM || !loader) { loader && loader.remove(); start(); }
  else {
    document.body.classList.add("is-loading");
    const n = $(".loader__n"), t0 = performance.now(), dur = 1500;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      n.textContent = String(Math.round(100 * (1 - Math.pow(1 - p, 3)))).padStart(3, "0");
      if (p < 1) return requestAnimationFrame(tick);
      loader.classList.add("is-done"); start();
      setTimeout(() => loader.remove(), 1200);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Letras del logotipo que reaccionan al ratón ---------- */
  if (FINE && !RM) {
    const letters = $$(".word span");
    $(".hero").addEventListener("pointermove", (e) => {
      if (!word.classList.contains("is-live")) return;
      letters.forEach((l) => {
        const r = l.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2);
        const f = Math.max(0, 1 - Math.abs(dx) / 320);
        l.style.setProperty("--ty", `${-f * f * 0.14}em`);
      });
    });
    $(".hero").addEventListener("pointerleave", () => letters.forEach((l) => l.style.setProperty("--ty", "0")));
  }

  /* ---------- Títulos palabra a palabra ---------- */
  $$(".split").forEach((el) => {
    let i = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.append(p); return; }
          const w = document.createElement("span"); w.className = "w";
          const s = document.createElement("span"); s.textContent = p; s.style.setProperty("--i", i++);
          w.append(s); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
    onSeen(el, () => el.classList.add("is-in"), 0.2);
  });

  /* ---------- Revelado escalonado y contadores ---------- */
  const groups = new Map();
  $$(".reveal").forEach((el) => {
    const k = el.parentElement, n = groups.get(k) || 0; groups.set(k, n + 1);
    el.style.setProperty("--d", `${Math.min(n, 6) * 0.08}s`);
    onSeen(el, () => el.classList.add("is-in"), 0.12);
  });
  $$("[data-count]").forEach((el) => onSeen(el, () => countTo(el, +el.dataset.count), 0.5));

  /* ---------- Palabras que rotan ---------- */
  const rot = $(".rotator__words");
  if (rot) {
    const words = rot.dataset.words.split("|");
    let k = 0;
    const show = (w) => { rot.innerHTML = [...w].map((c, i) => `<span class="ch" style="--i:${i}">${esc(c)}</span>`).join(""); };
    show(words[0]);
    if (!RM) setInterval(async () => {
      rot.classList.add("out"); await wait(400); rot.classList.remove("out");
      k = (k + 1) % words.length; show(words[k]);
    }, 2600);
  }

  /* ---------- Chat de DM que se escribe solo ---------- */
  const SCRIPT = [
    ["lead", "holaa! cuánto cuesta la asesoría? 😅"],
    ["ia", "¡Hola Lucía! Te lo cuento encantada 😊"],
    ["ia", "Antes, para recomendarte la que mejor te encaja: ¿qué te gustaría conseguir?"],
    ["audio", "0:14"],
    ["ia", "¡Ganar fuerza y coger rutina, me encanta! 💪 ¿Lo buscas online o presencial?"],
    ["lead", "online, pero siempre acabo dejándolo", 45],
    ["ia", "Te entiendo, pasa muchísimo. Mira cómo es el seguimiento, que es justo lo que lo evita 👇"],
    ["file", "Cómo trabajamos.pdf"],
    ["lead", "me encaja! podemos hablar?", 82],
    ["ia", "¡Claro! ¿Te va mejor el jueves a las 18:00 o el viernes a las 10:30?"],
    ["lead", "jueves 🙌"],
    ["sys", "Cita en tu calendario · aviso en tu móvil"],
  ];
  const scoreEl = $("[data-score]");
  const bubble = (body, kind, text) => {
    const el = document.createElement("div");
    if (kind === "lead" || kind === "ia") { el.className = `bub bub--${kind}`; el.textContent = text; }
    else if (kind === "audio") { el.className = "bub bub--lead bub--audio"; el.innerHTML = `<b>▶</b><span class="bars">${Array.from({ length: 20 }, (_, i) => `<i style="--i:${i};height:${30 + ((i * 37) % 70)}%"></i>`).join("")}</span><small>${esc(text)}</small>`; }
    else if (kind === "file") { el.className = "bub bub--ia bub--file"; el.innerHTML = `<span>PDF</span>${esc(text)}`; }
    else { el.className = "sys"; el.textContent = text; }
    body.append(el);
    while (body.children.length > 12) body.firstElementChild.remove();
  };
  const typing = (body, side) => {
    const el = document.createElement("div");
    el.className = `bub bub--${side} bub--typing`; el.innerHTML = "<span></span><span></span><span></span>";
    body.append(el); return el;
  };
  const runChat = async (root) => {
    const body = $(".phone__body", root);
    if (RM) { SCRIPT.forEach(([k, t]) => bubble(body, k, t)); scoreEl.textContent = 82; return; }
    for (;;) {
      body.innerHTML = ""; scoreEl.textContent = 0;
      for (const [kind, text, score] of SCRIPT) {
        const side = kind === "ia" || kind === "file" ? "ia" : kind === "sys" ? null : "lead";
        if (side) { await wait(side === "lead" ? 500 : 200); const t = typing(body, side); await wait(600 + Math.min(text.length * 16, 1300)); t.remove(); }
        else await wait(500);
        bubble(body, kind, text);
        if (score) countTo(scoreEl, score, 900);
        await wait(450);
      }
      await wait(4500);
    }
  };
  const chat = $("[data-chat]");
  if (chat) onSeen(chat, runChat, 0.3);

  /* ---------- Vídeo promocional (PC o móvil), si existe ---------- */
  const video = $(".reel__video");
  if (video) {
    const src = matchMedia("(max-width: 900px)").matches ? video.dataset.movil : video.dataset.pc;
    if (src) {
      video.src = src; video.hidden = false; $(".reel__demo").hidden = true;
      onSeen(video, () => video.play().catch(() => {}), 0.3);
      const snd = $(".reel__sound");
      snd.hidden = false;
      snd.addEventListener("click", () => {
        video.muted = !video.muted;
        if (!video.muted) { video.currentTime = 0; video.play().catch(() => {}); }
        snd.textContent = video.muted ? "Activar sonido" : "Silenciar";
        snd.setAttribute("aria-pressed", String(!video.muted));
      });
    }
  }

  /* ---------- Manifiesto: palabras que se encienden con el scroll ---------- */
  const fill = $("[data-fill]");
  let fillWords = [];
  if (fill) {
    fill.innerHTML = fill.textContent.trim().split(/\s+/).map((w) => `<span class="mw${/AKANTOR|momento|cerrar/.test(w) ? " is-key" : ""}">${esc(w)}</span>`).join(" ");
    fillWords = $$(".mw", fill);
  }
  const updateFill = () => {
    if (!fillWords.length) return;
    const r = fill.getBoundingClientRect();
    const p = RM ? 1 : clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35), 0, 1);
    const n = Math.round(p * fillWords.length);
    fillWords.forEach((w, i) => { w.classList.toggle("on", i < n); w.classList.toggle("hot", i < n && w.classList.contains("is-key")); });
  };

  /* ---------- Showreel que crece al hacer scroll ---------- */
  const frame = $(".reel__frame");
  const updateReel = () => {
    if (!frame || RM) return;
    const r = frame.parentElement.getBoundingClientRect();
    const p = clamp(1 - (r.top - innerHeight * 0.1) / (innerHeight * 0.7), 0, 1);
    frame.style.setProperty("--rs", (0.86 + 0.14 * p).toFixed(4));
    frame.style.setProperty("--rr", `${(28 * (1 - p)).toFixed(1)}px`);
  };

  /* ---------- Tablero arrastrable con inercia ---------- */
  const view = $("[data-board]");
  if (view) {
    const plane = $(".board__plane", view);
    let x = 0, y = 0, vx = 0, vy = 0, drag = false, lx = 0, ly = 0, touched = false, t0 = performance.now();
    const bounds = () => ({ minX: view.clientWidth - plane.offsetWidth, minY: Math.min(0, view.clientHeight - plane.offsetHeight) });
    const set = () => { const b = bounds(); x = clamp(x, b.minX, 0); y = clamp(y, b.minY, 0); plane.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
    const center = () => { const b = bounds(); x = b.minX * 0.18; y = b.minY * 0.3; set(); };
    center(); addEventListener("resize", center);
    view.addEventListener("pointerdown", (e) => {
      drag = true; touched = true; lx = e.clientX; ly = e.clientY; vx = vy = 0;
      view.classList.add("is-drag"); view.setPointerCapture(e.pointerId);
    });
    view.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - lx, dy = e.pointerType === "touch" ? 0 : e.clientY - ly;
      lx = e.clientX; ly = e.clientY; x += dx; y += dy; vx = dx; vy = dy; set();
    });
    const end = () => { drag = false; view.classList.remove("is-drag"); };
    view.addEventListener("pointerup", end); view.addEventListener("pointercancel", end);
    let visible = false;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(view);
    const loop = (t) => {
      if (visible && !drag && !RM) {
        if (Math.abs(vx) + Math.abs(vy) > 0.1) { x += vx; y += vy; vx *= 0.94; vy *= 0.94; set(); }
        else if (!touched) { x -= 0.35; if (x <= bounds().minX) x = 0; set(); } // deriva sola hasta que alguien la toca
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- Cursor propio + botones magnéticos ---------- */
  if (FINE && !RM) {
    document.documentElement.classList.add("has-cursor");
    const cur = $(".cursor");
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      cur.classList.toggle("is-drag", !!e.target.closest("[data-board]"));
      cur.classList.toggle("is-link", !!e.target.closest("a, button, .bigl__list li, .word span"));
    });
    const follow = () => { cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2; cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; requestAnimationFrame(follow); };
    follow();
    $$(".magnet").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.3}px, ${(e.clientY - r.top - r.height / 2) * 0.4}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- Cabecera y progreso ---------- */
  const top = $("#top"), bar = $(".progress span");
  let lastY = 0, ticking = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--p", h > 0 ? y / h : 0);
    top.classList.toggle("is-scrolled", y > 20);
    top.classList.toggle("is-hidden", y > lastY && y > 400);
    updateReel(); updateFill();
    lastY = y; ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();
