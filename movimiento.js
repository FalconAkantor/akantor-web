/* © 2026 Akantor. Todos los derechos reservados. */
(() => {
"use strict";
const $ = id => document.getElementById(id), raiz = document.documentElement;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = x => x * x * (3 - 2 * x);
const mil = n => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, ".");
const dos = n => String(n).padStart(2, "0");
const pideQuieto = matchMedia("(prefers-reduced-motion: reduce)");
let quieto = pideQuieto.matches;

/* ---------- piezas repetidas ---------- */
const ONDA = [18, 34, 60, 82, 48, 30, 66, 95, 72, 40, 22, 54, 88, 100, 64, 38, 26, 50, 78, 92, 58, 34, 20, 44, 70, 84, 52, 30];
$("onda").innerHTML = ONDA.map((h, i) => `<i style="--h:${h};--i:${i}"></i>`).join("");
$("meses").innerHTML = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]
  .map((m, i) => `<div style="--i:${i};--o:${(i * 5) % 12};--r:${[-14, 9, -6, 17, -11, 7][i % 6]}"><b>497 €</b><span>${m}</span></div>`).join("");
$("orden").innerHTML = [["¿Qué es tu negocio?", "Negocio", "Estudio de pilates"], ["¿Qué vendes y a cuánto?", "Precio", "Bono de 8 clases, 72 €"], ["¿Quién encaja contigo?", "Tu cliente", "Quien empieza de cero"], ["¿Y quién no?", "No encaja", "Quien quiere competir"],
  ["¿Qué te dicen siempre?", "Objeción", "«Luego nunca voy»"], ["¿Cómo escribes tú?", "Tu voz", "De tú, corto, al grano"], ["¿De qué no se habla?", "Límite", "Lesiones: te avisa a ti"], ["¿Cómo acaba la venta?", "Cierre", "Cita en tu calendario"]]
  .map(([p, a, b], i) => `<div style="--i:${i}"><p class="cru"><span>${p}</span><span>${dos(i + 1)}</span></p><p class="lim"><em>${a}</em><b>${b}</b></p></div>`).join("");
const LLENO = ["11010", "10111", "01101", "11011", "10100", "01000", "11010"];
$("semana").innerHTML = ["L", "M", "X", "J", "V"].map(d => `<em>${d}</em>`).join("") + LLENO.flatMap((f, y) => [...f].map((c, x) =>
  y === 5 && x === 3 ? `<i class="nu"><span>Lucía</span><span>18:00</span></i>` : `<i class="${c === "1" ? "oc" : y === 4 && x === 4 ? "of" : ""}"></i>`)).join("");

/* ---------- la conversación de madrugada ---------- */
const NOCHE = [
  ["p", `<span aria-hidden="true">${ONDA.map(h => `<i style="--h:${h}"></i>`).join("")}</span>0:09`, "Quiero volver a moverme, pero me da un poco de vergüenza."],
  ["a", "Eso le pasa a todo el mundo el primer día. Aquí sois cuatro por clase y cada uno va a su ritmo."],
  ["a", "¿Qué te viene mejor, mañanas o tardes?"],
  ["p", "Tardes, salgo a las cinco. ¿Cuánto cuesta?"],
  ["a", "El bono de ocho clases son 72 €. Y la primera es de prueba, sin compromiso."],
  ["p", "Uf, es que luego nunca voy"],
  ["a", "Por eso empezamos solo con una. Tengo el jueves a las 18:00 o el viernes a las 17:00. ¿Cuál te guardo?"],
  ["p", "El jueves!!"],
  ["a", "Hecho: jueves a las 18:00. Trae calcetines, que lo demás lo pongo yo."]
];
$("hilo").innerHTML = NOCHE.map(([q, t, voz], i) => `<div class="${q}" style="--d:${(.04 + i * .083).toFixed(3)}">${voz ? `<div class="nv">${t}</div><small>Ha oído: «${voz}»</small>` : t}</div>`).join("");
const burbujas = [...$("hilo").children]; let topes = [], hueco = 0;
const mide = () => { topes = burbujas.map(b => [b.offsetTop, b.offsetHeight + 14, +b.style.getPropertyValue("--d")]); hueco = $("hilo").parentElement.clientHeight };

/* ---------- escenas que avanzan al bajar ---------- */
const escenas = [...document.querySelectorAll(".escena")], vagones = [...document.querySelectorAll(".vagon")];
escenas.forEach(e => e.style.setProperty("--alto", e.dataset.alto));
const AL_AVANZAR = {
  gancho(p) { $("gNum").textContent = mil(497 * lim(Math.floor(p * 28 + .5), 1, 12)) },
  noche(p) {
    $("reloj").textContent = "03:" + (12 + Math.floor(lim(p / .76) * 7)); $("nocN").textContent = Math.round(86 * lim((p - .56) / .1));
    const fin = topes.reduce((m, [a, h, d]) => Math.max(m, p > d ? a + h * lim((p - d) * 46) : 0), 0);
    $("hilo").style.transform = `translateY(${-Math.max(0, fin - hueco).toFixed(1)}px)`;
  },
  como(p) {
    const n = vagones.length, t = Math.min(p * n, n - .001), i = Math.floor(t), x = i + (i < n - 1 ? suave(lim((t - i - .68) / .32)) : 0);
    $("tren").style.transform = `translateX(${-x * 100 / n}%)`;
    vagones.forEach((v, j) => v.style.setProperty("--k", lim((t - j + .22) / .72).toFixed(4)));
    $("n3").textContent = Math.round(86 * lim(((t - 2 + .22) / .72 - .12) * 1.5));
  }
};
let pedido = 0;
function avanza() {
  pedido = 0; const alto = innerHeight;
  for (const e of escenas) {
    const r = e.getBoundingClientRect(); if (!quieto && (r.top > alto * 1.2 || r.bottom < -alto * .2)) continue;
    const p = quieto ? 1 : lim(-r.top / Math.max(1, r.height - alto));
    e.style.setProperty("--p", p.toFixed(4)); AL_AVANZAR[e.id]?.(p);
  }
  if (quieto) vagones.forEach(v => v.style.setProperty("--k", 1));
}
const pide = () => { pedido ||= requestAnimationFrame(avanza) };
addEventListener("scroll", pide, { passive: true }); addEventListener("resize", () => { mide(); pide() });
mide(); document.fonts?.ready.then(() => { mide(); pide() });

