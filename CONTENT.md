# Portfolio content (single source of truth — every page uses only these facts)

## Identity
- Name: Mohamed Mahmoud Hanafi
- Title: DevOps Engineer — Docker · CI/CD · Linux
- Location: Giza, Egypt
- One line: DevOps Engineer and Computer Science graduate who containerizes applications with Docker, builds CI/CD pipelines and runs services on Linux servers. Currently studying system design, with a background in penetration testing and front-end development.
- Contact: email mohamedmelawany@hotmail.com · LinkedIn https://linkedin.com/in/7anafi · GitHub https://github.com/Jazzmedo · CV PDF ../cv.pdf  (NO phone number)

## Experience
1. Technical Team Lead & DevOps — RedKit (https://redkit.uk) — Oct 2025 – Jun 2026
   Graduation project, Modern Academy for Computer Science, Cairo, Egypt
   - Designed and deployed RedKit's infrastructure: replaced per-user virtual machines with isolated Docker containers that start on demand, share common services and load only the tools each test needs.
   - Environment setup time: 150 s → 15 s (−90%). Host memory per environment: 4 GB → 1.2 GB (−60%).
   - Containerized all services, built the CI/CD pipeline, managed the redkit.uk website and hosting.
   - Led the technical work of the project team; graded A+ and published in IJCA.
   - Deployment (from RedKit-Deploy/DEPLOY.md, Caddyfile): Docker Compose stack on an Ubuntu 22.04 VPS, domain redkit.uk; 7 services (whois, frontend, web-check, AI, orchestrator, Recon, landing) behind a Caddy reverse proxy with automatic HTTPS (Let's Encrypt) and a subdomain per service; only Caddy publishes ports 80/443; the orchestrator starts a Kali container per user on demand.
2. Freelance DevOps Engineer & Website Administrator — self-employed, freelance and private clients, remote — Dec 2024 – Present
   - Deployed and maintained 6 web app projects for clients over 2 years, including WordPress sites.
   - Built Docker images and CI/CD pipelines; set up Linux servers, hosting and domains.
   - Resolved site issues with hosting providers and explained fixes clearly to non-technical clients.

## Projects (all on GitHub)
- casaos-backup (https://github.com/Jazzmedo/casaos-backup) — Bash, restic, systemd. Daily restic snapshots of a CasaOS home server to 3 destinations (the server, a desktop over sshfs, any SSH host) on systemd timers. 4.3 GiB first snapshot, then only changed data. Server-side lock, paused DB containers for consistent snapshots, staged restores, keeps 14 daily / 8 weekly / 6 monthly, idempotent --apply.
- Squish (https://github.com/Jazzmedo/Squish, live https://jazzmedo.github.io/Squish/) — Docker, nginx, GitHub Actions. Self-hosted WebAssembly image compressor, 7 output formats, Docker Compose + nginx, deployed to GitHub Pages with GitHub Actions; published to npm with a CLI, an MCP server for AI agents and a key-protected HTTP API.
- Obour (https://github.com/Jazzmedo/Obour, site https://jazzmedo.github.io/Obour/) — Python, SSH, Linux. Opens apps from another Linux machine as native windows over SSH (Wayland and X11); released as AppImage, .deb and .rpm for Ubuntu, Debian, Fedora and Arch.

- ShellTint (https://github.com/Jazzmedo/ShellTint, Firefox add-on https://addons.mozilla.org/firefox/addon/shelltint/) — Firefox extension (Chromium too) + local Python helper. Colours the browser toolbar and 130+ websites (Catppuccin userstyles recoloured) with the Linux desktop shell's palette (GNOME, KDE, Dux Shell, Caelestia, Noctalia, end-4, pywal, matugen); follows theme changes within seconds; collects no data.

## Background
- Penetration testing: built RedKit, a penetration testing framework, and a custom Kali Linux Docker image for pentest labs. Tools: Burp Suite, Nmap, Metasploit, Wireshark, Kali Linux, OWASP Top 10.
- Front-end: Div Academy training in React and Next.js; built and launched 2 websites.

## Education & publication
- B.Sc. Computer Science, Modern Academy for Computer Science, Cairo — Sep 2022 – Jun 2026 — GPA 3.22 (A-)
- Paper: "RedKit: A Lightweight Penetration Testing Framework using Docker-based Isolation", International Journal of Computer Applications (IJCA), Vol. 187, No. 106, May 2026. DOI 10.5120/ijca077168be4e15 (https://doi.org/10.5120/ijca077168be4e15). IJCA page: https://www.ijcaonline.org/archives/volume187/number106/abdelfattah-ijca-2026-077168be4e15/

## Skills
- DevOps: Docker, Docker Compose, CI/CD pipelines, GitHub Actions, nginx, systemd, restic, Git, Linux administration, Bash, Python, hosting and deployment, web hardening
- System design (studying): scalability, load balancing, caching, databases, distributed systems
- Agentic AI: multi-agent workflows in which AI agents delegate tasks to one another to plan, write, review and ship code
- Security: penetration testing, OWASP Top 10, Burp Suite, Nmap, Metasploit, Wireshark, Kali Linux
- Front-end: HTML, CSS, JavaScript, React, Next.js, Tailwind, Node.js, MySQL
- Languages: Arabic (native), English (fluent)
