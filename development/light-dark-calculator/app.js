const $ = (s) => document.querySelector(s),
  root = document.documentElement;
const T = [
  "brand",
  "bg",
  "surface",
  "text",
  "muted",
  "border",
  "field-border",
  "link",
  "accent",
  "accent-hover",
  "on-accent",
  "tint"
];
const N = {
  brand: "Your color",
  bg: "Page",
  surface: "Card",
  text: "Text",
  muted: "Muted text",
  border: "Border",
  "field-border": "Input border",
  link: "Link",
  accent: "Button",
  "accent-hover": "Button hover",
  "on-accent": "Button label",
  tint: "Badge"
};
// token, partner it sits on, minimum ratio
const P = {
  text: ["bg", 4.5],
  muted: ["bg", 4.5],
  "field-border": ["bg", 3],
  link: ["bg", 4.5],
  "on-accent": ["accent", 4.5],
  "accent-hover": ["on-accent", 4.5],
  tint: ["text", 4.5]
};

const probe = document.body.appendChild(document.createElement("i"));
const ctx = document
  .createElement("canvas")
  .getContext("2d", { willReadFrequently: true });
function paint(t) {
  probe.style.color = `var(--${t})`;
  ctx.fillStyle = "#000";
  ctx.fillStyle = getComputedStyle(probe).color;
  ctx.fillRect(0, 0, 1, 1);
  return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)];
}
const lum = ([r, g, b]) =>
  [r, g, b]
    .map((v) => {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    })
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => {
  const x = lum(a),
    y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const hex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");

$("#chips").innerHTML = T.map(
  (t) =>
    `<div class="chip" id="c-${t}"><div class="sw" style="--c:var(--${t})"></div><b>${N[t]}</b><i></i><s></s></div>`
).join("");

function refresh() {
  const col = {};
  T.forEach((t) => (col[t] = paint(t)));
  T.forEach((t) => {
    const c = $("#c-" + t),
      p = P[t];
    c.querySelector("i").textContent = hex(col[t]);
    const s = c.querySelector("s");
    if (p) {
      const r = ratio(col[t], col[p[0]]);
      s.textContent =
        r.toFixed(2) +
        (t === "accent-hover"
          ? " to 1 with label"
          : " to 1 on " + N[p[0]].toLowerCase());
      s.dataset.ok = r >= p[1] ? "yes" : "no";
      s.style.color = r >= p[1] ? "" : "";
    } else {
      s.textContent = "Fill";
      s.dataset.ok = "yes";
    }
    const sw = c.querySelector(".sw");
    if (t === "on-accent") {
      sw.textContent = "Aa";
      sw.style.color = "var(--on-accent)";
      sw.style.background = "var(--accent)";
    }
    if (t === "accent-hover") {
      sw.textContent = "Aa";
      sw.style.color = "var(--on-accent)";
    }
    if (t === "text" || t === "muted" || t === "link") {
      sw.textContent = "Aa";
      sw.style.color = `var(--${t})`;
      sw.style.background = "var(--bg)";
    }
  });
}
let raf;
const queue = () => {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(refresh);
};

function setBrand(v, glide) {
  if (glide) {
    root.classList.add("glide");
    setTimeout(() => root.classList.remove("glide"), 700);
  }
  root.style.setProperty("--brand", v);
  $("#hex").textContent = v.toUpperCase();
  $("#code").textContent = `:root { --brand: ${v.toLowerCase()}; }`;
  $("#pick").value = v;
  document
    .querySelectorAll("#presets button")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.c === v.toLowerCase()))
    );
  try {
    localStorage.setItem("brand", v);
  } catch {}
  queue();
  setTimeout(refresh, glide ? 720 : 0);
}
$("#pick").addEventListener("input", (e) => setBrand(e.target.value, false));
$("#presets").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) setBrand(b.dataset.c, true);
});

document.querySelector(".seg").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  document
    .querySelectorAll(".seg button")
    .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  root.dataset.theme = b.dataset.t;
  queue();
});

let saved;
try {
  saved = localStorage.getItem("brand");
} catch {}
setBrand(saved || "#2b8a6e", false);