const vistas = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visto"); vistas.unobserve(e.target) } }), { threshold: .25 });
document.querySelectorAll("h1,.final h2").forEach(h => vistas.observe(h));

/* ---------- figuras macizas que se convierten unas en otras ---------- */
// Cada figura es una lista de piezas [contorno, fondo, color]: g gris, c coral, n carbón, h hueso, v verde. Se dibujan de atrás adelante.
const TAU = Math.PI * 2, PTS = 72;
const O = (x, y, a, b = a, n = 36, d = 0, h = TAU) => Array.from({ length: n }, (_, i) => { const t = d + (h - d) * i / (h - d === TAU ? n : n - 1); return [x + a * Math.cos(t), y + b * Math.sin(t)] });
const R = (x, y, w, h, r = 0) => r ? [[x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2], [x + w - r, y + r, 3]].flatMap(([a, b, q]) => O(a, b, r, r, 7, q * TAU / 4, (q + 1) * TAU / 4)) : [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const S = (p, abierta) => { const n = p.length, s = [], c = i => p[abierta ? lim(i, 0, n - 1) : (i + n) % n]; for (let i = 0; i < n - (abierta ? 1 : 0); i++) for (let k = 0, q = Math.max(3, Math.floor(60 / n)); k < q; k++) { const t = k / q, [a, b, d, e] = [c(i - 1), c(i), c(i + 1), c(i + 2)]; s.push([0, 1].map(j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t))) } if (abierta) s.push(p[n - 1]); return s };
const raya = (...p) => [[...p, ...p.slice(1, -1).reverse()], 0, "g"];
const tubo = (p, g) => { const l = [], r = []; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], u = (x, y) => { const m = Math.hypot(y[0] - x[0], y[1] - x[1]) || 1; return [(x[1] - y[1]) / m, (y[0] - x[0]) / m] }, n = i ? u(a, q) : u(q, b), o = i < p.length - 1 ? u(q, b) : n, k = g / 2 / Math.max(.4, (1 + n[0] * o[0] + n[1] * o[1]) / 2) / 2, x = (n[0] + o[0]) * k, y = (n[1] + o[1]) * k; l.push([q[0] + x, q[1] + y]); r.unshift([q[0] - x, q[1] - y]) }); return [...l, ...r] };
const gira = (ps, a, x = 0, y = 0) => ps.map(([p, ...r]) => [p.map(([u, v]) => [x + (u - x) * Math.cos(a) - (v - y) * Math.sin(a), y + (u - x) * Math.sin(a) + (v - y) * Math.cos(a)]), ...r]);
const rueda = (x, y, r, f = 0) => [[O(x, y, r), f, "n"], [O(x, y, r * .5), 0, "h"]];
const globo = (x, y, w, h, r, cola) => { const p = R(x, y, w, h, r); return [...p.slice(0, 21), [cola, y], [cola - .14, y - .42], [cola + .42, y], ...p.slice(21)] };
const estrella = (x, y, a, b = a * .42, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const t = TAU / 4 + i * TAU / n / 2, r = i % 2 ? b : a; return [x + r * Math.cos(t), y + r * Math.sin(t)] });
const euro = (x, y, r, g, c) => [[tubo(O(x + r * .15, y, r, r, 20, .75, TAU - .75), g), 0, c], ...[-.24, .24].map(d => [tubo([[x - r * 1.25, y + r * d], [x + r * .35, y + r * d]], g * .8), 0, c])];
const superelipse = (x, y, r, n = 4, giro = .07) => Array.from({ length: 48 }, (_, i) => { const t = i / 48 * TAU, c = Math.cos(t), s = Math.sin(t), a = r * Math.sign(c) * Math.abs(c) ** (2 / n), b = r * Math.sign(s) * Math.abs(s) ** (2 / n); return [x + a * Math.cos(giro) - b * Math.sin(giro), y + a * Math.sin(giro) + b * Math.cos(giro)] });
const tijera = l => gira([[[[-.11, -.05], [.11, -.05], [.03 * l, 1.35], [-.02 * l, 1.32]], .25, "h"], [tubo([[0, .05], [.02 * l, -.35]], .17), .25, "n"], [O(.05 * l, -.68, .36, .4), .35, "c"], [O(.05 * l, -.68, .2, .24), 0, "g"]], -.46 * l);
const buscador = (x, y) => [[R(x, y, .56, .56), 0, "n"], [R(x + .1, y + .1, .36, .36), 0, "h"], [R(x + .18, y + .18, .2, .2), 0, "c"]];
const FIGURAS = {
  "Tus mensajes": [[globo(-.3, .2, 1.65, 1, .28, .55), .5, "h"], raya([.05, .92], [1.05, .92]), raya([.62, .66], [1.05, .66]), [globo(-1.3, -.6, 1.85, 1.15, .32, -.85), .8, "c"], ...[-.85, -.4, .05].map(x => [O(x, 0, .13, .13, 20), 0, "n"])],
  "Tu WhatsApp": [[globo(-1.15, -.6, 2.3, 1.55, .45, -.72), 1, "v"], [tubo([[-.66, .2], [-.32, -.14], [.26, .52]], .17), 0, "h"], [tubo([[-.04, -.02], [.06, -.12], [.66, .52]], .17), 0, "h"]],
  "Tus audios": [[R(-.42, -1.08, .84, .18, .08), .7, "n"], [R(-.07, -.95, .14, .5), .2, "n"], [tubo(O(0, .12, .66, .66, 22, Math.PI, TAU), .13), .3, "n"], [R(-.4, -.2, .8, 1.45, .4), .7, "c"], ...[.62, .42, .22].map(y => raya([-.4, y], [.4, y])), [R(-.14, -.05, .28, .1, .05), 0, "h"]],
  "Tu peluquería": [...tijera(-1), ...tijera(1), [O(0, 0, .09, .09, 16), 0, "n"]],
  "Tu gimnasio": [[R(-1.35, -.09, 2.7, .18, .06), .4, "h"], ...[[-1.12, .42, "n"], [-.86, .68, "c"], [.62, .68, "c"], [.88, .42, "n"]].map(([x, h, c]) => [R(x, -h, .24, h * 2, .08), 1.8, c])],
  "Tus fotos": [[[[-.5, .6], [-.34, .95], [.34, .95], [.5, .6]], 1, "n"], [R(-.98, .66, .34, .16, .05), .6, "c"], [R(-1.2, -.75, 2.4, 1.45, .2), 1, "h"], raya([-1.2, .32], [-.6, .32]), raya([.6, .32], [1.2, .32]), [O(0, -.03, .6), .5, "n"], [O(0, -.03, .43), 0, "g"], [O(0, -.03, .24), 0, "c"], [O(-.1, .1, .07, .07, 14), 0, "h"], [R(.76, .42, .26, .16, .05), 0, "c"]],
  "Tu cita": [[R(-1.1, -.95, 2.2, 1.75, .1), .9, "h"], [R(-1.1, .4, 2.2, .42, .1), 0, "c"], ...[-.6, .6].map(x => [R(x - .06, .62, .12, .42, .05), 0, "n"]), ...[0, 1, 2].flatMap(j => [0, 1, 2, 3, 4].map(i => [R(-.93 + i * .39, .04 - j * .4, .28, .26, .03), 0, j === 1 && i === 3 ? "c" : (j * 5 + i) % 3 ? "n" : "g"]))],
  "Tu venta": gira([[tubo(S([[-.86, .02], [-1.15, .5], [-1.05, 1], [-1.4, 1.25]], true), .06), 0, "n"], [[[-1.25, 0], [-.62, .72], [1.2, .72], [1.2, -.72], [-.62, -.72]], .8, "c"], [O(-.82, 0, .14, .14, 20), 0, "g"], ...euro(.3, 0, .36, .13, "h")], -.22),
  "Tu clínica": [[tubo([[-.35, .5], [-.35, .85], [.35, .85], [.35, .5]], .13), 0, "n"], [R(-1.05, -.85, 2.1, 1.42, .16), 1.3, "h"], [[[-.17, .37], [.17, .37], [.17, .03], [.51, .03], [.51, -.31], [.17, -.31], [.17, -.65], [-.17, -.65], [-.17, -.31], [-.51, -.31], [-.51, .03], [-.17, .03]], .25, "c"]],
  "Tu restaurante": [[R(-.95, -.85, 1.9, .36, .16), 1.2, "c"], [R(-1.02, -.5, 2.04, .28, .13), 1.2, "n"], [[[-1, -.2], [-.65, -.45], [-.3, -.2], [.1, -.2], [.45, -.5], [.8, -.2], [1, -.2], [1, -.12], [-1, -.12]], .8, "h"], [S(Array.from({ length: 12 }, (_, i) => [-1.05 + i * .19, i % 2 ? -.12 : .02]).concat([[1.05, .14], [-1.05, .14]])), 1, "g"], [[...O(0, .1, 1, .78, 30, 0, Math.PI), [-.95, .04], [.95, .04]], 1.2, "c"], ...[[-.5, .45], [-.15, .66], [.2, .45], [.5, .55], [-.2, .3]].map(([x, y]) => [O(x, y, .08, .045, 16), 0, "h"])],
  "Tu tienda": [[R(-1.05, -1, 2.1, 1.25), 1, "h"], [R(.3, -1, .5, .92), 0, "n"], [O(.7, -.55, .04, .04, 12), 0, "c"], [R(-.85, -.65, .9, .57), 0, "g"], raya([-.4, -.65], [-.4, -.08]), ...[0, 1, 2, 3, 4, 5].map(i => [[[-.95 + i * .3166, .95], [-.95 + (i + 1) * .3166, .95], [-1.2 + (i + 1) * .4, .3], ...O(-1 + i * .4, .3, .2, .16, 8, 0, -Math.PI).slice(1, -1), [-1.2 + i * .4, .3]], .5, i % 2 ? "h" : "c"])],
  "Tu academia": [[[[-.68, .1], [-.68, -.42], ...O(0, -.42, .68, .26, 12, Math.PI, TAU).slice(1, -1), [.68, -.42], [.68, .1]], .5, "c"], [[[0, .82], [1.4, .28], [0, -.26], [-1.4, .28]], .25, "n"], [tubo([[0, .28], [1.02, .1], [1.02, -.42]], .06), 0, "h"], [[[.94, -.4], [1.1, -.4], [1.16, -.85], [.88, -.85]], .15, "c"], [O(0, .28, .1, .05, 16), 0, "h"]],
  "Tu inmobiliaria": [[R(-1, -.9, 2, 1.05), 3, "h"], [[[-1.2, .1], [1.2, .1], [0, 1]], 3, "c"], [[[.85, .92], [1.1, .72], [1.1, 1.35], [.85, 1.35]], .5, "n"], [R(-.2, -.9, .4, .66), 0, "n"], ...[-.8, .4].flatMap(x => [[R(x, -.5, .4, .4), 0, "g"], raya([x + .2, -.5], [x + .2, -.1]), raya([x, -.3], [x + .4, -.3])]), [O(0, .45, .15), 0, "h"]],
  "Tu reforma": gira([[tubo([[.8, .78], [1.22, .78], [1.22, .2], [.05, .2], [.05, -.2]], .11), .2, "n"], [R(-1.05, .48, 1.95, .62, .14), 1.2, "c"], [R(-.98, .56, .1, .46, .04), 0, "h"], [R(-.1, -1.25, .3, 1.1, .13), .5, "h"], [O(.05, -1.08, .06, .06, 14), 0, "n"]], -.18),
  "Tu taller": [[[[-.72, .05], [-.38, .58], [.4, .58], [.85, .05]], 1.8, "h"], [S([[-1.3, -.4], [-1.32, -.05], [-1, .1], [0, .1], [.85, .1], [1.3, -.08], [1.36, -.4], [0, -.45]]), 1.8, "c"], [[[-.54, .13], [-.3, .48], [-.03, .48], [-.03, .13]], 0, "n"], [[[.06, .13], [.06, .48], [.35, .48], [.64, .13]], 0, "n"], raya([.02, .1], [.02, -.38]), [R(.1, -.06, .18, .05), 0, "n"], [O(1.2, -.13, .1, .07, 18), 0, "h"], ...rueda(-.75, -.45, .29), ...rueda(.8, -.45, .29)],
  "Tu veterinario": [[[[-.85, .25], [-.8, 1.05], [-.2, .68]], .5, "n"], [[[.2, .68], [.8, 1.05], [.85, .25]], .5, "n"], [O(0, 0, .98, .8), .5, "h"], ...[-.4, .4].flatMap(x => [[O(x, .12, .17, .21), 0, "n"], [O(x + .05, .2, .05, .06, 14), 0, "h"]]), [[[-.1, -.16], [.1, -.16], [0, -.28]], 0, "c"], raya(...S([[-.22, -.36], [-.1, -.43], [0, -.28], [.1, -.43], [.22, -.36]], true)), ...[-1, 1].flatMap(l => [-.12, -.28].map(y => raya([l * .55, y - .04], [l * 1.25, y * 1.6 + .1])))],
  "Tu floristería": [[tubo([[0, -.3], [0, .55]], .09), 0, "n"], [S([[0, -.05], [.3, .22], [.68, .2], [.4, -.08]]), .15, "n"], [S([[0, .08], [-.3, .36], [-.66, .34], [-.38, .04]]), .15, "n"], ...Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU + .22; return [O(.42 * Math.cos(a), .82 + .42 * Math.sin(a), .22, .22, 20), .25, i % 2 ? "h" : "h"] }), [O(0, .82, .27), .15, "c"], [[[-.52, -.32], [.52, -.32], [.38, -1.12], [-.38, -1.12]], .7, "c"], [R(-.62, -.4, 1.24, .24, .05), .8, "n"]],
  "Tu anuncio": gira([[tubo([[-.52, -.2], [-.36, -.9]], .24), .3, "n"], [R(-1.12, -.24, .5, .62, .12), .5, "h"], [[[-.66, .4], [.7, .98], [.7, -.84], [-.66, -.26]], .5, "c"], [O(.7, .07, .2, .91), 0, "n"], [O(.72, .07, .09, .42), 0, "h"], ...[[.42, .55], [.62, .68]].map(([r, a]) => [tubo(O(.78, .07, r, r, 10, -a, a), .07), 0, "n"])], .16),
  "Tu cafetería": [[O(0, -.8, 1.15, .17), .3, "h"], [O(.68, .02, .42, .4), .6, "c"], [O(.68, .02, .22, .21), 0, "g"], [[[-.75, .5], [.75, .5], [.68, -.35], [.42, -.76], [-.42, -.76], [-.68, -.35]], 0, "c"], [O(0, .5, .75, .15), 0, "n"], ...[-.35, 0, .35].map(x => raya(...S([[x, .75], [x + .1, .92], [x - .1, 1.1], [x, 1.3]], true)))],
  "Tus reels": [[R(-1.15, -.95, 2.3, 1.3, .08), .9, "n"], [[[-.24, -.62], [-.24, .06], [.4, -.28]], .15, "c"], ...gira([[R(-1.15, .4, 2.3, .34, .04), .9, "h"], ...[0, 1, 2, 3].map(i => [[[-1.0 + i * .58, .4], [-.72 + i * .58, .4], [-.58 + i * .58, .74], [-.86 + i * .58, .74]], 0, "n"])], .16, -1.15, .4), [O(-1.02, .47, .07, .07, 14), 0, "c"]],
  "Tus uñas": [[R(-.5, -1.1, 1, 1.05, .2), .8, "c"], [R(-.32, -.8, .18, .5, .08), 0, "h"], [R(-.18, -.08, .36, .16), .3, "g"], [[[-.24, .06], [.24, .06], [.15, 1.25], [-.15, 1.25]], .4, "n"]],
  "Tu dentista": [[S([[-.02, .52], [.42, .78], [.86, .6], [.9, .1], [.66, -.36], [.56, -1.02], [.3, -1.08], [.14, -.42], [-.14, -.42], [-.3, -1.08], [-.56, -1.02], [-.66, -.36], [-.9, .1], [-.86, .6], [-.42, .78]]), .8, "h"], [estrella(.98, .92, .34, .1, 4), .15, "c"], raya(...S([[-.62, .42], [-.66, .16], [-.54, -.12]], true))],
  "Tu agencia de viajes": gira([[[[-.1, .3], [.1, .3], [1.25, -.32], [1.25, -.52], [.1, -.22], [-.1, -.22], [-1.25, -.52], [-1.25, -.32]], .5, "c"], [[[-.08, -.78], [.08, -.78], [.52, -1.06], [.52, -1.2], [-.52, -1.2], [-.52, -1.06]], .4, "c"], [S([[0, 1.3], [.15, 1.02], [.18, .4], [.17, -.5], [.05, -1.25], [-.05, -1.25], [-.17, -.5], [-.18, .4], [-.15, 1.02]]), .8, "h"], [[[-.11, .98], [.11, .98], [.08, 1.12], [-.08, 1.12]], 0, "n"], ...[.6, .35, .1, -.15, -.4].map(y => [O(0, y, .055, .055, 14), 0, "n"]), ...[-.62, .62].map(x => [R(x - .08, -.12, .16, .34, .07), .3, "n"])], -.95),
  "Tu QR": [[R(-1.05, -1.05, 2.1, 2.1, .1), .9, "h"], ...buscador(-.88, .32), ...buscador(.32, .32), ...buscador(-.88, -.88), ...[[.0, .7], [.0, .32], [-.2, .08], [.2, .08], [.6, .08], [-.7, .08], [0, -.32], [.4, -.32], [.72, -.12], [.2, -.72], [.6, -.72], [-.2, -.52], [.4, -.52], [.72, -.4]].map(([x, y], i) => [R(x, y, .16, .16), 0, i % 5 === 3 ? "c" : "n"])],
  "Tu pastelería": [...[-.42, 0, .42].flatMap(x => [[R(x - .05, .3, .1, .45), 0, "h"], [S([[x, .98], [x + .06, .84], [x, .78], [x - .06, .84]]), 0, "c"]]), [R(-.72, -.18, 1.44, .52, .08), 1, "h"], [R(-1.05, -.85, 2.1, .7, .08), 1, "c"], [[[-1.05, -.15], [1.05, -.15], [1.05, -.35], ...S(Array.from({ length: 9 }, (_, i) => [1.05 - i * .2625, i % 2 ? -.52 : -.35]), true), [-1.05, -.35]], 0, "h"], [O(0, -1, 1.35, .13), 0, "n"]],
  "Tus noches": [[[...O(-.1, 0, 1.05, 1.05, 34, .7955, TAU - .7955), ...O(.42, 0, .78, .78, 26, TAU - 1.2914, 1.2914).slice(1, -1)], .6, "h"], [estrella(.62, .55, .3), .2, "c"], [estrella(1.05, -.1, .17), .15, "c"], [estrella(.5, -.5, .13), .1, "n"]],
  "Tu despertador": [...[-1, 1].flatMap(l => [[tubo([[l * .5, -.75], [l * .78, -1.12]], .14), .2, "n"], ...gira([[[...O(l * .62, .72, .36, .36, 14, 0, Math.PI)], .5, "n"]], -l * .62, l * .62, .72)]), [R(-.09, .88, .18, .26, .06), .2, "n"], [O(0, -.05, .95), .8, "c"], [O(0, -.05, .74), 0, "h"], ...[0, 1, 2, 3].map(i => [O(.6 * Math.cos(i * TAU / 4), -.05 + .6 * Math.sin(i * TAU / 4), .05, .05, 12), 0, "n"]), [tubo([[0, .4], [0, -.05], [.34, -.22]], .1), 0, "n"], [O(0, -.05, .08, .08, 14), 0, "c"]],
  "Tus avisos": [[[[-1.35, .12], [1.35, 1.02], [-.28, -.28]], .25, "h"], [[[-.28, -.28], [1.35, 1.02], [-.16, -.98], [-.3, -.6]], .1, "n"], [[[.1, -.36], [1.35, 1.02], [.62, -.92]], .25, "c"]],
  "Tu ordenador": [[R(-.5, -1.12, 1, .16, .05), .7, "n"], [R(-.14, -1, .28, .4), .3, "g"], [R(-1.4, -.68, 2.8, 1.75, .14), .7, "n"], [R(-1.26, -.54, 2.52, 1.47, .06), 0, "h"], [globo(-1.05, .36, 1.25, .46, .15, -.8), 0, "g"], [globo(-.2, -.06, 1.25, .46, .15, .55), 0, "c"]],
  "Tu Nubi": [[superelipse(0, 0, 1.12), 1, "c"], ...gira([[R(-.52, -.12, .26, .62, .12), 0, "n"], [R(.2, -.06, .23, .5, .1), 0, "n"]], .05)]
};
// Prepara: mismo tamaño, centradas y todas con el mismo número de puntos, conservando las esquinas.
const FONDO = [.21, .13], COLOR = { g: [185, 185, 185], c: [255, 88, 65], n: [32, 32, 32], h: [239, 236, 229], v: [37, 211, 102] };
const FIGS = Object.entries(FIGURAS).map(([nombre, piezas]) => {
  const xs = [], ys = []; piezas.forEach(([p, f]) => p.forEach(([x, y]) => { xs.push(x, x + f * FONDO[0]); ys.push(y, y + f * FONDO[1]) }));
  const a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), e = Math.min(3 / (b - a), 2.1 / (d - c));
  return [nombre, piezas.map(([p, f, col]) => {
    let q = p.map(([x, y]) => [(x - (a + b) / 2) * e, (y - (c + d) / 2) * e, 1]);
    if (q.reduce((s, u, i) => { const v = q[(i + 1) % q.length]; return s + u[0] * v[1] - v[0] * u[1] }, 0) < 0) q.reverse();
    const ini = q.reduce((m, u, i) => u[0] + u[1] < q[m][0] + q[m][1] ? i : m, 0); q = [...q.slice(ini), ...q.slice(0, ini)];
    if (q.length > 24) q.forEach(u => u[2] = 0);
    if (q.length > PTS) q = Array.from({ length: PTS }, (_, i) => q[Math.floor(i * q.length / PTS)]);
    while (q.length < PTS) { let m = 0, l = -1; q.forEach((u, i) => { const v = q[(i + 1) % q.length], k = Math.hypot(u[0] - v[0], u[1] - v[1]); if (k > l + 1e-9) { l = k; m = i } }); const u = q[m], v = q[(m + 1) % q.length]; q.splice(m + 1, 0, [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, 0]) }
    return { p: q, f: f * e, c: COLOR[col], o: q.reduce((s, u) => [s[0] + u[0] / q.length, s[1] + u[1] / q.length], [0, 0]) };
  })];
});
const figura = n => FIGS.find(f => f[0] === n)[1];
const nace = z => ({ p: z.p.map(() => [z.o[0], z.o[1], 0]), f: 0, c: z.c });
// Dibuja la figura A a medio camino (m, de 0 a 1) de convertirse en B.
function dibuja(cv, A, B, m, anchoMax = .285, altoMax = .37) {
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1), clave = [A[0].o, B[0].o, m, w, h, d].join(); if (!w || !h || cv.pintado === clave) return; cv.pintado = clave;
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d) }
  const cx = cv.getContext("2d"); cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, w, h); cx.strokeStyle = "#202020"; cx.lineJoin = "round";
  const n = m ? Math.max(A.length, B.length) : A.length, e = Math.min(w * anchoMax, h * altoMax), fino = e < 200 ? .6 : .8, grueso = e < 200 ? 1.6 : 2.2;
  for (let z = 0; z < n; z++) {
    const a = A[z] || nace(B[z]), b = B[z] || nace(A[z]), k = m ? suave(lim(m * 1.5 - z / n * .5)) : 0, mez = (x, y) => x + (y - x) * k;
    if (k === 0 && !A[z] || k === 1 && !B[z]) continue;
    const p = a.p.map((u, q) => [w / 2 + mez(u[0], b.p[q][0]) * e, h / 2 - mez(u[1], b.p[q][1]) * e]), f = mez(a.f, b.f), fx = f * FONDO[0] * e, fy = -f * FONDO[1] * e;
    cx.fillStyle = `rgb(${a.c.map((x, q) => Math.round(mez(x, b.c[q])))})`;
    if (f > .01) {
      cx.beginPath(); p.forEach((u, q) => { const s = p[(q + 1) % PTS], o = [u, s, [s[0] + fx, s[1] + fy], [u[0] + fx, u[1] + fy]]; if ((s[0] - u[0]) * fy - (s[1] - u[1]) * fx < 0) o.reverse(); o.forEach((r, y) => y ? cx.lineTo(...r) : cx.moveTo(...r)); cx.closePath() });
      const relleno = cx.fillStyle; cx.fillStyle = "#b9b9b9"; cx.fill(); cx.fillStyle = relleno;
      cx.lineWidth = fino; cx.globalAlpha = .55; cx.beginPath(); p.forEach(u => { cx.moveTo(...u); cx.lineTo(u[0] + fx, u[1] + fy) }); cx.stroke(); cx.globalAlpha = 1;
      cx.lineWidth = grueso * .7; cx.beginPath(); p.forEach((u, q) => { if ((k < .5 ? a : b).p[q][2]) { cx.moveTo(...u); cx.lineTo(u[0] + fx, u[1] + fy) } }); p.forEach((u, q) => cx[q ? "lineTo" : "moveTo"](u[0] + fx, u[1] + fy)); cx.closePath(); cx.stroke();
    }
    cx.beginPath(); p.forEach((u, q) => cx[q ? "lineTo" : "moveTo"](...u)); cx.closePath(); cx.fill(); cx.lineWidth = grueso; cx.stroke();
  }
}

