/* Copyright (c) 2026 Drew Gislason */
/* Transliterate the Norwegian win line into the game's Elder Futhark
   and draw it with the same straight-cut SVG paths as the tiles.
   Noto Sans Runic has zero-width metrics in WebKit, so a font string
   stacks on itself — the title already works around this with SVG. */
(function () {
  "use strict";

  const LATIN = "Du vant! Godt gjort!";

  /* V and W both use Wunjo (ᚹ), the usual Elder Futhark choice for the
     /v/ sound in a word like "vant". Digraphs: th → Thurizaz, ng → Ingwaz. */
  const LETTER = {
    a: "Ansuz", b: "Berkano", c: "Kanu", d: "Dagaz", e: "Ehwaz",
    f: "Fehu", g: "Gebo", h: "Hagall", i: "Ice", j: "Jera",
    k: "Kanu", l: "Laguz", m: "Mannaz", n: "Nyedis", o: "Othala",
    p: "Pertho", q: "Kanu", r: "Raido", s: "Sowull", t: "Telwaz",
    u: "Urus", v: "Wunjo", w: "Wunjo", x: "Kanu", y: "Jera", z: "Ælgiz"
  };

  function defFor(name) {
    return RUNE_DEFS.find(function (d) { return d.name === name; }) || null;
  }

  function tokens(text) {
    const lower = text.toLowerCase();
    const out = [];
    for (let i = 0; i < lower.length; i++) {
      const a = lower[i], b = lower[i + 1];
      if (a === "n" && b === "g") { out.push({ type: "rune", def: defFor("Ingwaz") }); i++; continue; }
      if (a === "t" && b === "h") { out.push({ type: "rune", def: defFor("Thurizaz") }); i++; continue; }
      const name = LETTER[a];
      if (name) out.push({ type: "rune", def: defFor(name) });
      else if (a === " ") out.push({ type: "space" });
      else if (a === "!") out.push({ type: "bang" });
      else out.push({ type: "char", ch: text[i] });
    }
    return out;
  }

  function toElderFuthark(text) {
    return tokens(text).map(function (t) {
      if (t.type === "rune") return t.def.glyph;
      if (t.type === "space") return " ";
      if (t.type === "bang") return "!";
      return t.ch;
    }).join("");
  }

  /* Each rune path lives in a 32×40 tile. */
  const RW = 32, RH = 40, GAP = 6, WORD = 18, BANG_W = 14;

  function svgFor(text) {
    const toks = tokens(text);
    let x = 2, parts = [];
    toks.forEach(function (t) {
      if (t.type === "space") { x += WORD; return; }
      if (t.type === "bang") {
        parts.push('<g transform="translate(' + x + ',0)">' +
          '<path d="M7 6 L7 26"/><path d="M7 32 L7 35"/>' +
          "</g>");
        x += BANG_W;
        return;
      }
      if (t.type === "rune" && t.def) {
        parts.push('<g transform="translate(' + x + ',0)"><path d="' + t.def.d + '"/></g>');
        x += RW + GAP;
      }
    });
    const width = x + 2;
    return '<svg viewBox="0 0 ' + width + ' ' + RH + '" width="' + width + '" height="' + RH +
      '" aria-hidden="true">' +
      '<g fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="square" ' +
      'stroke-linejoin="miter" stroke-miterlimit="2.2">' + parts.join("") + "</g></svg>";
  }

  const runes = toElderFuthark(LATIN);

  function paint() {
    const el = document.getElementById("win-runes");
    if (!el) return;
    el.innerHTML = svgFor(LATIN);
    el.setAttribute("aria-label", LATIN);
  }

  paint();

  window.__vmjWin = {
    latin: LATIN,
    runes: runes,
    alphabet: "Elder Futhark",
    toElderFuthark: toElderFuthark,
    paint: paint
  };
})();
