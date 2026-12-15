# Aroma Haven

Demo website for a fictional small-batch café and roastery, built to showcase interactive 3D web design.

**Live:** https://aroma-haven-alpha.vercel.app

## What's inside

- **Home:** a real-time 3D hero (cup, steam, floating beans), then a scroll-driven story that goes from origin (dotted globe) to roast (a bean that browns as you scroll) to brew (the camera dives into the latte). After that come a 3D signature-drinks switcher, a review marquee, a draggable photo strip and a 3D city map with live opening hours.
- **Menu:** category filter and a detail panel with 3D drinks.
- **About:** scroll-filled timeline, values, team, sustainability.
- **Gallery:** filterable masonry grid with a swipeable full-screen viewer.
- **Contact:** reservation form with real opening-hour slots, validation, a WhatsApp hand-off and an `.ics` calendar download.

Phones get lighter 3D scenes, people with "reduce motion" turned on get still versions, and browsers without WebGL get images instead. 3D scenes load in separate chunks and pause when off-screen.

## Stack

React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, three.js with React Three Fiber and drei.

## Develop

```bash
npm install
npm run dev
npm run build   # type-checks, then builds to dist/
```

Café details (address, phone, hours) live in `src/data/site.ts`, the menu in `src/data/menu.ts` and gallery photos in `src/data/gallery.ts`. All contact details are placeholders.