/* ---------- la figura grande de la portada ---------- */
const lienzo = $("figuras"), CICLO = 2800, CAMBIO = 1150;
let visible = true, cuadro = 0, reloj = 0, antes = 0, figVista = -1;
const lista = document.querySelectorAll(".lista li");
function pinta(t) {
  const i = Math.floor(t / CICLO) % FIGS.length, j = (i + 1) % FIGS.length, m = lim((t % CICLO - (CICLO - CAMBIO)) / CAMBIO), v = m > .5 ? j : i, l = Math.floor(t / 1100) % lista.length;
  if (v !== figVista) { figVista = v; $("figN").textContent = dos(v + 1); $("figT").textContent = FIGS[v][0] }
  lista.forEach((x, k) => x.classList.toggle("on", k === l));
  dibuja(lienzo, FIGS[i][1], FIGS[j][1], m);
}
function bucle(t) { cuadro = 0; if (quieto || !visible || document.hidden) return; reloj += lim(t - antes, 0, 60); antes = t; pinta(reloj); cuadro = requestAnimationFrame(bucle) }
function arranca() { if (!cuadro && !quieto && visible) { antes = performance.now(); cuadro = requestAnimationFrame(bucle) } }
new IntersectionObserver(([e]) => { visible = e.isIntersecting; arranca() }).observe(lienzo);
document.addEventListener("visibilitychange", arranca);
const fotos = [...document.querySelectorAll("canvas[data-fig]")], medidas = new ResizeObserver(() => { if (quieto) pinta(reloj); fotos.forEach(f => dibuja(f, figura(f.dataset.fig), figura(f.dataset.fig), 0, .27, .36)); pintaNegocio() });

