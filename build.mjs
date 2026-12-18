// Builds dist/: one self-contained index.html (CSS, fonts, scripts, images inlined) so a visit is a single request,
// plus the files only fetched on demand (cv.pdf, the share image). Only dist/ is deployed.
import { readFileSync as read, writeFileSync as write, mkdirSync, copyFileSync, rmSync } from "node:fs";

const GSAP = "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/";
const mime = { woff2: "font/woff2", webp: "image/webp", svg: "image/svg+xml", jpg: "image/jpeg", png: "image/png" };
const dataUri = (path) => `data:${mime[path.split(".").pop()]};base64,${read(path).toString("base64")}`;
const safe = (js) => js.replace(/<\/script/gi, "<\\/script"); // inline JS must not close its own tag

let html = read("index.html", "utf8");
const fonts = read("shared/fonts.css", "utf8").replace(/url\("(fonts\/[^"]+)"\)/g, (_, p) => `url("${dataUri("shared/" + p)}")`);
html = html.replace('<link rel="stylesheet" href="shared/fonts.css">', () => `<style>${fonts}</style>`);
html = html.replace('<link rel="stylesheet" href="style.css">', () => `<style>${read("style.css", "utf8")}</style>`);

const libs = await Promise.all(["gsap.min.js", "ScrollTrigger.min.js", "TextPlugin.min.js"].map(async (f) => {
  const r = await fetch(GSAP + f); if (!r.ok) throw new Error(`${f}: HTTP ${r.status}`); return r.text();
}));
html = html.replace(/<script defer src="[^"]+"><\/script>\n?/g, "");
// at the end of body, so main.js still runs after the page is parsed, like defer did
html = html.replace("</body>", () => `<script>${safe(libs.join(";\n"))};\n${safe(read("main.js", "utf8"))}</script>\n</body>`);
html = html.replace(/src="(assets\/[^"]+)"/g, (_, p) => `src="${dataUri(p)}"`);

// self-check: nothing local or external is left for the browser to fetch on load
const left = html.match(/(?:src|href)="(?!data:|https?:|mailto:|#|cv\.pdf)[^"]*"|<script[^>]+src=|rel="stylesheet"/g);
if (left) throw new Error("not inlined: " + left.join(", "));

rmSync("dist", { recursive: true, force: true }); mkdirSync("dist/assets", { recursive: true });
write("dist/index.html", html);
copyFileSync("cv.pdf", "dist/cv.pdf");
copyFileSync("assets/og.jpg", "dist/assets/og.jpg");
console.log(`dist/index.html ${(html.length / 1024).toFixed(0)} KB`);
