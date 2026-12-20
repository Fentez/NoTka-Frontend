/* Pixel pictures drawn from text maps: icons (data-px) and the island (data-iso). */
(() => {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(name, attrs = {}) {
    const el = document.createElementNS(SVG_NS, name);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    return el;
  }

  /* ---------- pixel art ---------- */

  // One character per pixel: "." is empty, "#" takes the text colour, a letter is var(--px-<letter>).
  const ART = {
    heart: ["........", ".##..##.", "########", "########", ".######.", "..####..", "...##...", "........"],
    lock: ["..###..", ".#...#.", ".#.....", ".#####.", "#######", "###.###", "###.###", ".#####."],
    coin: ["..####..", ".#....#.", "#..##..#", "#.#..#.#", "#.#..#.#", "#..##..#", ".#....#.", "..####.."],
    leaf: ["......###", "....#####", "...####.#", "..####.#.", "..###.#..", "..####...", ".#.......", "#........"],
    arrow: ["....#..", "....##.", "#######", "....##.", "....#.."],
    note: ["..nm.", "..nkm", "..n.j", "..m..", "..m..", "..m..", "ink..", "kjj.."],
    cloud: [".....###.....", "...#######...", ".###########.", "#############", ".###########."],
    moon: ["..####.", ".###..#", "###....", "##.....", "##.....", "###....", ".###..#", "..####."],
    sun: ["...##...", ".#....#.", "..####..", "#.####.#", "#.####.#", "..####..", ".#....#.", "...##..."],
    eighth: ["...#..", "...##.", "...#.#", "...#.#", "...#..", ".###..", "####..", ".##..."],
    sparkle: ["...#...", "...#...", "..###..", "#######", "..###..", "...#...", "...#..."],
    camera: ["..###...", "########", "###..###", "##.##.##", "##.##.##", "###..###", "########"],
    star: ["...#...", "..###..", "#######", ".#####.", "..###..", ".##.##.", ".#...#."],
    question: [".####.", "##..##", "....##", "...##.", "..##..", "......", "..##.."],
    head: ["########", "########", "########", "##.##.##", "##.##.##", "########", "###..###", "########"],
    chat: [".#######.", "#########", "##.#.#.##", "#########", ".#######.", "..##.....", ".#......."],
    shield: [".#####.", "#######", "#######", "###.###", "###.###", ".##.##.", ".#####.", "..###.."],
    flag: ["#.......", "######..", "########", "#######.", "#####...", "#.......", "#.......", "##......"],
    sword: ["......##", ".....###", "....###.", "##.###..", ".####...", "..##....", ".#.##...", "#...#..."],
    chart: ["......##", "......##", "...##.##", "...##.##", "##.##.##", "##.##.##", "########"],
    clock: ["..####..", ".######.", "###.####", "###.####", "###...##", "########", ".######.", "..####.."],
    calendar: [".#.....#.", "#########", "#########", "#.#.#.#.#", "#########", "#.#.#.#.#", "#########"],
    info: [".#####.", "###.###", "#######", "###.###", "###.###", "###.###", ".#####."],
    warn: ["....#....", "...###...", "...#.#...", "..##.##..", "..##.##..", ".#######.", ".###.###.", "#########"],
    house: ["...#...", "..###..", ".#####.", "#######", ".##.##.", ".##.##.", ".##.##."],
    search: [".####...", "#....#..", "#....#..", "#....#..", "#....#..", ".#####..", ".....##.", "......##"],
    chevron: ["#.....#", "##...##", ".##.##.", "..###.."],
    creeper: ["gghggggh", "ghgghggg", "g##gh##g", "h##gg##h", "ggh##ggg", "gg####hg", "gh####gg", "gg#hg#gg"],
    book: [".###.###.", "####.####", "####.####", "####.####", "####.####", "####.####", "##..#..##"],
    scroll: [".#######", "#.#....#", ".#######", ".#.....#", ".#######", ".#.....#", ".#######", "#######.", ".######."],
    pin: [".#####.", "#######", "##...##", "##...##", "#######", ".#####.", "..###..", "...#..."],
    person: ["..####..", ".######.", ".######.", ".######.", "..####..", "...##...", ".######.", "########"],
    burger: ["########", "........", "........", "########", "........", "........", "########"],
    cross: ["##....##", ".##..##.", "..####..", "...##...", "...##...", "..####..", ".##..##.", "##....##"],
  };
  ART["arrow-left"] = ART.arrow.map((row) => [...row].reverse().join(""));
  ART.up = ["...#...", "..###..", ".#####.", "#######", "..###..", "..###..", "..###.."];

  const COLORS = { i: "#7e00c4", n: "#5d0091", m: "#4c0076", k: "#360054", j: "#2a0041", g: "#62c165", h: "#45994b" };

  function pixelSvg(rows) {
    const height = rows.length;
    const width = Math.max(...rows.map((row) => row.length));
    const runs = new Map();
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; ) {
        const key = row[x];
        let n = 1;
        while (row[x + n] === key) n++;
        if (key !== ".") runs.set(key, (runs.get(key) || "") + `M${x} ${y}h${n}v1h${-n}z`);
        x += n;
      }
    });
    const svg = svgEl("svg", {
      viewBox: `0 0 ${width} ${height}`,
      "shape-rendering": "crispEdges",
      "aria-hidden": "true",
      focusable: "false",
    });
    svg.style.width = `calc(${width} * var(--cell, 4px))`;
    svg.style.height = `calc(${height} * var(--cell, 4px))`;
    for (const [key, d] of runs) {
      const fill = key === "#" ? "currentColor" : `var(--px-${key}, ${COLORS[key] || "currentColor"})`;
      svg.append(svgEl("path", { d, class: `pk-${key === "#" ? "ink" : key}`, style: `fill:${fill}` }));
    }
    return svg;
  }

  const upscale = (rows, f) => rows.flatMap((row) => Array(f).fill([...row].map((c) => c.repeat(f)).join("")));

  window.notkaArt = { ART, pixelSvg, upscale };

  for (const el of document.querySelectorAll("[data-px]")) {
    const picture = ART[el.dataset.px];
    if (!picture) continue;
    const f = Number(el.dataset.pxScale) || 1;
    el.replaceChildren(pixelSvg(f > 1 ? upscale(picture, f) : picture));
  }

  /* ---------- isometric blocks ---------- */

  const ISO = {
    grass: ["#93d897", "#c38c60", "#a6744c", "#7cc886", "#69b474"],
    dirt: ["#cc9c71", "#c38c60", "#a6744c"],
    stone: ["#c3bfd0", "#aaa5bb", "#938ea6"],
    wood: ["#c99668", "#9e6c44", "#845839"],
    leaves: ["#ffbbe6", "#ff9ad5", "#ec7ec0"],
    water: ["#96d6ff", "#73bef3", "#5ea9e0"],
    note: ["#f27cff", "#d446e7", "#b332c5"],
    noteDark: ["#c24bd9", "#9b2eb5", "#7f2498"],
    mallow: ["#ffffff", "#ffe2f1", "#f6c9e1"],
    mallowPink: ["#ffd0ea", "#ffb0d8", "#f293c5"],
    mallowBlue: ["#e2f0ff", "#c4defd", "#a6caf5"],
  };
  const FACES = ["top", "left", "right", "lipl", "lipr"];

  function isoSvg(voxels) {
    const id = (i, j, k) => `${i},${j},${k}`;
    const filled = new Set(voxels.map((v) => id(v.i, v.j, v.k)));
    const sorted = [...voxels].sort((a, b) => a.i + a.j + a.k - (b.i + b.j + b.k));
    const svg = svgEl("svg", { class: "iso", "aria-hidden": "true", focusable: "false" });
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const v of sorted) {
      const colors = ISO[v.m];
      const x = v.i - v.j;
      const y = (v.i + v.j) / 2 - v.k;
      const at = (dx, dy) => `${x + dx} ${y + dy}`;
      const face = (n, points) =>
        svg.append(
          svgEl("path", {
            d: `M${points.join("L")}Z`,
            style: `fill:var(--iso-${v.m}-${FACES[n]}, ${colors[n]})`,
          }),
        );
      if (!filled.has(id(v.i, v.j, v.k + 1))) face(0, [at(0, 0), at(1, 0.5), at(0, 1), at(-1, 0.5)]);
      if (!filled.has(id(v.i, v.j + 1, v.k))) {
        if (colors[3]) {
          face(3, [at(-1, 0.5), at(0, 1), at(0, 1.3), at(-1, 0.8)]);
          face(1, [at(-1, 0.8), at(0, 1.3), at(0, 2), at(-1, 1.5)]);
        } else face(1, [at(-1, 0.5), at(0, 1), at(0, 2), at(-1, 1.5)]);
      }
      if (!filled.has(id(v.i + 1, v.j, v.k))) {
        if (colors[4]) {
          face(4, [at(0, 1), at(1, 0.5), at(1, 0.8), at(0, 1.3)]);
          face(2, [at(0, 1.3), at(1, 0.8), at(1, 1.5), at(0, 2)]);
        } else face(2, [at(0, 1), at(1, 0.5), at(1, 1.5), at(0, 2)]);
      }
      minX = Math.min(minX, x - 1);
      maxX = Math.max(maxX, x + 1);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y + 2);
    }
    const pad = 0.1;
    svg.setAttribute("viewBox", `${minX - pad} ${minY - pad} ${maxX - minX + 2 * pad} ${maxY - minY + 2 * pad}`);
    return svg;
  }

  const ISO_SCENES = {
    island() {
      const map = ["0222200", "2332220", "2332222", "2222222", "2222222", "0222221", "0022110"];
      const height = (i, j) => Number((map[j] || "")[i] || 0);
      const vox = [];
      const add = (i, j, k, m) => vox.push({ i, j, k, m });
      const pond = new Set(["2,4", "2,5", "3,5"]);
      map.forEach((row, j) =>
        [...row].forEach((c, i) => {
          const h = Number(c);
          for (let k = 1; k <= h; k++) add(i, j, k, k < h ? "dirt" : pond.has(`${i},${j}`) ? "water" : "grass");
          const inner = h && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([di, dj]) => height(i + di, j + dj));
          if (inner) add(i, j, 0, "dirt");
          if (inner && i >= 2 && i <= 4 && j >= 2 && j <= 4) add(i, j, -1, (i + j) % 3 ? "dirt" : "stone");
        }),
      );
      for (let k = 4; k <= 6; k++) add(1, 1, k, "wood");
      for (let i = 0; i <= 2; i++) {
        for (let j = 0; j <= 2; j++) {
          if (i !== 1 || j !== 1) add(i, j, 6, "leaves");
          add(i, j, 7, "leaves");
        }
      }
      [[1, 1], [0, 1], [2, 1], [1, 0], [1, 2]].forEach(([i, j]) => add(i, j, 8, "leaves"));
      ART.note.forEach((row, y) =>
        [...row].forEach((c, x) => {
          if (c !== ".") add(5, 4 - x, 3 + (7 - y), "kj".includes(c) ? "noteDark" : "note");
        }),
      );
      return vox;
    },
    cube: (el) => [{ i: 0, j: 0, k: 0, m: el.dataset.mat || "grass" }],
  };

  for (const el of document.querySelectorAll("[data-iso]")) {
    const scene = ISO_SCENES[el.dataset.iso];
    if (scene) el.replaceChildren(isoSvg(scene(el)));
  }
})();
