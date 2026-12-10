// AKANTOR · animaciones de la web de presentación. Sin dependencias.
(() => {
  const RM = document.documentElement.classList.contains("rm");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wait = (ms) => new Promise((r) => setTimeout(r, RM ? 0 : ms));
  const esc = (t) => t.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

  // Cuando un elemento entra en pantalla (una vez)
  const onSeen = (el, fn, threshold = 0.25) => {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { io.disconnect(); fn(el); }
    }), { threshold });
    io.observe(el);
  };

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
      } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
    });
    walk(el);
    onSeen(el, () => el.classList.add("is-in"), 0.2);
  });

  /* ---------- Revelado escalonado ---------- */
  const groups = new Map();
  $$(".reveal").forEach((el) => {
    const k = el.parentElement; const n = groups.get(k) || 0; groups.set(k, n + 1);
    el.style.setProperty("--d", `${Math.min(n, 6) * 0.08}s`);
    onSeen(el, () => el.classList.add("is-in"), 0.12);
  });

  /* ---------- Contadores ---------- */
  const fmt = (n, es) => es ? n.toLocaleString("es-ES") : String(n);
  $$("[data-count]").forEach((el) => onSeen(el, () => {
    const to = +el.dataset.count, es = el.dataset.fmt === "es";
    if (RM || to === 0) { el.textContent = fmt(to, es); return; }
    const t0 = performance.now(), dur = 1600;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(Math.round(to * e), es);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, 0.5));

  const countTo = (el, to, dur = 900) => {
    const from = +el.textContent || 0;
    if (RM) { el.textContent = to; return; }
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* ---------- Palabras que rotan letra a letra ---------- */
  const rot = $(".rotator__words");
  if (rot) {
    const words = rot.dataset.words.split("|");
    let k = 0;
    const show = (w) => { rot.innerHTML = [...w].map((c, i) => `<span class="ch" style="--i:${i}">${esc(c)}</span>`).join(""); };
    show(words[0]);
    if (!RM) setInterval(async () => {
      rot.classList.add("out"); await wait(420); rot.classList.remove("out");
      k = (k + 1) % words.length; show(words[k]);
    }, 2600);
  }

  /* ---------- Chats de DM que se escriben solos ---------- */
  const ficha = {
    score: $("[data-score]"), meter: $("[data-meter]"), fases: $$("[data-fases] li"),
    set(s) {
      if (s.fase) {
        const idx = this.fases.findIndex((li) => li.dataset.f === s.fase);
        this.fases.forEach((li, i) => { li.classList.toggle("now", i === idx); li.classList.toggle("done", i < idx); });
      }
      if (s.score != null) {
        countTo(this.score, s.score);
        this.meter.style.transform = `scaleX(${s.score / 100})`;
        this.score.classList.toggle("is-hot", s.score >= 75);
      }
      if (s.crit) Object.entries(s.crit).forEach(([c, v]) => {
        const row = $(`[data-c="${c}"]`); row.querySelector("dd").textContent = v; row.classList.add("got");
      });
    },
    reset() { this.set({ fase: "nuevo", score: 0 }); $$(".criterios div").forEach((r) => { r.classList.remove("got"); r.querySelector("dd").textContent = "?"; }); },
  };

  const SCRIPTS = {
    hero: [
      ["lead", "holaa! cuánto cuesta la asesoría? 😅"],
      ["ia", "¡Hola Lucía! Te lo cuento encantada 😊"],
      ["ia", "Antes, para recomendarte la que mejor te encaja: ¿qué te gustaría conseguir?"],
      ["audio", "0:14"],
      ["sys", "Nota de voz transcrita en tu equipo"],
      ["ia", "¡Ganar fuerza y coger rutina, me encanta! 💪 ¿Lo buscas online o presencial?"],
      ["lead", "online, pero siempre acabo dejándolo"],
      ["ia", "Te entiendo, pasa muchísimo. Mira cómo es el seguimiento semanal, que es justo lo que lo evita 👇"],
      ["file", "Cómo trabajamos.pdf"],
      ["lead", "me encaja! podemos hablar?"],
      ["ia", "¡Claro! ¿Te va mejor el jueves a las 18:00 o el viernes a las 10:30?"],
      ["lead", "jueves 🙌"],
      ["sys-ok", "Cita en tu calendario · aviso a tu Telegram"],
    ],
    cualifica: [
      ["lead", "buenas! vi tu story del reto de 8 semanas", { fase: "conectando", score: 5 }],
      ["ia", "¡Hola Marcos! Qué bien que te animes 🙌 ¿Qué te gustaría conseguir estas semanas?", { fase: "descubriendo" }],
      ["lead", "bajar grasa, llevo años estancado", { score: 30, crit: { objetivo: "Perder grasa" } }],
      ["ia", "Eso lo trabajamos mucho. ¿Lo harías por tu cuenta en el gimnasio o prefieres que te lleve online?", { fase: "cualificando" }],
      ["lead", "online, voy fatal de tiempo", { score: 48, crit: { modalidad: "Online" } }],
      ["ia", "Sin problema, se adapta a ti. ¿Qué franjas sueles tener libres?"],
      ["lead", "por las tardes", { score: 62, crit: { disponibilidad: "Tardes" } }],
      ["lead", "oye, eres un bot? 😂"],
      ["ia", "Sí, soy la asistente de IA de Ana y la ayudo con sus clientes 😊 Si prefieres, te escribe ella en cuanto pueda."],
      ["lead", "jaja vale. y cuánto es? me da que caro", { fase: "objeciones" }],
      ["ia", "El plan online son 89 €/mes, con revisión cada semana y chat directo con Ana."],
      ["ia", "Y puedes empezar un mes y ver cómo te sientes, sin permanencia."],
      ["lead", "vale, me cuadra", { score: 82, fase: "listo", crit: { presupuesto: "Le encaja" } }],
      ["sys-acc", "🔥 Lead listo · ficha enviada a Telegram"],
    ],
  };

  const bubble = (body, kind, text) => {
    const el = document.createElement("div");
    if (kind === "lead" || kind === "ia") { el.className = `bub bub--${kind}`; el.textContent = text; }
    else if (kind === "audio") { el.className = "bub bub--lead bub--audio"; el.innerHTML = `<b>▶</b><span class="bars">${Array.from({ length: 22 }, (_, i) => `<i style="--i:${i};height:${30 + ((i * 37) % 70)}%"></i>`).join("")}</span><small>${esc(text)}</small>`; }
    else if (kind === "file") { el.className = "bub bub--ia bub--file"; el.innerHTML = `<span>PDF</span>${esc(text)}`; }
    else if (kind.startsWith("sys")) { el.className = `sys ${kind === "sys-ok" ? "sys--ok" : kind === "sys-acc" ? "sys--acc" : ""}`; el.textContent = text; }
    body.append(el);
    while (body.children.length > 14) body.firstElementChild.remove();
    return el;
  };

  const typing = (body, side) => {
    const el = document.createElement("div");
    el.className = `bub bub--${side} bub--typing`; el.innerHTML = "<span></span><span></span><span></span>";
    body.append(el); return el;
  };

  const runChat = async (root) => {
    const name = root.dataset.chat, body = $(".phone__body", root), script = SCRIPTS[name];
    const useFicha = name === "cualifica";
    if (RM) { // estado final, sin animación
      script.forEach(([k, t, s]) => { bubble(body, k, t); if (useFicha && s) ficha.set(s); });
      return;
    }
    for (;;) {
      if (useFicha) ficha.reset();
      body.innerHTML = "";
      for (const [kind, text, state] of script) {
        if (kind === "ia" || kind === "file") {
          const t = typing(body, "ia"); await wait(kind === "file" ? 900 : 700 + Math.min(text.length * 18, 1400)); t.remove();
        } else if (kind === "lead" || kind === "audio") {
          await wait(500);
          const t = typing(body, "lead"); await wait(600 + Math.min(text.length * 14, 900)); t.remove();
        } else await wait(500);
        bubble(body, kind, text);
        if (useFicha && state) ficha.set(state);
        await wait(kind.startsWith("sys") ? 900 : 450);
      }
      await wait(5000);
    }
  };
  $$("[data-chat]").forEach((el) => onSeen(el, runChat, 0.35));

  /* ---------- Telegram: botones que se pulsan solos ---------- */
  const tg = $("[data-tg]");
  if (tg) onSeen(tg, async () => {
    tg.classList.add("is-in");
    await wait(900); $("[data-btn=enviar]", tg).classList.add("tap");
    await wait(600); countTo($("[data-tgscore]", tg), 82, 1100);
    await wait(1700); $("[data-btn=si]", tg).classList.add("tap");
  }, 0.4);

  /* ---------- Terminal: la receta se escribe sola ---------- */
  const RECETA = [
    ["c", "# Receta · Dirección fija con Tailscale Funnel\n\n"],
    ["k", "REGLAS\n"],
    ["", "- Un paso cada vez. Explícame cada comando.\n- Pídeme permiso antes de usar sudo, instalar, borrar o reiniciar.\n- Nunca veas ni escribas mis contraseñas, claves o tokens: los pego yo.\n\n"],
    ["k", "OBJETIVO\n"],
    ["", "Que Instagram encuentre mi setter en una dirección fija, sin abrir puertos.\n\n"],
    ["k", "PASOS\n"],
    ["", "1. Instalar Tailscale y ejecutar tailscale up.\n2. Abrir Funnel SOLO en el puerto del webhook. La consola nunca sale a internet.\n3. Comprobar desde fuera → "],
    ["g", "✓ responde\n"],
  ];
  const term = $("[data-term]");
  if (term) onSeen(term, async () => {
    const code = $("code", term);
    for (const [cls, txt] of RECETA) {
      const span = document.createElement("span"); if (cls) span.className = cls; code.append(span);
      if (RM) { span.textContent = txt; continue; }
      for (const ch of txt) { span.textContent += ch; await new Promise((r) => setTimeout(r, ch === "\n" ? 90 : 14)); }
    }
    await wait(500);
    const b = $(".term__copy", term); b.classList.add("copied"); b.textContent = "Copiada ✓";
  }, 0.35);

  /* ---------- Pasos del asistente que se completan ---------- */
  const steps = $(".steps");
  if (steps) onSeen(steps, async () => {
    for (const li of $$("li", steps)) { await wait(260); li.classList.add("on"); }
  }, 0.3);

  /* ---------- Microinteracciones ---------- */
  if (!RM && matchMedia("(hover: hover)").matches) {
    $$(".magnet").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
    $$(".tile").forEach((el) => el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`); el.style.setProperty("--my", `${e.clientY - r.top}px`);
    }));
  }

  /* ---------- Vídeo de presentación: versión PC o móvil, con botón de sonido ---------- */
  const video = $(".reel__video");
  if (video) {
    video.src = matchMedia("(max-width: 900px)").matches ? video.dataset.movil : video.dataset.pc;
    onSeen(video, () => video.play().catch(() => {}), 0.3);
    const snd = $(".reel__sound");
    snd.addEventListener("click", () => {
      video.muted = !video.muted;
      if (!video.muted) { video.currentTime = 0; video.play().catch(() => {}); }
      snd.textContent = video.muted ? "🔊 Activar sonido" : "Silenciar";
      snd.setAttribute("aria-pressed", String(!video.muted));
    });
  }

  /* ---------- Cabecera, progreso, parallax y sección activa ---------- */
  const top = $("#top"), bar = $(".progress span"), grid = $(".hero__grid");
  let lastY = 0, ticking = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--p", h > 0 ? y / h : 0);
    top.classList.toggle("is-scrolled", y > 20);
    top.classList.toggle("is-hidden", y > lastY && y > 400);
    if (grid && !RM) grid.style.setProperty("--py", `${y * 0.3}px`);
    lastY = y; ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  const links = $$(".nav a");
  const secIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main > section[id]").forEach((s) => secIO.observe(s));
})();