/* ---------- apuntes que corren en la columna ---------- */
const GENTE = ["Lucía", "Marcos", "Noa", "Iván", "Paula", "Hugo", "Sara", "Adrián", "Vera", "Nico"], HECHO = ["Audio oído", "Cita puesta", "Precio dado", "Duda resuelta", "Foto vista", "Te aviso", "Vuelve mañana", "Archivo enviado"];
let minuto = 192; const alAzar = l => l[Math.random() * l.length | 0];
const fila = () => { minuto = (minuto + 1 + (Math.random() * 6 | 0)) % 1440; return `${dos(minuto / 60 | 0)}:${dos(minuto % 60)}  ${alAzar(GENTE).padEnd(8)}${alAzar(HECHO)}` };
const filas = Array.from({ length: 5 }, fila), apuntes = $("apuntes"); apuntes.textContent = filas.join("\n");
setInterval(() => { if (quieto || !visible || document.hidden) return; filas.shift(); filas.push(fila()); apuntes.textContent = filas.join("\n") }, 900);

/* ---------- instagram y whatsapp: igual o distinto ---------- */
const NEGOCIOS = [
  ["Peluquería", "Tu peluquería", "Hola, ¿cuánto cuesta un corte con mechas?", ["¡Hola! 78 €, con el corte y el peinado.", "¿Las quieres suaves o que se noten?"], "Hola. Corte con mechas, 78 €, con el peinado incluido. Tengo hueco el jueves a las 17:00 o el viernes a las 10:30. ¿Cuál te guardo?"],
  ["Dentista", "Tu dentista", "¿Cuánto cuesta una limpieza?", ["¡Hola! 45 €, y se hace en media hora.", "¿Te viene mejor por la mañana o por la tarde?"], "Hola. La limpieza son 45 € y dura media hora. Puedes venir el martes a las 9:30 o el miércoles a las 18:00. ¿Cuál te apunto?"],
  ["Inmobiliaria", "Tu inmobiliaria", "¿Sigue libre el piso de dos habitaciones?", ["¡Sigue libre! 890 € al mes, con ascensor.", "¿Para cuándo lo necesitas?"], "Sí, sigue libre: dos habitaciones, ascensor, 890 € al mes. Se puede ver mañana a las 18:00 o el sábado a las 11:00. ¿Cuál te reservo?"],
  ["Academia", "Tu academia", "¿Tenéis inglés por las tardes?", ["¡Sí! A las 17:00 y a las 19:00, 65 € al mes.", "¿Es para ti o para un peque?"], "Sí, lunes y miércoles, a las 17:00 o a las 19:00. Son 65 € al mes, en grupos de ocho. ¿Te apunto a una clase de prueba?"],
  ["Restaurante", "Tu restaurante", "¿Hay mesa el sábado para seis?", ["¡Hay! A las 14:00 o a las 15:30.", "¿Celebráis algo?"], "Sí, el sábado para seis, a las 14:00 o a las 15:30. ¿Qué hora te va bien y a qué nombre la pongo?"],
  ["Reformas", "Tu reforma", "¿Cuánto cuesta reformar un baño?", ["Un baño completo, desde 4.900 €, con materiales.", "¿Me mandas una foto de cómo está ahora?"], "Un baño completo empieza en 4.900 €, con materiales. Mándame una foto y las medidas y te pongo visita esta semana."]
];
let negocio = 0, modo = "distinto", desde = 0, paso = 1;
const pintaNegocio = () => dibuja($("dosFig"), figura(NEGOCIOS[desde][1]), figura(NEGOCIOS[negocio][1]), paso === 1 ? 1 : paso, .27, .38);
function cambiaDibujo(n) {
  desde = negocio; negocio = n; const t0 = performance.now(); paso = quieto ? 1 : 0; pintaNegocio();
  const sigue = t => { if (negocio !== n) return; paso = lim((t - t0) / 800); pintaNegocio(); if (paso < 1) requestAnimationFrame(sigue) }; if (!quieto) requestAnimationFrame(sigue);
}
function hablan() {
  const [, , pregunta, ig, wa] = NEGOCIOS[negocio], hilo = r => [["p", pregunta], ...r.map(x => ["a", x])].map(([q, t], i) => `<p class="${q}" style="--i:${i}">${t}</p>`).join("");
  $("dIG").innerHTML = hilo(ig); $("dWA").innerHTML = hilo(modo === "igual" ? ig : [wa]);
  $("dosP").textContent = modo === "igual" ? "La entrenas una vez y habla con la misma voz en los dos sitios." : "En Instagram, cercana y a trocitos. En WhatsApp, al grano y en uno o dos mensajes.";
  document.querySelectorAll("[data-modo]").forEach(b => b.setAttribute("aria-pressed", b.dataset.modo === modo));
  document.querySelectorAll("#dosNeg button").forEach((b, i) => b.setAttribute("aria-pressed", i === negocio));
}
$("dosNeg").innerHTML = NEGOCIOS.map(([n]) => `<button type="button">${n}</button>`).join("");
document.querySelectorAll("#dosNeg button").forEach((b, i) => b.onclick = () => { if (i !== negocio) cambiaDibujo(i); hablan() });
document.querySelectorAll("[data-modo]").forEach(b => b.onclick = () => { modo = b.dataset.modo; hablan() });
hablan(); [lienzo, $("dosFig"), ...fotos].forEach(c => medidas.observe(c));

