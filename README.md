# Azure Resort

A responsive, frontend-only luxury resort landing page built with React, Vite, Tailwind CSS and Framer Motion.

## Run locally

Use Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Open http://localhost:5180/ in your browser.

## Production

```sh
npm run build
npm run preview
```

The production files are in `dist/`.

## Features

- Full-screen villa hero with scroll parallax
- Lenis smooth wheel scrolling and animated section navigation
- GSAP ScrollTrigger reveals and subtle hero animation
- Responsive navigation and section links
- Residence selector and interactive photo gallery
- Keyboard gallery navigation, visible focus states and reduced-motion support
- Local WebP images and self-hosted fonts

The LAN preview is available at `http://192.168.0.26:5181/` while the preview server is running. To start a LAN preview on port 5181, run `npm run dev -- --port 5181`.

Reduced-motion preferences disable Lenis and GSAP motion. Touch scrolling uses the device's native scrolling.

All resort details are illustrative. The villa hero, pavilion and spa images were generated for this project. Additional photography comes from Unsplash.

## Photography sources

- Ocean pool: https://images.unsplash.com/photo-1540541338287-41700207dee6
- Other source images are available via `https://images.unsplash.com/photo-` followed by the identifier listed below.

```text
1582719478250-c89cae4dc85b
1566073771259-6a8506099945
1613490493576-7fde63acd811
1414235077428-338989a2e8c0
1500375592092-40eb2168fd21
1514282401047-d79a71a590e8
1571896349842-33c89424de2d
1600607687920-4e2a09cf159d
1473116763249-2faaef81ccda
```

Cormorant Garamond and Manrope are distributed under the SIL Open Font License.

