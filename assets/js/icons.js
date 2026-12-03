/* Pixel icons for the portfolio. Drawn for this site as 16x16 bitmaps (VGA colours) and rendered as crisp SVG.
   No image files, no icon font, no dependency. Works in the browser (window.PIX) and in Node (module.exports) for the tests. */
(function (root) {
  "use strict";
  var PAL = {
    k: "#000000", w: "#ffffff", g: "#c0c0c0", d: "#808080", D: "#404040",
    b: "#0000aa", B: "#5555ff", c: "#00aaaa", C: "#55ffff", e: "#00aa00", E: "#55ff55",
    r: "#aa0000", R: "#ff5555", y: "#ffff55", Y: "#aa5500", p: "#aa00aa", P: "#ff55ff", n: "#008080"
  };
  var S = 16;

  function blank() { var g = []; for (var y = 0; y < S; y++) g.push(new Array(S + 1).join(".").split("")); return g; }

  /* centre a small bitmap (array of equal-length strings) in the 16x16 grid */
  function pad(rows) {
    var h = rows.length, w = rows[0].length, g = blank(), ox = Math.floor((S - w) / 2), oy = Math.floor((S - h) / 2);
    rows.forEach(function (r, y) {
      if (r.length !== w) throw new Error("row width mismatch");
      for (var x = 0; x < w; x++) g[oy + y][ox + x] = r[x];
    });
    return g;
  }

  /* shape from a mask function: outline in black, fill from a colour function */
  function shape(inside, fill) {
    var g = blank();
    for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
      if (!inside(x, y)) continue;
      var edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
      g[y][x] = edge ? "k" : fill(x, y);
    }
    return g;
  }

  function disc(a, b) {
    return shape(function (x, y) { return Math.hypot(x - 7.5, y - 7.5) <= 7.4; }, function (x, y) {
      var d = Math.hypot(x - 7.5, y - 7.5), s = x + y;
      if (d < 1.6) return ".";
      if (d < 2.8) return "d";
      if (d < 3.6) return "g";
      if (s >= 8 && s <= 10 && d > 3.6) return "w";
      if (s >= 11 && s <= 13) return a;
      if (s >= 14 && s <= 16) return b;
      return "g";
    });
  }

  function gear() {
    return shape(function (x, y) {
      var dx = x - 7.5, dy = y - 7.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), t = ((a / (2 * Math.PI) * 8) % 1 + 1) % 1;
      var limit = 5.7 + (t < 0.5 ? 1.7 : 0);
      return r <= limit && r > 2.5;
    }, function (x, y) { return (x + y < 14) ? "g" : "d"; });
  }

  var ICONS = {
    cd: disc("C", "P"),
    gear: gear(),
    tower: pad([
      "kkkkkkkkkkkkkk",
      "kggggggggggggk",
      "kgkkkkkkkkkkgk",
      "kgkbbbbbbbbkgk",
      "kgkbCCbbbbbkgk",
      "kgkbbbbbbbbkgk",
      "kgkbbbbbbbEkgk",
      "kgkkkkkkkkkkgk",
      "kggggggggggggk",
      "kkkkkkkkkkkkkk",
      ".....kddk.....",
      "...kkkddkkk...",
      "..kggggggggk..",
      "..kkkkkkkkkk.."
    ]),
    folder: pad([
      ".kkkkkk.......",
      "kyyyyyyk......",
      "kyyyyyyykkkkkk",
      "kywwwwwyyyyyyk",
      "kywyyyyyyyyyyk",
      "kyyyyyyyyyyyyk",
      "kyyyyyyyyyyyyk",
      "kyyyyyyyyyyyyk",
      "kyyyyyyyyyyyyk",
      "kYYYYYYYYYYYYk",
      "kkkkkkkkkkkkkk"
    ]),
    server: pad([
      "kkkkkkkkkkkk",
      "kggggggggggk",
      "kgkkkkkkEgdk",
      "kggggggggggk",
      "kkkkkkkkkkkk",
      "kggggggggggk",
      "kgkkkkkkEgdk",
      "kggggggggggk",
      "kkkkkkkkkkkk",
      "kggggggggggk",
      "kgkkkkkkRgdk",
      "kggggggggggk",
      "kkkkkkkkkkkk"
    ]),
    mail: pad([
      "kkkkkkkkkkkkkk",
      "kwwwwwwwwwwwwk",
      "kkwwwwwwwwwwkk",
      "kwkkwwwwwwkkwk",
      "kwwwkkkkkkwwwk",
      "kwwwwwwwwwwwwk",
      "kwwwwwwwwwwwdk",
      "kkkkkkkkkkkkkk"
    ]),
    note: pad([
      "kkkkkkkkkk..",
      "kwwwwwwwwkk.",
      "kwwwwwwwwkwk",
      "kwkkkkkkwkkk",
      "kwwwwwwwwwwk",
      "kwkkkkkkkkwk",
      "kwwwwwwwwwwk",
      "kwkkkkkkkkwk",
      "kwwwwwwwwwwk",
      "kwkkkkkkwwwk",
      "kwwwwwwwwwwk",
      "kwkkkkkkkkwk",
      "kwwwwwwwwwwk",
      "kkkkkkkkkkkk"
    ]),
    term: pad([
      "kkkkkkkkkkkkkk",
      "kggggggggggggk",
      "kgkkkkkkkkkkgk",
      "kgkEkkkkkkkkgk",
      "kgkkEkkkkkkkgk",
      "kgkEkkkkEEEkgk",
      "kgkkkkkkkkkkgk",
      "kgkkkkkkkkkkgk",
      "kggggggggggggk",
      "kkkkkkkkkkkkkk"
    ]),
    flag: pad([
      "kkkkkkkkkkkkk",
      "kRRRRRkEEEEEk",
      "kRRRRRkEEEEEk",
      "kRRRRRkEEEEEk",
      "kRRRRRkEEEEEk",
      "kkkkkkkkkkkkk",
      "kBBBBBkyyyyyk",
      "kBBBBBkyyyyyk",
      "kBBBBBkyyyyyk",
      "kBBBBBkyyyyyk",
      "kkkkkkkkkkkkk"
    ])
  };

  function rects(grid) {
    var out = [];
    for (var y = 0; y < S; y++) {
      var x = 0;
      while (x < S) {
        var c = grid[y][x];
        if (c === ".") { x++; continue; }
        var x2 = x; while (x2 + 1 < S && grid[y][x2 + 1] === c) x2++;
        out.push('<rect x="' + x + '" y="' + y + '" width="' + (x2 - x + 1) + '" height="1" fill="' + PAL[c] + '"/>');
        x = x2 + 1;
      }
    }
    return out.join("");
  }

  function svg(name, px, hues) {
    var grid = name === "disc" ? disc(hues && hues[0] || "C", hues && hues[1] || "P") : ICONS[name];
    if (!grid) return "";
    return '<svg class="pix" width="' + px + '" height="' + px + '" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" focusable="false">' + rects(grid) + "</svg>";
  }

  var api = { icon: svg, names: Object.keys(ICONS).concat(["disc"]), size: S, grids: ICONS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PIX = api;
})(typeof window !== "undefined" ? window : this);