/* ---------- quieto o en marcha ---------- */
function ponQuieto(q) { quieto = q; raiz.classList.toggle("quieto", q); $("parar").textContent = q ? "Activar movimiento" : "Parar movimiento"; if (q) reloj = Math.floor((reloj + CAMBIO / 2) / CICLO) * CICLO; mide(); avanza(); q ? pinta(reloj) : arranca() }
$("parar").onclick = () => ponQuieto(!quieto); pideQuieto.addEventListener("change", e => ponQuieto(e.matches));

/* ---------- Nubi ---------- */
const bi = $("bi"), boca = $("globo");
addEventListener("pointermove", e => {
  if (quieto) return;
  const r = bi.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
  const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 260);
  bi.style.setProperty("--ox", dx / l * 6 * k + "px"); bi.style.setProperty("--oy", dy / l * 5 * k + "px");
}, { passive: true });
const DICE = {
  precio: ["No puede.", "Si un precio no está en tu lista, no sale. Se calla y te lo pregunta a ti.", "feliz"],
  robot: ["Dice que sí.", "Si se lo preguntan, contesta la verdad: es una IA que ayuda en tu negocio.", "feliz"],
  yo: ["Tú mandas.", "Escribe tú y ella se calla en ese chat. Cuando quieras, se lo devuelves.", "feliz"],
  conecta: ["Te llevo.", "Abro la pantalla, te señalo el botón y te pongo el vídeo justo en ese segundo.", "feliz"],
  secreto: ["Secreto.", "Te cuento todo lo que hago. Cómo lo hago, no.", "no"]
};
const botones = document.querySelectorAll(".bPreg button");
botones.forEach(b => b.onclick = () => {
  const [t, s, c] = DICE[b.dataset.q]; botones.forEach(x => x.setAttribute("aria-pressed", x === b));
  $("gloT").textContent = t; $("gloS").textContent = s; bi.dataset.c = ""; boca.classList.remove("salta"); void boca.offsetWidth; boca.classList.add("salta"); bi.dataset.c = c;
  if (innerWidth <= 900) boca.scrollIntoView({ block: "center", behavior: quieto ? "auto" : "smooth" });
});

