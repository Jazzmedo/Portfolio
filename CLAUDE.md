Use ponytail:ponytail (full) for all coding in this repo.

Portfolio for Mohamed Mahmoud Hanafi (DevOps Engineer), served at https://itshanafi.site/. One page at the root (career told as a git graph). Share image: assets/og.svg rendered to assets/og.jpg (1200x630); re-render after editing the SVG.
- Every fact comes from CONTENT.md (CV + RedKit deploy files). Never invent metrics, employers, testimonials or social proof.
- No phone number on the site. Contact = email, LinkedIn, GitHub, CV PDF.
- Static files only: index.html + style.css + main.js + assets/, fonts in shared/fonts.css, GSAP 3, no framework. Edit the sources; `node build.mjs` (no deps, needs network for GSAP) makes dist/index.html with everything inlined, so a visit is 1 request. Only dist/ is deployed (.github/workflows/pages.yml); CLAUDE.md and CONTENT.md never ship. The build fails if anything is left un-inlined.
- Keep text short: commits show one line, details live in collapsed panels.
- Bans: eyebrow labels over headings, gradient text, glass/backdrop-filter decoration, emoji icons, hard offset shadows, generic card kit, arrows on links, outline-text headlines, pulsing LIVE pills, tilt cards, giant faint background words outside the footer.
- One exception the owner chose: a soft background glow in the current branch colour.
- Every page readable with JS off. Visible focus rings. No horizontal scroll at 320px. Animate transform/opacity only.
- Don't publish, push or start servers unless the owner asks.
