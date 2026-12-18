// Git-graph portfolio. The HTML is complete without JS; this adds the drawn graph,
// collapsed commits, the terminal, j/k, the minimap, the branch glow and the ring cursor.
(() => {
  const root = document.documentElement;
  const rows = [...document.querySelectorAll(".row")];

  /* ---------- collapsed commits: one line each, open on click (no JS = all open) ---------- */
  document.querySelectorAll(".log details").forEach((d) => (d.open = false));

  /* ---------- terminal after HEAD (plain JS) ---------- */
  const shell = document.getElementById("shell"), session = document.getElementById("session");
  const form = document.getElementById("prompt"), input = document.getElementById("cmdin");
  shell.hidden = false;
  const tag = (name, text, cls) => { const n = document.createElement(name); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const link = (href, text) => { const a = tag("a", text); a.href = href; return a; };
  const line = (...parts) => { const p = tag("p"); p.append(...parts); return p; };
  const commands = {
    help: () => [["help", "this list"], ["whoami", "who I am"], ["projects", "my GitHub projects"], ["contact", "email, LinkedIn, GitHub"], ["cv", "open the CV PDF"], ["git log", "back to the top"], ["clear", "clear the screen"]]
      .map(([c, d]) => line(tag("span", c.padEnd(10)), tag("span", d, "dim"))),
    whoami: () => [line("Mohamed Mahmoud Hanafi, DevOps Engineer in Giza, Egypt")],
    projects: () => [
      line(link("https://github.com/Jazzmedo/casaos-backup", "casaos-backup"), tag("span", "  daily server snapshots", "dim")),
      line(link("https://github.com/Jazzmedo/Squish", "Squish"), tag("span", "  image compressor", "dim")),
      line(link("https://github.com/Jazzmedo/Obour", "Obour"), tag("span", "  remote Linux apps over SSH", "dim")),
      line(link("https://addons.mozilla.org/firefox/addon/shelltint/", "ShellTint"), tag("span", "  websites in your desktop colours", "dim")),
    ],
    contact: () => [
      line("email     ", link("mailto:mohamedmelawany@hotmail.com", "mohamedmelawany@hotmail.com")),
      line("linkedin  ", link("https://linkedin.com/in/7anafi", "linkedin.com/in/7anafi")),
      line("github    ", link("https://github.com/Jazzmedo", "github.com/Jazzmedo")),
    ],
    cv: () => { window.open("cv.pdf", "_blank", "noopener"); return [line("opening ", link("cv.pdf", "cv.pdf"))]; },
    "git log": () => { scrollTo({ top: 0, behavior: "smooth" }); return [line("back to the first commit")]; },
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const cmd = input.value.trim().replace(/\s+/g, " "), key = cmd.toLowerCase();
    input.value = "";
    if (!cmd) return;
    if (key === "clear") { session.replaceChildren(); return; }
    const echo = tag("p", "", "echo"); echo.append(tag("span", "hanafi@giza", "ps"), ":~$ " + cmd);
    session.append(echo, ...(Object.hasOwn(commands, key) ? commands[key]() : [line(`command not found: ${cmd.split(" ")[0]}. Try help.`)]));
  });

  /* ---------- j / k step through commits ---------- */
  const focusTarget = (r) => r.querySelector("summary") || r;
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input, textarea, select")) return;
    if (e.key !== "j" && e.key !== "k") return;
    const cur = document.activeElement?.closest?.(".row");
    let i = cur ? rows.indexOf(cur) : rows.findIndex((r) => r.getBoundingClientRect().top > innerHeight * 0.3) - (e.key === "j" ? 1 : 0);
    i = Math.min(rows.length - 1, Math.max(0, i + (e.key === "j" ? 1 : -1)));
    focusTarget(rows[i]).focus();
    e.preventDefault();
  });

  if (!window.gsap || !window.ScrollTrigger) { root.classList.remove("motion"); return; }
  gsap.registerPlugin(ScrollTrigger, TextPlugin);
  const NS = "http://www.w3.org/2000/svg";
  const main = document.querySelector("main"), svg = document.querySelector(".graph"), mini = document.querySelector(".minimap");
  const glow = document.querySelector(".glow");
  const css = getComputedStyle(root), mainColor = css.getPropertyValue("--main").trim();
  const el = (name, attrs) => { const n = document.createElementNS(NS, name); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
  const rowDot = new Map(); // row -> { circle, colour } for the cursor

  let ctx, master, glowC = mainColor;
  const setGlow = (c) => { if (c === glowC) return; glowC = c; gsap.to(glow, { color: c, opacity: c === mainColor ? 0.07 : 0.13, duration: 0.9, ease: "power2.out", overwrite: true }); };

  function build() {
    ctx && ctx.revert();
    svg.replaceChildren(); mini.replaceChildren(); rowDot.clear();
    root.classList.remove("motion-ready");
    // dot positions come from the CSS fallback dots, so CSS stays the one source of layout
    const x0 = parseFloat(css.getPropertyValue("--dot-x0")), gap = parseFloat(css.getPropertyValue("--gap"));
    const pts = rows.map((r) => {
      const b = getComputedStyle(r, "::before"), rad = parseFloat(b.width) / 2;
      return { c: getComputedStyle(r).getPropertyValue("--b").trim() || mainColor, r: rad, x: x0 + +r.dataset.lane * gap + rad, y: r.offsetTop + parseFloat(b.top) + rad, lane: +r.dataset.lane, row: r };
    });
    root.classList.add("motion-ready");
    const H = main.offsetHeight, W = svg.clientWidth;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    mini.setAttribute("viewBox", `0 0 ${x0 * 2 + gap * 2} ${H}`); mini.setAttribute("preserveAspectRatio", "none");
    // every lane change is the same S-curve of height K, so all branches bend with one radius
    const K = Math.max(44, Math.min(gap * 1.9, 66));
    const s = (xa, ya, xb, yb) => ` C${xa},${ya + (yb - ya) * 0.55} ${xb},${yb - (yb - ya) * 0.55} ${xb},${yb}`;
    const paths = [];
    const add = (d, stroke, y0, y1) => {
      const p = el("path", { d, fill: "none", stroke, "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 });
      svg.append(p); paths.push({ p, y0, y1 });
      mini.append(el("path", { d, fill: "none", stroke, "stroke-width": 2, "vector-effect": "non-scaling-stroke", opacity: 0.55 }));
    };
    const mains = pts.filter((p) => p.lane === 0);
    add(`M${mains[0].x},${mains[0].y} V${mains.at(-1).y}`, mainColor, mains[0].y, mains.at(-1).y);
    for (const br of new Set(rows.map((r) => r.dataset.branch).filter(Boolean))) {
      const own = pts.filter((p) => p.row.dataset.branch === br);
      const commits = own.filter((p) => p.lane > 0), merge = own.find((p) => p.lane === 0);
      if (!commits.length) continue;
      const first = commits[0], last = commits.at(-1);
      const parent = pts.slice(0, pts.indexOf(first)).reverse().find((p) => p.lane === 0);
      const yIn = Math.max(parent.y, first.y - K);
      let d = `M${parent.x},${yIn}` + s(parent.x, yIn, first.x, first.y) + ` V${last.y}`, end = last.y;
      if (merge) { const yOut = Math.max(last.y, merge.y - K); d += ` V${yOut}` + s(last.x, yOut, merge.x, merge.y); end = merge.y; }
      else { end = pts.at(-1).y; d += ` V${end}`; } // an open branch runs alongside up to HEAD
      add(d, first.c, yIn, end);
    }
    // the HEAD ring rides one route through every commit in row order
    let route = `M${pts[0].x},${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (a.x === b.x) { route += ` V${b.y}`; continue; }
      const y0 = Math.max(a.y, b.y - K);
      route += ` V${y0}` + s(a.x, y0, b.x, b.y);
    }
    const rp = el("path", { d: route, fill: "none", stroke: "none" });
    svg.append(rp);
    const L = rp.getTotalLength(), N = 800, samp = [];
    for (let i = 0; i <= N; i++) samp.push(rp.getPointAtLength((L * i) / N));
    const laneOf = (x) => Math.round((x - x0 - pts[0].r) / gap);
    const branchPts = pts.filter((p) => p.lane > 0);
    const dots = pts.map((p) => {
      const isMerge = p.row.dataset.kind === "m";
      const c = el("circle", { cx: p.x, cy: p.y, r: p.r, fill: isMerge ? "#0f1013" : p.c, stroke: isMerge ? p.c : "#0f1013", "stroke-width": 3, "paint-order": "stroke" });
      svg.append(c); rowDot.set(p.row, { c, colour: p.c }); return c;
    });
    const tip = el("circle", { cx: pts[0].x, cy: pts[0].y, r: pts[0].r + 5, fill: "none", stroke: mainColor, "stroke-width": 2 });
    svg.append(tip);
    const marker = el("line", { x1: -6, x2: x0 * 2 + gap * 2 + 6, y1: 0, y2: 0, stroke: mainColor, "stroke-width": 2, "vector-effect": "non-scaling-stroke" });
    mini.append(marker);

    ctx = gsap.context(() => {
      const tl = master = gsap.timeline({ defaults: { ease: "none" },
        scrollTrigger: { trigger: main, start: "top 65%", end: "bottom 65%", scrub: 0.6, invalidateOnRefresh: true,
          onToggle: (st) => mini.classList.toggle("on", st.isActive) } });
      const t = (y) => y / H;
      paths.forEach(({ p, y0, y1 }) => tl.to(p, { attr: { "stroke-dashoffset": 0 }, duration: Math.max(t(y1) - t(y0), 0.001) }, t(y0)));
      // scroll gives a y; find the route point at that y (route only moves down) and put the ring there
      const at = { y: pts[0].y };
      tl.to(at, { y: pts.at(-1).y, duration: t(pts.at(-1).y) - t(pts[0].y), onUpdate() {
        let lo = 0, hi = N;
        while (lo < hi) { const m = (lo + hi) >> 1; samp[m].y < at.y ? (lo = m + 1) : (hi = m); }
        const q = samp[lo];
        const near = laneOf(q.x) === 0 ? null : branchPts.reduce((a, b) => (Math.abs(b.y - q.y) < Math.abs(a.y - q.y) ? b : a));
        const c = near ? near.c : mainColor;
        tip.setAttribute("cx", q.x); tip.setAttribute("cy", q.y); tip.setAttribute("stroke", c);
        marker.setAttribute("y1", q.y); marker.setAttribute("y2", q.y); marker.setAttribute("stroke", c);
        setGlow(c);
      } }, t(pts[0].y));
      pts.forEach((p, i) => {
        const at = Math.max(t(p.y) - 0.012, 0);
        tl.fromTo(dots[i], { scale: 0.4, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: 0.008, ease: "back.out(3)" }, at);
        tl.fromTo(p.row, { opacity: 0.18, x: -12 }, { opacity: 1, x: 0, duration: 0.008, ease: "power2.out" }, at);
        const shot = p.row.querySelector(".shot");
        if (shot) tl.fromTo(shot, { opacity: 0, x: -28 }, { opacity: 1, x: 0, duration: 0.02, ease: "power2.out" }, at + 0.006);
      });
      document.querySelectorAll(".chapter h2").forEach((h) => {
        tl.fromTo(h, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.012, ease: "power2.out" }, Math.max(t(h.parentElement.offsetTop) - 0.01, 0));
      });
    });
  }
  // re-measure after layout changes, then jump the scrub to where the page already is
  const rebuild = () => { clearTimeout(rebuild.t); rebuild.t = setTimeout(() => { build(); ScrollTrigger.refresh(); master.scrollTrigger.getTween()?.progress(1); }, 60); };

  /* ---------- minimap click: jump to that point of the history ---------- */
  mini.addEventListener("click", (e) => {
    const b = mini.getBoundingClientRect(), y = ((e.clientY - b.top) / b.height) * main.offsetHeight;
    scrollTo({ top: main.getBoundingClientRect().top + scrollY + y - innerHeight * 0.65, behavior: "smooth" });
  });

  /* ---------- ring cursor: follows the mouse, takes the colour of the branch under it, grows on links ---------- */
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    root.classList.add("ring");
    const cur = document.querySelector(".cursor");
    const xTo = gsap.quickTo(cur, "x", { duration: 0.2, ease: "power3" }), yTo = gsap.quickTo(cur, "y", { duration: 0.2, ease: "power3" });
    let mx = -99, my = -99, last;
    const place = () => {
      const t = document.elementFromPoint(mx, my);
      const inside = !!t?.closest("main, .shell");
      cur.classList.toggle("on", inside);
      xTo(mx); yTo(my);
      if (!inside) return;
      const linkish = !!t.closest("a, .btn, input");
      const colour = rowDot.get(t.closest(".row"))?.colour || mainColor;
      const key = linkish + colour;
      if (key === last) return;
      last = key;
      gsap.to(cur, { scale: linkish ? 1.6 : 1, borderColor: colour, duration: 0.2, overwrite: "auto" });
    };
    addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; place(); }, { passive: true });
    addEventListener("scroll", place, { passive: true });
    document.addEventListener("mouseleave", () => cur.classList.remove("on"));
  }

  /* ---------- hero intro (plays once), then build ---------- */
  const typed = document.querySelector(".typed");
  gsap.set(typed, { text: "" });
  document.fonts.ready.then(() => {
    gsap.timeline()
      .to(typed, { text: typed.dataset.text, duration: 1.1, ease: "none" })
      .from(".hero h1, .hero .lede, .hero .links, .hero .hint", { opacity: 0, y: 24, stagger: 0.08, duration: 0.7, ease: "power3.out" }, "-=0.2")
      // the scroll fade starts once the intro is done, so the two never fight over opacity
      .call(() => gsap.fromTo(".hero > *:not(.cmd)", { opacity: 1, y: 0 }, { opacity: 0, y: -40, stagger: 0.04, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 30%", scrub: true } }));
    build();
    // opening a commit moves everything below it, so the graph is redrawn
    document.querySelectorAll(".log details").forEach((d) => d.addEventListener("toggle", rebuild));
    // keyboard: bring a focused row to the middle so its reveal has finished
    document.querySelector(".log").addEventListener("focusin", (e) => {
      const r = e.target.closest(".row"); if (!r) return;
      r.scrollIntoView({ block: "center" });
      ScrollTrigger.update(); master.scrollTrigger.getTween()?.progress(1);
    });
    let w = innerWidth;
    addEventListener("resize", () => { if (innerWidth === w) return; w = innerWidth; rebuild(); });
  });
})();