/* ---------- calculadora ---------- */
const campos = ["iM", "iS", "iC", "iV", "iR"].map($), SETTER = 497, GRATIS = 1000, TARIFA = .0166, euros = n => mil(n) + "\u00a0€";
function calcula() {
  const [M, sin, compran, venta, R] = campos.map(c => +c.value), perdidos = M * sin / 100, mes = perdidos * compran / 100 * venta, meta = Math.max(0, M * R - GRATIS) * TARIFA;
  campos.forEach(c => c.style.setProperty("--v", (c.value - c.min) / (c.max - c.min) * 100 + "%"));
  const txt = [mil(M) + " personas", sin + "\u00a0%", String(compran), euros(venta), String(R)];
  ["oM", "oS", "oC", "oV", "oR"].forEach((o, i) => { $(o).textContent = txt[i]; campos[i].setAttribute("aria-valuetext", txt[i]) });
  const tope = 12 * Math.max(mes, SETTER, 1), alto = v => 415 - v / tope * 395, escalera = v => Array.from({ length: 12 }, (_, i) => [[i / 12 * 1000, alto(v * (i + 1))], [(i + 1) / 12 * 1000, alto(v * (i + 1))]]).flat().map(p => p.map(x => x.toFixed(1)).join(","));
  const a = escalera(mes), g = $("cSvg"); g.querySelector(".con").setAttribute("points", a.join(" ")); g.querySelector(".sin").setAttribute("points", escalera(SETTER).join(" ")); g.querySelector(".aho").setAttribute("points", ["0,415", ...a, "1000,415"].join(" "));
  $("rP").textContent = mil(perdidos) + (Math.round(perdidos) === 1 ? " persona" : " personas"); $("rA").textContent = euros(mes * 12);
  $("rW").textContent = meta ? (meta < 100 ? meta.toFixed(2).replace(".", ",") + "\u00a0€" : euros(meta)) + " al mes" : "Nada";
}
campos.forEach(c => c.addEventListener("input", calcula)); calcula();

/* ---------- vídeo y compartir ---------- */
const peli = $("peli"), formato = matchMedia("(max-width:700px) and (orientation:portrait)");
function ponVideo() { if (!peli.paused || peli.currentTime) return; const f = formato.matches ? "movil" : "pc"; peli.poster = `video/portada-${f}.jpg`; peli.src = `video/akantor-setter-${f}.mp4` }
ponVideo(); formato.addEventListener("change", ponVideo);
$("compartir").onclick = async () => {
  const url = location.href.split("#")[0];
  try { if (navigator.share) await navigator.share({ title: document.title, url }); else { await navigator.clipboard.writeText(url); $("compT").textContent = "Enlace copiado"; setTimeout(() => $("compT").textContent = "Compartir", 2500) } }
  catch (e) { if (e.name !== "AbortError") $("compT").textContent = "Copia la dirección de arriba" }
};

ponQuieto(quieto);
})();
