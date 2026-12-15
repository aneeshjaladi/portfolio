# Aneesh — Portfolio

Personal portfolio website of **Jaladi Saai Aneesh**, a Computer Science student at PSG College of Technology interested in backend engineering, distributed systems and security.

## Features

- Black theme with a 3D cat (Three.js) that follows the cursor and jumps when clicked
- Animated code-rain background with floating code snippets that react to scroll and mouse
- Loading intro, smooth scrolling (Lenis), scroll progress bar and page transitions
- Typing effect, magnetic links, text-scramble hovers and letter-by-letter headings
- Interactive project demos:
  - **Mintbridge:** idempotency demo (duplicate requests create one payment)
  - **MiniSWG:** token-bucket rate limiter and reverse-label domain trie visualizer
- Jump to bottom / top button
- Responsive layout with a mobile menu and touch support

## Projects shown

| Project | Stack | Repo |
|---|---|---|
| Mintbridge, cross-border payments backend | Python, FastAPI, PostgreSQL, Redis, RabbitMQ, Docker | [mintbridge_payments](https://github.com/aneeshjaladi/mintbridge_payments) |
| MiniSWG, secure web gateway | Python, asyncio, Sockets | [MiniSWG](https://github.com/aneeshjaladi/MiniSWG) |

## Tech

Plain HTML, CSS and JavaScript, with no build step.
Libraries loaded from a CDN: [Three.js](https://threejs.org/) and [Lenis](https://lenis.darkroom.engineering/).

## Files

```
index.html   page structure and content
style.css    styles (theme, layout, effects, mobile)
script.js    animations, 3D cat, background, demos
resume.pdf   downloadable resume
```

## Run locally

Open `index.html` in a browser. An internet connection is needed for the Three.js and Lenis scripts.

## Deploy

It is a static site, so it works on any static host:

- **GitHub Pages:** push to a repo, then Settings → Pages → deploy from the `main` branch (root).
- **Vercel / Netlify:** import the repo and deploy with no build command.

## Contact

- GitHub: [aneeshjaladi](https://github.com/aneeshjaladi)
- LinkedIn: [aneesh-jaladi](https://www.linkedin.com/in/aneesh-jaladi-b421b231b/)
- Email: aneeshjaladi06@gmail.com
